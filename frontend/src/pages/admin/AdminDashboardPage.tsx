import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  DoorOpen,
  Users,
  Receipt,
  ShieldCheck,
  TrendingUp,
  Plus,
  Clock,
  ArrowRight,
  ClipboardList,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { StatCard } from '../../components/StatCard';
import { StatusBadge } from '../../components/StatusBadge';
import { formatIDR } from '../../utils/roomMedia';
import { DashboardStats } from '../../types';

export const AdminDashboardPage: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [schedulerRunning, setSchedulerRunning] = useState(false);
  const { success, error } = useToast();
  const navigate = useNavigate();

  const loadDashboard = async () => {
    try {
      setLoading(true);
      const data = await api.getDashboardStats();
      setStats(data);
    } catch (err) {
      console.error('Failed to load dashboard stats', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRunScheduler = async () => {
    setSchedulerRunning(true);
    try {
      const res = await api.triggerScheduler();
      success(
        res.message ||
          'Scheduler selesai dijalankan: tagihan bulanan dan pengingat WhatsApp diperbarui.'
      );
      loadDashboard();
    } catch (err: any) {
      error(err.message || 'Gagal menjalankan scheduler.');
    } finally {
      setSchedulerRunning(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  if (loading || !stats) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="h-6 w-64 rounded-lg skeleton-warm" />
            <div className="h-4 w-80 rounded skeleton-warm" />
          </div>
          <div className="h-10 w-36 rounded-[10px] skeleton-warm" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-28 rounded-2xl border border-hairline skeleton-warm" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-80 rounded-2xl border border-hairline skeleton-warm" />
          <div className="h-80 rounded-2xl border border-hairline skeleton-warm" />
        </div>
      </div>
    );
  }

  const totalRooms = stats.totalRooms || 0;
  const occupiedPct = totalRooms ? (stats.occupiedRooms / totalRooms) * 100 : 0;
  const availablePct = totalRooms ? (stats.availableRooms / totalRooms) * 100 : 0;
  const repairPct = totalRooms ? (stats.repairRooms / totalRooms) * 100 : 0;

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Quiet Architectural Header Row (No Gradient Banner) */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-[22px] font-bold text-ink tracking-tight">
            Ringkasan operasional
          </h2>
          <p className="text-xs sm:text-[13px] text-ink-muted mt-1">
            Data terhitung real-time dari status hunian dan mutasi pembayaran terverifikasi.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('/admin/rooms?action=create')}
            className="btn-secondary text-xs px-3.5 py-2"
          >
            <Plus className="w-3.5 h-3.5 text-ink-muted" strokeWidth={1.8} />
            Kamar
          </button>
          <button
            type="button"
            onClick={() => navigate('/admin/invoices?action=create')}
            className="btn-secondary text-xs px-3.5 py-2"
          >
            <Receipt className="w-3.5 h-3.5 text-ink-muted" strokeWidth={1.7} />
            Buat Tagihan
          </button>
          <button
            type="button"
            onClick={handleRunScheduler}
            disabled={schedulerRunning}
            className="btn-secondary text-xs px-3.5 py-2"
            title="Jalankan pembuatan tagihan sewa bulanan dan pengingat WhatsApp H-3 / H-0"
          >
            <Clock className="w-3.5 h-3.5 text-ink-muted" strokeWidth={1.7} />
            {schedulerRunning ? 'Menjalankan...' : 'Jalankan Scheduler'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/admin/payments')}
            className="btn-primary text-xs px-4 py-2"
          >
            <ShieldCheck className="w-3.5 h-3.5" strokeWidth={1.8} />
            Periksa Bukti
          </button>
        </div>
      </div>

      {/* Pending Booking Request Alert Strip (when incoming rental/move requests exist) */}
      {(stats.pendingBookingsCount ?? 0) > 0 && (
        <div className="p-4 rounded-2xl bg-ochre-soft border border-ochre-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3 text-xs">
            <div className="p-2 rounded-xl bg-ivory border border-ochre-border text-ochre shrink-0">
              <ClipboardList className="w-4 h-4" strokeWidth={1.8} />
            </div>
            <div>
              <p className="font-bold text-ink text-[13.5px]">
                {stats.pendingBookingsCount} pengajuan sewa kamar menunggu persetujuan
              </p>
              <p className="text-ink-secondary mt-0.5">
                Tinjau pemohon dan alokasikan kamar langsung dari menu Pengajuan Sewa.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('/admin/bookings')}
            className="btn-secondary text-xs px-3.5 py-2 shrink-0 self-start sm:self-auto"
          >
            Tinjau Pengajuan
            <ArrowRight className="w-3.5 h-3.5 text-ink-muted" strokeWidth={1.8} />
          </button>
        </div>
      )}

      {/* 4-Column Monochrome KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Pendapatan bulan ini"
          value={formatIDR(stats.revenueThisMonth)}
          subtitle="Pembayaran berstatus lunas"
          icon={TrendingUp}
          tone="sage"
          onClick={() => navigate('/admin/reports')}
        />
        <StatCard
          title="Menunggu verifikasi"
          value={`${stats.pendingVerificationsCount} Bukti`}
          subtitle={
            stats.pendingVerificationsCount > 0
              ? 'Perlu ditinjau pengelola'
              : 'Semua bukti sudah ditinjau'
          }
          icon={ShieldCheck}
          tone={stats.pendingVerificationsCount > 0 ? 'ochre' : 'neutral'}
          onClick={() => navigate('/admin/payments')}
        />
        <StatCard
          title="Okupansi kamar"
          value={`${stats.occupiedRooms} / ${stats.totalRooms}`}
          subtitle={`${stats.availableRooms} Tersedia · ${stats.repairRooms} Perbaikan`}
          icon={DoorOpen}
          tone="neutral"
          onClick={() => navigate('/admin/rooms')}
        />
        <StatCard
          title="Penghuni aktif"
          value={`${stats.activeTenants} Orang`}
          subtitle={`${stats.unpaidInvoicesCount} tagihan belum lunas`}
          icon={Users}
          tone={stats.unpaidInvoicesCount > 0 ? 'ochre' : 'neutral'}
          onClick={() => navigate('/admin/tenants')}
        />
      </div>

      {/* Middle Asymmetric 2:1 Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Revenue Trend Chart */}
        <div className="surface-card p-6 lg:col-span-2 flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 mb-5">
            <div>
              <h3 className="text-[15.5px] font-bold text-ink tracking-tight">
                Tren pendapatan bulanan
              </h3>
              <p className="text-xs text-ink-muted mt-0.5">
                Akumulasi pembayaran terverifikasi sah dalam 6 bulan terakhir
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-sage-soft text-sage border border-sage-border self-start">
              <span className="w-1.5 h-1.5 rounded-full bg-sage" />
              Terverifikasi saja
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={stats.monthlyRevenueData}
                margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="terracottaArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#B85A3A" stopOpacity={0.2} />
                    <stop offset="100%" stopColor="#B85A3A" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#EFECE4" vertical={false} />
                <XAxis
                  dataKey="month"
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
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#E6E2D8',
                    borderRadius: '12px',
                    boxShadow: '0 8px 24px rgba(28, 25, 23, 0.08)',
                    color: '#1C1917',
                    fontSize: '12px',
                    fontFamily: 'Plus Jakarta Sans, sans-serif',
                  }}
                  formatter={(val: any) => [formatIDR(Number(val)), 'Pendapatan']}
                />
                <Area
                  type="monotone"
                  dataKey="total"
                  stroke="#B85A3A"
                  strokeWidth={2.2}
                  dot={{ r: 3.5, fill: '#B85A3A', stroke: '#FFFFFF', strokeWidth: 1.5 }}
                  activeDot={{ r: 5, fill: '#B85A3A', stroke: '#FFFFFF', strokeWidth: 2 }}
                  fillOpacity={1}
                  fill="url(#terracottaArea)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Room Occupancy Status */}
        <div className="surface-card p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-[15.5px] font-bold text-ink tracking-tight">
              Status okupansi kamar
            </h3>
            <p className="text-xs text-ink-muted mt-0.5">
              Distribusi kapasitas unit kos saat ini
            </p>

            <div className="mt-5 flex items-baseline gap-2">
              <span className="font-mono tabular-num text-3xl font-bold text-ink tracking-tight">
                {occupiedPct.toFixed(1).replace('.', ',')}%
              </span>
              <span className="text-xs text-ink-muted">unit terisi</span>
            </div>

            {/* Clean Segmented Bar */}
            <div className="mt-4 h-3 w-full rounded-full bg-linen overflow-hidden flex gap-0.5 p-0.5 border border-hairline">
              {occupiedPct > 0 && (
                <div
                  className="h-full bg-accent rounded-full transition-all duration-500"
                  style={{ width: `${occupiedPct}%` }}
                  title={`Terisi: ${stats.occupiedRooms}`}
                />
              )}
              {availablePct > 0 && (
                <div
                  className="h-full bg-sage rounded-full transition-all duration-500"
                  style={{ width: `${availablePct}%` }}
                  title={`Tersedia: ${stats.availableRooms}`}
                />
              )}
              {repairPct > 0 && (
                <div
                  className="h-full bg-ochre rounded-full transition-all duration-500"
                  style={{ width: `${repairPct}%` }}
                  title={`Perbaikan: ${stats.repairRooms}`}
                />
              )}
            </div>

            {/* Legend List */}
            <div className="mt-5 divide-y divide-sand text-xs">
              <div className="py-2.5 flex items-center justify-between">
                <span className="flex items-center gap-2 text-ink-secondary">
                  <span className="w-2 h-2 rounded-full bg-accent" />
                  Kamar terisi
                </span>
                <span className="font-mono tabular-num font-semibold text-ink">
                  {stats.occupiedRooms} unit
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <span className="flex items-center gap-2 text-ink-secondary">
                  <span className="w-2 h-2 rounded-full bg-sage" />
                  Kamar tersedia
                </span>
                <span className="font-mono tabular-num font-semibold text-ink">
                  {stats.availableRooms} unit
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <span className="flex items-center gap-2 text-ink-secondary">
                  <span className="w-2 h-2 rounded-full bg-ochre" />
                  Dalam perbaikan
                </span>
                <span className="font-mono tabular-num font-semibold text-ink">
                  {stats.repairRooms} unit
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('/admin/rooms')}
            className="mt-5 pt-4 border-t border-sand inline-flex items-center justify-between text-xs font-semibold text-accent hover:text-accent-hover transition-colors"
          >
            Kelola status kamar
            <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.8} />
          </button>
        </div>
      </div>

      {/* Bottom 2-Column Operational Queues (Hairline Rows, Zero Card-Inside-Card) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pending Transfer Verification Queue */}
        <div className="surface-card overflow-hidden">
          <div className="px-6 py-4 border-b border-hairline flex items-center justify-between gap-3">
            <div>
              <h3 className="text-[15px] font-bold text-ink tracking-tight">
                Perlu segera diverifikasi ({stats.recentVerifications.length})
              </h3>
              <p className="text-xs text-ink-muted mt-0.5">
                Bukti transfer terbaru yang menunggu konfirmasi
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/admin/payments')}
              className="text-xs font-semibold text-accent hover:text-accent-hover inline-flex items-center gap-1 shrink-0"
            >
              Lihat semua
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.8} />
            </button>
          </div>

          {stats.recentVerifications.length === 0 ? (
            <div className="p-8 text-center text-xs text-ink-muted">
              Tidak ada bukti transfer yang menunggu verifikasi saat ini.
            </div>
          ) : (
            <div className="divide-y divide-sand">
              {stats.recentVerifications.map((p) => (
                <div
                  key={p.id}
                  className="px-6 py-3.5 flex items-center justify-between gap-4 hover:bg-hoverbg transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-ink truncate">
                        {p.invoice?.tenant?.name}
                      </span>
                      <span className="font-mono text-[11px] font-medium px-1.5 py-0.5 rounded bg-linen border border-hairline text-ink-secondary shrink-0">
                        {p.invoice?.room?.roomNumber}
                      </span>
                    </div>
                    <div className="text-xs text-ink-muted mt-0.5 flex items-center gap-2">
                      <span className="font-mono">{p.invoice?.invoiceCode}</span>
                      <span>&middot;</span>
                      <span className="font-mono tabular-num font-semibold text-ink">
                        {formatIDR(p.amount)}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigate('/admin/payments')}
                    className="text-xs font-semibold text-accent hover:text-accent-hover hover:underline underline-offset-4 shrink-0 px-2 py-1"
                  >
                    Periksa
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Facility Damage Reports */}
        <div className="surface-card overflow-hidden">
          <div className="px-6 py-4 border-b border-hairline flex items-center justify-between gap-3">
            <div>
              <h3 className="text-[15px] font-bold text-ink tracking-tight">
                Laporan kerusakan terbaru
              </h3>
              <p className="text-xs text-ink-muted mt-0.5">
                Keluhan fasilitas kamar yang masuk dari penghuni
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/admin/damage-reports')}
              className="text-xs font-semibold text-accent hover:text-accent-hover inline-flex items-center gap-1 shrink-0"
            >
              Lihat semua
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.8} />
            </button>
          </div>

          {stats.recentDamageReports.length === 0 ? (
            <div className="p-8 text-center text-xs text-ink-muted">
              Tidak ada laporan kerusakan aktif saat ini.
            </div>
          ) : (
            <div className="divide-y divide-sand">
              {stats.recentDamageReports.map((d) => (
                <div
                  key={d.id}
                  onClick={() => navigate('/admin/damage-reports')}
                  className="px-6 py-3.5 flex items-center justify-between gap-4 hover:bg-hoverbg cursor-pointer transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-ink truncate">{d.title}</p>
                    <div className="text-xs text-ink-muted mt-0.5 flex items-center gap-2">
                      <span className="font-mono">Kamar {d.room?.roomNumber}</span>
                      <span>&middot;</span>
                      <span className="truncate">{d.tenant?.name}</span>
                    </div>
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
