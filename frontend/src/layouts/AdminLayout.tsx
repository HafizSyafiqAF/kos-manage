import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from '../components/Sidebar';
import { Topbar } from '../components/Topbar';

export const AdminLayout: React.FC = () => {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const location = useLocation();

  const getPageTitle = (pathname: string) => {
    if (pathname.includes('/admin/dashboard')) return 'Dashboard Operasional';
    if (pathname.includes('/admin/rooms')) return 'Manajemen Kamar';
    if (pathname.includes('/admin/bookings')) return 'Pengajuan Sewa & Pindah Kamar';
    if (pathname.includes('/admin/tenants')) return 'Data Penghuni & Masa Sewa';
    if (pathname.includes('/admin/invoices')) return 'Manajemen Tagihan';
    if (pathname.includes('/admin/payments')) return 'Verifikasi Pembayaran & Bukti Transfer';
    if (pathname.includes('/admin/damage-reports')) return 'Laporan Kerusakan Fasilitas';
    if (pathname.includes('/admin/reports')) return 'Rekap & Analisis Pendapatan';
    return 'KosManage Pengelola';
  };

  return (
    <div className="min-h-[100dvh] bg-canvas text-ink flex">
      <Sidebar
        isMobileOpen={isMobileOpen}
        setIsMobileOpen={setIsMobileOpen}
        isCollapsed={isCollapsed}
        setIsCollapsed={setIsCollapsed}
      />

      <div
        className={`flex-1 flex flex-col min-w-0 transition-[padding] duration-300 ease-spring ${
          isCollapsed ? 'lg:pl-[72px]' : 'lg:pl-[240px]'
        }`}
      >
        <Topbar
          onMenuClick={() => setIsMobileOpen(true)}
          title={getPageTitle(location.pathname)}
        />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-7 max-w-[1280px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
