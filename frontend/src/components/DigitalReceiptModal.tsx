import React from 'react';
import { Modal } from './Modal';
import { Printer, ShieldCheck } from 'lucide-react';
import { Payment, Invoice } from '../types';
import { BrandMark } from './BrandMark';
import { formatIDR } from '../utils/roomMedia';
import { PROPERTY_CONFIG } from '../config/property';

interface DigitalReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
  payment: Payment | null;
  invoice: Invoice | null;
}

function numberToWordsID(amount: number): string {
  const satuan = [
    '',
    'Satu',
    'Dua',
    'Tiga',
    'Empat',
    'Lima',
    'Enam',
    'Tujuh',
    'Delapan',
    'Sembilan',
    'Sepuluh',
    'Sebelas',
  ];

  function terbilang(n: number): string {
    if (n < 12) return satuan[n];
    if (n < 20) return terbilang(n - 10) + ' Belas';
    if (n < 100) return terbilang(Math.floor(n / 10)) + ' Puluh ' + terbilang(n % 10);
    if (n < 200) return 'Seratus ' + terbilang(n - 100);
    if (n < 1000) return terbilang(Math.floor(n / 100)) + ' Ratus ' + terbilang(n % 100);
    if (n < 2000) return 'Seribu ' + terbilang(n - 1000);
    if (n < 1000000) return terbilang(Math.floor(n / 1000)) + ' Ribu ' + terbilang(n % 1000);
    if (n < 1000000000) return terbilang(Math.floor(n / 1000000)) + ' Juta ' + terbilang(n % 1000000);
    return String(n);
  }

  return (terbilang(Math.floor(amount)).trim() + ' Rupiah').replace(/\s+/g, ' ');
}

export const DigitalReceiptModal: React.FC<DigitalReceiptModalProps> = ({
  isOpen,
  onClose,
  payment,
  invoice,
}) => {
  if (!payment || !invoice) return null;

  const receiptNumber =
    payment.receiptNumber || `KWT-${invoice.invoiceCode.replace('INV-', '')}`;
  const formattedAmount = formatIDR(payment.amount);

  const handlePrint = () => {
    window.print();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Kuitansi Digital Resmi" maxWidth="xl">
      <div className="space-y-5">
        {/* Crisp Architectural Paper Receipt */}
        <div
          id="printable-receipt"
          className="p-6 sm:p-7 rounded-2xl bg-canvas border border-hairline-strong text-ink relative overflow-hidden"
        >
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-hairline pb-5">
            <div className="flex items-center gap-3">
              <BrandMark size="lg" />
              <div>
                <h3 className="text-base font-bold tracking-tight text-ink">KosManage</h3>
                <p className="text-xs text-ink-muted">Sistem Informasi Manajemen Kos & Hunian</p>
              </div>
            </div>

            <div className="sm:text-right">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-sage bg-sage-soft border border-sage-border px-2.5 py-1 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-sage" />
                Bukti Pembayaran Sah (Lunas)
              </span>
              <p className="font-mono tabular-num text-xs font-semibold text-ink mt-1.5">
                {receiptNumber}
              </p>
            </div>
          </div>

          {/* Body Rows */}
          <div className="my-5 divide-y divide-sand text-xs">
            <div className="py-3 grid grid-cols-3 gap-3 items-baseline">
              <span className="text-ink-muted">Telah diterima dari</span>
              <span className="col-span-2 font-bold text-ink text-sm">
                {invoice.tenant?.name}
              </span>
            </div>

            <div className="py-3 grid grid-cols-3 gap-3 items-baseline">
              <span className="text-ink-muted">Unit kamar sewa</span>
              <span className="col-span-2 font-mono font-semibold text-ink">
                Kamar {invoice.room?.roomNumber}{' '}
                <span className="font-sans font-normal text-ink-muted">
                  ({invoice.room?.type})
                </span>
              </span>
            </div>

            <div className="py-3 grid grid-cols-3 gap-3 items-baseline">
              <span className="text-ink-muted">Periode sewa</span>
              <span className="col-span-2 font-medium text-ink">{invoice.period}</span>
            </div>

            <div className="py-3 grid grid-cols-3 gap-3 items-baseline">
              <span className="text-ink-muted">Kode tagihan asal</span>
              <span className="col-span-2 font-mono font-medium text-accent">
                {invoice.invoiceCode}
              </span>
            </div>

            <div className="py-3 grid grid-cols-3 gap-3 items-start">
              <span className="text-ink-muted pt-1.5">Terbilang</span>
              <span className="col-span-2 italic text-ink-secondary bg-ivory px-3 py-2 rounded-[10px] border border-hairline">
                "{numberToWordsID(payment.amount)}"
              </span>
            </div>

            <div className="pt-4 pb-1 grid grid-cols-3 gap-3 items-center">
              <span className="text-ink-muted">Jumlah pembayaran</span>
              <div className="col-span-2">
                <span className="inline-block font-mono tabular-num text-xl font-bold text-ink px-3.5 py-1.5 rounded-[10px] bg-ivory border border-hairline-strong">
                  {formattedAmount}
                </span>
              </div>
            </div>
          </div>

          {/* Footer & Verification Stamp */}
          <div className="mt-5 pt-4 border-t border-hairline flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-[11.5px] text-ink-muted">
            <div>
              <p>
                Waktu verifikasi:{' '}
                <strong className="font-mono text-ink">
                  {payment.verificationTime
                    ? new Date(payment.verificationTime).toLocaleString('id-ID')
                    : new Date().toLocaleString('id-ID')}
                </strong>
              </p>
              <p className="mt-0.5 text-[11px]">
                Dokumen elektronik ini diterbitkan secara sah oleh sistem KosManage.
              </p>
            </div>

            <div className="sm:text-right flex flex-col sm:items-end">
              <div className="inline-flex items-center gap-1.5 text-sage font-semibold mb-0.5">
                <ShieldCheck className="w-4 h-4" strokeWidth={1.7} />
                <span>Terverifikasi Sah</span>
              </div>
              <span className="text-ink font-medium">
                Pengelola: {payment.verifiedByUser?.name || PROPERTY_CONFIG.managerName}
              </span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-2.5 pt-1">
          <button type="button" onClick={onClose} className="btn-secondary text-xs px-4 py-2">
            Tutup
          </button>
          <button type="button" onClick={handlePrint} className="btn-primary text-xs px-4 py-2">
            <Printer className="w-4 h-4" strokeWidth={1.7} />
            Cetak / Simpan Kuitansi
          </button>
        </div>
      </div>
    </Modal>
  );
};
