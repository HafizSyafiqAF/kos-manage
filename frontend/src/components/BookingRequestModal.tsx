import React, { useState, useEffect } from 'react';
import {
  Phone,
  CheckCircle2,
  Calendar,
  ArrowRight,
  ArrowUpRight,
  Repeat,
  UserCheck,
} from 'lucide-react';
import { Modal } from './Modal';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import { formatIDR } from '../utils/roomMedia';
import {
  calculateLeaseEndDate,
  formatLeaseDateLong,
  formatLeaseDateShort,
} from '../utils/leaseDate';
import { buildWhatsAppUrl } from '../config/property';
import { BookingRequest, Room } from '../types';

interface BookingRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  room: Room | null;
  initialDurationMonths?: number;
  onSuccess?: (booking: BookingRequest) => void;
}

function getTodayDateInput(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const BookingRequestModal: React.FC<BookingRequestModalProps> = ({
  isOpen,
  onClose,
  room,
  initialDurationMonths = 1,
  onSuccess,
}) => {
  const { user, isTenant } = useAuth();
  const { success, error } = useToast();

  const [applicantName, setApplicantName] = useState('');
  const [applicantEmail, setApplicantEmail] = useState('');
  const [applicantPhone, setApplicantPhone] = useState('');
  const [plannedMoveInDate, setPlannedMoveInDate] = useState(getTodayDateInput());
  const [durationMonths, setDurationMonths] = useState('1');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedGuestBooking, setSubmittedGuestBooking] = useState<BookingRequest | null>(null);

  const isActiveTenantMoving = Boolean(
    isTenant &&
      user?.tenant?.status === 'AKTIF' &&
      user?.tenant?.roomId &&
      room &&
      user.tenant.roomId !== room.id
  );

  const currentRoomNumber = user?.tenant?.room?.roomNumber || user?.tenant?.roomNumber || null;

  useEffect(() => {
    if (isOpen && room) {
      setSubmittedGuestBooking(null);
      setPlannedMoveInDate(getTodayDateInput());
      setDurationMonths(String(initialDurationMonths || 1));
      setNotes('');
      if (isTenant && user) {
        setApplicantName(user.name || '');
        setApplicantEmail(user.email || '');
        setApplicantPhone(user.phone || '');
      } else {
        setApplicantName('');
        setApplicantEmail('');
        setApplicantPhone('');
      }
    }
  }, [isOpen, room, isTenant, user, initialDurationMonths]);

  if (!room) return null;

  const waInquiryUrl = buildWhatsAppUrl(
    `Halo Pengelola KosManage, saya ingin menanyakan ketersediaan dan jadwal survei untuk Kamar ${room.roomNumber} (${room.type}).`
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        roomId: room.id,
        applicantName: isTenant ? undefined : applicantName.trim(),
        applicantEmail: isTenant ? undefined : applicantEmail.trim(),
        applicantPhone: applicantPhone.trim(),
        plannedMoveInDate,
        durationMonths: Number(durationMonths) || 1,
        notes: notes.trim() || undefined,
      };

      const created: BookingRequest = await api.createBooking(payload);

      if (isTenant) {
        success(
          `Pengajuan ${created.bookingCode} untuk Kamar ${room.roomNumber} berhasil dikirim.`
        );
        onSuccess?.(created);
        onClose();
      } else {
        setSubmittedGuestBooking(created);
        onSuccess?.(created);
      }
    } catch (err: any) {
      error(err.message || 'Gagal mengirim pengajuan sewa kamar.');
    } finally {
      setSubmitting(false);
    }
  };

  const modalTitle = submittedGuestBooking
    ? 'Pengajuan Sewa Terkirim'
    : isActiveTenantMoving
      ? `Ajukan Pindah ke Kamar ${room.roomNumber}`
      : `Ajukan Sewa Kamar ${room.roomNumber}`;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={modalTitle} maxWidth="lg">
      {submittedGuestBooking ? (
        <div className="space-y-5">
          <div className="p-4 rounded-xl bg-sage-soft border border-sage-border flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-sage shrink-0 mt-0.5" strokeWidth={1.8} />
            <div className="space-y-1 text-xs leading-relaxed">
              <p className="font-bold text-ink text-[13.5px]">
                Permohonan Anda sudah masuk ke pengelola
              </p>
              <p className="text-ink-secondary">
                Simpan kode pengajuan di bawah ini. Begitu disetujui pengelola, akun portal penghuni
                akan aktif menggunakan email{' '}
                <strong className="text-ink">{submittedGuestBooking.applicantEmail}</strong>.
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-linen border border-hairline divide-y divide-sand text-xs">
            <div className="pb-2.5 flex items-center justify-between gap-3">
              <span className="text-ink-muted">Kode Pengajuan</span>
              <span className="font-mono font-bold text-ink text-sm">
                {submittedGuestBooking.bookingCode}
              </span>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-3">
              <span className="text-ink-muted">Unit Pilihan</span>
              <span className="font-semibold text-ink">
                Kamar {room.roomNumber} &middot; {room.type}
              </span>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-3">
              <span className="text-ink-muted">Tarif Sewa</span>
              <span className="font-mono tabular-num font-semibold text-ink">
                {formatIDR(room.price)} / bulan
              </span>
            </div>
            <div className="pt-2.5 flex items-center justify-between gap-3">
              <span className="text-ink-muted">Periode Sewa</span>
              <span className="font-mono text-ink text-right">
                {formatLeaseDateShort(submittedGuestBooking.plannedMoveInDate)} &mdash;{' '}
                {formatLeaseDateShort(
                  submittedGuestBooking.plannedEndDate ||
                    calculateLeaseEndDate(
                      submittedGuestBooking.plannedMoveInDate,
                      submittedGuestBooking.durationMonths
                    )
                )}{' '}
                ({submittedGuestBooking.durationMonths} bln)
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-1">
            <a
              href={buildWhatsAppUrl(
                `Halo Pengelola KosManage, saya ${submittedGuestBooking.applicantName} baru saja mengajukan sewa Kamar ${room.roomNumber} dengan kode ${submittedGuestBooking.bookingCode}. Mohon konfirmasinya.`
              )}
              target="_blank"
              rel="noreferrer"
              className="btn-primary flex-1 text-xs py-2.5"
            >
              <Phone className="w-3.5 h-3.5" strokeWidth={1.8} />
              Konfirmasi via WhatsApp
            </a>
            <button type="button" onClick={onClose} className="btn-secondary text-xs px-4 py-2.5">
              Tutup
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Room Summary Strip */}
          <div className="p-3.5 rounded-xl bg-linen border border-hairline flex items-center justify-between gap-3">
            <div className="min-w-0">
              <span className="eyebrow-mono text-ink-muted block">UNIT DIPILIH</span>
              <p className="text-sm font-bold text-ink mt-0.5 truncate">
                Kamar {room.roomNumber} &middot; {room.type}
              </p>
            </div>
            <div className="text-right shrink-0">
              <span className="font-mono tabular-num text-sm font-bold text-ink block">
                {formatIDR(room.price)}
              </span>
              <span className="text-[11px] text-ink-muted">/ bulan</span>
            </div>
          </div>

          {/* Context strip for logged-in tenant */}
          {isTenant && user && (
            <div className="p-3.5 rounded-xl bg-canvas border border-hairline flex items-start gap-2.5 text-xs">
              {isActiveTenantMoving ? (
                <Repeat className="w-4 h-4 text-accent shrink-0 mt-0.5" strokeWidth={1.7} />
              ) : (
                <UserCheck className="w-4 h-4 text-sage shrink-0 mt-0.5" strokeWidth={1.7} />
              )}
              <div className="leading-relaxed text-ink-secondary">
                {isActiveTenantMoving ? (
                  <>
                    <strong className="text-ink block">Pengajuan Pindah Kamar</strong>
                    <span>
                      Saat disetujui, penempatan Anda akan dipindahkan dari{' '}
                      <strong className="font-mono text-ink">Kamar {currentRoomNumber}</strong> ke{' '}
                      <strong className="font-mono text-ink">Kamar {room.roomNumber}</strong>.
                    </span>
                  </>
                ) : (
                  <>
                    <strong className="text-ink block">Terhubung ke akun {user.name}</strong>
                    <span>
                      Email akun: <span className="font-mono text-ink">{user.email}</span>
                    </span>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Guest-only Identity Fields */}
          {!isTenant && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label htmlFor="booking-name" className="field-label">
                  Nama Lengkap <span className="text-crimson">*</span>
                </label>
                <input
                  id="booking-name"
                  type="text"
                  value={applicantName}
                  onChange={(e) => setApplicantName(e.target.value)}
                  placeholder="Contoh: Raka Pratama"
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label htmlFor="booking-email" className="field-label">
                  Alamat Email <span className="text-crimson">*</span>
                </label>
                <input
                  id="booking-email"
                  type="email"
                  value={applicantEmail}
                  onChange={(e) => setApplicantEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="input-field"
                  required
                />
              </div>
            </div>
          )}

          {/* Phone + Move-in Date + Duration */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="sm:col-span-1">
              <label htmlFor="booking-phone" className="field-label">
                No. WhatsApp <span className="text-crimson">*</span>
              </label>
              <input
                id="booking-phone"
                type="tel"
                value={applicantPhone}
                onChange={(e) => setApplicantPhone(e.target.value)}
                placeholder="0812xxxxxxxx"
                className="input-field font-mono"
                required
              />
            </div>

            <div className="sm:col-span-1">
              <label htmlFor="booking-movein" className="field-label">
                Rencana Masuk <span className="text-crimson">*</span>
              </label>
              <div className="relative">
                <input
                  id="booking-movein"
                  type="date"
                  min={getTodayDateInput()}
                  value={plannedMoveInDate}
                  onChange={(e) => setPlannedMoveInDate(e.target.value)}
                  className="input-field font-mono text-xs"
                  required
                />
              </div>
            </div>

            <div className="sm:col-span-1">
              <label htmlFor="booking-duration" className="field-label">
                Rencana Durasi
              </label>
              <select
                id="booking-duration"
                value={durationMonths}
                onChange={(e) => setDurationMonths(e.target.value)}
                className="input-field"
              >
                <option value="1">1 Bulan</option>
                <option value="3">3 Bulan</option>
                <option value="6">6 Bulan</option>
                <option value="12">12 Bulan</option>
              </select>
            </div>
          </div>

          {plannedMoveInDate && (
            <div className="px-3.5 py-2.5 rounded-lg bg-linen border border-hairline flex items-center justify-between gap-2 text-xs">
              <span className="text-ink-muted">Perkiraan masa sewa</span>
              <span className="font-mono font-semibold text-ink">
                {formatLeaseDateShort(plannedMoveInDate)} &mdash;{' '}
                {formatLeaseDateLong(
                  calculateLeaseEndDate(plannedMoveInDate, Number(durationMonths) || 1)
                )}
              </span>
            </div>
          )}

          <div>
            <label htmlFor="booking-notes" className="field-label">
              Catatan untuk Pengelola <span className="text-ink-faint font-normal">(opsional)</span>
            </label>
            <textarea
              id="booking-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Misal: jam rencana check-in, kebutuhan parkir motor, atau pertanyaan singkat..."
              className="input-field resize-none"
            />
          </div>

          {/* Quiet WhatsApp Option Inside Modal */}
          <div className="px-3.5 py-2.5 rounded-lg bg-canvas border border-hairline flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <span className="text-ink-muted flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-ink-faint shrink-0" strokeWidth={1.6} />
              Ingin tanya detail atau jadwalkan survei dulu?
            </span>
            <a
              href={waInquiryUrl}
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-accent hover:text-accent-hover inline-flex items-center gap-1 shrink-0"
            >
              Tanya via WhatsApp
              <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.8} />
            </a>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-sand">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="btn-secondary text-xs px-4 py-2.5"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary text-xs px-5 py-2.5"
            >
              {submitting ? (
                'Mengirim Pengajuan...'
              ) : (
                <>
                  {isActiveTenantMoving ? 'Kirim Pengajuan Pindah' : 'Kirim Pengajuan Sewa'}
                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.8} />
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
};
