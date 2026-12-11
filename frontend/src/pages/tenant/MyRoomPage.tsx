import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Check,
  Calendar,
  Shield,
  Phone,
  Home,
  DoorClosed,
  Compass,
  Repeat,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getRoomPhoto, formatIDR } from '../../utils/roomMedia';
import { PROPERTY_CONFIG, buildWhatsAppUrl } from '../../config/property';

export const MyRoomPage: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    refreshUser();
  }, []);

  const tenant = user?.tenant;
  const room = tenant?.room || null;
  const isInactive = tenant?.status === 'NONAKTIF';
  const roomNumber = room?.roomNumber || tenant?.roomNumber || null;

  const facilitiesList = room?.facilities
    ? room.facilities
        .split(',')
        .map((f) => f.trim())
        .filter(Boolean)
    : [];

  const houseRules = [
    'Tamu lawan jenis dilarang menginap di dalam kamar.',
    'Gerbang kos ditutup pukul 23:00 WIB (akses kunci/kartu mandiri tetap aktif).',
    'Dilarang merokok di dalam kamar ber-AC.',
    'Jaga kebersihan area dapur bersama dan buang sampah pada tempatnya.',
    'Pembayaran sewa dilakukan sebelum tanggal 10 setiap bulannya.',
  ];

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <div>
        <h2 className="text-xl sm:text-[22px] font-bold text-ink tracking-tight">
          Informasi kamar Anda
        </h2>
        <p className="text-xs sm:text-[13px] text-ink-muted mt-1">
          Rincian unit kamar sewa, fasilitas yang tersedia, dan tata tertib hunian.
        </p>
      </div>

      {/* Asymmetric 2:1 Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left (8 cols): Room Overview or Honest Unassigned State */}
        <div className="lg:col-span-8 surface-card p-6 space-y-6">
          {roomNumber && !isInactive ? (
            <>
              <div className="h-52 sm:h-60 w-full rounded-xl overflow-hidden border border-hairline bg-linen">
                <img
                  src={getRoomPhoto(roomNumber, room?.type)}
                  alt={`Interior Kamar ${roomNumber}`}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Identity & Price Row */}
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-sand">
                <div>
                  <span className="eyebrow-mono">UNIT TERDAFTAR</span>
                  <h3 className="font-mono text-2xl sm:text-3xl font-bold text-ink tracking-tight mt-1">
                    Kamar {roomNumber}
                  </h3>
                  <p className="text-sm text-ink-muted mt-0.5">{room?.type || 'Unit Hunian'}</p>
                </div>

                <div className="sm:text-right">
                  <span className="text-xs text-ink-muted block">Tarif sewa</span>
                  <span className="font-mono tabular-num text-xl sm:text-2xl font-bold text-ink">
                    {room?.price ? formatIDR(room.price) : '—'}
                  </span>
                  {room?.price && <span className="text-xs text-ink-muted"> / bulan</span>}
                </div>
              </div>

              {/* Lease Period Strip */}
              <div className="p-4 rounded-xl bg-linen border border-hairline flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-3">
                  <Calendar className="w-4 h-4 text-ink-muted shrink-0" strokeWidth={1.6} />
                  <div>
                    <span className="text-ink-muted block">Masa sewa aktif</span>
                    <span className="font-mono font-semibold text-ink mt-0.5 block">
                      {tenant?.leaseStartDate
                        ? new Date(tenant.leaseStartDate).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                          })
                        : '—'}{' '}
                      &mdash;{' '}
                      {tenant?.leaseEndDate
                        ? new Date(tenant.leaseEndDate).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                          })
                        : 'Berjalan'}
                    </span>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-sage-soft text-sage border border-sage-border self-start sm:self-auto">
                  <span className="w-1.5 h-1.5 rounded-full bg-sage" />
                  Aktif
                </span>
              </div>

              {/* Facilities Grid */}
              <div>
                <h4 className="font-bold text-sm text-ink mb-3.5 flex items-center gap-2">
                  <Home className="w-4 h-4 text-ink-muted" strokeWidth={1.6} />
                  Fasilitas kamar
                </h4>
                {facilitiesList.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {facilitiesList.map((fac, idx) => (
                      <div
                        key={idx}
                        className="px-3.5 py-2.5 rounded-[10px] bg-canvas border border-hairline flex items-center gap-2.5 text-xs font-medium text-ink-secondary"
                      >
                        <Check className="w-4 h-4 text-sage shrink-0" strokeWidth={2} />
                        <span>{fac}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-ink-muted">
                    Data fasilitas belum dicantumkan untuk unit ini.
                  </p>
                )}
              </div>

              {/* Subtle Room-Switch Action */}
              <div className="pt-4 border-t border-sand flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs text-ink-muted">
                  Ingin upgrade tipe kamar atau melihat unit lain yang tersedia?
                </p>
                <button
                  type="button"
                  onClick={() => navigate('/tenant/catalog')}
                  className="btn-secondary text-xs px-3.5 py-2 shrink-0 self-start sm:self-auto"
                >
                  <Repeat className="w-3.5 h-3.5 text-ink-muted" strokeWidth={1.7} />
                  Lihat Katalog & Pindah Kamar
                </button>
              </div>
            </>
          ) : (
            <div className="py-10 text-center space-y-4">
              <div className="w-12 h-12 rounded-xl bg-linen border border-hairline flex items-center justify-center text-ink-muted mx-auto">
                <DoorClosed className="w-6 h-6" strokeWidth={1.5} />
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-bold text-ink tracking-tight">
                  {isInactive ? 'Masa sewa telah berakhir' : 'Belum ada unit kamar dialokasikan'}
                </h3>
                <p className="text-xs text-ink-muted max-w-md mx-auto leading-relaxed">
                  {isInactive
                    ? 'Status akun penghuni Anda saat ini Nonaktif dan tidak lagi menempati unit kamar. Anda dapat mengajukan sewa unit baru lewat Katalog Kamar atau mengunduh kuitansi lama di menu Tagihan & Bayar.'
                    : 'Akun Anda belum terhubung dengan nomor kamar tertentu. Jelajahi Katalog Kamar untuk memilih unit dan mengajukan sewa langsung.'}
                </p>
              </div>
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => navigate('/tenant/catalog')}
                  className="btn-primary text-xs px-5 py-2.5"
                >
                  <Compass className="w-3.5 h-3.5" strokeWidth={1.8} />
                  Lihat Katalog & Ajukan Sewa
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right (4 cols): House Rules & Contact */}
        <div className="lg:col-span-4 space-y-5">
          <div className="surface-card p-6 space-y-4">
            <h4 className="font-bold text-sm text-ink flex items-center gap-2">
              <Shield className="w-4 h-4 text-ink-muted" strokeWidth={1.6} />
              Tata tertib kos
            </h4>
            <ol className="space-y-3 text-xs text-ink-secondary">
              {houseRules.map((rule, idx) => (
                <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                  <span className="font-mono text-[11px] font-semibold text-accent mt-0.5 shrink-0">
                    0{idx + 1}
                  </span>
                  <span>{rule}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="p-6 rounded-2xl bg-linen border border-hairline space-y-3">
            <h4 className="font-bold text-sm text-ink">Kontak pengelola kos</h4>
            <div>
              <p className="text-xs font-semibold text-ink">{PROPERTY_CONFIG.managerName}</p>
              <p className="text-[11.5px] text-ink-muted mt-0.5">
                {PROPERTY_CONFIG.managerRole} &middot; Respons {PROPERTY_CONFIG.serviceHours}
              </p>
            </div>
            <a
              href={buildWhatsAppUrl()}
              target="_blank"
              rel="noreferrer"
              className="btn-primary w-full text-xs py-2.5 mt-1"
            >
              <Phone className="w-3.5 h-3.5" strokeWidth={1.8} />
              Hubungi via WhatsApp
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
