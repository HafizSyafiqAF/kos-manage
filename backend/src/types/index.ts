export enum UserRole {
  ADMIN = 'ADMIN',
  TENANT = 'TENANT',
}

export enum RoomStatus {
  TERSEDIA = 'TERSEDIA',
  TERISI = 'TERISI',
  DALAM_PERBAIKAN = 'DALAM_PERBAIKAN',
}

export enum TenantStatus {
  AKTIF = 'AKTIF',
  NONAKTIF = 'NONAKTIF',
}

export enum OccupancyStatus {
  AKTIF = 'AKTIF',
  SELESAI = 'SELESAI',
  DIBATALKAN = 'DIBATALKAN',
}

export enum InvoiceStatus {
  BELUM_BAYAR = 'BELUM_BAYAR',
  MENUNGGU_VERIFIKASI = 'MENUNGGU_VERIFIKASI',
  LUNAS = 'LUNAS',
  TERLAMBAT = 'TERLAMBAT',
  DITOLAK = 'DITOLAK',
}

export enum PaymentStatus {
  MENUNGGU_VERIFIKASI = 'MENUNGGU_VERIFIKASI',
  DITERIMA = 'DITERIMA',
  DITOLAK = 'DITOLAK',
}

export enum NotificationType {
  PAYMENT_NEW = 'PAYMENT_NEW',
  PAYMENT_VERIFIED = 'PAYMENT_VERIFIED',
  PAYMENT_REJECTED = 'PAYMENT_REJECTED',
  INVOICE_DUE = 'INVOICE_DUE',
  INVOICE_OVERDUE = 'INVOICE_OVERDUE',
  DAMAGE_REPORT_NEW = 'DAMAGE_REPORT_NEW',
  DAMAGE_REPORT_UPDATED = 'DAMAGE_REPORT_UPDATED',
  BOOKING_NEW = 'BOOKING_NEW',
  BOOKING_APPROVED = 'BOOKING_APPROVED',
  BOOKING_REJECTED = 'BOOKING_REJECTED',
}

export enum BookingRequestStatus {
  MENUNGGU_PERSETUJUAN = 'MENUNGGU_PERSETUJUAN',
  DISETUJUI = 'DISETUJUI',
  DITOLAK = 'DITOLAK',
  DIBATALKAN = 'DIBATALKAN',
}

export enum BookingRequestType {
  SEWA_BARU = 'SEWA_BARU',
  PINDAH_KAMAR = 'PINDAH_KAMAR',
}

export enum DeliveryStatus {
  PENDING = 'PENDING',
  SENT = 'SENT',
  FAILED = 'FAILED',
  SIMULATED = 'SIMULATED',
}

export enum DamageStatus {
  BARU = 'BARU',
  DIPROSES = 'DIPROSES',
  SELESAI = 'SELESAI',
  DITOLAK = 'DITOLAK',
}

export enum DamageCategory {
  AC = 'AC',
  KELISTRIKAN = 'KELISTRIKAN',
  AIR_PLUMBING = 'AIR_PLUMBING',
  MEBEL = 'MEBEL',
  INTERNET = 'INTERNET',
  LAINNYA = 'LAINNYA',
}

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  phone?: string | null;
  tenantId?: string | null;
  roomId?: string | null;
}
