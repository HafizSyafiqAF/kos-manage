import cron from 'node-cron';
import { prisma } from '../prisma.js';
import { InvoiceStatus, NotificationType, TenantStatus } from '../types/index.js';
import { WhatsAppService } from './whatsappService.js';
import { config } from '../config/index.js';
import { generateUniqueInvoiceCode } from '../utils/invoiceCode.js';

export class SchedulerService {
  /**
   * Initializes cron job running daily at 08:00 AM Asia/Jakarta time
   */
  public static initScheduler() {
    console.log('[Scheduler] Initializing cron worker (08:00 WIB daily)...');

    cron.schedule(
      '0 8 * * *',
      async () => {
        console.log('[Scheduler] Executing scheduled daily billing and reminder job...');
        try {
          await this.runDailyBillingAndReminders();
        } catch (err) {
          console.error('[Scheduler Error]', err);
        }
      },
      {
        timezone: 'Asia/Jakarta',
      }
    );
  }

  /**
   * Executes daily billing generation and H-3 / H-0 due date reminders.
   * Safe to run multiple times without generating duplicates.
   */
  public static async runDailyBillingAndReminders() {
    const startTime = new Date();
    let invoicesGenerated = 0;
    let remindersSent = 0;
    let overdueMarked = 0;
    const details: any[] = [];

    try {
      const now = new Date();
      const monthNames = [
        'Januari',
        'Februari',
        'Maret',
        'April',
        'Mei',
        'Juni',
        'Juli',
        'Agustus',
        'September',
        'Oktober',
        'November',
        'Desember',
      ];
      const currentPeriod = `${monthNames[now.getMonth()]} ${now.getFullYear()}`;
      const lastDayOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
      const yearMonth = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}`;

      // 1. Process active tenants for automatic monthly invoice generation
      const activeTenants = await prisma.tenant.findMany({
        where: {
          status: TenantStatus.AKTIF,
          roomId: { not: null },
        },
        include: { room: true },
      });

      for (const tenant of activeTenants) {
        if (!tenant.roomId || !tenant.room) continue;

        const existingInvoice = await prisma.invoice.findFirst({
          where: {
            tenantId: tenant.id,
            period: currentPeriod,
          },
        });

        if (!existingInvoice) {
          const clampedDueDay = Math.min(Math.max(1, tenant.dueDay || 10), lastDayOfMonth);
          let dueDate = new Date(now.getFullYear(), now.getMonth(), clampedDueDay, 23, 59, 59, 0);

          // If tenant started this very month after the normal due day, give 3 days grace instead of marking immediately overdue
          const startedThisMonth =
            tenant.leaseStartDate.getFullYear() === now.getFullYear() &&
            tenant.leaseStartDate.getMonth() === now.getMonth();
          if (startedThisMonth && dueDate < now) {
            dueDate = new Date(now);
            dueDate.setDate(dueDate.getDate() + 3);
            dueDate.setHours(23, 59, 59, 0);
          }

          const invoiceCode = await generateUniqueInvoiceCode(prisma, yearMonth);

          const newInvoice = await prisma.invoice.create({
            data: {
              invoiceCode,
              tenantId: tenant.id,
              roomId: tenant.roomId,
              period: currentPeriod,
              amount: tenant.room.price,
              dueDate,
              description: `Tagihan sewa bulanan Kamar ${tenant.room.roomNumber} periode ${currentPeriod}`,
              status: InvoiceStatus.BELUM_BAYAR,
            },
          });

          invoicesGenerated++;
          details.push({
            action: 'GENERATE_INVOICE',
            invoiceCode: newInvoice.invoiceCode,
            tenant: tenant.name,
            amount: tenant.room.price,
          });

          await prisma.notification.create({
            data: {
              userId: tenant.userId,
              role: 'TENANT',
              type: NotificationType.INVOICE_DUE,
              title: `Tagihan Sewa Baru: ${currentPeriod}`,
              message: `Tagihan sewa kamar ${tenant.room.roomNumber} (${newInvoice.invoiceCode}) periode ${currentPeriod} telah diterbitkan. Jatuh tempo: ${dueDate.toLocaleDateString('id-ID')}.`,
              link: '/tenant/invoices',
            },
          });
        }
      }

      // 2. Scan unpaid invoices for overdue status and H-3 / H-0 WhatsApp reminders
      const pendingInvoices = await prisma.invoice.findMany({
        where: {
          status: {
            in: [InvoiceStatus.BELUM_BAYAR, InvoiceStatus.TERLAMBAT],
          },
        },
        include: {
          tenant: true,
          room: true,
        },
      });

      const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();

      for (const inv of pendingInvoices) {
        const invDueMidnight = new Date(
          inv.dueDate.getFullYear(),
          inv.dueDate.getMonth(),
          inv.dueDate.getDate()
        ).getTime();

        const diffDays = Math.round((invDueMidnight - todayMidnight) / (1000 * 60 * 60 * 24));

        if (diffDays < 0 && inv.status === InvoiceStatus.BELUM_BAYAR) {
          await prisma.invoice.update({
            where: { id: inv.id },
            data: { status: InvoiceStatus.TERLAMBAT },
          });
          overdueMarked++;
        }

        if (diffDays === 3 && !inv.reminderH3Sent) {
          await WhatsAppService.sendTenantReminder({
            tenantName: inv.tenant.name,
            phone: inv.tenant.phone,
            invoiceCode: inv.invoiceCode,
            period: inv.period,
            amount: inv.amount,
            dueDate: inv.dueDate,
            link: `${config.clientUrl}/tenant/invoices`,
            reminderType: 'H-3',
          });

          await prisma.invoice.update({
            where: { id: inv.id },
            data: { reminderH3Sent: true },
          });

          remindersSent++;
          details.push({
            action: 'REMINDER_H3',
            invoiceCode: inv.invoiceCode,
            tenant: inv.tenant.name,
          });
        }

        if (diffDays === 0 && !inv.reminderH0Sent) {
          await WhatsAppService.sendTenantReminder({
            tenantName: inv.tenant.name,
            phone: inv.tenant.phone,
            invoiceCode: inv.invoiceCode,
            period: inv.period,
            amount: inv.amount,
            dueDate: inv.dueDate,
            link: `${config.clientUrl}/tenant/invoices`,
            reminderType: 'H-0',
          });

          await prisma.invoice.update({
            where: { id: inv.id },
            data: { reminderH0Sent: true },
          });

          remindersSent++;
          details.push({
            action: 'REMINDER_H0',
            invoiceCode: inv.invoiceCode,
            tenant: inv.tenant.name,
          });
        }
      }

      const log = await prisma.schedulerLog.create({
        data: {
          jobName: 'DAILY_BILLING_AND_REMINDER',
          status: 'SUCCESS',
          invoicesGenerated,
          remindersSent,
          details: JSON.stringify({
            invoicesGenerated,
            remindersSent,
            overdueMarked,
            details,
            durationMs: Date.now() - startTime.getTime(),
          }),
          executedAt: new Date(),
        },
      });

      return {
        success: true,
        logId: log.id,
        invoicesGenerated,
        remindersSent,
        overdueMarked,
      };
    } catch (err: any) {
      console.error('[Scheduler Fatal Error]', err);

      await prisma.schedulerLog.create({
        data: {
          jobName: 'DAILY_BILLING_AND_REMINDER',
          status: 'FAILED',
          invoicesGenerated,
          remindersSent,
          details: JSON.stringify({ error: err.message, stack: err.stack }),
          executedAt: new Date(),
        },
      });

      throw err;
    }
  }

  public static async getLogs(limit = 10) {
    return prisma.schedulerLog.findMany({
      orderBy: { executedAt: 'desc' },
      take: limit,
    });
  }
}
