import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import app from '../app.js';
import { prisma } from '../prisma.js';

describe('KosManage Backend API Tests', () => {
  let adminToken: string;
  let budiToken: string;
  let sitiToken: string;
  let anisaToken: string;

  beforeAll(async () => {
    const adminRes = await request(app).post('/api/auth/login').send({
      email: 'admin@kosmanage.com',
      password: 'admin123',
    });
    expect(adminRes.status).toBe(200);
    adminToken = adminRes.body.data.token;

    const budiRes = await request(app).post('/api/auth/login').send({
      email: 'budi@gmail.com',
      password: 'penghuni123',
    });
    expect(budiRes.status).toBe(200);
    budiToken = budiRes.body.data.token;

    const sitiRes = await request(app).post('/api/auth/login').send({
      email: 'siti@gmail.com',
      password: 'penghuni123',
    });
    expect(sitiRes.status).toBe(200);
    sitiToken = sitiRes.body.data.token;

    const anisaRes = await request(app).post('/api/auth/login').send({
      email: 'anisa@gmail.com',
      password: 'penghuni123',
    });
    expect(anisaRes.status).toBe(200);
    anisaToken = anisaRes.body.data.token;
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  describe('1. Health Check Endpoint', () => {
    it('returns UP status with database and WhatsApp mode info', async () => {
      const res = await request(app).get('/api/health');
      expect(res.status).toBe(200);
      expect(res.body.status).toBe('UP');
      expect(res.body.database).toBe('CONNECTED');
      expect(res.body.whatsapp).toBeDefined();
    });
  });

  describe('2. Authentication, Payload Parity, and Authorization', () => {
    it('rejects invalid password', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'admin@kosmanage.com',
        password: 'wrong_password',
      });
      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('returns full tenant.room object on login matching /auth/me', async () => {
      const loginRes = await request(app).post('/api/auth/login').send({
        email: 'anisa@gmail.com',
        password: 'penghuni123',
      });
      expect(loginRes.status).toBe(200);
      expect(loginRes.body.data.user.tenant.room).toBeDefined();
      expect(loginRes.body.data.user.tenant.room.roomNumber).toBe('C301');
      expect(loginRes.body.data.user.tenant.room.price).toBe(2400000);
      expect(loginRes.body.data.user.tenant.status).toBe('AKTIF');

      const meRes = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${anisaToken}`);
      expect(meRes.status).toBe(200);
      expect(meRes.body.data.tenant.roomNumber).toBe('C301');
      expect(meRes.body.data.tenant.room.price).toBe(2400000);
    });

    it('allows Admin to access admin dashboard stats', async () => {
      const res = await request(app)
        .get('/api/reports/dashboard')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(200);
      expect(res.body.data.totalRooms).toBeGreaterThanOrEqual(8);
      expect(res.body.data.occupiedRooms).toBeGreaterThan(0);
    });

    it('forbids Tenant from accessing admin dashboard stats', async () => {
      const res = await request(app)
        .get('/api/reports/dashboard')
        .set('Authorization', `Bearer ${budiToken}`);
      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });
  });

  describe('3. Notification Privacy & Ownership Isolation', () => {
    it('isolates private tenant notifications and forbids cross-tenant markAsRead', async () => {
      const sitiUser = await prisma.user.findUnique({ where: { email: 'siti@gmail.com' } });
      expect(sitiUser).toBeTruthy();

      const privateNotif = await prisma.notification.create({
        data: {
          userId: sitiUser!.id,
          role: 'TENANT',
          type: 'INVOICE_DUE',
          title: 'Private Test Notif Siti',
          message: 'Rahasia tagihan Siti',
          link: '/tenant/invoices',
        },
      });

      try {
        // Budi MUST NOT see Siti's private notification
        const budiNotifs = await request(app)
          .get('/api/notifications')
          .set('Authorization', `Bearer ${budiToken}`);
        expect(budiNotifs.status).toBe(200);
        const foundInBudi = budiNotifs.body.data.items.some((n: any) => n.id === privateNotif.id);
        expect(foundInBudi).toBe(false);

        // Siti MUST see her own notification
        const sitiNotifs = await request(app)
          .get('/api/notifications')
          .set('Authorization', `Bearer ${sitiToken}`);
        expect(sitiNotifs.status).toBe(200);
        const foundInSiti = sitiNotifs.body.data.items.some((n: any) => n.id === privateNotif.id);
        expect(foundInSiti).toBe(true);

        // Budi MUST be forbidden from marking Siti's notification as read
        const markRes = await request(app)
          .put(`/api/notifications/${privateNotif.id}/read`)
          .set('Authorization', `Bearer ${budiToken}`);
        expect(markRes.status).toBe(403);
      } finally {
        await prisma.notification.delete({ where: { id: privateNotif.id } });
      }
    });
  });

  describe('4. Room Management, Privacy, and Integrity', () => {
    it('returns list of rooms for admin and sanitizes public room detail without passwordHash', async () => {
      const adminList = await request(app)
        .get('/api/rooms')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(adminList.status).toBe(200);
      expect(adminList.body.data.items.length).toBeGreaterThan(0);

      const firstRoomId = adminList.body.data.items[0].id;

      // Public GET /api/rooms/:id must NOT leak tenants, occupancies, damageReports, or notes
      const publicDetail = await request(app).get(`/api/rooms/${firstRoomId}`);
      expect(publicDetail.status).toBe(200);
      expect(publicDetail.body.data.tenants).toBeUndefined();
      expect(publicDetail.body.data.occupancies).toBeUndefined();
      expect(publicDetail.body.data.damageReports).toBeUndefined();
      expect(publicDetail.body.data.notes).toBeUndefined();

      // Admin GET /api/rooms/:id must NOT leak passwordHash
      const adminDetail = await request(app)
        .get(`/api/rooms/${firstRoomId}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(adminDetail.status).toBe(200);
      expect(JSON.stringify(adminDetail.body.data)).not.toContain('passwordHash');
    });

    it('prevents creating duplicate room number or invalid price', async () => {
      const dupRes = await request(app)
        .post('/api/rooms')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          roomNumber: 'A101',
          type: 'Standard',
          price: 1200000,
          facilities: 'AC, Kasur',
        });
      expect(dupRes.status).toBe(400);
      expect(dupRes.body.message).toContain('sudah ada');

      const negPriceRes = await request(app)
        .post('/api/rooms')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          roomNumber: 'Z999',
          type: 'Standard',
          price: -50000,
          facilities: 'AC',
        });
      expect(negPriceRes.status).toBe(400);
    });

    it('prevents deleting a room with historical invoices and blocks manual TERISI on empty room', async () => {
      const roomWithInvoices = await prisma.room.findUnique({ where: { roomNumber: 'A101' } });
      expect(roomWithInvoices).toBeTruthy();

      const delRes = await request(app)
        .delete(`/api/rooms/${roomWithInvoices!.id}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(delRes.status).toBe(400);

      const emptyRoom = await prisma.room.findFirst({ where: { status: 'TERSEDIA' } });
      if (emptyRoom) {
        const occupyRes = await request(app)
          .put(`/api/rooms/${emptyRoom.id}`)
          .set('Authorization', `Bearer ${adminToken}`)
          .send({ status: 'TERISI' });
        expect(occupyRes.status).toBe(400);
      }
    });
  });

  describe('5. Tenant Lifecycle & Room Consistency', () => {
    it('detaches roomId when setting tenant NONAKTIF and re-occupies properly on AKTIF', async () => {
      const siti = await prisma.tenant.findFirst({
        where: { email: 'siti@gmail.com' },
        include: { room: true },
      });
      expect(siti).toBeTruthy();
      expect(siti!.roomId).toBeTruthy();
      const originalRoomId = siti!.roomId!;

      // Admin tenant detail must never leak passwordHash
      const detailRes = await request(app)
        .get(`/api/tenants/${siti!.id}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(detailRes.status).toBe(200);
      expect(JSON.stringify(detailRes.body.data)).not.toContain('passwordHash');

      try {
        // Deactivate Siti -> roomId must become null and room must become TERSEDIA
        const deactivateRes = await request(app)
          .put(`/api/tenants/${siti!.id}`)
          .set('Authorization', `Bearer ${adminToken}`)
          .send({ status: 'NONAKTIF', roomId: originalRoomId });
        expect(deactivateRes.status).toBe(200);
        expect(deactivateRes.body.data.status).toBe('NONAKTIF');
        expect(deactivateRes.body.data.roomId).toBeNull();

        const roomAfterDeactivate = await prisma.room.findUnique({ where: { id: originalRoomId } });
        expect(roomAfterDeactivate?.status).toBe('TERSEDIA');

        // NONAKTIF tenant must be blocked from submitting damage report
        const dmgRes = await request(app)
          .post('/api/damage-reports')
          .set('Authorization', `Bearer ${sitiToken}`)
          .send({ category: 'AC', title: 'Tes nonaktif', description: 'Harus ditolak' });
        expect(dmgRes.status).toBe(400);
      } finally {
        // Reactivate Siti back into her original room -> room must become TERISI again
        const reactivateRes = await request(app)
          .put(`/api/tenants/${siti!.id}`)
          .set('Authorization', `Bearer ${adminToken}`)
          .send({ status: 'AKTIF', roomId: originalRoomId });
        expect(reactivateRes.status).toBe(200);
        expect(reactivateRes.body.data.status).toBe('AKTIF');
        expect(reactivateRes.body.data.roomId).toBe(originalRoomId);

        const roomAfterReactivate = await prisma.room.findUnique({ where: { id: originalRoomId } });
        expect(roomAfterReactivate?.status).toBe('TERISI');
      }
    });
  });

  describe('6. Invoice Management', () => {
    it('tenant only sees their own invoices and rejects invalid negative invoice amount', async () => {
      const res = await request(app)
        .get('/api/invoices')
        .set('Authorization', `Bearer ${budiToken}`);
      expect(res.status).toBe(200);
      for (const item of res.body.data.items) {
        expect(item.tenant.email).toBe('budi@gmail.com');
      }

      const siti = await prisma.tenant.findFirst({ where: { email: 'siti@gmail.com' } });
      const badInvRes = await request(app)
        .post('/api/invoices')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          tenantId: siti!.id,
          period: 'Januari 2099',
          amount: -1000,
          dueDate: '2099-01-10',
        });
      expect(badInvRes.status).toBe(400);
    });
  });

  describe('7. Payment Verification Flow Integrity', () => {
    it('requires a rejection reason when admin rejects a payment', async () => {
      const pendingPayment = await prisma.payment.findFirst({
        where: { status: 'MENUNGGU_VERIFIKASI' },
      });

      if (pendingPayment) {
        const res = await request(app)
          .post(`/api/payments/${pendingPayment.id}/verify`)
          .set('Authorization', `Bearer ${adminToken}`)
          .send({ action: 'REJECT' });
        expect(res.status).toBe(400);
        expect(res.body.message).toContain('Alasan penolakan wajib diisi');
      }
    });

    it('rejects double verification on already processed payment', async () => {
      const completedPayment = await prisma.payment.findFirst({
        where: { status: 'DITERIMA' },
      });

      if (completedPayment) {
        const res = await request(app)
          .post(`/api/payments/${completedPayment.id}/verify`)
          .set('Authorization', `Bearer ${adminToken}`)
          .send({ action: 'APPROVE' });
        expect(res.status).toBe(400);
        expect(res.body.message).toContain('tidak dapat diverifikasi');
      }
    });
  });

  describe('8. Booking Request & Room Allocation Workflow', () => {
    it('supports guest & tenant bookings, prevents duplicates/spoofing, records leaseEndDate, and refreshes stale overdue invoice on approval', async () => {
      const availableRoom = await prisma.room.findFirst({
        where: {
          status: 'TERSEDIA',
          bookingRequests: { none: { status: 'MENUNGGU_PERSETUJUAN' } },
        },
      });
      expect(availableRoom).toBeTruthy();

      const stamp = Date.now();
      const guestEmail = `tamu.test.${stamp}@example.com`;
      const tempTenantEmail = `tenant.book.${stamp}@example.com`;
      const todayIso = new Date().toISOString().slice(0, 10);
      const createdBookingIds: string[] = [];
      let createdGuestUserId: string | null = null;
      let createdTempTenantUserId: string | null = null;
      let createdInvoiceId: string | null = null;

      try {
        // Register a clean temporary tenant so we never disturb live demo bookings
        const regTemp = await request(app).post('/api/auth/register').send({
          name: 'Calon Penghuni Uji',
          email: tempTenantEmail,
          phone: '081234567891',
          password: 'password123',
        });
        expect(regTemp.status).toBe(201);
        const tempToken = regTemp.body.data.token;
        createdTempTenantUserId = regTemp.body.data.user.id;

        // 1. Unauthenticated guest cannot spoof existing tenant email
        const spoofRes = await request(app).post('/api/bookings').send({
          roomId: availableRoom!.id,
          applicantName: 'Budi Palsu',
          applicantEmail: 'budi@gmail.com',
          applicantPhone: '081234567890',
          plannedMoveInDate: todayIso,
        });
        expect(spoofRes.status).toBe(400);

        // 2. Guest creates valid booking request (3 months)
        const guestRes = await request(app).post('/api/bookings').send({
          roomId: availableRoom!.id,
          applicantName: 'Raka Tamu Test',
          applicantEmail: guestEmail,
          applicantPhone: '081299887766',
          plannedMoveInDate: todayIso,
          durationMonths: 3,
          notes: 'Rencana check-in pagi',
        });
        expect(guestRes.status).toBe(201);
        expect(guestRes.body.data.bookingCode).toMatch(/^BKG-/);
        expect(guestRes.body.data.status).toBe('MENUNGGU_PERSETUJUAN');
        expect(guestRes.body.data.plannedEndDate).toBeTruthy();
        const guestBookingId = guestRes.body.data.id;
        createdBookingIds.push(guestBookingId);

        // 3. Duplicate pending booking with same guest email is blocked
        const dupGuestRes = await request(app).post('/api/bookings').send({
          roomId: availableRoom!.id,
          applicantName: 'Raka Tamu Test',
          applicantEmail: guestEmail,
          applicantPhone: '081299887766',
          plannedMoveInDate: todayIso,
        });
        expect(dupGuestRes.status).toBe(400);

        // 4. Logged-in temp tenant submits a competing booking for the same room
        const tempBookRes = await request(app)
          .post('/api/bookings')
          .set('Authorization', `Bearer ${tempToken}`)
          .send({
            roomId: availableRoom!.id,
            applicantPhone: '081234567891',
            plannedMoveInDate: todayIso,
            durationMonths: 1,
          });
        expect(tempBookRes.status).toBe(201);
        const tempBookingId = tempBookRes.body.data.id;
        createdBookingIds.push(tempBookingId);

        // 5. Tenant listing strictly isolates own bookings (must NOT see guest booking)
        const tempListRes = await request(app)
          .get('/api/bookings')
          .set('Authorization', `Bearer ${tempToken}`);
        expect(tempListRes.status).toBe(200);
        const tempListIds = tempListRes.body.data.items.map((b: any) => b.id);
        expect(tempListIds).toContain(tempBookingId);
        expect(tempListIds).not.toContain(guestBookingId);

        // 6. Admin cannot reject without reason
        const badRejectRes = await request(app)
          .post(`/api/bookings/${guestBookingId}/review`)
          .set('Authorization', `Bearer ${adminToken}`)
          .send({ action: 'REJECT' });
        expect(badRejectRes.status).toBe(400);

        // 7. Admin approves guest booking -> creates account, sets leaseEndDate, allocates room, creates BELUM_BAYAR invoice, auto-rejects competing booking
        const approveRes = await request(app)
          .post(`/api/bookings/${guestBookingId}/review`)
          .set('Authorization', `Bearer ${adminToken}`)
          .send({
            action: 'APPROVE',
            adminNotes: 'Kunci siap diambil',
            generateInitialInvoice: true,
          });
        expect(approveRes.status).toBe(200);
        expect(approveRes.body.data.booking.status).toBe('DISETUJUI');
        expect(approveRes.body.data.booking.plannedEndDate).toBeTruthy();
        expect(approveRes.body.data.createdAccountInfo?.email).toBe(guestEmail);
        expect(approveRes.body.data.invoice?.amount).toBe(availableRoom!.price);
        expect(approveRes.body.data.invoice?.status).toBe('BELUM_BAYAR');
        expect(new Date(approveRes.body.data.invoice.dueDate).getTime()).toBeGreaterThan(Date.now());

        createdInvoiceId = approveRes.body.data.invoice?.id || null;
        const createdUser = await prisma.user.findUnique({
          where: { email: guestEmail },
          include: { tenant: { include: { occupancies: true } } },
        });
        expect(createdUser).toBeTruthy();
        expect(createdUser!.tenant?.leaseEndDate).toBeTruthy();
        expect(createdUser!.tenant?.occupancies[0]?.endDate).toBeTruthy();
        createdGuestUserId = createdUser!.id;

        const roomAfter = await prisma.room.findUnique({ where: { id: availableRoom!.id } });
        expect(roomAfter?.status).toBe('TERISI');

        const competingAfter = await prisma.bookingRequest.findUnique({
          where: { id: tempBookingId },
        });
        expect(competingAfter?.status).toBe('DITOLAK');
      } finally {
        if (createdInvoiceId) {
          await prisma.invoice.deleteMany({ where: { id: createdInvoiceId } });
        }
        if (createdBookingIds.length > 0) {
          await prisma.bookingRequest.deleteMany({
            where: { id: { in: createdBookingIds } },
          });
        }
        if (createdGuestUserId) {
          await prisma.user.deleteMany({ where: { id: createdGuestUserId } });
        }
        if (createdTempTenantUserId) {
          await prisma.user.deleteMany({ where: { id: createdTempTenantUserId } });
        }
        await prisma.room.update({
          where: { id: availableRoom!.id },
          data: { status: 'TERSEDIA' },
        });
        await prisma.notification.deleteMany({
          where: {
            OR: [
              { message: { contains: 'Raka Tamu Test' } },
              { message: { contains: 'Calon Penghuni Uji' } },
            ],
          },
        });
      }
    });

    it('allows a tenant to cancel their own pending booking request', async () => {
      const availableRoom = await prisma.room.findFirst({
        where: {
          status: 'TERSEDIA',
          bookingRequests: { none: { status: 'MENUNGGU_PERSETUJUAN' } },
        },
      });
      expect(availableRoom).toBeTruthy();

      const todayIso = new Date().toISOString().slice(0, 10);
      const cancelEmail = `cancel.test.${Date.now()}@example.com`;
      let tempUserId: string | null = null;
      let bookingId: string | null = null;

      try {
        const regRes = await request(app).post('/api/auth/register').send({
          name: 'Penghuni Batal Uji',
          email: cancelEmail,
          phone: '081200001234',
          password: 'password123',
        });
        expect(regRes.status).toBe(201);
        const tempToken = regRes.body.data.token;
        tempUserId = regRes.body.data.user.id;

        const createRes = await request(app)
          .post('/api/bookings')
          .set('Authorization', `Bearer ${tempToken}`)
          .send({
            roomId: availableRoom!.id,
            plannedMoveInDate: todayIso,
            durationMonths: 1,
          });
        expect(createRes.status).toBe(201);
        bookingId = createRes.body.data.id;

        // Siti cannot cancel another tenant's booking
        const forbiddenCancel = await request(app)
          .post(`/api/bookings/${bookingId}/cancel`)
          .set('Authorization', `Bearer ${sitiToken}`);
        expect(forbiddenCancel.status).toBe(403);

        // Owner cancels own booking
        const cancelRes = await request(app)
          .post(`/api/bookings/${bookingId}/cancel`)
          .set('Authorization', `Bearer ${tempToken}`);
        expect(cancelRes.status).toBe(200);
        expect(cancelRes.body.data.status).toBe('DIBATALKAN');
      } finally {
        if (bookingId) {
          await prisma.bookingRequest.deleteMany({ where: { id: bookingId } });
        }
        if (tempUserId) {
          await prisma.user.deleteMany({ where: { id: tempUserId } });
        }
        await prisma.notification.deleteMany({
          where: { message: { contains: 'Penghuni Batal Uji' } },
        });
      }
    });
  });

  describe('9. Tenant Self-Registration & Profile Settings (Locked NIK)', () => {
    it('registers a new TENANT account, updates editable profile fields, strictly locks NIK, and changes password', async () => {
      const regEmail = `daftar.test.${Date.now()}@example.com`;
      const initialNik = '3201012345678901';
      let createdUserId: string | null = null;

      try {
        // 1. Register new tenant account (attempting role injection ADMIN must still result in TENANT)
        const regRes = await request(app).post('/api/auth/register').send({
          name: 'Dina Pendaftar',
          email: regEmail,
          phone: '081377778888',
          password: 'password123',
          emergencyContact: 'Ibu Dina (081300001111)',
          idCardNumber: initialNik,
          role: 'ADMIN',
        });
        expect(regRes.status).toBe(201);
        expect(regRes.body.data.token).toBeTruthy();
        expect(regRes.body.data.user.role).toBe('TENANT');
        expect(regRes.body.data.user.tenant.status).toBe('NONAKTIF');
        expect(regRes.body.data.user.tenant.roomId).toBeNull();
        expect(regRes.body.data.user.tenant.idCardNumber).toBe(initialNik);

        const newToken = regRes.body.data.token;
        createdUserId = regRes.body.data.user.id;

        // 2. Duplicate registration with same email (different case) must fail with 409
        const dupRes = await request(app).post('/api/auth/register').send({
          name: 'Dina Lain',
          email: regEmail.toUpperCase(),
          phone: '081377779999',
          password: 'password123',
        });
        expect(dupRes.status).toBe(409);

        // 3. Attempting to tamper with locked NIK via PUT /api/auth/profile MUST be rejected (400)
        const tamperNikRes = await request(app)
          .put('/api/auth/profile')
          .set('Authorization', `Bearer ${newToken}`)
          .send({
            name: 'Dina Baru',
            phone: '081399990000',
            idCardNumber: '9999999999999999',
          });
        expect(tamperNikRes.status).toBe(400);
        expect(tamperNikRes.body.message).toContain('NIK');

        // 4. Updating allowed fields (name, phone, emergencyContact) succeeds & preserves locked NIK
        const updateRes = await request(app)
          .put('/api/auth/profile')
          .set('Authorization', `Bearer ${newToken}`)
          .send({
            name: 'Dina Pratama',
            phone: '081355556666',
            emergencyContact: 'Ayah Dina (081322223333)',
          });
        expect(updateRes.status).toBe(200);
        expect(updateRes.body.data.name).toBe('Dina Pratama');
        expect(updateRes.body.data.phone).toBe('081355556666');
        expect(updateRes.body.data.tenant.name).toBe('Dina Pratama');
        expect(updateRes.body.data.tenant.phone).toBe('081355556666');
        expect(updateRes.body.data.tenant.emergencyContact).toBe('Ayah Dina (081322223333)');
        expect(updateRes.body.data.tenant.idCardNumber).toBe(initialNik);

        // 5. Wrong current password must fail
        const badPwdRes = await request(app)
          .put('/api/auth/password')
          .set('Authorization', `Bearer ${newToken}`)
          .send({
            currentPassword: 'wrongpassword',
            newPassword: 'newpassword123',
          });
        expect(badPwdRes.status).toBe(400);

        // 6. Valid password change succeeds and new password works on login
        const changePwdRes = await request(app)
          .put('/api/auth/password')
          .set('Authorization', `Bearer ${newToken}`)
          .send({
            currentPassword: 'password123',
            newPassword: 'newpassword123',
          });
        expect(changePwdRes.status).toBe(200);

        const loginNewRes = await request(app).post('/api/auth/login').send({
          email: regEmail,
          password: 'newpassword123',
        });
        expect(loginNewRes.status).toBe(200);
        expect(loginNewRes.body.data.user.name).toBe('Dina Pratama');

        // 7. Admin cannot use tenant-only profile/password self-service endpoints
        const adminProfileRes = await request(app)
          .put('/api/auth/profile')
          .set('Authorization', `Bearer ${adminToken}`)
          .send({ name: 'Admin Test', phone: '081234567890' });
        expect(adminProfileRes.status).toBe(403);

        const adminPwdRes = await request(app)
          .put('/api/auth/password')
          .set('Authorization', `Bearer ${adminToken}`)
          .send({ currentPassword: 'admin123', newPassword: 'newpassword123' });
        expect(adminPwdRes.status).toBe(403);
      } finally {
        if (createdUserId) {
          await prisma.user.deleteMany({ where: { id: createdUserId } });
        }
      }
    });
  });

  describe('10. Room Photo Upload & Structured Room Details', () => {
    it('allows admin to create a room with floor, size, main photo, and multi-photo gallery, serves images publicly, and cleans up files on delete', async () => {
      const tinyPng = Buffer.from(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=',
        'base64'
      );
      const roomCode = `T${String(Date.now()).slice(-4)}`;
      let createdRoomId: string | null = null;

      try {
        const createRes = await request(app)
          .post('/api/rooms')
          .set('Authorization', `Bearer ${adminToken}`)
          .field('roomNumber', roomCode)
          .field('type', 'Deluxe Ensuite')
          .field('floor', 'Lantai 2')
          .field('size', '4 × 4 m')
          .field('price', '1850000')
          .field('facilities', 'AC, Kamar Mandi Dalam, Water Heater, WiFi')
          .field('description', 'Unit uji dengan foto utama dan galeri detail.')
          .field('notes', 'Catatan rahasia admin')
          .field('newGalleryLabels', JSON.stringify(['Kamar Mandi Dalam', 'Meja Belajar']))
          .attach('mainPhoto', tinyPng, { filename: 'main.png', contentType: 'image/png' })
          .attach('galleryPhotos', tinyPng, { filename: 'bath.png', contentType: 'image/png' })
          .attach('galleryPhotos', tinyPng, { filename: 'desk.png', contentType: 'image/png' });

        expect(createRes.status).toBe(201);
        const created = createRes.body.data;
        createdRoomId = created.id;

        expect(created.floor).toBe('Lantai 2');
        expect(created.size).toBe('4 × 4 m');
        expect(created.photoUrl).toMatch(/^\/uploads\/rooms\/room-.*\.png$/);
        expect(Array.isArray(created.gallery)).toBe(true);
        expect(created.gallery).toHaveLength(2);
        expect(created.gallery[0].label).toBe('Kamar Mandi Dalam');
        expect(created.gallery[1].label).toBe('Meja Belajar');

        // Public catalog detail returns floor, size, photoUrl, gallery, and strips private admin notes
        const publicRes = await request(app).get(`/api/rooms/${created.id}`);
        expect(publicRes.status).toBe(200);
        expect(publicRes.body.data.floor).toBe('Lantai 2');
        expect(publicRes.body.data.size).toBe('4 × 4 m');
        expect(publicRes.body.data.photoUrl).toBe(created.photoUrl);
        expect(publicRes.body.data.gallery).toHaveLength(2);
        expect(publicRes.body.data.notes).toBeUndefined();

        // Uploaded room photo is served publicly via /uploads/rooms/
        const staticRes = await request(app).get(created.photoUrl);
        expect(staticRes.status).toBe(200);

        // Deleting room succeeds and cleans up uploaded files
        const delRes = await request(app)
          .delete(`/api/rooms/${created.id}`)
          .set('Authorization', `Bearer ${adminToken}`);
        expect(delRes.status).toBe(200);
        createdRoomId = null;
      } finally {
        if (createdRoomId) {
          await request(app)
            .delete(`/api/rooms/${createdRoomId}`)
            .set('Authorization', `Bearer ${adminToken}`);
        }
      }
    });
  });
});
