import { config } from '../config/index.js';
import { prisma } from '../prisma.js';
import { DeliveryStatus } from '../types/index.js';
import { formatJakartaDate, formatRupiah } from '../utils/format.js';

export interface PaymentNotificationPayload {
  paymentId: string;
  tenantName: string;
  roomNumber: string;
  invoiceCode: string;
  period: string;
  amount: number;
  uploadTime: Date;
}

export interface TenantReminderPayload {
  tenantName: string;
  phone: string;
  invoiceCode: string;
  period: string;
  amount: number;
  dueDate: Date;
  link: string;
  reminderType: 'H-3' | 'H-0';
}

interface DeliveryResult {
  status: DeliveryStatus;
  messageId?: string;
  error?: string;
}

export class WhatsAppService {
  private static buildPaymentMessage(payload: PaymentNotificationPayload): string {
    const formattedAmount = formatRupiah(payload.amount);
    const formattedTime = formatJakartaDate(payload.uploadTime);

    return `[KosManage] Bukti pembayaran baru menunggu verifikasi.

Penghuni: ${payload.tenantName}
Kamar: ${payload.roomNumber}
Kode Tagihan: ${payload.invoiceCode}
Periode: ${payload.period}
Nominal: ${formattedAmount}
Waktu Upload: ${formattedTime}
Status: Menunggu Verifikasi

Silakan buka dashboard KosManage untuk memeriksa bukti transfer dan memverifikasi pembayaran.`;
  }

  /**
   * Low-level dispatcher that sends via Meta Cloud API or simulates in demo mode
   * WITHOUT writing a database log (callers manage log creation/updates cleanly).
   */
  private static async sendRawMessage(
    recipient: string,
    messageText: string,
    simPrefix: string
  ): Promise<DeliveryResult> {
    if (
      !config.whatsapp.enabled ||
      !config.whatsapp.accessToken ||
      !config.whatsapp.phoneNumberId
    ) {
      console.log(`[WhatsApp SIMULATED -> ${recipient}]:\n${messageText}`);
      return {
        status: DeliveryStatus.SIMULATED,
        messageId: `${simPrefix}-${Date.now()}`,
        error: 'Meta WhatsApp API belum dikonfigurasi (Mode Simulasi Demo Aktif).',
      };
    }

    try {
      const url = `https://graph.facebook.com/${config.whatsapp.apiVersion}/${config.whatsapp.phoneNumberId}/messages`;

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${config.whatsapp.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: recipient,
          type: 'text',
          text: {
            preview_url: false,
            body: messageText,
          },
        }),
      });

      const responseData = (await response.json()) as any;

      if (!response.ok) {
        const errorMsg =
          responseData?.error?.message || `WhatsApp API error: HTTP ${response.status}`;
        console.error('[WhatsApp FAILED]', errorMsg);
        return { status: DeliveryStatus.FAILED, error: errorMsg };
      }

      const wamid = responseData?.messages?.[0]?.id || `wamid-${Date.now()}`;
      return { status: DeliveryStatus.SENT, messageId: wamid };
    } catch (err: any) {
      const errorMsg = err.message || 'Network error while reaching WhatsApp API';
      console.error('[WhatsApp FAILED]', errorMsg);
      return { status: DeliveryStatus.FAILED, error: errorMsg };
    }
  }

  /**
   * Dispatches WhatsApp notification to Admin when tenant uploads transfer proof.
   */
  public static async sendPaymentNotification(
    payload: PaymentNotificationPayload
  ): Promise<DeliveryResult> {
    const messageText = this.buildPaymentMessage(payload);
    const recipient = config.whatsapp.adminNumber;
    const result = await this.sendRawMessage(recipient, messageText, 'sim');

    await prisma.notificationDeliveryLog.create({
      data: {
        channel: 'WHATSAPP',
        recipient,
        paymentId: payload.paymentId,
        status: result.status,
        providerMessageId: result.messageId || null,
        errorMessage: result.error || null,
        sentAt:
          result.status === DeliveryStatus.SENT || result.status === DeliveryStatus.SIMULATED
            ? new Date()
            : null,
      },
    });

    return result;
  }

  /**
   * Dispatches WhatsApp reminder to Tenant for upcoming / due date bills (H-3 and H-0).
   */
  public static async sendTenantReminder(
    payload: TenantReminderPayload
  ): Promise<DeliveryResult> {
    const formattedAmount = formatRupiah(payload.amount);
    const formattedDueDate = new Intl.DateTimeFormat('id-ID', {
      timeZone: 'Asia/Jakarta',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(payload.dueDate);

    const reminderTitle =
      payload.reminderType === 'H-3'
        ? 'Pemberitahuan: Tagihan Sewa Jatuh Tempo dalam 3 Hari'
        : 'Peringatan: Hari Ini adalah Batas Akhir Jatuh Tempo Tagihan Sewa Kos';

    const messageText = `Halo ${payload.tenantName},

${reminderTitle}.

Kode Tagihan: ${payload.invoiceCode}
Periode: ${payload.period}
Nominal: ${formattedAmount}
Jatuh Tempo: ${formattedDueDate}

Silakan buka tautan detail tagihan berikut untuk petunjuk rekening transfer dan unggah struk bukti bayar:
${payload.link}

Abaikan pesan ini apabila Anda telah menyelesaikan pembayaran dan sedang menunggu verifikasi admin.`;

    const recipient = payload.phone;
    const result = await this.sendRawMessage(recipient, messageText, 'sim-remind');

    await prisma.notificationDeliveryLog.create({
      data: {
        channel: 'WHATSAPP',
        recipient,
        status: result.status,
        providerMessageId: result.messageId || null,
        errorMessage: result.error || null,
        sentAt:
          result.status === DeliveryStatus.SENT || result.status === DeliveryStatus.SIMULATED
            ? new Date()
            : null,
      },
    });

    return result;
  }

  /**
   * Retry failed notification by updating the single existing delivery log (no duplicate log row)
   */
  public static async retryNotification(deliveryLogId: string): Promise<DeliveryResult> {
    const existingLog = await prisma.notificationDeliveryLog.findUnique({
      where: { id: deliveryLogId },
      include: {
        payment: {
          include: {
            invoice: {
              include: {
                tenant: true,
                room: true,
              },
            },
          },
        },
      },
    });

    if (!existingLog || !existingLog.payment) {
      throw new Error('Data notifikasi pembayaran tidak ditemukan');
    }

    if (existingLog.retryCount >= 3) {
      throw new Error('Batas maksimal percobaan ulang (3 kali) telah tercapai');
    }

    const { payment } = existingLog;
    const { invoice } = payment;
    const messageText = this.buildPaymentMessage({
      paymentId: payment.id,
      tenantName: invoice.tenant.name,
      roomNumber: invoice.room.roomNumber,
      invoiceCode: invoice.invoiceCode,
      period: invoice.period,
      amount: payment.amount,
      uploadTime: payment.uploadTime,
    });

    const recipient = config.whatsapp.adminNumber;
    const result = await this.sendRawMessage(recipient, messageText, 'sim-retry');

    await prisma.notificationDeliveryLog.update({
      where: { id: deliveryLogId },
      data: {
        retryCount: { increment: 1 },
        status: result.status,
        providerMessageId: result.messageId || existingLog.providerMessageId,
        errorMessage: result.error || null,
        sentAt:
          result.status === DeliveryStatus.SENT || result.status === DeliveryStatus.SIMULATED
            ? new Date()
            : existingLog.sentAt,
      },
    });

    return result;
  }
}
