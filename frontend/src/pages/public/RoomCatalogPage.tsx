import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Phone,
  ArrowUpRight,
  ShieldCheck,
  Wifi,
  MapPin,
  LayoutDashboard,
  KeyRound,
  Clock,
  Images,
  ArrowRight,
} from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { StatusBadge } from '../../components/StatusBadge';
import { EmptyState } from '../../components/EmptyState';
import { BrandMark } from '../../components/BrandMark';
import { BookingRequestModal } from '../../components/BookingRequestModal';
import { RoomDetailModal } from '../../components/RoomDetailModal';
import { HERO_ROOM_PHOTO, getRoomPhoto, getRoomGallery, formatIDR } from '../../utils/roomMedia';
import { PROPERTY_CONFIG, buildWhatsAppUrl } from '../../config/property';
import { BookingRequest, Room } from '../../types';

export const RoomCatalogPage: React.FC = () => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('TERSEDIA');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [selectedBookingDuration, setSelectedBookingDuration] = useState<number>(1);
  const [detailTarget, setDetailTarget] = useState<{ room: Room; index: number } | null>(null);
  const [pendingBooking, setPendingBooking] = useState<BookingRequest | null>(null);

  const { user, isAdmin, isTenant } = useAuth();
  const navigate = useNavigate();

  const loadRooms = async () => {
    try {
      setLoading(true);
      const data = await api.getRooms({
        search,
        status: statusFilter,
        type: typeFilter,
      });
      setRooms(data.items || []);
    } catch (err) {
      console.error('Failed to load room catalog', err);
    } finally {
      setLoading(false);
    }
  };

  const loadPendingBooking = async () => {
    if (!isTenant) {
      setPendingBooking(null);
      return;
    }
    try {
      const res = await api.getBookings({ status: 'MENUNGGU_PERSETUJUAN', limit: 1 });
      setPendingBooking(res.items?.[0] || null);
    } catch {
      // Ignore quietly on public view
    }
  };

  useEffect(() => {
    loadRooms();
  }, [search, statusFilter, typeFilter]);

  useEffect(() => {
    loadPendingBooking();
  }, [isTenant]);

  const counts = useMemo(() => {
    const tersedia = rooms.filter((r) => r.status === 'TERSEDIA').length;
    const terisi = rooms.filter((r) => r.status === 'TERISI').length;
    const perbaikan = rooms.filter((r) => r.status === 'DALAM_PERBAIKAN').length;
    return { tersedia, terisi, perbaikan };
  }, [rooms]);

  const dashboardPath = isAdmin ? '/admin/dashboard' : '/tenant/dashboard';
  const isActiveTenant = Boolean(
    isTenant && user?.tenant?.status === 'AKTIF' && user?.tenant?.roomId
  );

  return (
    <div className="min-h-[100dvh] bg-canvas text-ink flex flex-col">
      {/* Minimal Sticky Top Navbar */}
      <header className="sticky top-0 z-30 h-16 border-b border-hairline bg-canvas/95 backdrop-blur-sm">
        <div className="max-w-[1280px] h-full mx-auto px-5 sm:px-8 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-2.5 text-left"
          >
            <BrandMark size="md" />
            <span className="font-bold text-[15.5px] tracking-tight text-ink">KosManage</span>
          </button>

          <nav className="hidden md:flex items-center gap-8 text-[13.5px] font-medium text-ink-muted">
            <a href="#katalog" className="text-ink font-semibold transition-colors">
              Katalog Kamar
            </a>
            <a href="#fasilitas" className="hover:text-ink transition-colors">
              Fasilitas
            </a>
            <a href="#kontak" className="hover:text-ink transition-colors">
              Lokasi & Kontak
            </a>
          </nav>

          {user ? (
            <button
              type="button"
              onClick={() => navigate(dashboardPath)}
              className="btn-secondary text-xs sm:text-[13px] px-4 py-2"
            >
              <LayoutDashboard className="w-3.5 h-3.5 text-ink-muted" strokeWidth={1.7} />
              Ke Dashboard
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => navigate('/register')}
                className="text-xs sm:text-[13px] font-semibold text-ink-secondary hover:text-ink px-3 py-2 rounded-[10px] hover:bg-linen transition-colors"
              >
                Daftar
              </button>
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="btn-secondary text-xs sm:text-[13px] px-4 py-2"
              >
                Masuk Portal
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Asymmetric Editorial Split Hero */}
      <section className="max-w-[1280px] w-full mx-auto px-5 sm:px-8 pt-10 pb-8 lg:pt-14 lg:pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-5 animate-fade-up">
            <div className="eyebrow-mono">KATALOG KAMAR &middot; REAL-TIME</div>
            <h1
              className="text-[clamp(2rem,3.6vw,2.75rem)] font-bold text-ink tracking-[-0.03em] leading-[1.12]"
              style={{ textWrap: 'balance' }}
            >
              Hunian nyaman dengan pengelolaan transparan.
            </h1>
            <p className="text-sm sm:text-[15px] text-ink-muted leading-relaxed max-w-[56ch]">
              Cek ketersediaan unit, ajukan sewa langsung dari katalog, atau tanyakan jadwal survei
              kamar ke pengelola via WhatsApp tanpa perantara.
            </p>

            {/* Inline Search & Filter Toolbar */}
            <div className="surface-card p-2.5 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <div className="relative flex-1">
                <Search
                  className="w-4 h-4 text-ink-faint absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  strokeWidth={1.6}
                />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari tipe atau fasilitas (AC, WiFi, KM Dalam)..."
                  className="w-full pl-9 pr-3 py-2.5 bg-transparent text-xs sm:text-[13px] text-ink placeholder:text-ink-faint focus:outline-none"
                />
              </div>

              <div className="hidden sm:block w-px h-6 bg-hairline shrink-0" />

              <div className="flex items-center gap-2">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  aria-label="Filter status kamar"
                  className="flex-1 sm:flex-none px-3 py-2 bg-canvas border border-hairline rounded-[8px] text-xs font-medium text-ink focus:outline-none focus:border-accent min-h-[40px]"
                >
                  <option value="TERSEDIA">Tersedia Saja</option>
                  <option value="ALL">Semua Unit</option>
                  <option value="TERISI">Terisi</option>
                  <option value="DALAM_PERBAIKAN">Dalam Perbaikan</option>
                </select>

                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  aria-label="Filter tipe kamar"
                  className="flex-1 sm:flex-none px-3 py-2 bg-canvas border border-hairline rounded-[8px] text-xs font-medium text-ink focus:outline-none focus:border-accent min-h-[40px]"
                >
                  <option value="ALL">Semua Tipe</option>
                  <option value="Standard Single">Standard Single</option>
                  <option value="Deluxe Ensuite">Deluxe Ensuite</option>
                  <option value="VIP Executive">VIP Executive</option>
                </select>
              </div>
            </div>
          </div>

          {/* Right: Clean Sunlit Architectural Room Photograph */}
          <div className="lg:col-span-5 animate-fade-up" style={{ animationDelay: '80ms' }}>
            <div className="rounded-2xl overflow-hidden border border-hairline bg-linen aspect-[16/10] shadow-whisper">
              <img
                src={HERO_ROOM_PHOTO}
                alt="Interior kamar kos modern minimalis bermandikan cahaya alami"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Room Catalog Grid */}
      <main id="katalog" className="max-w-[1280px] w-full mx-auto px-5 sm:px-8 pb-16 flex-1">
        {/* Logged-in Tenant Pending Booking Cue */}
        {isTenant && pendingBooking && (
          <div className="mb-6 p-4 rounded-xl bg-ochre-soft border border-ochre-border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-start sm:items-center gap-2.5 text-ink-secondary">
              <Clock className="w-4 h-4 text-ochre shrink-0 mt-0.5 sm:mt-0" strokeWidth={1.75} />
              <span>
                Pengajuan Anda untuk{' '}
                <strong className="font-mono text-ink">
                  Kamar {pendingBooking.room.roomNumber}
                </strong>{' '}
                (<span className="font-mono">{pendingBooking.bookingCode}</span>) sedang menunggu
                persetujuan pengelola.
              </span>
            </div>
            <button
              type="button"
              onClick={() => navigate('/tenant/catalog')}
              className="font-semibold text-accent hover:text-accent-hover shrink-0 text-left sm:text-right"
            >
              Kelola di Portal &rarr;
            </button>
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-5 mb-6 border-b border-hairline">
          <p className="text-xs sm:text-[13px] text-ink-muted">
            Menampilkan <strong className="font-mono text-ink">{rooms.length}</strong> unit kamar
          </p>
          {!loading && rooms.length > 0 && (
            <p className="font-mono text-[11.5px] text-ink-muted tabular-num">
              {counts.tersedia} Tersedia &middot; {counts.terisi} Terisi &middot;{' '}
              {counts.perbaikan} Perbaikan
            </p>
          )}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="surface-card overflow-hidden flex flex-col">
                <div className="h-48 skeleton-warm" />
                <div className="p-5 space-y-3">
                  <div className="h-4 w-24 rounded skeleton-warm" />
                  <div className="h-5 w-40 rounded skeleton-warm" />
                  <div className="h-6 w-32 rounded skeleton-warm" />
                  <div className="h-10 w-full rounded-[10px] skeleton-warm mt-4" />
                </div>
              </div>
            ))}
          </div>
        ) : rooms.length === 0 ? (
          <EmptyState
            title="Tidak ada kamar yang sesuai kriteria"
            description="Coba ubah filter status ketersediaan atau kata kunci pencarian untuk melihat unit lainnya."
            actionLabel="Tampilkan Semua Kamar"
            onAction={() => {
              setSearch('');
              setStatusFilter('ALL');
              setTypeFilter('ALL');
            }}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {rooms.map((room, idx) => {
              const facilities = room.facilities
                .split(',')
                .map((f) => f.trim())
                .filter(Boolean);
              const waUrl = buildWhatsAppUrl(
                `Halo Pengelola KosManage, saya tertarik dengan Kamar ${room.roomNumber} (${room.type}). Apakah unit masih tersedia dan bisa dijadwalkan survei?`
              );
              const isOwnCurrentRoom = Boolean(
                isActiveTenant && user?.tenant?.roomId === room.id
              );
              const isPendingForThisRoom = pendingBooking?.roomId === room.id;
              const photoCount = getRoomGallery(room, idx).length;

              return (
                <article
                  key={room.id}
                  onClick={() => setDetailTarget({ room, index: idx })}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setDetailTarget({ room, index: idx });
                    }
                  }}
                  aria-label={`Lihat detail dan foto Kamar ${room.roomNumber} ${room.type}`}
                  className="surface-card surface-card-hover overflow-hidden flex flex-col group animate-fade-up cursor-pointer text-left focus:outline-none focus:ring-2 focus:ring-accent/40"
                  style={{ animationDelay: `${Math.min(idx * 45, 270)}ms` }}
                >
                  {/* Sunlit Room Photo */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-linen border-b border-hairline">
                    <img
                      src={room.photoUrl || getRoomPhoto(room.roomNumber, room.type, idx)}
                      alt={`Kamar ${room.roomNumber} - ${room.type}`}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 ease-spring group-hover:scale-[1.03]"
                    />
                    <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-2 py-1 rounded-md bg-canvas/90 backdrop-blur-sm border border-hairline font-mono text-[10.5px] font-semibold text-ink shadow-whisper">
                      <Images className="w-3 h-3 text-accent" strokeWidth={1.7} />
                      {photoCount} Foto
                    </span>
                  </div>

                  {/* Card Body */}
                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-semibold text-ink-muted tracking-wider">
                          Kamar {room.roomNumber}
                          {room.size ? ` · ${room.size}` : ''}
                        </span>
                        <StatusBadge status={room.status} />
                      </div>

                      <div>
                        <h3 className="text-[17px] font-bold text-ink tracking-tight leading-snug group-hover:text-accent transition-colors">
                          {room.type}
                        </h3>
                        <p className="font-mono tabular-num text-[17px] font-semibold text-ink mt-1">
                          {formatIDR(room.price)}
                          <span className="font-sans text-xs font-normal text-ink-muted">
                            {' '}
                            / bulan
                          </span>
                        </p>
                      </div>

                      {room.description && (
                        <p className="text-xs text-ink-muted leading-relaxed line-clamp-2">
                          {room.description}
                        </p>
                      )}

                      {/* Facilities Tags */}
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {facilities.slice(0, 4).map((f, fIdx) => (
                          <span
                            key={fIdx}
                            className="text-[11px] font-medium px-2.5 py-1 rounded-[6px] bg-linen border border-hairline text-ink-secondary"
                          >
                            {f}
                          </span>
                        ))}
                        {facilities.length > 4 && (
                          <span className="text-[11px] font-medium px-2.5 py-1 rounded-[6px] bg-canvas border border-hairline text-ink-muted">
                            +{facilities.length - 4} lainnya
                          </span>
                        )}
                      </div>

                      <div className="pt-0.5 inline-flex items-center gap-1 text-xs font-semibold text-accent group-hover:underline underline-offset-4">
                        Lihat detail &amp; foto kamar
                        <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.8} />
                      </div>
                    </div>

                    {/* Pinned Bottom Action: 1 Primary Terracotta CTA + 1 Quiet Secondary WA CTA */}
                    <div
                      className="pt-3 border-t border-sand"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {room.status === 'TERSEDIA' ? (
                        isAdmin ? (
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => navigate('/admin/rooms')}
                              className="btn-secondary flex-1 text-xs py-2.5"
                            >
                              Kelola di Admin
                            </button>
                            <a
                              href={waUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="btn-secondary text-xs px-3 py-2.5 shrink-0"
                              title="Pratinjau tautan WhatsApp"
                            >
                              <Phone className="w-3.5 h-3.5 text-ink-muted" strokeWidth={1.7} />
                              WA
                            </a>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            {isPendingForThisRoom ? (
                              <button
                                type="button"
                                onClick={() => navigate('/tenant/catalog')}
                                className="flex-1 py-2.5 px-3 rounded-[10px] text-xs font-semibold bg-ochre-soft text-ochre border border-ochre-border inline-flex items-center justify-center gap-1.5"
                              >
                                <Clock className="w-3.5 h-3.5" strokeWidth={1.8} />
                                Menunggu Persetujuan
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedBookingDuration(1);
                                  setSelectedRoom(room);
                                }}
                                disabled={Boolean(pendingBooking)}
                                title={
                                  pendingBooking
                                    ? 'Anda sudah memiliki pengajuan yang menunggu persetujuan'
                                    : undefined
                                }
                                className="btn-primary flex-1 text-xs py-2.5"
                              >
                                <KeyRound className="w-3.5 h-3.5" strokeWidth={1.8} />
                                {isActiveTenant ? 'Ajukan Pindah' : 'Ajukan Sewa'}
                              </button>
                            )}

                            <a
                              href={waUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="btn-secondary text-xs px-3 py-2.5 shrink-0"
                              title={`Tanya ketersediaan Kamar ${room.roomNumber} via WhatsApp`}
                            >
                              <Phone className="w-3.5 h-3.5 text-ink-muted" strokeWidth={1.7} />
                              Tanya WA
                            </a>
                          </div>
                        )
                      ) : isOwnCurrentRoom ? (
                        <button
                          type="button"
                          onClick={() => navigate('/tenant/my-room')}
                          className="w-full py-2.5 px-4 rounded-[10px] text-xs font-semibold bg-sage-soft text-sage border border-sage-border hover:bg-sage-soft/80 transition-colors"
                        >
                          Kamar Anda saat ini
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setDetailTarget({ room, index: idx })}
                          className="w-full py-2.5 px-4 rounded-[10px] text-xs font-medium bg-linen text-ink-muted border border-hairline hover:bg-sand/70 transition-colors"
                        >
                          {room.status === 'TERISI'
                            ? 'Unit sedang ditempati · Lihat Detail'
                            : 'Dalam masa perbaikan · Lihat Detail'}
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      {/* Architectural Highlights Band */}
      <section id="fasilitas" className="bg-linen border-t border-hairline">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-12 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-2">
            <Wifi className="w-5 h-5 text-accent" strokeWidth={1.6} />
            <h4 className="text-sm font-bold text-ink">Fasilitas terawat & jelas</h4>
            <p className="text-xs text-ink-muted leading-relaxed">
              Setiap unit dilengkapi AC, WiFi berkecepatan tinggi, dan layanan pelaporan kendala
              fasilitas langsung dari portal penghuni.
            </p>
          </div>

          <div className="space-y-2">
            <ShieldCheck className="w-5 h-5 text-accent" strokeWidth={1.6} />
            <h4 className="text-sm font-bold text-ink">Tagihan & kuitansi digital resmi</h4>
            <p className="text-xs text-ink-muted leading-relaxed">
              Pengingat jatuh tempo dikirim otomatis melalui WhatsApp, dan setiap pembayaran
              terverifikasi menghasilkan kuitansi digital resmi.
            </p>
          </div>

          <div id="kontak" className="space-y-2">
            <MapPin className="w-5 h-5 text-accent" strokeWidth={1.6} />
            <h4 className="text-sm font-bold text-ink">Hubungi pengelola langsung</h4>
            <p className="text-xs text-ink-muted leading-relaxed">
              Dikelola langsung oleh {PROPERTY_CONFIG.managerName}. Jadwalkan survei kamar atau
              tanyakan ketersediaan unit kapan saja.
            </p>
            <a
              href={buildWhatsAppUrl()}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:text-accent-hover pt-1"
            >
              Chat WhatsApp Pengelola
              <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.8} />
            </a>
          </div>
        </div>
      </section>

      {/* Minimal Footer */}
      <footer className="border-t border-hairline bg-canvas">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-ink-muted">
          <p>KosManage &copy; 2026 &middot; Sistem Informasi Manajemen Kos</p>
          <div className="flex items-center gap-5">
            <a href="#katalog" className="hover:text-ink transition-colors">
              Katalog Kamar
            </a>
            <button
              type="button"
              onClick={() => navigate(user ? dashboardPath : '/login')}
              className="hover:text-ink transition-colors"
            >
              {user ? 'Ke Dashboard' : 'Masuk Portal'}
            </button>
          </div>
        </div>
      </footer>

      {/* Room Detail & Multi-Photo Inspection Modal */}
      <RoomDetailModal
        isOpen={Boolean(detailTarget)}
        onClose={() => setDetailTarget(null)}
        room={detailTarget?.room || null}
        cardIndex={detailTarget?.index}
        isAdmin={isAdmin}
        isActiveTenant={isActiveTenant}
        isOwnCurrentRoom={Boolean(
          isActiveTenant && detailTarget && user?.tenant?.roomId === detailTarget.room.id
        )}
        hasPendingBooking={Boolean(pendingBooking)}
        isPendingThisRoom={Boolean(
          pendingBooking && detailTarget && pendingBooking.roomId === detailTarget.room.id
        )}
        tenantName={isTenant ? user?.name : undefined}
        onRequestBooking={(room, durationMonths) => {
          setSelectedBookingDuration(durationMonths);
          setSelectedRoom(room);
        }}
        onManageRoom={() => navigate('/admin/rooms')}
        onGoToMyRoom={() => navigate('/tenant/my-room')}
      />

      {/* Booking Request Modal */}
      <BookingRequestModal
        isOpen={Boolean(selectedRoom)}
        onClose={() => setSelectedRoom(null)}
        room={selectedRoom}
        initialDurationMonths={selectedBookingDuration}
        onSuccess={() => {
          loadPendingBooking();
        }}
      />
    </div>
  );
};
