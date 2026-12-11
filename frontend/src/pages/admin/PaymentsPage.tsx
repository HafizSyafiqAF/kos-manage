import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Check,
  X,
  Search,
  ExternalLink,
  RotateCcw,
  FileText,
  ReceiptText,
} from 'lucide-react';
import { api, getAuthToken } from '../../services/api';
import { StatusBadge } from '../../components/StatusBadge';
import { Modal } from '../../components/Modal';
import { DigitalReceiptModal } from '../../components/DigitalReceiptModal';
import { EmptyState } from '../../components/EmptyState';
import { Pagination } from '../../components/Pagination';
import { useToast } from '../../context/ToastContext';
import { formatIDR } from '../../utils/roomMedia';
import { Payment } from '../../types';

export const PaymentsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'pending' | 'all'>('pending');
  const [search, setSearch] = useState(() => searchParams.get('search') || '');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  // Selected Payment for Split-View Inspection
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [selectedReceiptPayment, setSelectedReceiptPayment] = useState<Payment | null>(null);
  const [proofBlobUrl, setProofBlobUrl] = useState<string | null>(null);
  const [proofLoading, setProofLoading] = useState(false);
  const [proofUnavailable, setProofUnavailable] = useState(false);

  // Reject Modal
  const [rejectingPayment, setRejectingPayment] = useState<Payment | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const { success, error } = useToast();

  const loadPayments = async () => {
    try {
      setLoading(true);
      const data =
        tab === 'pending'
          ? await api.getPendingPayments({ search, page, limit: 10 })
          : await api.getAllPayments({ search, page, limit: 10 });
      const list: Payment[] = data.items || [];
      setPayments(list);
      setTotal(data.total || 0);
      setTotalPages(data.totalPages || 1);
      setSelectedPayment((prev) => {
        if (!list.length) return null;
        if (prev) {
          const updated = list.find((p) => p.id === prev.id);
          if (updated) return updated;
        }
        return list[0];
      });
    } catch (err: any) {
      error(err.message || 'Gagal memuat daftar pembayaran.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const querySearch = searchParams.get('search');
    if (querySearch !== null && querySearch !== search) {
      setSearch(querySearch);
      setPage(1);
    }
  }, [searchParams]);

  useEffect(() => {
    loadPayments();
  }, [tab, search, page]);

  useEffect(() => {
    let active = true;
    let createdUrl: string | null = null;

    const loadProof = async () => {
      if (!selectedPayment) {
        setProofBlobUrl(null);
        setProofUnavailable(false);
        return;
      }

      setProofLoading(true);
      setProofUnavailable(false);
      setProofBlobUrl(null);

      try {
        const token = getAuthToken();
        const res = await fetch(`/api/payments/receipt/${selectedPayment.id}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (!res.ok) throw new Error('Receipt file unavailable');
        const blob = await res.blob();
        createdUrl = URL.createObjectURL(blob);
        if (active) setProofBlobUrl(createdUrl);
      } catch {
        if (active) setProofUnavailable(true);
      } finally {
        if (active) setProofLoading(false);
      }
    };

    loadProof();

    return () => {
      active = false;
      if (createdUrl) URL.revokeObjectURL(createdUrl);
    };
  }, [selectedPayment?.id]);

  const handleApprove = async (payment: Payment) => {
    setActionLoading(true);
    try {
      await api.verifyPayment(payment.id, { action: 'APPROVE' });
      success(
        `Pembayaran ${payment.invoice.invoiceCode} berhasil disahkan lunas. Pendapatan telah diperbarui.`
      );
      loadPayments();
    } catch (err: any) {
      error(err.message || 'Gagal memverifikasi pembayaran.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectingPayment) return;
    if (!rejectionReason.trim()) {
      error('Alasan penolakan wajib diisi.');
      return;
    }

    setActionLoading(true);
    try {
      await api.verifyPayment(rejectingPayment.id, {
        action: 'REJECT',
        rejectionReason,
      });
      success(`Pembayaran ${rejectingPayment.invoice.invoiceCode} telah ditolak.`);
      setRejectingPayment(null);
      setRejectionReason('');
      loadPayments();
    } catch (err: any) {
      error(err.message || 'Gagal menolak pembayaran.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRetryWhatsApp = async (logId: string) => {
    try {
      await api.retryWhatsApp(logId);
      success('Permintaan kirim ulang notifikasi WhatsApp telah diproses.');
      loadPayments();
    } catch (err: any) {
      error(err.message || 'Gagal mengirim ulang notifikasi WhatsApp.');
    }
  };

  return (
    <div className="space-y-5 animate-fade-up">
      {/* Header & Segmented Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-[22px] font-bold text-ink tracking-tight">
            Verifikasi pembayaran & bukti transfer
          </h2>
          <p className="text-xs sm:text-[13px] text-ink-muted mt-1">
            Tinjau bukti transfer penghuni, sahkan pelunasan, dan pantau pengiriman notifikasi
            WhatsApp.
          </p>
        </div>

        <div className="inline-flex p-1 rounded-[10px] bg-ivory border border-hairline self-start sm:self-auto">
          <button
            type="button"
            onClick={() => {
              setTab('pending');
              setPage(1);
            }}
            className={`px-3.5 py-1.5 rounded-[7px] text-xs font-semibold transition-all ${
              tab === 'pending'
                ? 'bg-accent-soft text-accent'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            Menunggu Verifikasi
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('all');
              setPage(1);
            }}
            className={`px-3.5 py-1.5 rounded-[7px] text-xs font-semibold transition-all ${
              tab === 'all' ? 'bg-accent-soft text-accent' : 'text-ink-muted hover:text-ink'
            }`}
          >
            Semua Riwayat
          </button>
        </div>
      </div>

      {/* Main Split Operational Workspace */}
      {loading ? (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <div className="xl:col-span-7 h-96 rounded-2xl border border-hairline skeleton-warm" />
          <div className="xl:col-span-5 h-96 rounded-2xl border border-hairline skeleton-warm" />
        </div>
      ) : payments.length === 0 ? (
        <div className="space-y-4">
          <div className="surface-card p-3">
            <div className="relative max-w-md">
              <Search
                className="w-4 h-4 text-ink-faint absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={1.6}
              />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Cari kode tagihan, nama penghuni, atau kamar..."
                className="input-field pl-9 py-2 text-xs"
              />
            </div>
          </div>
          <EmptyState
            title={
              tab === 'pending'
                ? 'Tidak ada bukti transfer menunggu verifikasi'
                : 'Belum ada riwayat pembayaran'
            }
            description="Semua bukti pembayaran telah ditinjau atau belum ada unggahan bukti baru dari penghuni."
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left Queue Panel (7 cols) */}
          <div className="xl:col-span-7 surface-card overflow-hidden">
            <div className="p-3.5 border-b border-hairline bg-linen/40">
              <div className="relative">
                <Search
                  className="w-4 h-4 text-ink-faint absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  strokeWidth={1.6}
                />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Cari kode tagihan, nama penghuni, atau nomor kamar..."
                  className="input-field pl-9 py-2 text-xs"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-linen text-ink-muted border-b border-hairline">
                  <tr>
                    <th className="py-3 px-4 font-semibold">Penghuni & Kamar</th>
                    <th className="py-3 px-3 font-semibold">Tagihan</th>
                    <th className="py-3 px-3 font-semibold">Nominal</th>
                    <th className="py-3 px-3 font-semibold">Status & WA</th>
                    <th className="py-3 px-4 font-semibold text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand">
                  {payments.map((p) => {
                    const latestLog = p.deliveryLogs && p.deliveryLogs[0];
                    const isSelected = selectedPayment?.id === p.id;
                    return (
                      <tr
                        key={p.id}
                        onClick={() => setSelectedPayment(p)}
                        className={`cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-accent-soft/45'
                            : 'hover:bg-hoverbg'
                        }`}
                      >
                        <td
                          className={`py-3.5 px-4 border-l-2 ${
                            isSelected ? 'border-l-accent' : 'border-l-transparent'
                          }`}
                        >
                          <div className="font-semibold text-ink">
                            {p.invoice?.tenant?.name}
                          </div>
                          <div className="font-mono text-[11px] text-ink-muted mt-0.5">
                            Kamar {p.invoice?.room?.roomNumber}
                          </div>
                        </td>

                        <td className="py-3.5 px-3">
                          <div className="font-mono font-semibold text-ink">
                            {p.invoice?.invoiceCode}
                          </div>
                          <div className="text-[11px] text-ink-muted mt-0.5">
                            {p.invoice?.period}
                          </div>
                        </td>

                        <td className="py-3.5 px-3 font-mono tabular-num font-bold text-ink whitespace-nowrap">
                          {formatIDR(p.amount)}
                        </td>

                        <td className="py-3.5 px-3">
                          <div className="flex flex-col items-start gap-1">
                            <StatusBadge status={p.status} />
                            {latestLog && (
                              <div className="flex items-center gap-1">
                                <StatusBadge
                                  status={latestLog.status}
                                  className="text-[10px] py-0 px-2"
                                />
                                {latestLog.status === 'FAILED' && (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleRetryWhatsApp(latestLog.id);
                                    }}
                                    className="p-1 rounded text-crimson hover:bg-crimson-soft transition-colors"
                                    title="Kirim ulang notifikasi WhatsApp"
                                  >
                                    <RotateCcw className="w-3 h-3" strokeWidth={1.8} />
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        </td>

                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <div
                            className="inline-flex items-center gap-2"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {p.status === 'DITERIMA' && (
                              <button
                                type="button"
                                onClick={() => setSelectedReceiptPayment(p)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-sage-soft text-sage border border-sage-border hover:bg-sage hover:text-ivory transition-colors"
                              >
                                <FileText className="w-3 h-3" strokeWidth={1.7} />
                                Kuitansi
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => setSelectedPayment(p)}
                              className="text-xs font-semibold text-accent hover:text-accent-hover hover:underline underline-offset-4"
                            >
                              Periksa
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <Pagination
              page={page}
              totalPages={totalPages}
              total={total}
              itemLabel="pembayaran"
              onPageChange={setPage}
            />
          </div>

          {/* Right Live Proof Inspection Panel (5 cols) */}
          <div className="xl:col-span-5 surface-card p-5 sm:p-6 xl:sticky xl:top-[76px]">
            {selectedPayment ? (
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3 pb-4 border-b border-hairline">
                  <div>
                    <div className="eyebrow-mono">PEMERIKSAAN BUKTI TRANSFER</div>
                    <h3 className="font-mono text-base font-bold text-ink mt-1">
                      {selectedPayment.invoice?.invoiceCode}
                    </h3>
                  </div>
                  <StatusBadge status={selectedPayment.status} />
                </div>

                {/* Metadata Grid */}
                <div className="divide-y divide-sand text-xs">
                  <div className="py-2 flex items-center justify-between gap-2">
                    <span className="text-ink-muted">Penghuni & kamar</span>
                    <span className="font-semibold text-ink text-right">
                      {selectedPayment.invoice?.tenant?.name}{' '}
                      <span className="font-mono text-ink-muted">
                        ({selectedPayment.invoice?.room?.roomNumber})
                      </span>
                    </span>
                  </div>
                  <div className="py-2 flex items-center justify-between gap-2">
                    <span className="text-ink-muted">Periode tagihan</span>
                    <span className="font-medium text-ink">
                      {selectedPayment.invoice?.period}
                    </span>
                  </div>
                  <div className="py-2 flex items-center justify-between gap-2">
                    <span className="text-ink-muted">Nominal transfer</span>
                    <span className="font-mono tabular-num text-sm font-bold text-ink">
                      {formatIDR(selectedPayment.amount)}
                    </span>
                  </div>
                  <div className="py-2 flex items-center justify-between gap-2">
                    <span className="text-ink-muted">Waktu unggah</span>
                    <span className="font-mono text-ink-secondary">
                      {new Date(selectedPayment.uploadTime).toLocaleString('id-ID', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                </div>

                {selectedPayment.rejectionReason && (
                  <div className="p-3 rounded-[10px] bg-crimson-soft border border-crimson-border text-xs text-crimson">
                    <span className="font-semibold block mb-0.5">Alasan penolakan:</span>
                    {selectedPayment.rejectionReason}
                  </div>
                )}

                {/* Receipt Proof Preview Frame */}
                <div className="rounded-xl border border-hairline bg-linen p-3 flex flex-col items-center justify-center min-h-[240px]">
                  {proofLoading ? (
                    <div className="w-full h-52 rounded-lg skeleton-warm" />
                  ) : proofUnavailable || !proofBlobUrl ? (
                    <div className="text-center p-6 space-y-2">
                      <ReceiptText
                        className="w-8 h-8 text-ink-muted mx-auto"
                        strokeWidth={1.5}
                      />
                      <p className="text-xs font-medium text-ink">
                        Pratinjau file bukti tidak tersedia
                      </p>
                      <p className="text-[11px] text-ink-muted max-w-[240px] mx-auto leading-relaxed">
                        File demo ({selectedPayment.proofOriginalName || 'struk-transfer'}) belum
                        terunggah di penyimpanan lokal.
                      </p>
                    </div>
                  ) : selectedPayment.proofMimeType?.includes('pdf') ? (
                    <div className="text-center p-5 space-y-3">
                      <ReceiptText
                        className="w-8 h-8 text-ink-muted mx-auto"
                        strokeWidth={1.5}
                      />
                      <p className="text-xs text-ink-secondary">
                        Bukti transfer berformat dokumen PDF
                      </p>
                      <a
                        href={proofBlobUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-secondary text-xs px-3.5 py-2"
                      >
                        <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.7} />
                        Buka PDF di Tab Baru
                      </a>
                    </div>
                  ) : (
                    <div className="w-full flex flex-col items-center gap-2.5">
                      <img
                        src={proofBlobUrl}
                        alt="Bukti Transfer Penghuni"
                        className="max-h-[300px] w-auto object-contain rounded-lg border border-hairline bg-ivory"
                      />
                      <a
                        href={proofBlobUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:text-accent-hover"
                      >
                        Buka gambar ukuran penuh
                        <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.7} />
                      </a>
                    </div>
                  )}
                </div>

                {/* Action Footer */}
                {selectedPayment.status === 'MENUNGGU_VERIFIKASI' ? (
                  <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-hairline">
                    <button
                      type="button"
                      onClick={() => {
                        setRejectingPayment(selectedPayment);
                        setRejectionReason('');
                      }}
                      disabled={actionLoading}
                      className="btn-danger-outline text-xs py-2.5"
                    >
                      <X className="w-4 h-4" strokeWidth={1.8} />
                      Tolak Bukti
                    </button>

                    <button
                      type="button"
                      onClick={() => handleApprove(selectedPayment)}
                      disabled={actionLoading}
                      className="btn-primary text-xs py-2.5"
                    >
                      <Check className="w-4 h-4" strokeWidth={1.8} />
                      {actionLoading ? 'Memproses...' : 'Sahkan Lunas'}
                    </button>
                  </div>
                ) : selectedPayment.status === 'DITERIMA' ? (
                  <div className="pt-3 border-t border-hairline">
                    <button
                      type="button"
                      onClick={() => setSelectedReceiptPayment(selectedPayment)}
                      className="btn-secondary w-full text-xs py-2.5"
                    >
                      <FileText className="w-4 h-4 text-sage" strokeWidth={1.7} />
                      Buka Kuitansi Digital Resmi
                    </button>
                  </div>
                ) : null}
              </div>
            ) : (
              <div className="py-12 text-center text-xs text-ink-muted">
                Pilih salah satu pembayaran di sebelah kiri untuk memeriksa bukti transfer.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Reject Payment Reason Modal */}
      {rejectingPayment && (
        <Modal
          isOpen={!!rejectingPayment}
          onClose={() => setRejectingPayment(null)}
          title="Tolak bukti pembayaran"
          maxWidth="md"
        >
          <form onSubmit={handleRejectSubmit} className="space-y-4">
            <div className="p-3.5 rounded-[10px] bg-crimson-soft border border-crimson-border text-xs text-crimson leading-relaxed">
              Penghuni akan menerima notifikasi penolakan beserta alasan yang Anda tulis, lalu dapat
              mengunggah ulang bukti transfer yang benar.
            </div>

            <div>
              <label className="field-label">Alasan penolakan *</label>
              <textarea
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                rows={3}
                placeholder="Contoh: Foto struk buram, nominal tidak sesuai tagihan, atau rekening tujuan keliru."
                className="input-field"
                required
              />
            </div>

            <div className="flex justify-end gap-2.5 pt-4 border-t border-hairline">
              <button
                type="button"
                onClick={() => setRejectingPayment(null)}
                className="btn-secondary text-xs px-4 py-2"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={actionLoading || !rejectionReason.trim()}
                className="inline-flex items-center justify-center px-4 py-2 rounded-[10px] text-xs font-semibold text-ivory bg-crimson hover:bg-crimson/90 active:scale-[0.98] transition-all disabled:opacity-50"
              >
                {actionLoading ? 'Menyimpan...' : 'Konfirmasi Tolak Bukti'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Digital Receipt Modal */}
      <DigitalReceiptModal
        isOpen={!!selectedReceiptPayment}
        onClose={() => setSelectedReceiptPayment(null)}
        payment={selectedReceiptPayment}
        invoice={selectedReceiptPayment?.invoice || null}
      />
    </div>
  );
};
