import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Phone,
  KeyRound,
  Clock,
  XCircle,
  Calendar,
  ArrowRight,
  Repeat,
  Images,
} from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { StatusBadge } from '../../components/StatusBadge';
import { EmptyState } from '../../components/EmptyState';
import { BookingRequestModal } from '../../components/BookingRequestModal';
import { RoomDetailModal } from '../../components/RoomDetailModal';
import { ConfirmationDialog } from '../../components/ConfirmationDialog';
import { getRoomPhoto, getRoomGallery, formatIDR } from '../../utils/roomMedia';
import { calculateLeaseEndDate, formatLeaseDateShort } from '../../utils/leaseDate';
import { buildWhatsAppUrl } from '../../config/property';
import { BookingRequest, Room } from '../../types';

export const TenantCatalogPage: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const { success, error } = useToast();
  const navigate = useNavigate();

  const [rooms, setRooms] = useState<Room[]>([]);
  const [bookings, setBookings] = useState<BookingRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('TERSEDIA');
  const [typeFilter, setTypeFilter] = useState('ALL');

  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [selectedBookingDuration, setSelectedBookingDuration] = useState<number>(1);
  const [detailTarget, setDetailTarget] = useState<{ room: Room; index: number } | null>(null);
  const [cancelTarget, setCancelTarget] = useState<BookingRequest | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const [roomsRes, bookingsRes] = await Promise.all([
        api.getRooms({
          search,
          status: statusFilter,
          type: typeFilter,
        }),
        api.getBookings({ limit: 10 }),
      ]);
      setRooms(roomsRes.items || []);
      setBookings(bookingsRes.items || []);
    } catch (err) {
      console.error('Failed to load tenant catalog', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  useEffect(() => {
    loadData();
  }, [search, statusFilter, typeFilter]);

  const pendingBooking = useMemo(
    () => bookings.find((b) => b.status === 'MENUNGGU_PERSETUJUAN') || null,
    [bookings]
  );

  const isActiveTenant = Boolean(
    user?.tenant?.status === 'AKTIF' && user?.tenant?.roomId
  );
  const currentRoomNumber =
    user?.tenant?.room?.roomNumber || user?.tenant?.roomNumber || null;

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await api.cancelBooking(cancelTarget.id);
      success(`Pengajuan ${cancelTarget.bookingCode} berhasil dibatalkan.`);
      setCancelTarget(null);
      await loadData();
    } catch (err: any) {
      error(err.message || 'Gagal membatalkan pengajuan.');
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-[22px] font-bold text-ink tracking-tight">
            {isActiveTenant ? 'Katalog kamar & pengajuan pindah' : 'Pilih kamar & ajukan sewa'}
          </h2>
          <p className="text-xs sm:text-[13px] text-ink-muted mt-1">
            {isActiveTenant
              ? `Anda saat ini menempati Kamar ${currentRoomNumber}. Jelajahi unit tersedia jika ingin mengajukan pindah kamar atau tanyakan detail ke pengelola.`
              : 'Pilih unit kamar yang tersedia untuk diajukan sewa, atau tanyakan ketersediaan serta jadwal survei melalui WhatsApp.'}
          </p>
        </div>

        <a
          href={buildWhatsAppUrl(
            `Halo Pengelola KosManage, saya ${user?.name || 'penghuni'} ingin menanyakan ketersediaan kamar kos saat ini.`
          )}
          target="_blank"
          rel="noreferrer"
          className="btn-secondary text-xs px-3.5 py-2.5 self-start sm:self-auto shrink-0"
        >
          <Phone className="w-3.5 h-3.5 text-ink-muted" strokeWidth={1.7} />
          Tanya Pengelola via WA
        </a>
      </div>

      {/* My Booking Requests Panel (shown when tenant has booking history) */}
      {bookings.length > 0 && (
        <section className="surface-card overflow-hidden">
          <div className="px-5 py-4 border-b border-hairline flex items-center justify-between gap-3">
            <div>
              <h3 className="text-[15px] font-bold text-ink tracking-tight">
                Riwayat pengajuan kamar saya
              </h3>
              <p className="text-xs text-ink-muted mt-0.5">
                Pantau status persetujuan pengajuan sewa atau pindah kamar Anda.
              </p>
            </div>
            {pendingBooking && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-ochre-soft text-ochre border border-ochre-border shrink-0">
                <Clock className="w-3 h-3" strokeWidth={2} />
                1 Menunggu
              </span>
            )}
          </div>

          <div className="divide-y divide-sand">
            {bookings.slice(0, 5).map((b) => (
              <div
                key={b.id}
                className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-hoverbg/50 transition-colors"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-ink">{b.bookingCode}</span>
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-linen border border-hairline text-ink-secondary">
                      {b.requestType === 'PINDAH_KAMAR' ? 'Pindah Kamar' : 'Sewa Baru'}
                    </span>
                    <StatusBadge status={b.status} />
                  </div>

                  <p className="text-xs text-ink-secondary">
                    <strong className="font-mono text-ink">Kamar {b.room.roomNumber}</strong>{' '}
                    ({b.room.type}) &middot;{' '}
                    <span className="font-mono tabular-num">{formatIDR(b.room.price)}/bln</span>{' '}
                    &middot; Masa sewa{' '}
                    <span className="font-mono text-ink">
                      {formatLeaseDateShort(b.plannedMoveInDate)} &ndash;{' '}
                      {formatLeaseDateShort(
                        b.plannedEndDate ||
                          calculateLeaseEndDate(b.plannedMoveInDate, b.durationMonths)
                      )}
                    </span>{' '}
                    ({b.durationMonths} bln)
                  </p>

                  {b.rejectionReason && (
                    <p className="text-xs text-crimson">Alasan: {b.rejectionReason}</p>
                  )}
                  {b.adminNotes && (
                    <p className="text-xs text-ink-muted">Catatan pengelola: {b.adminNotes}</p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
                  {b.status === 'MENUNGGU_PERSETUJUAN' && (
                    <button
                      type="button"
                      onClick={() => setCancelTarget(b)}
                      className="btn-secondary text-xs px-3 py-1.5 text-crimson hover:border-crimson/40"
                    >
                      <XCircle className="w-3.5 h-3.5" strokeWidth={1.7} />
                      Batalkan
                    </button>
                  )}
                  {b.status === 'DISETUJUI' && (
                    <button
                      type="button"
                      onClick={() => navigate('/tenant/invoices')}
                      className="text-xs font-semibold text-accent hover:text-accent-hover inline-flex items-center gap-1"
                    >
                      Lihat Tagihan
                      <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.8} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Search & Filter Toolbar */}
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
            placeholder="Cari nomor kamar, tipe, atau fasilitas (AC, KM Dalam, Balkon)..."
            className="w-full pl-9 pr-3 py-2 bg-transparent text-xs sm:text-[13px] text-ink placeholder:text-ink-faint focus:outline-none"
          />
        </div>

        <div className="hidden sm:block w-px h-6 bg-hairline shrink-0" />

        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter status unit"
            className="flex-1 sm:flex-none px-3 py-2 bg-canvas border border-hairline rounded-[8px] text-xs font-medium text-ink focus:outline-none focus:border-accent min-h-[38px]"
          >
            <option value="TERSEDIA">Tersedia Saja</option>
            <option value="ALL">Semua Unit</option>
            <option value="TERISI">Terisi</option>
            <option value="DALAM_PERBAIKAN">Dalam Perbaikan</option>
          </select>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            aria-label="Filter tipe unit"
            className="flex-1 sm:flex-none px-3 py-2 bg-canvas border border-hairline rounded-[8px] text-xs font-medium text-ink focus:outline-none focus:border-accent min-h-[38px]"
          >
            <option value="ALL">Semua Tipe</option>
            <option value="Standard Single">Standard Single</option>
            <option value="Deluxe Ensuite">Deluxe Ensuite</option>
            <option value="VIP Executive">VIP Executive</option>
          </select>
        </div>
      </div>

      {/* Pending notice explaining why other rooms can't be double-booked */}
      {pendingBooking && (
        <div className="px-4 py-3 rounded-xl bg-linen border border-hairline flex items-center gap-2.5 text-xs text-ink-secondary">
          <Calendar className="w-4 h-4 text-ink-muted shrink-0" strokeWidth={1.6} />
          <span>
            Anda sedang memiliki pengajuan aktif untuk{' '}
            <strong className="font-mono text-ink">Kamar {pendingBooking.room.roomNumber}</strong>.
            Batalkan pengajuan tersebut di atas terlebih dahulu jika ingin memilih kamar lain.
          </span>
        </div>
      )}

      {/* Room Cards Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="surface-card overflow-hidden">
              <div className="h-44 skeleton-warm" />
              <div className="p-5 space-y-3">
                <div className="h-4 w-24 rounded skeleton-warm" />
                <div className="h-5 w-36 rounded skeleton-warm" />
                <div className="h-10 w-full rounded-[10px] skeleton-warm mt-3" />
              </div>
            </div>
          ))}
        </div>
      ) : rooms.length === 0 ? (
        <EmptyState
          title="Tidak ada unit kamar sesuai filter"
          description="Ubah filter status atau kata kunci pencarian untuk melihat unit kamar lainnya."
          actionLabel="Tampilkan Semua Unit"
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
            const isOwnCurrentRoom = Boolean(
              isActiveTenant && user?.tenant?.roomId === room.id
            );
            const isPendingThisRoom = pendingBooking?.roomId === room.id;
            const photoCount = getRoomGallery(room, idx).length;
            const waUrl = buildWhatsAppUrl(
              `Halo Pengelola KosManage, saya ${user?.name || 'penghuni'} tertarik dengan Kamar ${room.roomNumber} (${room.type}). Apakah unit masih tersedia?`
            );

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
                className="surface-card surface-card-hover overflow-hidden flex flex-col group cursor-pointer text-left focus:outline-none focus:ring-2 focus:ring-accent/40"
              >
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
                      <h3 className="text-[16.5px] font-bold text-ink tracking-tight leading-snug group-hover:text-accent transition-colors">
                        {room.type}
                      </h3>
                      <p className="font-mono tabular-num text-[16.5px] font-semibold text-ink mt-1">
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

                    <div className="flex flex-wrap gap-1.5 pt-0.5">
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

                  {/* Primary Booking CTA + Secondary WhatsApp CTA */}
                  <div
                    className="pt-3 border-t border-sand"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {room.status === 'TERSEDIA' ? (
                      <div className="flex items-center gap-2">
                        {isPendingThisRoom ? (
                          <span className="flex-1 py-2.5 px-3 rounded-[10px] text-xs font-semibold bg-ochre-soft text-ochre border border-ochre-border inline-flex items-center justify-center gap-1.5">
                            <Clock className="w-3.5 h-3.5" strokeWidth={1.8} />
                            Menunggu Persetujuan
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedBookingDuration(1);
                              setSelectedRoom(room);
                            }}
                            disabled={Boolean(pendingBooking)}
                            className="btn-primary flex-1 text-xs py-2.5"
                          >
                            {isActiveTenant ? (
                              <Repeat className="w-3.5 h-3.5" strokeWidth={1.8} />
                            ) : (
                              <KeyRound className="w-3.5 h-3.5" strokeWidth={1.8} />
                            )}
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

      {/* Room Detail & Multi-Photo Inspection Modal */}
      <RoomDetailModal
        isOpen={Boolean(detailTarget)}
        onClose={() => setDetailTarget(null)}
        room={detailTarget?.room || null}
        cardIndex={detailTarget?.index}
        isAdmin={false}
        isActiveTenant={isActiveTenant}
        isOwnCurrentRoom={Boolean(
          isActiveTenant && detailTarget && user?.tenant?.roomId === detailTarget.room.id
        )}
        hasPendingBooking={Boolean(pendingBooking)}
        isPendingThisRoom={Boolean(
          pendingBooking && detailTarget && pendingBooking.roomId === detailTarget.room.id
        )}
        tenantName={user?.name}
        onRequestBooking={(room, durationMonths) => {
          setSelectedBookingDuration(durationMonths);
          setSelectedRoom(room);
        }}
        onGoToMyRoom={() => navigate('/tenant/my-room')}
      />

      {/* Booking Request Modal */}
      <BookingRequestModal
        isOpen={Boolean(selectedRoom)}
        onClose={() => setSelectedRoom(null)}
        room={selectedRoom}
        initialDurationMonths={selectedBookingDuration}
        onSuccess={() => {
          loadData();
        }}
      />

      {/* Cancel Booking Confirmation */}
      <ConfirmationDialog
        isOpen={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleConfirmCancel}
        title="Batalkan pengajuan kamar?"
        message={
          cancelTarget
            ? `Pengajuan ${cancelTarget.bookingCode} untuk Kamar ${cancelTarget.room.roomNumber} akan dibatalkan. Anda dapat mengajukan unit kamar lain setelahnya.`
            : ''
        }
        confirmLabel="Ya, Batalkan"
        cancelLabel="Kembali"
        variant="warning"
        loading={cancelling}
      />
    </div>
  );
};
