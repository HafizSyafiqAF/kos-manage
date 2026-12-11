export type UserRole = 'ADMIN' | 'TENANT';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  phone?: string | null;
  avatar?: string | null;
  tenant?: {
    id: string;
    name: string;
    status?: TenantStatus;
    phone?: string;
    emergencyContact?: string | null;
    idCardNumber?: string | null;
    roomId?: string | null;
    roomNumber?: string | null;
    room?: Room | null;
    leaseStartDate?: string;
    leaseEndDate?: string | null;
  } | null;
}

export type RoomStatus = 'TERSEDIA' | 'TERISI' | 'DALAM_PERBAIKAN';

export interface RoomGalleryItem {
  url: string;
  label: string;
  caption?: string;
}

export interface Room {
  id: string;
  roomNumber: string;
  type: string;
  floor?: string | null;
  size?: string | null;
  price: number;
  status: RoomStatus;
  facilities: string;
  photoUrl?: string | null;
  gallery?: RoomGalleryItem[];
  description?: string | null;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
  tenants?: { id: string; name: string; phone: string; leaseStartDate: string }[];
}

export type TenantStatus = 'AKTIF' | 'NONAKTIF';

export interface Tenant {
  id: string;
  userId: string;
  roomId?: string | null;
  name: string;
  email: string;
  phone: string;
  emergencyContact?: string | null;
  idCardNumber?: string | null;
  status: TenantStatus;
  leaseStartDate: string;
  leaseEndDate?: string | null;
  createdAt: string;
  updatedAt: string;
  room?: Room | null;
  user?: { id: string; email: string; name: string; phone: string } | null;
  occupancies?: any[];
  invoices?: Invoice[];
  damageReports?: DamageReport[];
}

export type InvoiceStatus =
  | 'BELUM_BAYAR'
  | 'MENUNGGU_VERIFIKASI'
  | 'LUNAS'
  | 'TERLAMBAT'
  | 'DITOLAK';

export interface Invoice {
  id: string;
  invoiceCode: string;
  tenantId: string;
  roomId: string;
  period: string;
  amount: number;
  dueDate: string;
  description?: string | null;
  status: InvoiceStatus;
  createdAt: string;
  updatedAt: string;
  tenant: Tenant;
  room: Room;
  payments?: Payment[];
}

export type PaymentStatus = 'MENUNGGU_VERIFIKASI' | 'DITERIMA' | 'DITOLAK';

export interface Payment {
  id: string;
  invoiceId: string;
  amount: number;
  reportedPaymentDate: string;
  proofFileUrl: string;
  proofOriginalName: string;
  proofMimeType: string;
  proofFileSize: number;
  status: PaymentStatus;
  uploadTime: string;
  verificationTime?: string | null;
  verifiedByUserId?: string | null;
  rejectionReason?: string | null;
  receiptNumber?: string | null;
  createdAt: string;
  invoice: Invoice;
  verifiedByUser?: { id: string; name: string; email: string } | null;
  verificationLogs?: {
    id: string;
    adminId: string;
    previousStatus: string;
    newStatus: string;
    reason?: string | null;
    note?: string | null;
    timestamp: string;
  }[];
  deliveryLogs?: {
    id: string;
    channel: string;
    recipient: string;
    status: 'PENDING' | 'SENT' | 'FAILED' | 'SIMULATED';
    providerMessageId?: string | null;
    errorMessage?: string | null;
    retryCount: number;
    sentAt?: string | null;
  }[];
}

export type DamageCategory =
  | 'AC'
  | 'KELISTRIKAN'
  | 'AIR_PLUMBING'
  | 'MEBEL'
  | 'INTERNET'
  | 'LAINNYA';

export type DamageStatus = 'BARU' | 'DIPROSES' | 'SELESAI' | 'DITOLAK';

export interface DamageReport {
  id: string;
  tenantId: string;
  roomId: string;
  category: DamageCategory;
  title: string;
  description: string;
  photoUrl?: string | null;
  status: DamageStatus;
  reportedAt: string;
  tenant: Tenant;
  room: Room;
  updates?: {
    id: string;
    previousStatus: string;
    newStatus: string;
    adminNotes?: string | null;
    timestamp: string;
    admin?: { id: string; name: string };
  }[];
}

export interface NotificationItem {
  id: string;
  role: string;
  type: string;
  title: string;
  message: string;
  link?: string | null;
  isRead: boolean;
  createdAt: string;
}

export type BookingRequestStatus =
  | 'MENUNGGU_PERSETUJUAN'
  | 'DISETUJUI'
  | 'DITOLAK'
  | 'DIBATALKAN';

export type BookingRequestType = 'SEWA_BARU' | 'PINDAH_KAMAR';

export interface BookingRequest {
  id: string;
  bookingCode: string;
  roomId: string;
  tenantId?: string | null;
  requestType: BookingRequestType;
  applicantName: string;
  applicantEmail: string;
  applicantPhone: string;
  plannedMoveInDate: string;
  plannedEndDate?: string;
  durationMonths: number;
  notes?: string | null;
  status: BookingRequestStatus;
  reviewedByUserId?: string | null;
  reviewedAt?: string | null;
  adminNotes?: string | null;
  rejectionReason?: string | null;
  createdAt: string;
  updatedAt: string;
  room: {
    id: string;
    roomNumber: string;
    type: string;
    price: number;
    status: RoomStatus;
    facilities?: string;
  };
  tenant?: {
    id: string;
    name: string;
    status: TenantStatus;
    roomId?: string | null;
    room?: { id: string; roomNumber: string; type: string } | null;
  } | null;
  reviewedByUser?: {
    id: string;
    name: string;
    email: string;
  } | null;
}

export interface DashboardStats {
  totalRooms: number;
  occupiedRooms: number;
  availableRooms: number;
  repairRooms: number;
  activeTenants: number;
  unpaidInvoicesCount: number;
  pendingVerificationsCount: number;
  pendingBookingsCount: number;
  revenueThisMonth: number;
  monthlyRevenueData: { month: string; total: number }[];
  recentVerifications: Payment[];
  recentDamageReports: DamageReport[];
  recentBookings?: BookingRequest[];
}
