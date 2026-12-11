import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Clock,
  ArrowRight,
  CheckCircle2,
  Upload,
  Wrench,
  Compass,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/StatusBadge';
import { getRoomPhoto, formatIDR } from '../../utils/roomMedia';
import { BookingRequest, Invoice, DamageReport } from '../../types';

export const TenantDashboardPage: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [damageReports, setDamageReports] = useState<DamageReport[]>([]);
  const [pendingBooking, setPendingBooking] = useState<BookingRequest | null>(null);
  const [loading, setLoading] = useState(true);

  const loadTenantData = async () => {
    try {
      setLoading(true);
      const [invRes, damageRes, bookingRes] = await Promise.all([
        api.getInvoices({ limit: 5 }),
        api.getDamageReports({ limit: 5 }),
        api.getBookings({ status: 'MENUNGGU_PERSETUJUAN', limit: 1 }),
      ]);
      setInvoices(invRes.items || []);
      setDamageReports(damageRes || []);
      setPendingBooking(bookingRes.items?.[0] || null);
    } catch (err) {
      console.error('Failed to load tenant dashboard data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
    loadTenantData();
  }, []);

  const activeBill = invoices.find(
    (inv) =>
      inv.status === 'BELUM_BAYAR' ||
      inv.status === 'TERLAMBAT' ||
      inv.status === 'DITOLAK'
  );

  const tenant = user?.tenant;
  const isInactive = tenant?.status === 'NONAKTIF';
  const room = tenant?.room || null;
  const roomNumber = room?.roomNumber || tenant?.roomNumber || null;
  const roomType = room?.type || null;
  const roomPrice = room?.price ?? null;

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-14 w-72 rounded-xl skeleton-warm" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 h-72 rounded-2xl border border-hairline skeleton-warm" />
          <div className="lg:col-span-5 h-72 rounded-2xl border border-hairline skeleton-warm" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="h-64 rounded-2xl border border-hairline skeleton-warm" />
          <div className="h-64 rounded-2xl border border-hairline skeleton-warm" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Calm Editorial Greeting Header (No Gradient Banner) */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-ink tracking-tight">
            Halo, {user?.name || 'Penghuni'}
          </h2>
          <p className="text-xs sm:text-[13px] text-ink-muted mt-1">
            Pantau tagihan sewa, detail unit kamar, dan progres laporan fasilitas Anda.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => navigate('/tenant/damage-reports')}
            className="btn-secondary text-xs px-3.5 py-2.5"
          >
            <Wrench className="w-3.5 h-3.5 text-ink-muted" strokeWidth={1.7} />
            Lapor Kerusakan
          </button>
          <button
            type="button"
            onClick={() => navigate('/tenant/invoices')}
            className="btn-primary text-xs px-4 py-2.5"
          >
            <Upload className="w-3.5 h-3.5" strokeWidth={1.8} />
            Unggah Bukti Transfer
          </button>
        </div>
      </div>

      {/* Top Asymmetric 2-Column Focus Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left (7 cols): Active Bill Status */}
        <div className="lg:col-span-7 surface-card p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-3">
              <span className="eyebrow-mono text-ink-muted">TAGIHAN BERJALAN</span>
              {activeBill ? (
                <StatusBadge status={activeBill.status} />
              ) : (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11.5px] font-semibold bg-sage-soft text-sage border border-sage-border">
                  <span className="w-1.5 h-1.5 rounded-full bg-sage" />
                  Semua Lunas
                </span>
              )}
            </div>

            {activeBill ? (
              <div className="mt-5">
                <h3 className="font-mono tabular-num text-3xl font-bold text-ink tracking-tight">
                  {formatIDR(activeBill.amount)}
                </h3>
                <p className="text-xs text-ink-muted mt-1.5">
                  Periode <strong className="text-ink">{activeBill.period}</strong> &middot; Kode{' '}
                  <span className="font-mono text-ink-secondary">{activeBill.invoiceCode}</span>
                </p>

                <div className="mt-5 p-3.5 rounded-[10px] bg-ochre-soft border border-ochre-border text-xs text-ink-secondary flex items-start gap-2.5 leading-relaxed">
                  <Clock className="w-4 h-4 text-ochre shrink-0 mt-0.5" strokeWidth={1.7} />
                  <span>
                    Jatuh tempo pada{' '}
                    <strong className="font-mono text-ink">
                      {new Date(activeBill.dueDate).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </strong>
                    . Transfer ke rekening pengelola lalu unggah bukti pembayaran Anda.
                  </span>
                </div>
              </div>
            ) : (
              <div className="mt-8 py-4 text-center">
                <div className="w-11 h-11 rounded-full bg-sage-soft border border-sage-border text-sage flex items-center justify-center mx-auto mb-3">
                  <CheckCircle2 className="w-5 h-5" strokeWidth={1.7} />
                </div>
                <p className="text-sm font-semibold text-ink">Tidak ada tagihan tertunggak</p>
                <p className="text-xs text-ink-muted mt-1 max-w-xs mx-auto leading-relaxed">
                  Seluruh tagihan sewa Anda telah terverifikasi lunas oleh pengelola kos.
                </p>
              </div>
            )}
          </div>

          <div className="mt-6 pt-4 border-t border-sand flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            {activeBill ? (
              <>
                <button
                  type="button"
                  onClick={() => navigate('/tenant/invoices')}
                  className="btn-primary text-xs px-4 py-2.5 flex-1 sm:flex-none"
                >
                  <Upload className="w-3.5 h-3.5" strokeWidth={1.8} />
                  Unggah Bukti Transfer Sekarang
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/tenant/invoices')}
                  className="text-xs font-semibold text-accent hover:text-accent-hover inline-flex items-center justify-center gap-1"
                >
                  Lihat rekening tujuan
                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.8} />
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => navigate('/tenant/invoices')}
                className="text-xs font-semibold text-accent hover:text-accent-hover inline-flex items-center gap-1"
              >
                Lihat riwayat tagihan & kuitansi
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.8} />
              </button>
            )}
          </div>
        </div>

        {/* Right (5 cols): My Room Summary Card */}
        <div className="lg:col-span-5 surface-card p-5 flex flex-col justify-between gap-4">
          {roomNumber && !isInactive ? (
            <>
              <div className="space-y-4">
                <div className="h-32 w-full rounded-[10px] overflow-hidden border border-hairline bg-linen">
                  <img
                    src={getRoomPhoto(roomNumber, roomType)}
                    alt={`Kamar ${roomNumber}`}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-mono text-xl font-bold text-ink tracking-tight">
                      Kamar {roomNumber}
                    </h3>
                    <p className="text-xs text-ink-muted mt-0.5">{roomType || 'Unit Hunian'}</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-sage-soft text-sage border border-sage-border">
                    <span className="w-1.5 h-1.5 rounded-full bg-sage" />
                    Terisi Aktif
                  </span>
                </div>

                <div className="divide-y divide-sand text-xs border-t border-sand">
                  <div className="py-2.5 flex items-center justify-between">
                    <span className="text-ink-muted">Tarif sewa / bulan</span>
                    <span className="font-mono tabular-num font-bold text-ink">
                      {roomPrice !== null ? formatIDR(roomPrice) : '—'}
                    </span>
                  </div>
                  <div className="py-2.5 flex items-center justify-between">
                    <span className="text-ink-muted">Mulai menempati</span>
                    <span className="font-mono text-ink">
                      {tenant?.leaseStartDate
                        ? new Date(tenant.leaseStartDate).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })
                        : '—'}
                    </span>
                  </div>
                  <div className="py-2.5 flex items-center justify-between">
                    <span className="text-ink-muted">Berakhir masa sewa</span>
                    <span className="font-mono text-ink">
                      {tenant?.leaseEndDate
                        ? new Date(tenant.leaseEndDate).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })
                        : 'Berjalan'}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate('/tenant/my-room')}
                className="btn-secondary w-full text-xs py-2"
              >
                Detail Fasilitas Kamar
                <ArrowRight className="w-3.5 h-3.5 text-ink-muted" strokeWidth={1.7} />
              </button>
            </>
          ) : (
            <div className="flex-1 flex flex-col justify-between gap-4 py-2">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="eyebrow-mono text-ink-muted">STATUS HUNIAN</span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-stonebadge-soft text-stonebadge border border-stonebadge-border">
                    <span className="w-1.5 h-1.5 rounded-full bg-stonebadge" />
                    {isInactive ? 'Masa Sewa Nonaktif' : 'Belum Dialokasikan'}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-ink tracking-tight">
                  Belum ada kamar aktif
                </h3>
                <p className="text-xs text-ink-muted leading-relaxed">
                  {isInactive
                    ? 'Akun Anda berstatus nonaktif karena masa sewa telah berakhir. Ingin kembali menyewa? Pilih unit yang tersedia langsung dari Katalog Kamar.'
                    : 'Pengelola belum mengalokasikan unit kamar ke akun Anda. Anda dapat memilih unit tersedia di Katalog Kamar untuk mengajukan sewa.'}
                </p>

                {pendingBooking && (
                  <div className="p-3 rounded-[10px] bg-ochre-soft border border-ochre-border text-xs text-ink-secondary flex items-start gap-2">
                    <Clock className="w-3.5 h-3.5 text-ochre shrink-0 mt-0.5" strokeWidth={1.8} />
                    <span>
                      Pengajuan{' '}
                      <strong className="font-mono text-ink">
                        Kamar {pendingBooking.room.roomNumber}
                      </strong>{' '}
                      (<span className="font-mono">{pendingBooking.bookingCode}</span>) sedang
                      menunggu persetujuan.
                    </span>
                  </div>
                )}
              </div>
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => navigate('/tenant/catalog')}
                  className="btn-primary w-full text-xs py-2.5"
                >
                  <Compass className="w-3.5 h-3.5" strokeWidth={1.8} />
                  {pendingBooking ? 'Pantau Status Pengajuan Kamar' : 'Lihat Katalog & Ajukan Sewa'}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/tenant/my-room')}
                  className="btn-secondary w-full text-xs py-2"
                >
                  Informasi & Kontak Pengelola
                  <ArrowRight className="w-3.5 h-3.5 text-ink-muted" strokeWidth={1.7} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom 2-Column History Panels (Hairline Rows, Zero Card-Inside-Card) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Recent Invoices */}
        <div className="surface-card overflow-hidden">
          <div className="px-5 py-4 border-b border-hairline flex items-center justify-between gap-2">
            <h3 className="text-[15px] font-bold text-ink tracking-tight">
              Riwayat tagihan & pembayaran
            </h3>
            <button
              type="button"
              onClick={() => navigate('/tenant/invoices')}
              className="text-xs font-semibold text-accent hover:text-accent-hover inline-flex items-center gap-1"
            >
              Semua tagihan
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.8} />
            </button>
          </div>

          {invoices.length === 0 ? (
            <div className="p-8 text-center text-xs text-ink-muted">
              Belum ada riwayat tagihan.
            </div>
          ) : (
            <div className="divide-y divide-sand">
              {invoices.slice(0, 4).map((inv) => (
                <div
                  key={inv.id}
                  onClick={() => navigate('/tenant/invoices')}
                  className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-hoverbg cursor-pointer transition-colors"
                >
                  <div className="min-w-0">
                    <span className="font-semibold text-xs text-ink block truncate">
                      {inv.period}
                    </span>
                    <span className="font-mono text-[11px] text-ink-muted tabular-num">
                      {inv.invoiceCode} &middot; {formatIDR(inv.amount)}
                    </span>
                  </div>
                  <StatusBadge status={inv.status} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Damage Reports */}
        <div className="surface-card overflow-hidden">
          <div className="px-5 py-4 border-b border-hairline flex items-center justify-between gap-2">
            <h3 className="text-[15px] font-bold text-ink tracking-tight">
              Laporan kerusakan fasilitas
            </h3>
            <button
              type="button"
              onClick={() => navigate('/tenant/damage-reports')}
              className="text-xs font-semibold text-accent hover:text-accent-hover"
            >
              + Buat laporan
            </button>
          </div>

          {damageReports.length === 0 ? (
            <div className="p-8 text-center text-xs text-ink-muted">
              Belum ada laporan fasilitas yang diajukan.
            </div>
          ) : (
            <div className="divide-y divide-sand">
              {damageReports.slice(0, 4).map((d) => (
                <div
                  key={d.id}
                  onClick={() => navigate('/tenant/damage-reports')}
                  className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-hoverbg cursor-pointer transition-colors"
                >
                  <div className="min-w-0">
                    <span className="font-semibold text-xs text-ink block truncate">
                      {d.title}
                    </span>
                    <span className="text-[11px] text-ink-muted">
                      {d.category} &middot;{' '}
                      <span className="font-mono">
                        {new Date(d.reportedAt).toLocaleDateString('id-ID', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                    </span>
                  </div>
                  <StatusBadge status={d.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
