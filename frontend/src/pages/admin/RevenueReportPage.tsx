import React, { useState, useEffect } from 'react';
import { Download, Search, Calendar, TrendingUp, Banknote, DoorOpen } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { api } from '../../services/api';
import { StatCard } from '../../components/StatCard';
import { EmptyState } from '../../components/EmptyState';
import { useToast } from '../../context/ToastContext';
import { formatIDR } from '../../utils/roomMedia';
import { Payment } from '../../types';

export const RevenueReportPage: React.FC = () => {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [roomBreakdown, setRoomBreakdown] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [search, setSearch] = useState('');
  const [downloading, setDownloading] = useState(false);

  const { success, error } = useToast();

  const loadReport = async () => {
    try {
      setLoading(true);
      const data = await api.getRevenueReport({ startDate, endDate, search });
      setPayments(data.payments || []);
      setTotalRevenue(data.totalRevenue || 0);
      setRoomBreakdown(data.roomBreakdown || []);
    } catch (err: any) {
      error(err.message || 'Gagal memuat laporan pendapatan.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReport();
  }, [startDate, endDate, search]);

  const handleExportCsv = async () => {
    setDownloading(true);
    try {
      const blob = await api.exportRevenueCsv({ startDate, endDate, search });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `laporan-pendapatan-kosmanage-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      success('Laporan CSV berhasil diunduh.');
    } catch (err: any) {
      error(err.message || 'Gagal mengunduh laporan CSV.');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-5 animate-fade-up">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-[22px] font-bold text-ink tracking-tight">
            Rekap & analisis pendapatan sah
          </h2>
          <p className="text-xs sm:text-[13px] text-ink-muted mt-1">
            Laporan keuangan berdasarkan seluruh pembayaran berstatus terverifikasi lunas.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          disabled={downloading || payments.length === 0}
          className="btn-primary text-xs px-4 py-2.5 self-start sm:self-auto"
        >
          <Download className="w-4 h-4" strokeWidth={1.8} />
          {downloading ? 'Mengekspor...' : 'Ekspor Laporan CSV'}
        </button>
      </div>

      {/* Date Range & Search Bar */}
      <div className="surface-card p-3 flex flex-wrap items-center gap-2.5">
        <div className="flex items-center gap-2 text-xs text-ink-muted pl-1">
          <Calendar className="w-4 h-4 text-ink-muted" strokeWidth={1.6} />
          <span>Rentang tanggal:</span>
        </div>

        <input
          type="date"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          className="input-field w-auto py-1.5 text-xs font-mono"
        />
        <span className="text-xs text-ink-muted">s/d</span>
        <input
          type="date"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
          className="input-field w-auto py-1.5 text-xs font-mono"
        />

        {(startDate || endDate) && (
          <button
            type="button"
            onClick={() => {
              setStartDate('');
              setEndDate('');
            }}
            className="text-xs font-semibold text-accent hover:text-accent-hover px-2 py-1"
          >
            Reset
          </button>
        )}

        <div className="relative flex-1 min-w-[200px] sm:ml-auto">
          <Search
            className="w-4 h-4 text-ink-faint absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            strokeWidth={1.6}
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari kode tagihan atau nama penghuni..."
            className="input-field pl-9 py-1.5 text-xs"
          />
        </div>
      </div>

      {/* 3-Column Monochrome KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Total pendapatan terverifikasi"
          value={formatIDR(totalRevenue)}
          subtitle={`${payments.length} transaksi sah`}
          icon={TrendingUp}
          tone="sage"
        />
        <StatCard
          title="Rata-rata nilai transaksi"
          value={payments.length ? formatIDR(totalRevenue / payments.length) : 'Rp 0'}
          subtitle="Per pembayaran sewa bulanan"
          icon={Banknote}
          tone="neutral"
        />
        <StatCard
          title="Unit kamar berkontribusi"
          value={`${roomBreakdown.length} Kamar`}
          subtitle="Aktif menghasilkan pendapatan"
          icon={DoorOpen}
          tone="neutral"
        />
      </div>

      {/* Revenue Breakdown by Room Bar Chart */}
      {roomBreakdown.length > 0 && (
        <div className="surface-card p-6">
          <h3 className="text-[15.5px] font-bold text-ink tracking-tight">
            Distribusi pendapatan per nomor kamar
          </h3>
          <p className="text-xs text-ink-muted mt-0.5 mb-5">
            Total akumulasi penerimaan sewa terverifikasi pada masing-masing unit kamar
          </p>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={roomBreakdown} margin={{ top: 8, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EFECE4" vertical={false} />
                <XAxis
                  dataKey="roomNumber"
                  stroke="#6B655E"
                  fontSize={11}
                  tickLine={false}
                  axisLine={{ stroke: '#E6E2D8' }}
                  style={{ fontFamily: 'JetBrains Mono, monospace' }}
                />
                <YAxis
                  stroke="#6B655E"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  width={78}
                  tickFormatter={(val) =>
                    val >= 1000000 ? `Rp ${(val / 1000000).toFixed(1)} jt` : `Rp ${val}`
                  }
                  style={{ fontFamily: 'JetBrains Mono, monospace' }}
                />
                <Tooltip
                  cursor={{ fill: '#FAF8F4' }}
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#E6E2D8',
                    borderRadius: '12px',
                    boxShadow: '0 8px 24px rgba(28, 25, 23, 0.08)',
                    color: '#1C1917',
                    fontSize: '12px',
                  }}
                  formatter={(val: any) => [formatIDR(Number(val)), 'Pendapatan']}
                />
                <Bar dataKey="total" fill="#B85A3A" radius={[6, 6, 0, 0]} maxBarSize={44} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Verified Transactions Ledger Table */}
      <div className="surface-card overflow-hidden">
        <div className="px-5 py-4 border-b border-hairline flex items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-ink">
            Daftar transaksi pembayaran terverifikasi
          </h3>
          <span className="font-mono text-[11px] text-ink-muted">
            {payments.length} transaksi
          </span>
        </div>

        {loading ? (
          <div className="h-44 skeleton-warm" />
        ) : payments.length === 0 ? (
          <div className="p-4">
            <EmptyState
              title="Tidak ada transaksi yang cocok"
              description="Tidak ditemukan pembayaran terverifikasi pada rentang tanggal atau kata kunci ini."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-linen text-ink-muted border-b border-hairline">
                <tr>
                  <th className="py-3 px-5 font-semibold">Kode Tagihan</th>
                  <th className="py-3 px-4 font-semibold">Penghuni</th>
                  <th className="py-3 px-4 font-semibold">Kamar</th>
                  <th className="py-3 px-4 font-semibold">Periode</th>
                  <th className="py-3 px-4 font-semibold">Nominal Masuk</th>
                  <th className="py-3 px-4 font-semibold">Waktu Verifikasi</th>
                  <th className="py-3 px-5 font-semibold">Verifikator</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand">
                {payments.map((p) => (
                  <tr key={p.id} className="hover:bg-hoverbg transition-colors">
                    <td className="py-3.5 px-5 font-mono font-semibold text-ink">
                      {p.invoice?.invoiceCode}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-ink">
                      {p.invoice?.tenant?.name}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-ink-secondary">
                      {p.invoice?.room?.roomNumber}
                    </td>
                    <td className="py-3.5 px-4 text-ink-secondary">{p.invoice?.period}</td>
                    <td className="py-3.5 px-4 font-mono tabular-num font-bold text-sage">
                      {formatIDR(p.amount)}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-ink-secondary">
                      {p.verificationTime
                        ? new Date(p.verificationTime).toLocaleDateString('id-ID', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : '—'}
                    </td>
                    <td className="py-3.5 px-5 text-ink-secondary">
                      {p.verifiedByUser?.name || 'Admin'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
