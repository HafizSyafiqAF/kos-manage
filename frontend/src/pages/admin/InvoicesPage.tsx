import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/StatusBadge';
import { Modal } from '../../components/Modal';
import { EmptyState } from '../../components/EmptyState';
import { Pagination } from '../../components/Pagination';
import { useToast } from '../../context/ToastContext';
import { formatIDR } from '../../utils/roomMedia';
import { Invoice, Tenant } from '../../types';

export const InvoicesPage: React.FC = () => {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [activeTenants, setActiveTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();

  // Filters & Pagination
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [periodFilter] = useState('ALL');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  // Modals
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null);

  // Form State
  const [tenantId, setTenantId] = useState('');
  const [period, setPeriod] = useState('Desember 2026');
  const [amount, setAmount] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [description, setDescription] = useState('');
  const [formSubmitting, setFormSubmitting] = useState(false);

  const { success, error } = useToast();

  const loadData = async () => {
    try {
      setLoading(true);
      const [invRes, tenantsRes] = await Promise.all([
        api.getInvoices({ search, status: statusFilter, period: periodFilter, page, limit: 15 }),
        api.getTenants({ status: 'AKTIF' }),
      ]);
      setInvoices(invRes.items || []);
      setTotal(invRes.total || 0);
      setTotalPages(invRes.totalPages || 1);
      setActiveTenants(tenantsRes.items || []);
    } catch (err: any) {
      error(err.message || 'Gagal memuat daftar tagihan.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [search, statusFilter, periodFilter, page]);

  useEffect(() => {
    if (searchParams.get('action') === 'create' && !loading) {
      openCreateModal();
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, loading]);

  const summary = useMemo(() => {
    const totalBilled = invoices.reduce((acc, inv) => acc + Number(inv.amount || 0), 0);
    const paid = invoices.filter((i) => i.status === 'LUNAS').length;
    const pending = invoices.filter((i) => i.status === 'MENUNGGU_VERIFIKASI').length;
    const unpaid = invoices.filter(
      (i) => i.status === 'BELUM_BAYAR' || i.status === 'TERLAMBAT' || i.status === 'DITOLAK'
    ).length;
    return { totalBilled, paid, pending, unpaid };
  }, [invoices]);

  const openCreateModal = () => {
    setEditingInvoice(null);
    setTenantId(activeTenants[0]?.id || '');
    setPeriod('Desember 2026');
    setAmount(activeTenants[0]?.room ? String(activeTenants[0].room.price) : '1200000');
    const d = new Date();
    d.setMonth(d.getMonth() + 1);
    d.setDate(10);
    setDueDate(d.toISOString().slice(0, 10));
    setDescription('');
    setIsModalOpen(true);
  };

  const handleTenantChange = (tId: string) => {
    setTenantId(tId);
    const tenant = activeTenants.find((t) => t.id === tId);
    if (tenant?.room) {
      setAmount(String(tenant.room.price));
      setDescription(`Tagihan sewa Kamar ${tenant.room.roomNumber} periode ${period}`);
    }
  };

  const openEditModal = (inv: Invoice) => {
    setEditingInvoice(inv);
    setAmount(String(inv.amount));
    setDueDate(inv.dueDate.slice(0, 10));
    setDescription(inv.description || '');
    setIsModalOpen(true);
  };

  const handleSaveInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitting(true);
    try {
      if (editingInvoice) {
        await api.updateInvoice(editingInvoice.id, {
          amount: parseFloat(amount),
          dueDate,
          description,
        });
        success(`Tagihan ${editingInvoice.invoiceCode} berhasil diperbarui.`);
      } else {
        await api.createInvoice({
          tenantId,
          period,
          amount: parseFloat(amount),
          dueDate,
          description,
        });
        success(`Tagihan periode ${period} berhasil diterbitkan.`);
      }

      setIsModalOpen(false);
      loadData();
    } catch (err: any) {
      error(err.message || 'Gagal menyimpan tagihan.');
    } finally {
      setFormSubmitting(false);
    }
  };

  return (
    <div className="space-y-5 animate-fade-up">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-[22px] font-bold text-ink tracking-tight">
            Manajemen tagihan sewa
          </h2>
          <p className="text-xs sm:text-[13px] text-ink-muted mt-1">
            Terbitkan tagihan bulanan, pantau tanggal jatuh tempo, dan lacak status pelunasan.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="btn-primary text-xs px-4 py-2.5 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" strokeWidth={1.8} />
          Buat Tagihan Baru
        </button>
      </div>

      {/* Unified Hairline Financial Summary Strip */}
      {!loading && (
        <div className="surface-card grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-hairline overflow-hidden">
          <div className="p-4">
            <span className="text-[11px] font-medium text-ink-muted block">Total ditagihkan</span>
            <span className="font-mono tabular-num text-base font-bold text-ink mt-1 block">
              {formatIDR(summary.totalBilled)}
            </span>
          </div>
          <div className="p-4">
            <span className="text-[11px] font-medium text-ink-muted block">Sudah lunas</span>
            <span className="font-mono tabular-num text-base font-bold text-sage mt-1 block">
              {summary.paid} Tagihan
            </span>
          </div>
          <div className="p-4">
            <span className="text-[11px] font-medium text-ink-muted block">
              Menunggu verifikasi
            </span>
            <span className="font-mono tabular-num text-base font-bold text-ochre mt-1 block">
              {summary.pending} Tagihan
            </span>
          </div>
          <div className="p-4">
            <span className="text-[11px] font-medium text-ink-muted block">
              Belum bayar / terlambat
            </span>
            <span className="font-mono tabular-num text-base font-bold text-ink mt-1 block">
              {summary.unpaid} Tagihan
            </span>
          </div>
        </div>
      )}

      {/* Filter Bar */}
      <div className="surface-card p-3 flex flex-wrap items-center gap-2.5">
        <div className="relative flex-1 min-w-[200px]">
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

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="input-field w-auto py-2 text-xs"
        >
          <option value="ALL">Semua Status</option>
          <option value="BELUM_BAYAR">Belum Bayar</option>
          <option value="MENUNGGU_VERIFIKASI">Menunggu Verifikasi</option>
          <option value="LUNAS">Lunas</option>
          <option value="TERLAMBAT">Terlambat</option>
          <option value="DITOLAK">Ditolak</option>
        </select>
      </div>

      {/* Invoice Table */}
      {loading ? (
        <div className="h-64 rounded-2xl border border-hairline skeleton-warm" />
      ) : invoices.length === 0 ? (
        <EmptyState
          title="Tidak ada tagihan ditemukan"
          description="Coba ubah filter status atau terbitkan tagihan sewa baru untuk penghuni."
          actionLabel="Buat Tagihan"
          onAction={openCreateModal}
        />
      ) : (
        <div className="surface-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-linen text-ink-muted border-b border-hairline">
                <tr>
                  <th className="py-3 px-5 font-semibold">Kode Tagihan</th>
                  <th className="py-3 px-4 font-semibold">Penghuni</th>
                  <th className="py-3 px-4 font-semibold">Kamar</th>
                  <th className="py-3 px-4 font-semibold">Periode</th>
                  <th className="py-3 px-4 font-semibold">Nominal</th>
                  <th className="py-3 px-4 font-semibold">Jatuh Tempo</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-5 font-semibold text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand">
                {invoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-hoverbg transition-colors">
                    <td className="py-3.5 px-5 font-mono font-semibold text-ink">
                      {inv.invoiceCode}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-ink">{inv.tenant?.name}</td>
                    <td className="py-3.5 px-4 font-mono text-ink-secondary">
                      {inv.room?.roomNumber}
                    </td>
                    <td className="py-3.5 px-4 text-ink-secondary">{inv.period}</td>
                    <td className="py-3.5 px-4 font-mono tabular-num font-bold text-ink">
                      {formatIDR(inv.amount)}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-ink-secondary">
                      {new Date(inv.dueDate).toLocaleDateString('id-ID', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={inv.status} />
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      {inv.status !== 'LUNAS' && inv.status !== 'MENUNGGU_VERIFIKASI' ? (
                        <button
                          type="button"
                          onClick={() => openEditModal(inv)}
                          className="text-xs font-semibold text-accent hover:text-accent-hover hover:underline underline-offset-4"
                        >
                          Edit
                        </button>
                      ) : (
                        <span className="text-[11px] text-ink-faint italic">Terkunci</span>
                      )}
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
            itemLabel="tagihan"
            onPageChange={setPage}
          />
        </div>
      )}

      {/* Create / Edit Invoice Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={
          editingInvoice
            ? `Edit tagihan ${editingInvoice.invoiceCode}`
            : 'Buat tagihan sewa baru'
        }
        maxWidth="md"
      >
        <form onSubmit={handleSaveInvoice} className="space-y-4">
          {!editingInvoice && (
            <div>
              <label className="field-label">Pilih penghuni kos *</label>
              <select
                value={tenantId}
                onChange={(e) => handleTenantChange(e.target.value)}
                className="input-field"
                required
              >
                <option value="">— Pilih penghuni aktif —</option>
                {activeTenants.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} - Kamar {t.room?.roomNumber || 'Tanpa Kamar'}
                  </option>
                ))}
              </select>
            </div>
          )}

          {!editingInvoice && (
            <div>
              <label className="field-label">Periode sewa *</label>
              <input
                type="text"
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                placeholder="Contoh: Desember 2026"
                className="input-field"
                required
              />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="field-label">Nominal tagihan (Rp) *</label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="1200000"
                className="input-field font-mono"
                required
              />
            </div>

            <div>
              <label className="field-label">Jatuh tempo *</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="input-field font-mono"
                required
              />
            </div>
          </div>

          <div>
            <label className="field-label">Catatan / deskripsi tagihan</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              placeholder="Keterangan tambahan untuk penghuni..."
              className="input-field"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-4 border-t border-hairline">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="btn-secondary text-xs px-4 py-2"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={formSubmitting}
              className="btn-primary text-xs px-4 py-2"
            >
              {formSubmitting ? 'Menyimpan...' : 'Terbitkan Tagihan'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
