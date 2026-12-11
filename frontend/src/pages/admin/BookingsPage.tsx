import React, { useState, useEffect } from 'react';
import {
  Search,
  Phone,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowRight,
  UserPlus,
  Copy,
  Check,
  Repeat,
  Eye,
} from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { StatusBadge } from '../../components/StatusBadge';
import { EmptyState } from '../../components/EmptyState';
import { Modal } from '../../components/Modal';
import { Pagination } from '../../components/Pagination';
import { formatIDR } from '../../utils/roomMedia';
import {
  calculateLeaseEndDate,
  formatLeaseDateLong,
  formatLeaseDateShort,
} from '../../utils/leaseDate';
import { BookingRequest } from '../../types';

function formatWaPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  if (digits.startsWith('62')) return digits;
  return digits;
}

function buildDirectWaUrl(phone: string, message: string): string {
  return `https://wa.me/${formatWaPhone(phone)}?text=${encodeURIComponent(message)}`;
}

export const BookingsPage: React.FC = () => {
  const [bookings, setBookings] = useState<BookingRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [pendingCount, setPendingCount] = useState(0);

  const [selected, setSelected] = useState<BookingRequest | null>(null);
  const [generateInitialInvoice, setGenerateInitialInvoice] = useState(true);
  const [adminNotes, setAdminNotes] = useState('');
  const [showRejectBox, setShowRejectBox] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [approvalResult, setApprovalResult] = useState<{
    booking: BookingRequest;
    invoice: { invoiceCode: string; amount: number; period: string } | null;
    createdAccountInfo: { email: string; defaultPassword: string } | null;
  } | null>(null);
  const [copiedCred, setCopiedCred] = useState(false);

  const { success, error } = useToast();

  const loadBookings = async () => {
    try {
      setLoading(true);
      const res = await api.getBookings({
        status: statusFilter,
        search,
        page,
        limit: 12,
      });
      setBookings(res.items || []);
      setTotalPages(res.totalPages || 1);
      setTotal(res.total || 0);
      setPendingCount(res.pendingCount || 0);
    } catch (err: any) {
      error(err.message || 'Gagal memuat daftar pengajuan sewa.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setPage(1);
  }, [statusFilter, search]);

  useEffect(() => {
    loadBookings();
  }, [statusFilter, search, page]);

  const openDetail = (item: BookingRequest) => {
    setSelected(item);
    setGenerateInitialInvoice(true);
    setAdminNotes(item.adminNotes || '');
    setShowRejectBox(false);
    setRejectionReason('');
    setApprovalResult(null);
    setCopiedCred(false);
  };

  const closeModal = () => {
    setSelected(null);
    setApprovalResult(null);
  };

  const handleApprove = async () => {
    if (!selected) return;
    setSubmitting(true);
    try {
      const res = await api.reviewBooking(selected.id, {
        action: 'APPROVE',
        adminNotes: adminNotes.trim() || undefined,
        generateInitialInvoice,
      });
      success(
        `Pengajuan ${selected.bookingCode} disetujui. Kamar ${selected.room.roomNumber} kini berstatus Terisi.`
      );
      await loadBookings();

      // Keep modal open on approval when a new guest account or invoice was generated so Admin can share details cleanly
      if (res.createdAccountInfo || res.invoice) {
        setApprovalResult({
          booking: res.booking,
          invoice: res.invoice || null,
          createdAccountInfo: res.createdAccountInfo || null,
        });
      } else {
        closeModal();
      }
    } catch (err: any) {
      error(err.message || 'Gagal menyetujui pengajuan sewa.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    if (!rejectionReason.trim()) {
      error('Mohon cantumkan alasan penolakan.');
      return;
    }

    setSubmitting(true);
    try {
      await api.reviewBooking(selected.id, {
        action: 'REJECT',
        rejectionReason: rejectionReason.trim(),
        adminNotes: adminNotes.trim() || undefined,
      });
      success(`Pengajuan ${selected.bookingCode} telah ditolak.`);
      closeModal();
      await loadBookings();
    } catch (err: any) {
      error(err.message || 'Gagal menolak pengajuan sewa.');
    } finally {
      setSubmitting(false);
    }
  };

  const copyCredentials = async () => {
    if (!approvalResult?.createdAccountInfo) return;
    const text = `Akun Portal KosManage\nEmail: ${approvalResult.createdAccountInfo.email}\nKata Sandi Awal: ${approvalResult.createdAccountInfo.defaultPassword}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCred(true);
      setTimeout(() => setCopiedCred(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const filterTabs = [
    { key: 'ALL', label: 'Semua' },
    {
      key: 'MENUNGGU_PERSETUJUAN',
      label: `Menunggu${pendingCount > 0 ? ` (${pendingCount})` : ''}`,
    },
    { key: 'DISETUJUI', label: 'Disetujui' },
    { key: 'DITOLAK', label: 'Ditolak' },
    { key: 'DIBATALKAN', label: 'Dibatalkan' },
  ];

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-[22px] font-bold text-ink tracking-tight">
            Pengajuan sewa & pindah kamar
          </h2>
          <p className="text-xs sm:text-[13px] text-ink-muted mt-1">
            Tinjau permohonan dari katalog publik dan portal penghuni, lalu alokasikan kamar dalam
            satu klik.
          </p>
        </div>

        {pendingCount > 0 && (
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-ochre-soft border border-ochre-border text-xs font-semibold text-ochre self-start sm:self-auto">
            <Clock className="w-4 h-4 shrink-0" strokeWidth={1.8} />
            <span>{pendingCount} pengajuan menunggu persetujuan</span>
          </div>
        )}
      </div>

      {/* Filter Tabs & Search Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
          {filterTabs.map((tab) => {
            const active = statusFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={`px-3.5 py-2 rounded-[10px] text-xs font-semibold whitespace-nowrap transition-all border ${
                  active
                    ? 'bg-accent-soft text-accent border-accent-border'
                    : 'bg-ivory text-ink-secondary border-hairline hover:bg-hoverbg'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search
            className="w-4 h-4 text-ink-faint absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            strokeWidth={1.6}
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari kode, nama, atau nomor kamar..."
            className="input-field pl-9 py-2 text-xs"
          />
        </div>
      </div>

      {/* Table Surface */}
      <div className="surface-card overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            {[...Array(4)].map((_, idx) => (
              <div key={idx} className="h-14 w-full rounded-xl skeleton-warm" />
            ))}
          </div>
        ) : bookings.length === 0 ? (
          <div className="p-8">
            <EmptyState
              title="Belum ada pengajuan sewa"
              description={
                statusFilter !== 'ALL' || search
                  ? 'Tidak ditemukan pengajuan yang cocok dengan filter saat ini.'
                  : 'Pengajuan kamar baru dari katalog publik maupun permintaan pindah kamar dari penghuni akan tampil di sini.'
              }
              actionLabel={statusFilter !== 'ALL' || search ? 'Reset Filter' : undefined}
              onAction={
                statusFilter !== 'ALL' || search
                  ? () => {
                      setStatusFilter('ALL');
                      setSearch('');
                    }
                  : undefined
              }
            />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-hairline bg-linen/70 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                    <th className="py-3.5 px-5">Kode & Jenis</th>
                    <th className="py-3.5 px-4">Pemohon</th>
                    <th className="py-3.5 px-4">Unit Kamar</th>
                    <th className="py-3.5 px-4">Periode Sewa</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand text-xs">
                  {bookings.map((b) => (
                    <tr key={b.id} className="hover:bg-hoverbg/60 transition-colors">
                      <td className="py-3.5 px-5 align-middle">
                        <span className="font-mono font-bold text-ink block">{b.bookingCode}</span>
                        <span className="inline-flex items-center gap-1 mt-1 text-[11px] font-medium text-ink-muted">
                          {b.requestType === 'PINDAH_KAMAR' ? (
                            <>
                              <Repeat className="w-3 h-3 text-accent" strokeWidth={1.8} />
                              Pindah Kamar
                            </>
                          ) : b.tenantId ? (
                            'Penghuni Lama'
                          ) : (
                            <>
                              <UserPlus className="w-3 h-3 text-sage" strokeWidth={1.8} />
                              Calon Penghuni Baru
                            </>
                          )}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 align-middle">
                        <span className="font-semibold text-ink block">{b.applicantName}</span>
                        <span className="text-[11.5px] text-ink-muted block">{b.applicantEmail}</span>
                        <span className="font-mono text-[11px] text-ink-muted">{b.applicantPhone}</span>
                      </td>

                      <td className="py-3.5 px-4 align-middle">
                        <div className="flex items-center gap-1.5 font-mono font-semibold text-ink">
                          {b.requestType === 'PINDAH_KAMAR' && b.tenant?.room?.roomNumber && (
                            <>
                              <span className="text-ink-muted">{b.tenant.room.roomNumber}</span>
                              <ArrowRight className="w-3 h-3 text-accent" strokeWidth={2} />
                            </>
                          )}
                          <span>Kamar {b.room.roomNumber}</span>
                        </div>
                        <span className="text-[11.5px] text-ink-muted block">
                          {b.room.type} &middot;{' '}
                          <span className="font-mono tabular-num">
                            {formatIDR(b.room.price)}/bln
                          </span>
                        </span>
                      </td>

                      <td className="py-3.5 px-4 align-middle">
                        <span className="font-mono text-ink block">
                          {formatLeaseDateShort(b.plannedMoveInDate)} &mdash;{' '}
                          {formatLeaseDateShort(
                            b.plannedEndDate ||
                              calculateLeaseEndDate(b.plannedMoveInDate, b.durationMonths)
                          )}
                        </span>
                        <span className="text-[11px] text-ink-muted">
                          Durasi {b.durationMonths} bulan
                        </span>
                      </td>

                      <td className="py-3.5 px-4 align-middle">
                        <StatusBadge status={b.status} />
                      </td>

                      <td className="py-3.5 px-5 align-middle text-right">
                        <button
                          type="button"
                          onClick={() => openDetail(b)}
                          className={
                            b.status === 'MENUNGGU_PERSETUJUAN'
                              ? 'btn-primary text-xs px-3.5 py-1.5'
                              : 'btn-secondary text-xs px-3 py-1.5'
                          }
                        >
                          {b.status === 'MENUNGGU_PERSETUJUAN' ? (
                            'Tinjau'
                          ) : (
                            <>
                              <Eye className="w-3.5 h-3.5 text-ink-muted" strokeWidth={1.7} />
                              Detail
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <Pagination
              page={page}
              totalPages={totalPages}
              total={total}
              itemLabel="pengajuan"
              onPageChange={setPage}
            />
          </>
        )}
      </div>

      {/* Review / Detail Modal */}
      <Modal
        isOpen={Boolean(selected)}
        onClose={closeModal}
        title={
          approvalResult
            ? 'Pengajuan Disetujui'
            : selected
              ? `Tinjau Pengajuan ${selected.bookingCode}`
              : 'Detail Pengajuan'
        }
        maxWidth="lg"
      >
        {approvalResult ? (
          <div className="space-y-5">
            <div className="p-4 rounded-xl bg-sage-soft border border-sage-border flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-sage shrink-0 mt-0.5" strokeWidth={1.8} />
              <div className="text-xs leading-relaxed">
                <p className="font-bold text-ink text-sm">
                  Kamar {approvalResult.booking.room.roomNumber} berhasil dialokasikan
                </p>
                <p className="text-ink-secondary mt-0.5">
                  Status kamar otomatis diperbarui ke <strong>Terisi</strong> dan penghuni{' '}
                  <strong>{approvalResult.booking.applicantName}</strong> aktif untuk masa sewa{' '}
                  <strong className="font-mono text-ink">
                    {formatLeaseDateShort(approvalResult.booking.plannedMoveInDate)} &ndash;{' '}
                    {formatLeaseDateShort(
                      approvalResult.booking.plannedEndDate ||
                        calculateLeaseEndDate(
                          approvalResult.booking.plannedMoveInDate,
                          approvalResult.booking.durationMonths
                        )
                    )}
                  </strong>{' '}
                  ({approvalResult.booking.durationMonths} bulan).
                </p>
              </div>
            </div>

            {approvalResult.createdAccountInfo && (
              <div className="p-4 rounded-xl bg-linen border border-hairline space-y-2.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="eyebrow-mono text-ink-muted">AKUN PORTAL PENGHUNI BARU</span>
                  <button
                    type="button"
                    onClick={copyCredentials}
                    className="inline-flex items-center gap-1 font-semibold text-accent hover:text-accent-hover"
                  >
                    {copiedCred ? (
                      <>
                        <Check className="w-3.5 h-3.5" strokeWidth={2} />
                        Tersalin
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" strokeWidth={1.7} />
                        Salin Info Login
                      </>
                    )}
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  <div className="p-2.5 rounded-lg bg-ivory border border-hairline">
                    <span className="text-[11px] text-ink-muted block">Email Login</span>
                    <span className="font-mono font-semibold text-ink">
                      {approvalResult.createdAccountInfo.email}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-ivory border border-hairline">
                    <span className="text-[11px] text-ink-muted block">Kata Sandi Awal</span>
                    <span className="font-mono font-semibold text-ink">
                      {approvalResult.createdAccountInfo.defaultPassword}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {approvalResult.invoice && (
              <div className="p-3.5 rounded-xl bg-canvas border border-hairline flex items-center justify-between gap-3 text-xs">
                <div>
                  <span className="text-ink-muted block">Tagihan awal diterbitkan otomatis</span>
                  <span className="font-mono font-bold text-ink">
                    {approvalResult.invoice.invoiceCode} &middot; {approvalResult.invoice.period}
                  </span>
                </div>
                <span className="font-mono tabular-num font-bold text-ink">
                  {formatIDR(approvalResult.invoice.amount)}
                </span>
              </div>
            )}

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-2 border-t border-sand">
              <a
                href={buildDirectWaUrl(
                  approvalResult.booking.applicantPhone,
                  `Halo ${approvalResult.booking.applicantName}, pengajuan sewa Kamar ${approvalResult.booking.room.roomNumber} (${approvalResult.booking.bookingCode}) di KosManage telah DISETUJUI.${
                    approvalResult.createdAccountInfo
                      ? ` Anda dapat masuk ke Portal Penghuni menggunakan Email: ${approvalResult.createdAccountInfo.email} | Sandi: ${approvalResult.createdAccountInfo.defaultPassword}.`
                      : ''
                  }${
                    approvalResult.invoice
                      ? ` Tagihan awal ${approvalResult.invoice.invoiceCode} sebesar ${formatIDR(
                          approvalResult.invoice.amount
                        )} sudah tersedia di portal.`
                      : ''
                  }`
                )}
                target="_blank"
                rel="noreferrer"
                className="btn-primary flex-1 text-xs py-2.5"
              >
                <Phone className="w-3.5 h-3.5" strokeWidth={1.8} />
                Kirim Konfirmasi ke WhatsApp Pemohon
              </a>
              <button
                type="button"
                onClick={closeModal}
                className="btn-secondary text-xs px-4 py-2.5"
              >
                Selesai
              </button>
            </div>
          </div>
        ) : (
          selected && (
            <div className="space-y-5">
              {/* Top Status & Target Room Summary */}
              <div className="p-4 rounded-xl bg-linen border border-hairline flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-ink">
                      {selected.bookingCode}
                    </span>
                    <StatusBadge status={selected.status} />
                  </div>
                  <p className="text-sm font-bold text-ink mt-1.5">
                    {selected.requestType === 'PINDAH_KAMAR' && selected.tenant?.room?.roomNumber
                      ? `Pindah: Kamar ${selected.tenant.room.roomNumber} → Kamar ${selected.room.roomNumber}`
                      : `Kamar ${selected.room.roomNumber} · ${selected.room.type}`}
                  </p>
                  <p className="text-xs text-ink-muted mt-0.5">
                    Tarif:{' '}
                    <span className="font-mono tabular-num font-semibold text-ink">
                      {formatIDR(selected.room.price)} / bulan
                    </span>{' '}
                    &middot; Status unit saat ini:{' '}
                    <span className="font-semibold text-ink">{selected.room.status}</span>
                  </p>
                </div>

                <a
                  href={buildDirectWaUrl(
                    selected.applicantPhone,
                    `Halo ${selected.applicantName}, ini dari Pengelola KosManage terkait pengajuan ${selected.bookingCode} untuk Kamar ${selected.room.roomNumber}.`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-secondary text-xs px-3 py-2 shrink-0 self-start sm:self-center"
                >
                  <Phone className="w-3.5 h-3.5 text-ink-muted" strokeWidth={1.7} />
                  Hubungi via WA
                </a>
              </div>

              {/* Applicant Details Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-canvas border border-hairline">
                  <span className="text-ink-muted block">Pemohon</span>
                  <span className="font-semibold text-ink block mt-0.5">
                    {selected.applicantName}
                  </span>
                  <span className="text-[11px] text-ink-muted">
                    {selected.tenantId ? 'Akun penghuni terdaftar' : 'Calon penghuni baru (tamu)'}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-canvas border border-hairline">
                  <span className="text-ink-muted block">Kontak</span>
                  <span className="font-mono text-ink block mt-0.5">{selected.applicantPhone}</span>
                  <span className="text-[11px] text-ink-muted truncate block">
                    {selected.applicantEmail}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-canvas border border-hairline">
                  <span className="text-ink-muted block">Rencana Masuk</span>
                  <span className="font-mono font-semibold text-ink block mt-0.5">
                    {formatLeaseDateLong(selected.plannedMoveInDate)}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-canvas border border-hairline">
                  <span className="text-ink-muted block">
                    Sampai Tanggal ({selected.durationMonths} Bulan)
                  </span>
                  <span className="font-mono font-semibold text-ink block mt-0.5">
                    {formatLeaseDateLong(
                      selected.plannedEndDate ||
                        calculateLeaseEndDate(selected.plannedMoveInDate, selected.durationMonths)
                    )}
                  </span>
                </div>
              </div>

              {selected.notes && (
                <div className="p-3.5 rounded-xl bg-canvas border border-hairline text-xs">
                  <span className="text-ink-muted font-medium block mb-1">Catatan Pemohon</span>
                  <p className="text-ink-secondary leading-relaxed">{selected.notes}</p>
                </div>
              )}

              {/* Processed Read-Only Feedback */}
              {selected.status !== 'MENUNGGU_PERSETUJUAN' ? (
                <div className="space-y-3 pt-2 border-t border-sand text-xs">
                  {selected.rejectionReason && (
                    <div className="p-3.5 rounded-xl bg-crimson-soft border border-crimson-border text-crimson">
                      <span className="font-bold block mb-0.5">Alasan Penolakan</span>
                      <p>{selected.rejectionReason}</p>
                    </div>
                  )}
                  {selected.adminNotes && (
                    <div className="p-3.5 rounded-xl bg-linen border border-hairline text-ink-secondary">
                      <span className="font-bold text-ink block mb-0.5">Catatan Pengelola</span>
                      <p>{selected.adminNotes}</p>
                    </div>
                  )}
                  {selected.reviewedAt && (
                    <p className="text-[11.5px] text-ink-muted">
                      Diproses pada{' '}
                      <span className="font-mono text-ink">
                        {new Date(selected.reviewedAt).toLocaleString('id-ID')}
                      </span>
                      {selected.reviewedByUser?.name ? ` oleh ${selected.reviewedByUser.name}` : ''}
                    </p>
                  )}
                  <div className="flex justify-end pt-2">
                    <button
                      type="button"
                      onClick={closeModal}
                      className="btn-secondary text-xs px-4 py-2"
                    >
                      Tutup
                    </button>
                  </div>
                </div>
              ) : (
                /* Pending Review Controls */
                <div className="space-y-4 pt-2 border-t border-sand">
                  <div>
                    <label htmlFor="admin-booking-notes" className="field-label">
                      Catatan Pengelola{' '}
                      <span className="text-ink-faint font-normal">(opsional)</span>
                    </label>
                    <input
                      id="admin-booking-notes"
                      type="text"
                      value={adminNotes}
                      onChange={(e) => setAdminNotes(e.target.value)}
                      placeholder="Misal: Kunci dapat diambil di pos pengelola mulai pukul 10:00 WIB"
                      className="input-field text-xs"
                    />
                  </div>

                  {!showRejectBox && (
                    <label className="flex items-start gap-2.5 p-3 rounded-xl bg-canvas border border-hairline cursor-pointer text-xs">
                      <input
                        type="checkbox"
                        checked={generateInitialInvoice}
                        onChange={(e) => setGenerateInitialInvoice(e.target.checked)}
                        className="mt-0.5 rounded border-hairline-strong accent-accent"
                      />
                      <span className="text-ink-secondary leading-relaxed">
                        <strong className="text-ink block">
                          Terbitkan tagihan sewa bulan pertama otomatis
                        </strong>
                        Sistem akan membuat tagihan sebesar{' '}
                        <span className="font-mono text-ink">
                          {formatIDR(selected.room.price)}
                        </span>{' '}
                        dengan jatuh tempo 3 hari agar penghuni dapat langsung mengunggah bukti
                        bayar.
                      </span>
                    </label>
                  )}

                  {showRejectBox ? (
                    <form onSubmit={handleReject} className="space-y-3">
                      <div>
                        <label htmlFor="booking-reject-reason" className="field-label text-crimson">
                          Alasan Penolakan <span className="text-crimson">*</span>
                        </label>
                        <textarea
                          id="booking-reject-reason"
                          rows={2}
                          value={rejectionReason}
                          onChange={(e) => setRejectionReason(e.target.value)}
                          placeholder="Contoh: Unit dijadwalkan renovasi atau tanggal masuk belum sesuai."
                          className="input-field text-xs resize-none"
                          required
                        />
                      </div>
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setShowRejectBox(false)}
                          disabled={submitting}
                          className="btn-secondary text-xs px-3.5 py-2"
                        >
                          Batal
                        </button>
                        <button
                          type="submit"
                          disabled={submitting}
                          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-ivory bg-crimson hover:bg-crimson/90 rounded-[10px] transition-all disabled:opacity-50"
                        >
                          <XCircle className="w-3.5 h-3.5" strokeWidth={1.8} />
                          {submitting ? 'Memproses...' : 'Konfirmasi Tolak'}
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 pt-1">
                      <button
                        type="button"
                        onClick={() => setShowRejectBox(true)}
                        disabled={submitting}
                        className="btn-secondary text-xs px-4 py-2.5 text-crimson hover:border-crimson/40"
                      >
                        <XCircle className="w-3.5 h-3.5" strokeWidth={1.7} />
                        Tolak Pengajuan
                      </button>

                      <button
                        type="button"
                        onClick={handleApprove}
                        disabled={submitting || selected.room.status !== 'TERSEDIA'}
                        className="btn-primary text-xs px-5 py-2.5"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.8} />
                        {submitting
                          ? 'Memproses Alokasi...'
                          : selected.requestType === 'PINDAH_KAMAR'
                            ? 'Setujui & Pindahkan Kamar'
                            : 'Setujui & Alokasikan Kamar'}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )
        )}
      </Modal>
    </div>
  );
};
