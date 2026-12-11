import React, { useState, useEffect, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Check,
  Phone,
  KeyRound,
  Repeat,
  Clock,
  Shield,
  MapPin,
  Images,
  Maximize2,
} from 'lucide-react';
import { Modal } from './Modal';
import { StatusBadge } from './StatusBadge';
import {
  formatIDR,
  getRoomGallery,
  inferRoomFloor,
} from '../utils/roomMedia';
import { PROPERTY_CONFIG, buildWhatsAppUrl } from '../config/property';
import { Room } from '../types';

interface RoomDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  room: Room | null;
  cardIndex?: number;
  isAdmin?: boolean;
  isActiveTenant?: boolean;
  isOwnCurrentRoom?: boolean;
  hasPendingBooking?: boolean;
  isPendingThisRoom?: boolean;
  tenantName?: string;
  onRequestBooking?: (room: Room, durationMonths: number) => void;
  onManageRoom?: () => void;
  onGoToMyRoom?: () => void;
}

const DURATION_OPTIONS = [1, 3, 6, 12] as const;

const QUICK_HOUSE_RULES = [
  'Gerbang kos ditutup pukul 23:00 WIB (akses kunci mandiri tetap aktif 24 jam).',
  'Dilarang merokok di dalam kamar ber-AC demi kenyamanan sirkulasi udara.',
  'Tamu lawan jenis tidak diperkenankan menginap di dalam unit kamar.',
  `Layanan pengelola (${PROPERTY_CONFIG.managerName}) aktif ${PROPERTY_CONFIG.serviceHours}.`,
];

