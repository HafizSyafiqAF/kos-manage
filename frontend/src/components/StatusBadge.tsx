import React from 'react';

interface StatusBadgeProps {
  status: string;
  type?: 'room' | 'invoice' | 'payment' | 'damage' | 'delivery' | 'tenant' | 'booking';
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className = '' }) => {
  let label = status;
  let styles = 'bg-stonebadge-soft text-stonebadge border-stonebadge-border';
  let dot = 'bg-stonebadge';

  // Room Statuses
  if (status === 'TERSEDIA') {
    label = 'Tersedia';
    styles = 'bg-sage-soft text-sage border-sage-border';
    dot = 'bg-sage';
  } else if (status === 'TERISI') {
    label = 'Terisi';
    styles = 'bg-stonebadge-soft text-stonebadge border-stonebadge-border';
    dot = 'bg-stonebadge';
  } else if (status === 'DALAM_PERBAIKAN') {
    label = 'Dalam Perbaikan';
    styles = 'bg-ochre-soft text-ochre border-ochre-border';
    dot = 'bg-ochre';
  }
  // Invoice & Payment Statuses
  else if (status === 'BELUM_BAYAR') {
    label = 'Belum Bayar';
    styles = 'bg-stonebadge-soft text-stonebadge border-stonebadge-border';
    dot = 'bg-stonebadge';
  } else if (status === 'MENUNGGU_VERIFIKASI') {
    label = 'Menunggu Verifikasi';
    styles = 'bg-ochre-soft text-ochre border-ochre-border';
    dot = 'bg-ochre';
  } else if (status === 'LUNAS' || status === 'DITERIMA') {
    label = status === 'LUNAS' ? 'Lunas' : 'Diterima';
    styles = 'bg-sage-soft text-sage border-sage-border';
    dot = 'bg-sage';
  } else if (status === 'TERLAMBAT') {
    label = 'Terlambat';
    styles = 'bg-crimson-soft text-crimson border-crimson-border';
    dot = 'bg-crimson';
  } else if (status === 'DITOLAK') {
    label = 'Ditolak';
    styles = 'bg-crimson-soft text-crimson border-crimson-border';
    dot = 'bg-crimson';
  }
  // Tenant Statuses
  else if (status === 'AKTIF') {
    label = 'Aktif';
    styles = 'bg-sage-soft text-sage border-sage-border';
    dot = 'bg-sage';
  } else if (status === 'NONAKTIF') {
    label = 'Nonaktif';
    styles = 'bg-stonebadge-soft text-stonebadge border-stonebadge-border';
    dot = 'bg-stonebadge';
  }
  // Damage Statuses
  else if (status === 'BARU') {
    label = 'Laporan Baru';
    styles = 'bg-stonebadge-soft text-stonebadge border-stonebadge-border';
    dot = 'bg-stonebadge';
  } else if (status === 'DIPROSES') {
    label = 'Sedang Diproses';
    styles = 'bg-ochre-soft text-ochre border-ochre-border';
    dot = 'bg-ochre';
  } else if (status === 'SELESAI') {
    label = 'Selesai';
    styles = 'bg-sage-soft text-sage border-sage-border';
    dot = 'bg-sage';
  }
  // Booking Request Statuses
  else if (status === 'MENUNGGU_PERSETUJUAN') {
    label = 'Menunggu Persetujuan';
    styles = 'bg-ochre-soft text-ochre border-ochre-border';
    dot = 'bg-ochre';
  } else if (status === 'DISETUJUI') {
    label = 'Disetujui';
    styles = 'bg-sage-soft text-sage border-sage-border';
    dot = 'bg-sage';
  } else if (status === 'DIBATALKAN') {
    label = 'Dibatalkan';
    styles = 'bg-stonebadge-soft text-stonebadge border-stonebadge-border';
    dot = 'bg-stonebadge';
  }
  // WhatsApp Delivery Statuses
  else if (status === 'SIMULATED') {
    label = 'WA: Mode Demo';
    styles = 'bg-stonebadge-soft text-stonebadge border-stonebadge-border';
    dot = 'bg-stonebadge';
  } else if (status === 'SENT') {
    label = 'WA: Terkirim';
    styles = 'bg-sage-soft text-sage border-sage-border';
    dot = 'bg-sage';
  } else if (status === 'FAILED') {
    label = 'WA: Gagal';
    styles = 'bg-crimson-soft text-crimson border-crimson-border';
    dot = 'bg-crimson';
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11.5px] font-semibold border whitespace-nowrap ${styles} ${className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dot}`} />
      {label}
    </span>
  );
};
