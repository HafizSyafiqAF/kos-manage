const BASE_URL = '/api';

export function getAuthToken(): string | null {
  return localStorage.getItem('kosmanage_token');
}

export function setAuthToken(token: string) {
  localStorage.setItem('kosmanage_token', token);
}

export function removeAuthToken() {
  localStorage.removeItem('kosmanage_token');
}

function toQueryString(params?: Record<string, any>): string {
  if (!params) return '';
  const searchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue;
    searchParams.set(key, String(value));
  }
  const qs = searchParams.toString();
  return qs ? `?${qs}` : '';
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getAuthToken();
  const headers = new Headers(options.headers || {});

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  if (!(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const contentType = response.headers.get('content-type');
  if (
    contentType &&
    (contentType.includes('text/csv') || contentType.includes('application/octet-stream'))
  ) {
    return (await response.blob()) as unknown as T;
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (
      response.status === 401 &&
      !endpoint.includes('/auth/login') &&
      !endpoint.includes('/auth/register')
    ) {
      removeAuthToken();
      window.location.href = '/login';
    }
    throw new Error(data.message || `Request failed with status ${response.status}`);
  }

  return data.data !== undefined ? data.data : data;
}

export const api = {
  // Auth
  login: (credentials: { email: string; password: string }) =>
    request<{ token: string; user: any }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    }),
  register: (payload: {
    name: string;
    email: string;
    phone: string;
    password: string;
    emergencyContact?: string;
    idCardNumber?: string;
  }) =>
    request<{ token: string; user: any }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getMe: () => request<any>('/auth/me'),
  updateProfile: (payload: {
    name: string;
    phone: string;
    emergencyContact?: string | null;
  }) =>
    request<any>('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  changePassword: (payload: { currentPassword: string; newPassword: string }) =>
    request<{ updated: boolean }>('/auth/password', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  // Rooms
  getRooms: (params?: Record<string, any>) =>
    request<any>(`/rooms${toQueryString(params)}`),
  getRoomById: (id: string) => request<any>(`/rooms/${id}`),
  createRoom: (data: FormData | Record<string, any>) =>
    request<any>('/rooms', {
      method: 'POST',
      body: data instanceof FormData ? data : JSON.stringify(data),
    }),
  updateRoom: (id: string, data: FormData | Record<string, any>) =>
    request<any>(`/rooms/${id}`, {
      method: 'PUT',
      body: data instanceof FormData ? data : JSON.stringify(data),
    }),
  deleteRoom: (id: string) => request<any>(`/rooms/${id}`, { method: 'DELETE' }),

  // Bookings (Pengajuan Sewa & Pindah Kamar)
  createBooking: (data: {
    roomId: string;
    applicantName?: string;
    applicantEmail?: string;
    applicantPhone?: string;
    plannedMoveInDate: string;
    durationMonths?: number;
    notes?: string;
  }) =>
    request<any>('/bookings', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  getBookings: (params?: Record<string, any>) =>
    request<any>(`/bookings${toQueryString(params)}`),
  cancelBooking: (id: string) =>
    request<any>(`/bookings/${id}/cancel`, { method: 'POST' }),
  reviewBooking: (
    id: string,
    data: {
      action: 'APPROVE' | 'REJECT';
      rejectionReason?: string;
      adminNotes?: string;
      generateInitialInvoice?: boolean;
    }
  ) =>
    request<any>(`/bookings/${id}/review`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // Tenants
  getTenants: (params?: Record<string, any>) =>
    request<any>(`/tenants${toQueryString(params)}`),
  getTenantById: (id: string) => request<any>(`/tenants/${id}`),
  createTenant: (data: any) =>
    request<any>('/tenants', { method: 'POST', body: JSON.stringify(data) }),
  updateTenant: (id: string, data: any) =>
    request<any>(`/tenants/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

  // Invoices
  getInvoices: (params?: Record<string, any>) =>
    request<any>(`/invoices${toQueryString(params)}`),
  getInvoiceById: (id: string) => request<any>(`/invoices/${id}`),
  createInvoice: (data: any) =>
    request<any>('/invoices', { method: 'POST', body: JSON.stringify(data) }),
  updateInvoice: (id: string, data: any) =>
    request<any>(`/invoices/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

  // Payments
  uploadPaymentProof: (formData: FormData) =>
    request<any>('/payments/upload', {
      method: 'POST',
      body: formData,
    }),
  getPendingPayments: (params?: Record<string, any>) =>
    request<any>(`/payments/pending${toQueryString(params)}`),
  getAllPayments: (params?: Record<string, any>) =>
    request<any>(`/payments${toQueryString(params)}`),
  verifyPayment: (
    paymentId: string,
    data: { action: 'APPROVE' | 'REJECT'; rejectionReason?: string; note?: string }
  ) =>
    request<any>(`/payments/${paymentId}/verify`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  retryWhatsApp: (logId: string) =>
    request<any>(`/payments/retry-whatsapp/${logId}`, { method: 'POST' }),

  // Damage Reports
  createDamageReport: (formData: FormData) =>
    request<any>('/damage-reports', {
      method: 'POST',
      body: formData,
    }),
  getDamageReports: (params?: Record<string, any>) =>
    request<any>(`/damage-reports${toQueryString(params)}`),
  updateDamageStatus: (id: string, data: { status: string; adminNotes?: string }) =>
    request<any>(`/damage-reports/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  // Notifications
  getNotifications: (params?: Record<string, any>) =>
    request<{ items: any[]; unreadCount: number }>(
      `/notifications${toQueryString(params)}`
    ),
  markNotificationRead: (id: string) =>
    request<any>(`/notifications/${id}/read`, { method: 'PUT' }),
  markAllNotificationsRead: () =>
    request<any>('/notifications/read-all', { method: 'PUT' }),

  // Reports
  getDashboardStats: () => request<any>('/reports/dashboard'),
  getRevenueReport: (params?: Record<string, any>) =>
    request<any>(`/reports/revenue${toQueryString(params)}`),
  exportRevenueCsv: (params?: Record<string, any>) =>
    request<Blob>(`/reports/revenue/export-csv${toQueryString(params)}`),

  // Health
  getHealth: () => request<any>('/health'),

  // Scheduler
  triggerScheduler: () => request<any>('/scheduler/run-now', { method: 'POST' }),
  getSchedulerLogs: () => request<any>('/scheduler/logs'),
};
