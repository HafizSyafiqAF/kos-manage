import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/StatusBadge';
import { Modal } from '../../components/Modal';
import { EmptyState } from '../../components/EmptyState';
import { Pagination } from '../../components/Pagination';
import { useToast } from '../../context/ToastContext';
import { formatLeaseDateLong, formatLeaseDateShort } from '../../utils/leaseDate';
import { Tenant, Room } from '../../types';

export const TenantsPage: React.FC = () => {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [availableRooms, setAvailableRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();

  // Filters & Pagination
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  // Modals
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedTenant, setSelectedTenant] = useState<Tenant | null>(null);
  const [editingTenant, setEditingTenant] = useState<Tenant | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [passwordPlain, setPasswordPlain] = useState('penghuni123');
  const [emergencyContact, setEmergencyContact] = useState('');
  const [idCardNumber, setIdCardNumber] = useState('');
  const [roomId, setRoomId] = useState('');
  const [leaseStartDate, setLeaseStartDate] = useState('');
  const [leaseEndDate, setLeaseEndDate] = useState('');
  const [status, setStatus] = useState<'AKTIF' | 'NONAKTIF'>('AKTIF');
  const [formSubmitting, setFormSubmitting] = useState(false);

  const { success, error } = useToast();

  const loadData = async () => {
    try {
      setLoading(true);
      const [tenantsRes, roomsRes] = await Promise.all([
        api.getTenants({ search, status: statusFilter, page, limit: 15 }),
        api.getRooms({ status: 'TERSEDIA' }),
      ]);
      setTenants(tenantsRes.items || []);
      setTotal(tenantsRes.total || 0);
      setTotalPages(tenantsRes.totalPages || 1);
      setAvailableRooms(roomsRes.items || []);
    } catch (err: any) {
      error(err.message || 'Gagal memuat data penghuni.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [search, statusFilter, page]);

  useEffect(() => {
    if (searchParams.get('action') === 'create') {
      openCreateModal();
      setSearchParams({}, { replace: true });
    }
  }, [searchParams]);

  const openCreateModal = () => {
    setEditingTenant(null);
    setName('');
    setEmail('');
    setPhone('');
    setPasswordPlain('penghuni123');
    setEmergencyContact('');
    setIdCardNumber('');
    setRoomId('');
    setLeaseStartDate(new Date().toISOString().slice(0, 10));
    setLeaseEndDate('');
    setStatus('AKTIF');
    setIsFormModalOpen(true);
  };

  const openEditModal = (t: Tenant) => {
    setEditingTenant(t);
    setName(t.name);
    setEmail(t.email);
    setPhone(t.phone);
    setEmergencyContact(t.emergencyContact || '');
    setIdCardNumber(t.idCardNumber || '');
    setRoomId(t.roomId || '');
    setLeaseStartDate(t.leaseStartDate ? t.leaseStartDate.slice(0, 10) : '');
    setLeaseEndDate(t.leaseEndDate ? t.leaseEndDate.slice(0, 10) : '');
    setStatus(t.status);
    setIsFormModalOpen(true);
  };

  const handleSaveTenant = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitting(true);
    try {
      if (editingTenant) {
        await api.updateTenant(editingTenant.id, {
          name,
          phone,
          emergencyContact,
          idCardNumber,
          roomId: roomId || null,
          leaseStartDate,
          leaseEndDate: leaseEndDate || null,
          status,
        });
        success(`Data penghuni ${name} berhasil diperbarui.`);
      } else {
        await api.createTenant({
          name,
          email,
          phone,
          passwordPlain,
          emergencyContact,
          idCardNumber,
          roomId: roomId || undefined,
          leaseStartDate,
          leaseEndDate: leaseEndDate || undefined,
        });
        success(`Penghuni ${name} berhasil didaftarkan.`);
      }

      setIsFormModalOpen(false);
      loadData();
    } catch (err: any) {
      error(err.message || 'Gagal menyimpan data penghuni.');
    } finally {
      setFormSubmitting(false);
    }
  };

  const openDetail = async (tenantId: string) => {
    try {
      const data = await api.getTenantById(tenantId);
      setSelectedTenant(data);
      setIsDetailModalOpen(true);
    } catch (err: any) {
      error(err.message || 'Gagal memuat detail penghuni.');
    }
  };

  const getInitials = (fullName: string) =>
    fullName
      .split(' ')
      .slice(0, 2)
      .map((s) => s.charAt(0).toUpperCase())
      .join('');

  return (
    <div className="space-y-5 animate-fade-up">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-[22px] font-bold text-ink tracking-tight">
            Data penghuni & masa sewa
          </h2>
          <p className="text-xs sm:text-[13px] text-ink-muted mt-1">
            Kelola kontak penghuni, alokasi unit kamar, dan riwayat keaktifan masa sewa.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="btn-primary text-xs px-4 py-2.5 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" strokeWidth={1.8} />
          Daftarkan Penghuni
        </button>
      </div>

      {/* Filter Bar */}
      <div className="surface-card p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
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
            placeholder="Cari nama penghuni, email, atau nomor kamar..."
            className="input-field pl-9 py-2 text-xs"
          />
        </div>

        <div className="inline-flex items-center p-1 rounded-[10px] bg-canvas border border-hairline self-start sm:self-auto">
          {[
            { value: 'ALL', label: 'Semua' },
            { value: 'AKTIF', label: 'Aktif' },
            { value: 'NONAKTIF', label: 'Nonaktif' },
          ].map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => {
                setStatusFilter(opt.value);
                setPage(1);
              }}
              className={`px-3 py-1.5 rounded-[7px] text-xs font-medium transition-colors ${
                statusFilter === opt.value
                  ? 'bg-ivory text-ink font-semibold shadow-whisper'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Directory Table */}
      {loading ? (
        <div className="h-64 rounded-2xl border border-hairline skeleton-warm" />
      ) : tenants.length === 0 ? (
        <EmptyState
          title="Tidak ada data penghuni"
          description="Coba ubah kata kunci pencarian atau daftarkan penghuni baru."
          actionLabel="Daftarkan Penghuni"
          onAction={openCreateModal}
        />
      ) : (
        <div className="surface-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-linen text-ink-muted border-b border-hairline">
                <tr>
                  <th className="py-3 px-5 font-semibold">Penghuni</th>
                  <th className="py-3 px-4 font-semibold">Kontak & WhatsApp</th>
                  <th className="py-3 px-4 font-semibold">Unit Kamar</th>
                  <th className="py-3 px-4 font-semibold">Masa Sewa</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-5 font-semibold text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand">
                {tenants.map((t) => (
                  <tr key={t.id} className="hover:bg-hoverbg transition-colors">
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-linen border border-hairline text-ink-secondary flex items-center justify-center font-semibold text-[11px] shrink-0">
                          {getInitials(t.name)}
                        </div>
                        <div className="min-w-0">
                          <div className="font-semibold text-ink truncate">{t.name}</div>
                          <div className="font-mono text-[11px] text-ink-muted">
                            NIK {t.idCardNumber || '—'}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-mono text-ink-secondary">{t.phone}</div>
                      <div className="text-[11px] text-ink-muted">{t.email}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      {t.room ? (
                        <div>
                          <span className="font-mono font-bold text-ink">
                            Kamar {t.room.roomNumber}
                          </span>
                          <span className="block text-[11px] text-ink-muted">{t.room.type}</span>
                        </div>
                      ) : (
                        <span className="text-ink-faint italic">Belum dialokasikan</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-ink-secondary">
                      <span className="block">{formatLeaseDateShort(t.leaseStartDate)}</span>
                      <span className="block text-[11px] text-ink-muted mt-0.5">
                        {t.leaseEndDate
                          ? `s.d. ${formatLeaseDateShort(t.leaseEndDate)}`
                          : 's.d. Berjalan'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={t.status} />
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <div className="inline-flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => openDetail(t.id)}
                          className="text-xs font-medium text-ink-secondary hover:text-ink hover:underline underline-offset-4"
                        >
                          Detail
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(t)}
                          className="text-xs font-semibold text-accent hover:text-accent-hover hover:underline underline-offset-4"
                        >
                          Edit
                        </button>
                      </div>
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
            itemLabel="penghuni"
            onPageChange={setPage}
          />
        </div>
      )}

      {/* Add / Edit Tenant Modal */}
      <Modal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        title={
          editingTenant ? `Edit penghuni: ${editingTenant.name}` : 'Daftarkan penghuni baru'
        }
        maxWidth="lg"
      >
        <form onSubmit={handleSaveTenant} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="field-label">Nama lengkap *</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nama sesuai KTP"
                className="input-field"
                required
              />
            </div>

            <div>
              <label className="field-label">Email *</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={!!editingTenant}
                placeholder="nama@email.com"
                className="input-field"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="field-label">Nomor telepon (WhatsApp) *</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="08123456789"
                className="input-field font-mono"
                required
              />
            </div>

            <div>
              <label className="field-label">Pilih kamar</label>
              <select
                value={roomId}
                onChange={(e) => setRoomId(e.target.value)}
                className="input-field"
              >
                <option value="">— Belum ada kamar —</option>
                {editingTenant?.room && (
                  <option value={editingTenant.room.id}>
                    Kamar {editingTenant.room.roomNumber} ({editingTenant.room.type}) - Saat Ini
                  </option>
                )}
                {availableRooms.map((r) => (
                  <option key={r.id} value={r.id}>
                    Kamar {r.roomNumber} ({r.type}) - Tersedia
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="field-label">Mulai tanggal sewa *</label>
              <input
                type="date"
                value={leaseStartDate}
                onChange={(e) => setLeaseStartDate(e.target.value)}
                className="input-field font-mono"
                required
              />
            </div>

            <div>
              <label className="field-label">Akhir masa sewa</label>
              <input
                type="date"
                value={leaseEndDate}
                onChange={(e) => setLeaseEndDate(e.target.value)}
                className="input-field font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="field-label">Nomor KTP / NIK</label>
              <input
                type="text"
                value={idCardNumber}
                onChange={(e) => setIdCardNumber(e.target.value)}
                placeholder="3201..."
                className="input-field font-mono"
              />
            </div>

            <div>
              <label className="field-label">Kontak darurat</label>
              <input
                type="text"
                value={emergencyContact}
                onChange={(e) => setEmergencyContact(e.target.value)}
                placeholder="0812... (Orang Tua)"
                className="input-field"
              />
            </div>
          </div>

          {editingTenant && (
            <div>
              <label className="field-label">Status keaktifan</label>
              <select
                value={status}
                onChange={(e: any) => setStatus(e.target.value)}
                className="input-field"
              >
                <option value="AKTIF">Aktif</option>
                <option value="NONAKTIF">Nonaktif (Selesai Sewa)</option>
              </select>
            </div>
          )}

          <div className="flex justify-end gap-2.5 pt-4 border-t border-hairline">
            <button
              type="button"
              onClick={() => setIsFormModalOpen(false)}
              className="btn-secondary text-xs px-4 py-2"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={formSubmitting}
              className="btn-primary text-xs px-4 py-2"
            >
              {formSubmitting ? 'Menyimpan...' : 'Simpan Data Penghuni'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Tenant Detail Modal */}
      {selectedTenant && (
        <Modal
          isOpen={isDetailModalOpen}
          onClose={() => setIsDetailModalOpen(false)}
          title={`Detail penghuni: ${selectedTenant.name}`}
          maxWidth="lg"
        >
          <div className="space-y-5 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-canvas border border-hairline">
              <div>
                <span className="text-ink-muted block">Kamar ditempati</span>
                <p className="font-mono font-bold text-ink text-sm mt-0.5">
                  {selectedTenant.room
                    ? `Kamar ${selectedTenant.room.roomNumber} (${selectedTenant.room.type})`
                    : 'Belum dialokasikan'}
                </p>
              </div>
              <div>
                <span className="text-ink-muted block">Status keaktifan</span>
                <div className="mt-1">
                  <StatusBadge status={selectedTenant.status} />
                </div>
              </div>
              <div>
                <span className="text-ink-muted block">Nomor WhatsApp</span>
                <p className="font-mono font-semibold text-ink mt-0.5">{selectedTenant.phone}</p>
              </div>
              <div>
                <span className="text-ink-muted block">Email akun</span>
                <p className="font-semibold text-ink mt-0.5">{selectedTenant.email}</p>
              </div>
              <div>
                <span className="text-ink-muted block">Mulai sewa</span>
                <p className="font-mono font-semibold text-ink mt-0.5">
                  {formatLeaseDateLong(selectedTenant.leaseStartDate)}
                </p>
              </div>
              <div>
                <span className="text-ink-muted block">Berakhir sewa</span>
                <p className="font-mono font-semibold text-ink mt-0.5">
                  {selectedTenant.leaseEndDate
                    ? formatLeaseDateLong(selectedTenant.leaseEndDate)
                    : 'Belum ditentukan (Berjalan)'}
                </p>
              </div>
              <div>
                <span className="text-ink-muted block">Nomor KTP / NIK</span>
                <p className="font-mono font-semibold text-ink mt-0.5">
                  {selectedTenant.idCardNumber || '—'}
                </p>
              </div>
              <div>
                <span className="text-ink-muted block">Kontak darurat</span>
                <p className="font-semibold text-ink mt-0.5">
                  {selectedTenant.emergencyContact || '—'}
                </p>
              </div>
            </div>

            <div>
              <h4 className="font-bold text-ink mb-2.5 text-sm">Riwayat masa sewa</h4>
              {selectedTenant.occupancies && selectedTenant.occupancies.length > 0 ? (
                <div className="rounded-xl border border-hairline divide-y divide-sand overflow-hidden">
                  {selectedTenant.occupancies.map((occ: any) => (
                    <div
                      key={occ.id}
                      className="px-4 py-2.5 bg-ivory flex items-center justify-between"
                    >
                      <span className="font-mono font-semibold text-ink">
                        Kamar {occ.room?.roomNumber}
                      </span>
                      <span className="font-mono text-ink-muted">
                        {new Date(occ.startDate).toLocaleDateString('id-ID')} —{' '}
                        {occ.endDate
                          ? new Date(occ.endDate).toLocaleDateString('id-ID')
                          : 'Sekarang'}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-ink-muted italic">Belum ada riwayat tercatat.</p>
              )}
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