export const RoomDetailModal: React.FC<RoomDetailModalProps> = ({
  isOpen,
  onClose,
  room,
  cardIndex,
  isAdmin = false,
  isActiveTenant = false,
  isOwnCurrentRoom = false,
  hasPendingBooking = false,
  isPendingThisRoom = false,
  tenantName,
  onRequestBooking,
  onManageRoom,
  onGoToMyRoom,
}) => {
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [selectedDuration, setSelectedDuration] = useState<number>(1);

  const gallery = useMemo(
    () => (room ? getRoomGallery(room, cardIndex) : []),
    [room, cardIndex]
  );

  useEffect(() => {
    if (isOpen && room) {
      setActivePhotoIdx(0);
      setSelectedDuration(1);
    }
  }, [isOpen, room?.id]);

  // Keyboard arrow navigation for gallery while open
  useEffect(() => {
    if (!isOpen || gallery.length <= 1) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        setActivePhotoIdx((prev) => (prev + 1) % gallery.length);
      } else if (e.key === 'ArrowLeft') {
        setActivePhotoIdx((prev) => (prev - 1 + gallery.length) % gallery.length);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, gallery.length]);

  if (!room) return null;

  const currentPhoto = gallery[activePhotoIdx] || gallery[0];
  const facilities = room.facilities
    .split(',')
    .map((f) => f.trim())
    .filter(Boolean);
  const floorLabel = room.floor || inferRoomFloor(room.roomNumber);
  const sizeLabel = room.size || null;
  const estimatedTotal = room.price * selectedDuration;

  const waUrl =
    room.status === 'TERSEDIA'
      ? buildWhatsAppUrl(
          `Halo Pengelola KosManage${
            tenantName ? `, saya ${tenantName}` : ''
          }, saya baru melihat detail foto Kamar ${room.roomNumber} (${
            room.type
          }). Apakah unit masih tersedia dan bisa dijadwalkan survei?`
        )
      : buildWhatsAppUrl(
          `Halo Pengelola KosManage${
            tenantName ? `, saya ${tenantName}` : ''
          }, saya tertarik dengan tipe ${room.type} seperti Kamar ${
            room.roomNumber
          }. Apakah ada unit serupa yang tersedia atau akan segera kosong?`
        );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Kamar ${room.roomNumber} · ${room.type}`}
      description={`${floorLabel}${sizeLabel ? ` · ${sizeLabel}` : ''} · Tinjau foto detail interior, rincian fasilitas, dan simulasi biaya sewa`}
      maxWidth="2xl"
    >
      <div className="space-y-6">
        {/* Interactive Multi-Photo Gallery */}
        <div className="space-y-2.5">
          <div className="relative aspect-[16/9] w-full rounded-xl overflow-hidden bg-linen border border-hairline group">
            <img
              src={currentPhoto.url}
              alt={`${currentPhoto.label} — Kamar ${room.roomNumber}`}
              className="w-full h-full object-cover transition-opacity duration-300"
            />

            {/* Previous / Next Controls */}
            {gallery.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setActivePhotoIdx((prev) => (prev - 1 + gallery.length) % gallery.length)
                  }
                  aria-label="Foto sebelumnya"
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-canvas/90 hover:bg-canvas border border-hairline text-ink flex items-center justify-center shadow-whisper transition-all active:scale-95"
                >
                  <ChevronLeft className="w-4 h-4" strokeWidth={1.9} />
                </button>
                <button
                  type="button"
                  onClick={() => setActivePhotoIdx((prev) => (prev + 1) % gallery.length)}
                  aria-label="Foto berikutnya"
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-canvas/90 hover:bg-canvas border border-hairline text-ink flex items-center justify-center shadow-whisper transition-all active:scale-95"
                >
                  <ChevronRight className="w-4 h-4" strokeWidth={1.9} />
                </button>
              </>
            )}

            {/* Clean Contrast Label Pill (Never raw text directly over photo) */}
            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-canvas/95 backdrop-blur-sm border border-hairline text-[11.5px] font-semibold text-ink shadow-whisper">
                <Images className="w-3.5 h-3.5 text-accent shrink-0" strokeWidth={1.7} />
                {currentPhoto.label}
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-canvas/95 backdrop-blur-sm border border-hairline font-mono text-[11px] font-semibold text-ink-secondary shadow-whisper">
                {activePhotoIdx + 1} / {gallery.length}
              </span>
            </div>
          </div>

          {/* Caption for active photo */}
          <p className="text-xs text-ink-muted leading-relaxed">{currentPhoto.caption}</p>

          {/* Clickable Thumbnail Strip */}
          {gallery.length > 1 && (
            <div
              className={`grid gap-2 pt-0.5 ${
                gallery.length <= 4 ? 'grid-cols-4' : 'grid-cols-5 sm:grid-cols-6'
              }`}
            >
              {gallery.map((photo, idx) => {
                const isActive = idx === activePhotoIdx;
                return (
                  <button
                    key={`${photo.url}-${idx}`}
                    type="button"
                    onClick={() => setActivePhotoIdx(idx)}
                    className={`relative rounded-[10px] overflow-hidden aspect-[16/10] border transition-all text-left group ${
                      isActive
                        ? 'border-accent ring-2 ring-accent/25'
                        : 'border-hairline opacity-75 hover:opacity-100 hover:border-hairline-strong'
                    }`}
                  >
                    <img
                      src={photo.url}
                      alt={photo.label}
                      className="w-full h-full object-cover"
                    />
                    <span className="sr-only">Lihat foto {photo.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Unit Header + Price & Duration Cost Simulator */}
        <div className="p-4 sm:p-5 rounded-xl bg-linen border border-hairline space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-bold text-ink tracking-wider">
                  Kamar {room.roomNumber}
                </span>
                <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-ivory border border-hairline text-ink-secondary inline-flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-ink-muted" strokeWidth={1.7} />
                  {floorLabel}
                </span>
                {sizeLabel && (
                  <span className="font-mono text-[11px] font-medium px-2 py-0.5 rounded bg-ivory border border-hairline text-ink-secondary inline-flex items-center gap-1">
                    <Maximize2 className="w-3 h-3 text-ink-muted" strokeWidth={1.7} />
                    {sizeLabel}
                  </span>
                )}
                <StatusBadge status={room.status} />
              </div>
              <h4 className="text-lg font-bold text-ink tracking-tight mt-1.5">{room.type}</h4>
            </div>

            <div className="sm:text-right">
              <span className="font-mono tabular-num text-xl font-bold text-ink block">
                {formatIDR(room.price)}
              </span>
              <span className="text-xs text-ink-muted">per bulan</span>
            </div>
          </div>

          {/* Interactive Duration Simulator */}
          <div className="pt-3.5 border-t border-sand flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted block">
                Simulasi durasi sewa
              </span>
              <div className="inline-flex items-center gap-1.5 flex-wrap">
                {DURATION_OPTIONS.map((months) => {
                  const active = selectedDuration === months;
                  return (
                    <button
                      key={months}
                      type="button"
                      onClick={() => setSelectedDuration(months)}
                      className={`px-2.5 py-1 rounded-[8px] font-mono text-xs font-semibold border transition-colors ${
                        active
                          ? 'bg-accent-soft text-accent border-accent-border'
                          : 'bg-ivory text-ink-secondary border-hairline hover:bg-hoverbg'
                      }`}
                    >
                      {months} Bln
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="sm:text-right">
              <span className="text-[11px] text-ink-muted block">
                Estimasi total ({selectedDuration} bulan)
              </span>
              <span className="font-mono tabular-num text-base font-bold text-ink">
                {formatIDR(estimatedTotal)}
              </span>
              <span className="block text-[11px] text-ink-muted">
                Termasuk WiFi &amp; kuitansi digital resmi
              </span>
            </div>
          </div>
        </div>

        {/* Full Unit Description */}
        {room.description && (
          <div className="space-y-1.5">
            <h5 className="text-xs font-bold uppercase tracking-wider text-ink-muted">
              Tentang unit ini
            </h5>
            <p className="text-[13.5px] text-ink-secondary leading-relaxed">{room.description}</p>
          </div>
        )}

        {/* Complete Facilities List (Zero Truncation) */}
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h5 className="text-xs font-bold uppercase tracking-wider text-ink-muted">
              Seluruh fasilitas unit ({facilities.length})
            </h5>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {facilities.map((fac, idx) => (
              <div
                key={idx}
                className="px-3.5 py-2.5 rounded-[10px] bg-canvas border border-hairline flex items-center gap-2.5 text-xs font-medium text-ink-secondary"
              >
                <Check className="w-4 h-4 text-sage shrink-0" strokeWidth={2} />
                <span>{fac}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Concise House Rules & Manager Info */}
        <div className="p-4 rounded-xl bg-canvas border border-hairline space-y-2.5">
          <h5 className="text-xs font-bold text-ink flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5 text-ink-muted" strokeWidth={1.7} />
            Informasi &amp; tata tertib singkat
          </h5>
          <ul className="space-y-1.5 text-xs text-ink-muted">
            {QUICK_HOUSE_RULES.map((rule, idx) => (
              <li key={idx} className="flex items-start gap-2 leading-relaxed">
                <span className="font-mono text-[10.5px] font-semibold text-accent mt-0.5 shrink-0">
                  0{idx + 1}
                </span>
                <span>{rule}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Bottom Action Row: 1 Primary CTA + 1 Quiet Secondary WA CTA */}
        <div className="pt-3 border-t border-sand flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
          {room.status === 'TERSEDIA' ? (
            isAdmin ? (
              <>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-secondary text-xs px-4 py-2.5"
                >
                  <Phone className="w-3.5 h-3.5 text-ink-muted" strokeWidth={1.7} />
                  Pratinjau Tautan WA
                </a>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onManageRoom?.();
                  }}
                  className="btn-primary text-xs px-5 py-2.5"
                >
                  Kelola di Manajemen Kamar
                </button>
              </>
            ) : (
              <>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-secondary text-xs px-4 py-2.5"
                >
                  <Phone className="w-3.5 h-3.5 text-ink-muted" strokeWidth={1.7} />
                  Tanya Ketersediaan via WA
                </a>

                {isPendingThisRoom ? (
                  <span className="py-2.5 px-4 rounded-[10px] text-xs font-semibold bg-ochre-soft text-ochre border border-ochre-border inline-flex items-center justify-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" strokeWidth={1.8} />
                    Pengajuan Anda Menunggu Persetujuan
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={hasPendingBooking}
                    title={
                      hasPendingBooking
                        ? 'Anda masih memiliki pengajuan kamar lain yang menunggu persetujuan'
                        : undefined
                    }
                    onClick={() => {
                      onClose();
                      onRequestBooking?.(room, selectedDuration);
                    }}
                    className="btn-primary text-xs px-5 py-2.5"
                  >
                    {isActiveTenant ? (
                      <Repeat className="w-3.5 h-3.5" strokeWidth={1.8} />
                    ) : (
                      <KeyRound className="w-3.5 h-3.5" strokeWidth={1.8} />
                    )}
                    {isActiveTenant
                      ? `Ajukan Pindah (${selectedDuration} Bln)`
                      : `Ajukan Sewa (${selectedDuration} Bln)`}
                  </button>
                )}
              </>
            )
          ) : isOwnCurrentRoom ? (
            <>
              <span className="text-xs text-ink-muted">
                Unit ini sedang aktif Anda tempati saat ini.
              </span>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onGoToMyRoom?.();
                }}
                className="btn-secondary text-xs px-4 py-2.5"
              >
                Buka Halaman Kamar Saya
              </button>
            </>
          ) : (
            <>
              <span className="text-xs text-ink-muted">
                {room.status === 'TERISI'
                  ? 'Unit ini sedang ditempati. Tanyakan unit setipe yang segera tersedia.'
                  : 'Unit sedang dalam masa pemeliharaan pengelola.'}
              </span>
              <a
                href={waUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-secondary text-xs px-4 py-2.5 shrink-0"
              >
                <Phone className="w-3.5 h-3.5 text-ink-muted" strokeWidth={1.7} />
                Tanya Unit Serupa via WA
              </a>
            </>
          )}
        </div>
      </div>
    </Modal>
  );
};
