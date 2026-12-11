import React, { useState, useEffect, useMemo } from 'react';
import { Upload, CheckCircle2, Clock, Copy, Landmark, FileText } from 'lucide-react';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/StatusBadge';
import { Modal } from '../../components/Modal';
import { DigitalReceiptModal } from '../../components/DigitalReceiptModal';
import { EmptyState } from '../../components/EmptyState';
import { useToast } from '../../context/ToastContext';
import { formatIDR } from '../../utils/roomMedia';
import { PROPERTY_CONFIG } from '../../config/property';
import { Invoice, Payment } from '../../types';

export const TenantInvoicesPage: React.FC = () => {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterTab, setFilterTab] = useState<'ALL' | 'UNPAID' | 'PAID'>('ALL');

  // Upload Proof Modal
  const [uploadInvoice, setUploadInvoice] = useState<Invoice | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  // Receipt Modal
  const [selectedReceiptPayment, setSelectedReceiptPayment] = useState<Payment | null>(null);
  const [selectedReceiptInvoice, setSelectedReceiptInvoice] = useState<Invoice | null>(null);

  const { success, error, info } = useToast();

  const loadInvoices = async () => {
    try {
      setLoading(true);
      const data = await api.getInvoices();
      setInvoices(data.items || []);
    } catch (err: any) {
      error(err.message || 'Gagal memuat daftar tagihan.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInvoices();
  }, []);

  const filteredInvoices = useMemo(() => {
    if (filterTab === 'PAID') return invoices.filter((i) => i.status === 'LUNAS');
    if (filterTab === 'UNPAID') return invoices.filter((i) => i.status !== 'LUNAS');
    return invoices;
  }, [invoices, filterTab]);

  const openUploadModal = (inv: Invoice) => {
    setUploadInvoice(inv);
    setSelectedFile(null);
    setFilePreview(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      error('Ukuran file terlalu besar. Maksimal ukuran file adalah 5 MB.');
      return;
    }

    const allowed = ['image/jpeg', 'image/png', 'application/pdf'];
    if (!allowed.includes(file.type)) {
      error('Format file tidak didukung. Unggah foto (JPG, PNG) atau dokumen PDF.');
      return;
    }

    setSelectedFile(file);

    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => {
        setFilePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setFilePreview(null);
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadInvoice || !selectedFile) {
      error('Silakan pilih file bukti pembayaran.');
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('invoiceId', uploadInvoice.id);
      formData.append('receipt', selectedFile);

      await api.uploadPaymentProof(formData);
      success(
        'Bukti pembayaran berhasil diunggah. Status kini menunggu verifikasi pengelola kos.'
      );
      setUploadInvoice(null);
      setSelectedFile(null);
      setFilePreview(null);
      loadInvoices();
    } catch (err: any) {
      error(err.message || 'Gagal mengunggah bukti pembayaran.');
    } finally {
      setUploading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    info(`Nomor rekening ${text} berhasil disalin.`);
  };

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <div>
        <h2 className="text-xl sm:text-[22px] font-bold text-ink tracking-tight">
          Tagihan & pembayaran sewa kos
        </h2>
        <p className="text-xs sm:text-[13px] text-ink-muted mt-1">
          Transfer sesuai nominal tagihan ke rekening resmi pengelola lalu unggah bukti transfer
          Anda.
        </p>
      </div>

      {/* Calm Official Bank Account Panel (No Gradient Banner) */}
      <div className="surface-card p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <Landmark className="w-4 h-4 text-ink-muted" strokeWidth={1.6} />
            <h3 className="text-sm font-bold text-ink">Rekening resmi pengelola kos</h3>
          </div>
          <span className="text-xs text-ink-muted">
            Pastikan nominal transfer sesuai dengan kode tagihan
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {PROPERTY_CONFIG.bankAccounts.map((bank) => (
            <div
              key={bank.id}
              className="p-4 rounded-xl bg-canvas border border-hairline flex items-center justify-between gap-3"
            >
              <div>
                <span className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-ink-muted block">
                  {bank.bankName}
                </span>
                <p className="font-mono tabular-num text-base font-bold text-ink mt-0.5">
                  {bank.accountNumber}
                </p>
                <span className="text-xs text-ink-muted">a.n. {bank.accountHolder}</span>
              </div>
              <button
                type="button"
                onClick={() => copyToClipboard(bank.accountNumberRaw)}
                className="btn-secondary text-xs px-3 py-1.5"
                title={`Salin nomor rekening ${bank.bankName}`}
              >
                <Copy className="w-3.5 h-3.5 text-ink-muted" strokeWidth={1.7} />
                Salin
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Invoices List Container */}
      <div className="surface-card overflow-hidden">
        <div className="px-5 py-4 border-b border-hairline flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="text-[15px] font-bold text-ink tracking-tight">Daftar tagihan sewa</h3>

          <div className="inline-flex p-1 rounded-[10px] bg-canvas border border-hairline self-start sm:self-auto">
            {[
              { id: 'ALL', label: 'Semua' },
              { id: 'UNPAID', label: 'Perlu Dibayar' },
              { id: 'PAID', label: 'Lunas' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setFilterTab(t.id as any)}
                className={`px-3 py-1 rounded-[7px] text-xs font-medium transition-colors ${
                  filterTab === t.id
                    ? 'bg-ivory text-ink font-semibold shadow-whisper'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="h-48 skeleton-warm" />
        ) : filteredInvoices.length === 0 ? (
          <div className="p-4">
            <EmptyState
              title="Belum ada tagihan pada kategori ini"
              description="Tagihan sewa Anda akan tampil di sini saat diterbitkan oleh pengelola kos."
            />
          </div>
        ) : (
          <div className="divide-y divide-sand">
            {filteredInvoices.map((inv) => {
              const latestPayment = inv.payments && inv.payments[0];
              return (
                <div
                  key={inv.id}
                  className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-hoverbg transition-colors"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-sm font-bold text-ink">
                        {inv.invoiceCode}
                      </span>
                      <StatusBadge status={inv.status} />
                    </div>

                    <p className="text-xs text-ink-muted">
                      Periode <strong className="text-ink">{inv.period}</strong> &middot; Kamar{' '}
                      <span className="font-mono text-ink-secondary">{inv.room?.roomNumber}</span>{' '}
                      &middot; Jatuh tempo{' '}
                      <span className="font-mono text-ink">
                        {new Date(inv.dueDate).toLocaleDateString('id-ID', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                    </p>

                    {inv.status === 'DITOLAK' && latestPayment?.rejectionReason && (
                      <div className="mt-2 p-3 rounded-[10px] bg-crimson-soft border border-crimson-border text-xs text-crimson leading-relaxed max-w-xl">
                        <span className="font-semibold">Catatan penolakan pengelola: </span>
                        {latestPayment.rejectionReason}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between md:flex-col md:items-end gap-2.5 pt-3 md:pt-0 border-t md:border-t-0 border-sand shrink-0">
                    <span className="font-mono tabular-num text-lg font-bold text-ink">
                      {formatIDR(inv.amount)}
                    </span>

                    {inv.status === 'BELUM_BAYAR' ||
                    inv.status === 'TERLAMBAT' ||
                    inv.status === 'DITOLAK' ? (
                      <button
                        type="button"
                        onClick={() => openUploadModal(inv)}
                        className="btn-primary text-xs px-4 py-2"
                      >
                        <Upload className="w-3.5 h-3.5" strokeWidth={1.8} />
                        {inv.status === 'DITOLAK'
                          ? 'Unggah Ulang Bukti'
                          : 'Unggah Bukti Transfer'}
                      </button>
                    ) : inv.status === 'MENUNGGU_VERIFIKASI' ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ochre">
                        <Clock className="w-3.5 h-3.5" strokeWidth={1.7} />
                        Sedang ditinjau pengelola
                      </span>
                    ) : (
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-sage">
                          <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.8} />
                          Terverifikasi
                        </span>
                        {latestPayment && (
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedReceiptPayment(latestPayment);
                              setSelectedReceiptInvoice(inv);
                            }}
                            className="btn-secondary text-xs px-3 py-1.5"
                          >
                            <FileText className="w-3.5 h-3.5 text-ink-muted" strokeWidth={1.7} />
                            Lihat Kuitansi
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Upload Payment Proof Modal */}
      {uploadInvoice && (
        <Modal
          isOpen={!!uploadInvoice}
          onClose={() => setUploadInvoice(null)}
          title={`Unggah bukti transfer: ${uploadInvoice.invoiceCode}`}
          maxWidth="md"
        >
          <form onSubmit={handleUploadSubmit} className="space-y-4">
            <div className="p-4 rounded-xl bg-canvas border border-hairline text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-ink-muted">Periode tagihan</span>
                <span className="font-semibold text-ink">{uploadInvoice.period}</span>
              </div>
              <div className="flex justify-between items-baseline">
                <span className="text-ink-muted">Total pembayaran</span>
                <span className="font-mono tabular-num font-bold text-ink text-sm">
                  {formatIDR(uploadInvoice.amount)}
                </span>
              </div>
            </div>

            <div>
              <label className="field-label">
                File struk transfer (JPG, PNG, atau PDF maks. 5 MB) *
              </label>
              <div className="border-2 border-dashed border-hairline-strong hover:border-accent rounded-xl p-6 text-center cursor-pointer transition-colors bg-canvas/70 relative">
                <input
                  type="file"
                  accept="image/jpeg,image/png,application/pdf"
                  onChange={handleFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  required
                />
                <div className="flex flex-col items-center justify-center">
                  <Upload className="w-7 h-7 text-ink-muted mb-2" strokeWidth={1.5} />
                  <p className="text-xs font-semibold text-ink">
                    {selectedFile ? selectedFile.name : 'Klik untuk memilih file bukti transfer'}
                  </p>
                  <p className="text-[11px] text-ink-muted mt-1">
                    Mendukung foto (JPG, PNG) atau dokumen PDF
                  </p>
                </div>
              </div>
            </div>

            {filePreview && (
              <div className="p-3 rounded-xl bg-linen border border-hairline text-center">
                <span className="text-[11px] text-ink-muted block mb-2">
                  Pratinjau bukti transfer
                </span>
                <img
                  src={filePreview}
                  alt="Preview Bukti Transfer"
                  className="max-h-48 mx-auto rounded-lg object-contain border border-hairline bg-ivory"
                />
              </div>
            )}

            <div className="flex justify-end gap-2.5 pt-4 border-t border-hairline">
              <button
                type="button"
                onClick={() => setUploadInvoice(null)}
                className="btn-secondary text-xs px-4 py-2"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={uploading || !selectedFile}
                className="btn-primary text-xs px-4 py-2"
              >
                {uploading ? 'Mengunggah...' : 'Kirim Bukti Pembayaran'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Digital Receipt Modal */}
      <DigitalReceiptModal
        isOpen={!!selectedReceiptPayment}
        onClose={() => {
          setSelectedReceiptPayment(null);
          setSelectedReceiptInvoice(null);
        }}
        payment={selectedReceiptPayment}
        invoice={selectedReceiptInvoice}
      />
    </div>
  );
};
