import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding for KosManage...');

  // Clear existing data in reverse order of foreign keys
  await prisma.schedulerLog.deleteMany();
  await prisma.notificationDeliveryLog.deleteMany();
  await prisma.paymentVerificationLog.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.invoice.deleteMany();
  await prisma.damageReportUpdate.deleteMany();
  await prisma.damageReport.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.roomOccupancy.deleteMany();
  await prisma.tenant.deleteMany();
  await prisma.room.deleteMany();
  await prisma.user.deleteMany();

  // 1. Create Admin User
  const adminPasswordHash = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.create({
    data: {
      email: 'admin@kosmanage.com',
      passwordHash: adminPasswordHash,
      name: 'Ibu Hj. Hendrawan (Pengelola Kos)',
      role: 'ADMIN',
      phone: '081234567890',
    },
  });
  console.log('✓ Admin user created: admin@kosmanage.com / admin123');

  // 2. Create Rooms
  const roomData = [
    {
      roomNumber: 'A101',
      type: 'Standard Single',
      price: 1200000,
      status: 'TERISI',
      facilities: 'Kasur Springbed, AC 1/2 PK, Lemari 2 Pintu, Meja Belajar, WiFi 50Mbps, Kamar Mandi Luar Bersih',
      description: 'Kamar lantai 1 dekat dengan dapur bersama dan area parkir motor.',
      notes: 'Jendela menghadap timur, sirkulasi udara sangat baik.',
    },
    {
      roomNumber: 'A102',
      type: 'Standard Single',
      price: 1200000,
      status: 'TERISI',
      facilities: 'Kasur Springbed, AC 1/2 PK, Lemari 2 Pintu, Meja Belajar, WiFi 50Mbps, Kamar Mandi Luar Bersih',
      description: 'Kamar lantai 1 dekat dengan ruang jemur.',
      notes: 'Pencahayaan terang dan tenang.',
    },
    {
      roomNumber: 'A103',
      type: 'Standard Single',
      price: 1200000,
      status: 'TERSEDIA',
      facilities: 'Kasur Springbed, AC 1/2 PK, Lemari 2 Pintu, Meja Belajar, WiFi 50Mbps, Kamar Mandi Luar Bersih',
      description: 'Kamar lantai 1 siap huni, baru saja dicat ulang.',
      notes: 'Listrik token tersendiri.',
    },
    {
      roomNumber: 'B201',
      type: 'Deluxe Ensuite',
      price: 1750000,
      status: 'TERISI',
      facilities: 'Kasur Queen Size, AC 3/4 PK, Kamar Mandi Dalam, Water Heater Ariston, Meja Kerja Ergonomis, Lemari Sliding, WiFi',
      description: 'Kamar lantai 2 dengan kamar mandi dalam ber-water heater.',
      notes: 'Termasuk fasilitas pembersihan kamar mingguan.',
    },
    {
      roomNumber: 'B202',
      type: 'Deluxe Ensuite',
      price: 1750000,
      status: 'TERSEDIA',
      facilities: 'Kasur Queen Size, AC 3/4 PK, Kamar Mandi Dalam, Water Heater Ariston, Meja Kerja Ergonomis, Lemari Sliding, WiFi',
      description: 'Kamar lantai 2 siap ditempati langsung.',
      notes: 'Kamar mandi baru direnovasi bulan lalu.',
    },
    {
      roomNumber: 'B203',
      type: 'Deluxe Ensuite',
      price: 1750000,
      status: 'DALAM_PERBAIKAN',
      facilities: 'Kasur Queen Size, AC 3/4 PK, Kamar Mandi Dalam, Water Heater Ariston, Meja Kerja Ergonomis, Lemari Sliding, WiFi',
      description: 'Sedang dilakukan penggantian keramik lantai dan pengecatan.',
      notes: 'Target selesai tanggal 5 bulan depan.',
    },
    {
      roomNumber: 'C301',
      type: 'VIP Executive',
      price: 2400000,
      status: 'TERISI',
      facilities: 'Kasur King Size, Smart TV 43 Inch, Balkon Pribadi, AC 1 PK Inverter, Kulkas Mini, Water Heater, Meja Sofa, WiFi',
      description: 'Kamar lantai 3 paling luas dengan pemandangan kota dan balkon pribadi.',
      notes: 'Akses kartu kunci digital RFID.',
    },
    {
      roomNumber: 'C302',
      type: 'VIP Executive',
      price: 2400000,
      status: 'TERSEDIA',
      facilities: 'Kasur King Size, Smart TV 43 Inch, Balkon Pribadi, AC 1 PK Inverter, Kulkas Mini, Water Heater, Meja Sofa, WiFi',
      description: 'Kamar lantai 3 eksklusif dengan balkon menghadap taman.',
      notes: 'Siap huni dengan fasilitas lengkap premium.',
    },
  ];

  const roomsMap = new Map<string, any>();
  for (const r of roomData) {
    const room = await prisma.room.create({ data: r });
    roomsMap.set(r.roomNumber, room);
  }
  console.log(`✓ ${roomData.length} rooms created.`);

  // 3. Create Tenants and Users
  const tenantPasswordHash = await bcrypt.hash('penghuni123', 10);

  const tenantUsersData = [
    {
      email: 'budi@gmail.com',
      name: 'Budi Santoso',
      phone: '081298765431',
      roomNumber: 'A101',
      leaseStart: new Date('2026-06-01'),
      leaseEnd: new Date('2027-06-01'),
      emergencyContact: '081211112222 (Ayah)',
      idCard: '3201012304950001',
    },
    {
      email: 'siti@gmail.com',
      name: 'Siti Rahmawati',
      phone: '081298765432',
      roomNumber: 'A102',
      leaseStart: new Date('2026-08-15'),
      leaseEnd: new Date('2027-08-15'),
      emergencyContact: '081233334444 (Ibu)',
      idCard: '3201014506980002',
    },
    {
      email: 'dimas@gmail.com',
      name: 'Dimas Pratama',
      phone: '081298765433',
      roomNumber: 'B201',
      leaseStart: new Date('2026-07-01'),
      leaseEnd: new Date('2027-07-01'),
      emergencyContact: '081255556666 (Kakak)',
      idCard: '3201011211960003',
    },
    {
      email: 'anisa@gmail.com',
      name: 'Anisa Putri Maharani',
      phone: '081298765434',
      roomNumber: 'C301',
      leaseStart: new Date('2026-05-01'),
      leaseEnd: new Date('2027-05-01'),
      emergencyContact: '081277778888 (Orang Tua)',
      idCard: '3201016709970004',
    },
  ];

  const tenantsMap = new Map<string, any>();

  for (const t of tenantUsersData) {
    const user = await prisma.user.create({
      data: {
        email: t.email,
        name: t.name,
        passwordHash: tenantPasswordHash,
        role: 'TENANT',
        phone: t.phone,
      },
    });

    const room = roomsMap.get(t.roomNumber);

    const tenant = await prisma.tenant.create({
      data: {
        userId: user.id,
        roomId: room ? room.id : null,
        name: t.name,
        email: t.email,
        phone: t.phone,
        status: 'AKTIF',
        leaseStartDate: t.leaseStart,
        leaseEndDate: t.leaseEnd,
        emergencyContact: t.emergencyContact,
        idCardNumber: t.idCard,
      },
    });

    if (room) {
      await prisma.roomOccupancy.create({
        data: {
          tenantId: tenant.id,
          roomId: room.id,
          startDate: t.leaseStart,
          endDate: t.leaseEnd,
          status: 'AKTIF',
        },
      });
    }

    tenantsMap.set(t.email, { ...tenant, room, user });
  }
  console.log(`✓ ${tenantUsersData.length} tenants created (login: budi@gmail.com / penghuni123).`);

  // 4. Create Historical Verified Invoices and Payments (for monthly revenue charts)
  const budi = tenantsMap.get('budi@gmail.com');
  const siti = tenantsMap.get('siti@gmail.com');
  const dimas = tenantsMap.get('dimas@gmail.com');
  const anisa = tenantsMap.get('anisa@gmail.com');

  // Past Months: August 2026, September 2026 (All LUNAS)
  const pastMonths = [
    { period: 'Agustus 2026', codeSuffix: '202608', date: new Date('2026-08-05') },
    { period: 'September 2026', codeSuffix: '202609', date: new Date('2026-09-05') },
  ];

  let invCount = 100;
  for (const m of pastMonths) {
    for (const t of [budi, dimas, anisa]) {
      invCount++;
      const invCode = `INV-${m.codeSuffix}-${String(invCount).padStart(4, '0')}`;
      const inv = await prisma.invoice.create({
        data: {
          invoiceCode: invCode,
          tenantId: t.id,
          roomId: t.roomId,
          period: m.period,
          amount: t.room.price,
          dueDate: m.date,
          status: 'LUNAS',
          createdAt: new Date(m.date.getTime() - 7 * 86400000),
        },
      });

      const payment = await prisma.payment.create({
        data: {
          invoiceId: inv.id,
          amount: t.room.price,
          proofFileUrl: 'receipts/demo-receipt.png',
          proofOriginalName: 'bukti_transfer_bca.png',
          proofMimeType: 'image/png',
          proofFileSize: 102400,
          status: 'DITERIMA',
          uploadTime: m.date,
          verificationTime: new Date(m.date.getTime() + 3600000),
          verifiedByUserId: admin.id,
          receiptNumber: `KWT-${m.codeSuffix}-${String(invCount).padStart(4, '0')}`,
        },
      });

      await prisma.paymentVerificationLog.create({
        data: {
          paymentId: payment.id,
          adminId: admin.id,
          previousStatus: 'MENUNGGU_VERIFIKASI',
          newStatus: 'DITERIMA',
          note: 'Dana masuk mutasi rekening BCA valid',
          timestamp: payment.verificationTime!,
        },
      });

      await prisma.notificationDeliveryLog.create({
        data: {
          channel: 'WHATSAPP',
          recipient: admin.phone || '081234567890',
          paymentId: payment.id,
          status: 'SIMULATED',
          providerMessageId: `sim-${inv.id}`,
          errorMessage: 'Meta WhatsApp API belum dikonfigurasi (Mode Simulasi Demo Aktif).',
          sentAt: m.date,
        },
      });
    }
  }

  // 5. Current Month: Oktober 2026 (Varied statuses)
  // Anisa: LUNAS in October (verified)
  invCount++;
  const invAnisaOct = await prisma.invoice.create({
    data: {
      invoiceCode: `INV-202610-00${invCount}`,
      tenantId: anisa.id,
      roomId: anisa.roomId,
      period: 'Oktober 2026',
      amount: anisa.room.price,
      dueDate: new Date('2026-10-10'),
      status: 'LUNAS',
      createdAt: new Date('2026-10-01'),
    },
  });

  const payAnisaOct = await prisma.payment.create({
    data: {
      invoiceId: invAnisaOct.id,
      amount: anisa.room.price,
      proofFileUrl: 'receipts/demo-receipt.png',
      proofOriginalName: 'transfer_mandiri_anisa.png',
      proofMimeType: 'image/png',
      proofFileSize: 154200,
      status: 'DITERIMA',
      uploadTime: new Date('2026-10-08T09:30:00Z'),
      verificationTime: new Date('2026-10-08T10:15:00Z'),
      verifiedByUserId: admin.id,
      receiptNumber: `KWT-202610-00${invCount}`,
    },
  });

  await prisma.paymentVerificationLog.create({
    data: {
      paymentId: payAnisaOct.id,
      adminId: admin.id,
      previousStatus: 'MENUNGGU_VERIFIKASI',
      newStatus: 'DITERIMA',
      note: 'Pembayaran VIP Kamar C301 lunas diverifikasi',
      timestamp: payAnisaOct.verificationTime!,
    },
  });

  // Budi: MENUNGGU_VERIFIKASI (Needs Admin verification in presentation demo!)
  invCount++;
  const invBudiOct = await prisma.invoice.create({
    data: {
      invoiceCode: `INV-202610-00${invCount}`,
      tenantId: budi.id,
      roomId: budi.roomId,
      period: 'Oktober 2026',
      amount: budi.room.price,
      dueDate: new Date('2026-10-25'),
      status: 'MENUNGGU_VERIFIKASI',
      createdAt: new Date('2026-10-01'),
    },
  });

  const payBudiOct = await prisma.payment.create({
    data: {
      invoiceId: invBudiOct.id,
      amount: budi.room.price,
      proofFileUrl: 'receipts/demo-receipt.png',
      proofOriginalName: 'bukti_transfer_budi_okt.png',
      proofMimeType: 'image/png',
      proofFileSize: 204800,
      status: 'MENUNGGU_VERIFIKASI',
      uploadTime: new Date('2026-10-26T14:15:00Z'),
    },
  });

  await prisma.notificationDeliveryLog.create({
    data: {
      channel: 'WHATSAPP',
      recipient: admin.phone || '081234567890',
      paymentId: payBudiOct.id,
      status: 'SIMULATED',
      providerMessageId: `sim-wa-budi-oct`,
      errorMessage: 'Meta WhatsApp API belum dikonfigurasi (Mode Simulasi Demo Aktif).',
      sentAt: new Date('2026-10-26T14:15:00Z'),
    },
  });

  // Dimas: DITOLAK (Demonstrating rejected verification with reason)
  invCount++;
  const invDimasOct = await prisma.invoice.create({
    data: {
      invoiceCode: `INV-202610-00${invCount}`,
      tenantId: dimas.id,
      roomId: dimas.roomId,
      period: 'Oktober 2026',
      amount: dimas.room.price,
      dueDate: new Date('2026-10-15'),
      status: 'DITOLAK',
      createdAt: new Date('2026-10-01'),
    },
  });

  const payDimasOct = await prisma.payment.create({
    data: {
      invoiceId: invDimasOct.id,
      amount: dimas.room.price,
      proofFileUrl: 'receipts/demo-receipt.png',
      proofOriginalName: 'foto_struk_buram.png',
      proofMimeType: 'image/png',
      proofFileSize: 98000,
      status: 'DITOLAK',
      uploadTime: new Date('2026-10-14T11:00:00Z'),
      verificationTime: new Date('2026-10-14T13:30:00Z'),
      verifiedByUserId: admin.id,
      rejectionReason: 'Foto bukti transfer terpotong, nominal dan nomor rekening tujuan tidak terlihat jelas.',
    },
  });

  await prisma.paymentVerificationLog.create({
    data: {
      paymentId: payDimasOct.id,
      adminId: admin.id,
      previousStatus: 'MENUNGGU_VERIFIKASI',
      newStatus: 'DITOLAK',
      reason: 'Foto bukti transfer terpotong, nominal dan nomor rekening tujuan tidak terlihat jelas.',
      timestamp: payDimasOct.verificationTime!,
    },
  });

  // Siti: TERLAMBAT (Overdue unpaid invoice)
  invCount++;
  await prisma.invoice.create({
    data: {
      invoiceCode: `INV-202610-00${invCount}`,
      tenantId: siti.id,
      roomId: siti.roomId,
      period: 'Oktober 2026',
      amount: siti.room.price,
      dueDate: new Date('2026-10-12'), // past due date!
      status: 'TERLAMBAT',
      createdAt: new Date('2026-10-01'),
    },
  });

  // Siti: BELUM_BAYAR (Upcoming November invoice for testing upload)
  invCount++;
  await prisma.invoice.create({
    data: {
      invoiceCode: `INV-202611-00${invCount}`,
      tenantId: siti.id,
      roomId: siti.roomId,
      period: 'November 2026',
      amount: siti.room.price,
      dueDate: new Date('2026-11-10'),
      status: 'BELUM_BAYAR',
      createdAt: new Date('2026-10-25'),
    },
  });

  console.log('✓ Realistic invoices and payment verification logs created.');

  // 6. Create Damage Reports
  const report1 = await prisma.damageReport.create({
    data: {
      tenantId: budi.id,
      roomId: budi.roomId,
      category: 'AC',
      title: 'AC Kamar A101 Kurang Dingin dan Meneteskan Air',
      description: 'Sejak 2 hari lalu AC unit indoor mengeluarkan suara mendesis dan ada tetesan air di lantai.',
      photoUrl: 'damage/demo-damage.png',
      status: 'DIPROSES',
      reportedAt: new Date('2026-10-24T08:00:00Z'),
    },
  });

  await prisma.damageReportUpdate.create({
    data: {
      damageReportId: report1.id,
      adminId: admin.id,
      previousStatus: 'BARU',
      newStatus: 'DIPROSES',
      adminNotes: 'Teknisi service cuci AC telah dijadwalkan hadir Kamis pukul 10:00 WIB.',
      timestamp: new Date('2026-10-24T10:30:00Z'),
    },
  });

  const report2 = await prisma.damageReport.create({
    data: {
      tenantId: dimas.id,
      roomId: dimas.roomId,
      category: 'AIR_PLUMBING',
      title: 'Kran Shower Bocor di Kamar Mandi Dalam',
      description: 'Kran pengatur air panas menetes terus menerus walaupun sudah diputar rapat.',
      photoUrl: 'damage/demo-damage.png',
      status: 'SELESAI',
      reportedAt: new Date('2026-10-18T14:20:00Z'),
    },
  });

  await prisma.damageReportUpdate.create({
    data: {
      damageReportId: report2.id,
      adminId: admin.id,
      previousStatus: 'DIPROSES',
      newStatus: 'SELESAI',
      adminNotes: 'Seal karet dan cartridge kran sudah diganti baru oleh tukang pemeliharaan.',
      timestamp: new Date('2026-10-19T11:00:00Z'),
    },
  });

  await prisma.damageReport.create({
    data: {
      tenantId: anisa.id,
      roomId: anisa.roomId,
      category: 'INTERNET',
      title: 'Koneksi WiFi Lantai 3 Tidak Stabil di Area Balkon',
      description: 'Sinyal WiFi sering putus saat malam hari di area balkon kamar C301.',
      status: 'BARU',
      reportedAt: new Date('2026-10-27T16:00:00Z'),
    },
  });
  console.log('✓ Damage reports created.');

  // 7. Create Internal Dashboard Notifications
  await prisma.notification.createMany({
    data: [
      {
        role: 'ADMIN',
        type: 'PAYMENT_NEW',
        title: 'Bukti Pembayaran Baru Menunggu Verifikasi',
        message: 'Budi Santoso telah mengunggah bukti pembayaran untuk tagihan INV-202610 (Kamar A101) sebesar Rp 1.200.000.',
        link: '/admin/payments',
        isRead: false,
        createdAt: new Date('2026-10-26T14:15:00Z'),
      },
      {
        role: 'ADMIN',
        type: 'DAMAGE_REPORT_NEW',
        title: 'Laporan Kerusakan Baru',
        message: 'Anisa Putri Maharani melaporkan kendala INTERNET di kamar C301.',
        link: '/admin/damage-reports',
        isRead: false,
        createdAt: new Date('2026-10-27T16:00:00Z'),
      },
      {
        userId: budi.userId,
        role: 'TENANT',
        type: 'DAMAGE_REPORT_UPDATED',
        title: 'Laporan AC Kamar Diproses',
        message: 'Teknisi service cuci AC telah dijadwalkan hadir Kamis pukul 10:00 WIB.',
        link: '/tenant/damage-reports',
        isRead: false,
        createdAt: new Date('2026-10-24T10:30:00Z'),
      },
      {
        userId: dimas.userId,
        role: 'TENANT',
        type: 'PAYMENT_REJECTED',
        title: 'Bukti Pembayaran Ditolak',
        message: 'Bukti transfer Oktober ditolak: Foto buram dan terpotong. Silakan upload ulang.',
        link: '/tenant/invoices',
        isRead: false,
        createdAt: new Date('2026-10-14T13:30:00Z'),
      },
    ],
  });
  console.log('✓ Dashboard notifications created.');

  console.log('🎉 Seeding successfully completed!');
}

main()
  .catch((e) => {
    console.error('Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
