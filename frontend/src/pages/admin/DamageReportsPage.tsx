import React, { useState, useEffect, useMemo } from 'react';
import { Search, Edit2 } from 'lucide-react';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/StatusBadge';
import { Modal } from '../../components/Modal';
import { EmptyState } from '../../components/EmptyState';
import { useToast } from '../../context/ToastContext';
import { DamageReport } from '../../types';

const CATEGORY_LABELS: Record<string, string> = {
  AC: 'AC',
  KELISTRIKAN: 'Kelistrikan',
  AIR_PLUMBING: 'Air & Saluran',
  MEBEL: 'Mebel & Kasur',
  INTERNET: 'Internet & WiFi',
  LAINNYA: 'Lainnya',
};

export const DamageReportsPage: React.FC = () => {
  const [reports, setReports] = useState<DamageReport[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');

  // Modal
  const [selectedReport, setSelectedReport] = useState<DamageReport | null>(null);
  const [newStatus, setNewStatus] = useState<string>('DIPROSES');
  const [adminNotes, setAdminNotes] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);

  const { success, error } = useToast();

  const loadReports = async () => {
    try {
      setLoading(true);
      const data = await api.getDamageReports({
        search,
        status: statusFilter,
        category: categoryFilter,
      });
      setReports(data || []);
    } catch (err: any) {
      error(err.message || 'Gagal memuat laporan kerusakan.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, [search, statusFilter, categoryFilter]);

  const counts = useMemo(() => {
    const baru = reports.filter((r) => r.status === 'BARU').length;
    const diproses = reports.filter((r) => r.status === 'DIPROSES').length;
    const selesai = reports.filter((r) => r.status === 'SELESAI').length;
    return { baru, diproses, selesai };
  }, [reports]);

  const openStatusModal = (report: DamageReport) => {
    setSelectedReport(report);
    setNewStatus(report.status);
    setAdminNotes('');
  };

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReport) return;

    setSubmitting(true);
    try {
      await api.updateDamageStatus(selectedReport.id, {
        status: newStatus,
        adminNotes,
      });
      success(`Status laporan "${selectedReport.title}" berhasil diperbarui.`);
      setSelectedReport(null);
      loadReports();
    } catch (err: any) {
      error(err.message || 'Gagal memperbarui status laporan.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5 animate-fade-up">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-[22px] font-bold text-ink tracking-tight">
            Laporan kerusakan fasilitas
          </h2>
          <p className="text-xs sm:text-[13px] text-ink-muted mt-1">
            Tindak lanjuti keluhan fasilitas kamar dari penghuni dan catat progres teknisi.
          </p>
        </div>

        {!loading && (
          <div className="font-mono tabular-num text-xs text-ink-muted">
            <strong className="text-ink">{counts.baru}</strong> Baru &middot;{' '}
            <strong className="text-ochre">{counts.diproses}</strong> Diproses &middot;{' '}
            <strong className="text-sage">{counts.selesai}</strong> Selesai
          </div>
        )}
      </div>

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
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari judul kendala, nomor kamar, atau nama penghuni..."
            className="input-field pl-9 py-2 text-xs"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-field w-auto py-2 text-xs"
        >
          <option value="ALL">Semua Status</option>
          <option value="BARU">Laporan Baru</option>
          <option value="DIPROSES">Sedang Diproses</option>
          <option value="SELESAI">Selesai</option>
          <option value="DITOLAK">Ditolak</option>
        </select>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="input-field w-auto py-2 text-xs"
        >
          <option value="ALL">Semua Kategori</option>
          <option value="AC">AC</option>
          <option value="KELISTRIKAN">Kelistrikan</option>
          <option value="AIR_PLUMBING">Air & Saluran</option>
          <option value="MEBEL">Mebel & Kasur</option>
          <option value="INTERNET">Internet & WiFi</option>
          <option value="LAINNYA">Lainnya</option>
        </select>
      </div>

      {/* Reports Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-56 rounded-2xl border border-hairline skeleton-warm" />
          ))}
        </div>
      ) : reports.length === 0 ? (
        <EmptyState
          title="Tidak ada laporan kerusakan"
          description="Semua fasilitas kamar dalam kondisi baik atau ubah filter pencarian Anda."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {reports.map((r) => (
            <div
              key={r.id}
              className="surface-card surface-card-hover p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10.5px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-linen text-ink-secondary border border-hairline">
                    {CATEGORY_LABELS[r.category] || r.category}
                  </span>
                  <StatusBadge status={r.status} />
                </div>

                <h3 className="font-bold text-[15px] text-ink mt-3 leading-snug line-clamp-1">
                  {r.title}
                </h3>
                <p className="text-xs text-ink-muted mt-1.5 line-clamp-3 leading-relaxed">
                  {r.description}
                </p>

                {r.photoUrl && (
                  <div className="mt-3 rounded-xl overflow-hidden border border-hairline bg-linen">
                    <img
                      src={`/uploads/${r.photoUrl}`}
                      alt={`Foto kendala ${r.title}`}
                      className="w-full h-32 object-cover"
                    />
                  </div>
                )}

                {r.updates && r.updates.length > 0 && r.updates[0].adminNotes && (
                  <div className="mt-3 px-3 py-2 rounded-lg bg-linen border-l-2 border-l-accent text-[11.5px] text-ink-secondary">
                    {r.updates[0].adminNotes}
                  </div>
                )}
              </div>

              <div className="pt-3.5 border-t border-sand space-y-3">
                <div className="flex items-center justify-between text-[11.5px] text-ink-muted">
                  <span className="truncate">
                    <strong className="font-mono text-ink">Kamar {r.room?.roomNumber}</strong>{' '}
                    &middot; {r.tenant?.name}
                  </span>
                  <span className="font-mono shrink-0 ml-2">
                    {new Date(r.reportedAt).toLocaleDateString('id-ID', {
                      day: '2-digit',
                      month: 'short',
                    })}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => openStatusModal(r)}
                  className={`w-full text-xs py-2 ${
                    r.status === 'BARU'
                      ? 'btn-secondary border-accent-border text-accent hover:bg-accent-soft'
                      : 'btn-secondary'
                  }`}
                >
                  <Edit2 className="w-3.5 h-3.5" strokeWidth={1.7} />
                  Perbarui Status & Catatan
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Update Status Modal */}
      {selectedReport && (
        <Modal
          isOpen={!!selectedReport}
          onClose={() => setSelectedReport(null)}
          title={`Update status: ${selectedReport.title}`}
          maxWidth="md"
        >
          <form onSubmit={handleUpdateStatus} className="space-y-4">
            <div>
              <label className="field-label">Status penanganan *</label>
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
                className="input-field"
                required
              >
                <option value="BARU">Laporan Baru</option>
                <option value="DIPROSES">Sedang Diproses (Teknisi Ditugaskan)</option>
                <option value="SELESAI">Selesai Ditangani</option>
                <option value="DITOLAK">Ditolak</option>
              </select>
            </div>

            <div>
              <label className="field-label">Catatan tindak lanjut pengelola</label>
              <textarea
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                rows={3}
                placeholder="Contoh: Teknisi AC sudah dihubungi dan dijadwalkan datang besok pukul 10:00 WIB."
                className="input-field"
              />
            </div>

            {selectedReport.updates && selectedReport.updates.length > 0 && (
              <div className="pt-1">
                <span className="field-label mb-2">Riwayat catatan sebelumnya</span>
                <div className="rounded-xl border border-hairline divide-y divide-sand max-h-36 overflow-y-auto">
                  {selectedReport.updates.map((u: any) => (
                    <div key={u.id} className="px-3.5 py-2.5 bg-canvas text-xs">
                      <div className="flex items-center justify-between text-[11px] text-ink-muted">
                        <span className="font-semibold text-ink">Status: {u.newStatus}</span>
                        <span className="font-mono">
                          {new Date(u.timestamp).toLocaleDateString('id-ID')}
                        </span>
                      </div>
                      {u.adminNotes && (
                        <p className="text-ink-secondary mt-1 leading-relaxed">{u.adminNotes}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2.5 pt-4 border-t border-hairline">
              <button
                type="button"
                onClick={() => setSelectedReport(null)}
                className="btn-secondary text-xs px-4 py-2"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="btn-primary text-xs px-4 py-2"
              >
                {submitting ? 'Menyimpan...' : 'Simpan Perubahan'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
