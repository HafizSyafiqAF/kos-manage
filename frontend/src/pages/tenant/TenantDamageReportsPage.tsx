import React, { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/StatusBadge';
import { Modal } from '../../components/Modal';
import { EmptyState } from '../../components/EmptyState';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import { DamageReport } from '../../types';

const CATEGORY_LABELS: Record<string, string> = {
  AC: 'AC',
  KELISTRIKAN: 'Kelistrikan',
  AIR_PLUMBING: 'Air & Saluran',
  MEBEL: 'Mebel & Kasur',
  INTERNET: 'Internet & WiFi',
  LAINNYA: 'Lainnya',
};

export const TenantDamageReportsPage: React.FC = () => {
  const [reports, setReports] = useState<DamageReport[]>([]);
  const [loading, setLoading] = useState(true);

  // Form Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [category, setCategory] = useState('AC');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const { success, error } = useToast();
  const { user } = useAuth();
  const canReport = Boolean(
    user?.tenant?.status !== 'NONAKTIF' && (user?.tenant?.roomId || user?.tenant?.room)
  );

  const loadReports = async () => {
    try {
      setLoading(true);
      const data = await api.getDamageReports();
      setReports(data || []);
    } catch (err: any) {
      error(err.message || 'Gagal memuat laporan kerusakan.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description) {
      error('Judul laporan dan deskripsi wajib diisi.');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('category', category);
      formData.append('title', title);
      formData.append('description', description);
      if (photoFile) {
        formData.append('photo', photoFile);
      }

      await api.createDamageReport(formData);
      success('Laporan kerusakan fasilitas berhasil dikirim ke pengelola kos.');
      setIsModalOpen(false);
      setTitle('');
      setDescription('');
      setPhotoFile(null);
      loadReports();
    } catch (err: any) {
      error(err.message || 'Gagal mengirim laporan kerusakan.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-[22px] font-bold text-ink tracking-tight">
            Laporan kerusakan fasilitas kamar
          </h2>
          <p className="text-xs sm:text-[13px] text-ink-muted mt-1">
            Laporkan kendala AC, air, listrik, WiFi, atau mebel kamar Anda dan pantau tindak
            lanjutnya.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          disabled={!canReport}
          title={
            canReport
              ? 'Kirim laporan kerusakan baru'
              : 'Hanya penghuni aktif dengan kamar terdaftar yang dapat mengirim laporan baru'
          }
          className="btn-primary text-xs px-4 py-2.5 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" strokeWidth={1.8} />
          Kirim Laporan Baru
        </button>
      </div>

      {/* Reports Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-52 rounded-2xl border border-hairline skeleton-warm" />
          ))}
        </div>
      ) : reports.length === 0 ? (
        <EmptyState
          title="Belum ada laporan kerusakan"
          description="Jika ada fasilitas kamar yang bermasalah, silakan kirim laporan baru agar segera ditangani."
          actionLabel="Kirim Laporan Baru"
          onAction={() => setIsModalOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {reports.map((r) => (
            <div
              key={r.id}
              className="surface-card surface-card-hover p-5 sm:p-6 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10.5px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-linen text-ink-secondary border border-hairline">
                    {CATEGORY_LABELS[r.category] || r.category}
                  </span>
                  <StatusBadge status={r.status} />
                </div>

                <h3 className="font-bold text-[15.5px] text-ink mt-3 leading-snug">{r.title}</h3>
                <p className="text-xs text-ink-muted mt-1.5 leading-relaxed">{r.description}</p>

                {r.photoUrl && (
                  <div className="mt-3.5 rounded-xl overflow-hidden border border-hairline bg-linen">
                    <img
                      src={`/uploads/${r.photoUrl}`}
                      alt={`Foto kendala ${r.title}`}
                      className="w-full h-36 object-cover"
                    />
                  </div>
                )}

                {r.updates && r.updates.length > 0 && r.updates[0].adminNotes && (
                  <div className="mt-4 p-3 rounded-[10px] bg-linen border-l-2 border-l-accent text-xs">
                    <span className="font-semibold text-accent block mb-0.5">
                      Tanggapan pengelola kos
                    </span>
                    <p className="text-ink-secondary leading-relaxed">
                      {r.updates[0].adminNotes}
                    </p>
                  </div>
                )}
              </div>

              <div className="pt-3.5 border-t border-sand flex items-center justify-between text-[11.5px] text-ink-muted">
                <span className="font-mono font-medium text-ink-secondary">
                  Kamar {r.room?.roomNumber}
                </span>
                <span className="font-mono">
                  Dilaporkan{' '}
                  {new Date(r.reportedAt).toLocaleDateString('id-ID', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* New Damage Report Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Laporkan kerusakan fasilitas"
        maxWidth="md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="field-label">Kategori kerusakan *</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="input-field"
            >
              <option value="AC">AC (Air Conditioner)</option>
              <option value="KELISTRIKAN">Kelistrikan & Stopkontak</option>
              <option value="AIR_PLUMBING">Air & Saluran Mandi</option>
              <option value="MEBEL">Mebel & Kasur</option>
              <option value="INTERNET">Internet & WiFi</option>
              <option value="LAINNYA">Lainnya</option>
            </select>
          </div>

          <div>
            <label className="field-label">Judul kendala *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: AC meneteskan air di lantai"
              className="input-field"
              required
            />
          </div>

          <div>
            <label className="field-label">Deskripsi detail kerusakan *</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="Jelaskan detail kendala yang dialami agar teknisi dapat menyiapkan alat..."
              className="input-field"
              required
            />
          </div>

          <div>
            <label className="field-label">Foto bukti kerusakan (opsional)</label>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
              className="w-full text-xs text-ink-muted file:mr-3 file:py-2 file:px-3.5 file:rounded-[8px] file:border file:border-hairline-strong file:text-xs file:font-semibold file:bg-ivory file:text-ink hover:file:bg-linen transition-colors"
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
              disabled={submitting}
              className="btn-primary text-xs px-4 py-2"
            >
              {submitting ? 'Mengirim...' : 'Kirim Laporan'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
