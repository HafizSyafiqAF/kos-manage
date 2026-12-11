import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from '../components/Sidebar';
import { Topbar } from '../components/Topbar';

export const TenantLayout: React.FC = () => {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const location = useLocation();

  const getPageTitle = (pathname: string) => {
    if (pathname.includes('/tenant/dashboard')) return 'Dashboard Penghuni';
    if (pathname.includes('/tenant/my-room')) return 'Informasi Kamar Saya';
    if (pathname.includes('/tenant/catalog')) return 'Katalog Kamar & Pengajuan Sewa';
    if (pathname.includes('/tenant/invoices')) return 'Tagihan & Upload Bukti Pembayaran';
    if (pathname.includes('/tenant/damage-reports')) return 'Laporan Kerusakan Fasilitas';
    if (pathname.includes('/tenant/profile')) return 'Pengaturan Profil & Keamanan';
    return 'Portal Penghuni';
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

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-7 max-w-[1120px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
