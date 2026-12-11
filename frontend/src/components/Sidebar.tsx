import React, { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  DoorOpen,
  ClipboardList,
  Compass,
  Users,
  Receipt,
  ShieldCheck,
  Wrench,
  BarChart3,
  LogOut,
  Home,
  KeyRound,
  CreditCard,
  UserCog,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { BrandMark } from './BrandMark';

interface SidebarProps {
  isMobileOpen: boolean;
  setIsMobileOpen: (open: boolean) => void;
  isCollapsed: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isMobileOpen,
  setIsMobileOpen,
  isCollapsed,
  setIsCollapsed,
}) => {
  const { logout, isAdmin } = useAuth();
  const location = useLocation();
  const [pendingBookings, setPendingBookings] = useState(0);

  useEffect(() => {
    if (!isAdmin) return;
    let cancelled = false;
    api
      .getBookings({ status: 'MENUNGGU_PERSETUJUAN', limit: 1 })
      .then((res) => {
        if (!cancelled) setPendingBookings(res.pendingCount || 0);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [isAdmin, location.pathname]);

  const adminNavItems = [
    { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard, badge: 0 },
    { to: '/admin/rooms', label: 'Manajemen Kamar', icon: DoorOpen, badge: 0 },
    {
      to: '/admin/bookings',
      label: 'Pengajuan Sewa',
      icon: ClipboardList,
      badge: pendingBookings,
    },
    { to: '/admin/tenants', label: 'Data Penghuni', icon: Users, badge: 0 },
    { to: '/admin/invoices', label: 'Tagihan Sewa', icon: Receipt, badge: 0 },
    { to: '/admin/payments', label: 'Verifikasi Bayar', icon: ShieldCheck, badge: 0 },
    { to: '/admin/damage-reports', label: 'Laporan Kerusakan', icon: Wrench, badge: 0 },
    { to: '/admin/reports', label: 'Rekap Pendapatan', icon: BarChart3, badge: 0 },
  ];

  const tenantNavItems = [
    { to: '/tenant/dashboard', label: 'Dashboard Saya', icon: Home, badge: 0 },
    { to: '/tenant/my-room', label: 'Kamar Saya', icon: KeyRound, badge: 0 },
    { to: '/tenant/catalog', label: 'Katalog Kamar', icon: Compass, badge: 0 },
    { to: '/tenant/invoices', label: 'Tagihan & Bayar', icon: CreditCard, badge: 0 },
    { to: '/tenant/damage-reports', label: 'Lapor Kerusakan', icon: Wrench, badge: 0 },
    { to: '/tenant/profile', label: 'Pengaturan Profil', icon: UserCog, badge: 0 },
  ];

  const navItems = isAdmin ? adminNavItems : tenantNavItems;

  return (
    <>
      {/* Warm Mobile Backdrop */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-ink/35 backdrop-blur-[2px] lg:hidden transition-opacity"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Warm Linen Sidebar */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 flex flex-col bg-linen border-r border-hairline transition-all duration-300 ease-spring ${
          isCollapsed ? 'w-[72px]' : 'w-[240px]'
        } ${isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between h-[60px] px-4 border-b border-hairline">
          <div className={`flex items-center gap-2.5 overflow-hidden ${isCollapsed ? 'mx-auto' : ''}`}>
            <BrandMark size="md" />
            {!isCollapsed && (
              <div className="flex flex-col min-w-0">
                <span className="font-bold text-[15px] tracking-tight text-ink leading-tight truncate">
                  KosManage
                </span>
                <span className="text-[11px] text-ink-muted leading-tight truncate mt-0.5">
                  {isAdmin ? 'Pengelola Kos' : 'Portal Penghuni'}
                </span>
              </div>
            )}
          </div>

          <button
            onClick={() => setIsMobileOpen(false)}
            className="p-2 rounded-lg text-ink-muted hover:text-ink hover:bg-sand transition-colors lg:hidden"
            aria-label="Tutup menu navigasi"
          >
            <X className="w-4 h-4" strokeWidth={1.75} />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto" aria-label="Menu utama">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setIsMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-[10px] text-[13.5px] transition-all duration-200 ease-spring group min-h-[42px] ${
                    isActive
                      ? 'bg-accent-soft text-accent font-semibold'
                      : 'text-ink-secondary font-medium hover:text-ink hover:bg-sand/80'
                  } ${isCollapsed ? 'justify-center px-0' : ''}`
                }
                title={isCollapsed ? item.label : undefined}
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={`w-[18px] h-[18px] shrink-0 transition-colors ${
                        isActive ? 'text-accent' : 'text-ink-muted group-hover:text-ink'
                      }`}
                      strokeWidth={isActive ? 1.9 : 1.6}
                    />
                    {!isCollapsed && (
                      <span className="truncate flex-1">{item.label}</span>
                    )}
                    {!isCollapsed && item.badge > 0 && (
                      <span className="font-mono text-[10.5px] font-bold px-1.5 py-0.5 rounded-full bg-ochre-soft text-ochre border border-ochre-border shrink-0">
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Quiet Footer: Logout + Collapse Toggle (No Duplicate User Profile Card) */}
        <div className="p-3 border-t border-hairline">
          <div className={`flex items-center gap-1.5 ${isCollapsed ? 'flex-col' : ''}`}>
            <button
              onClick={logout}
              className={`flex items-center gap-2.5 flex-1 px-3 py-2.5 text-[13px] font-medium text-ink-muted hover:text-crimson hover:bg-crimson-soft/70 rounded-[10px] transition-colors min-h-[40px] ${
                isCollapsed ? 'justify-center w-full px-0' : ''
              }`}
              title="Keluar dari akun"
            >
              <LogOut className="w-4 h-4 shrink-0" strokeWidth={1.6} />
              {!isCollapsed && <span>Keluar</span>}
            </button>

            <button
              onClick={() => setIsCollapsed(!isCollapsed)}
              className="hidden lg:flex items-center justify-center p-2.5 text-ink-muted hover:text-ink hover:bg-sand rounded-[10px] transition-colors shrink-0 min-h-[40px] min-w-[40px]"
              title={isCollapsed ? 'Perluas sidebar' : 'Ciutkan sidebar'}
              aria-label={isCollapsed ? 'Perluas sidebar' : 'Ciutkan sidebar'}
            >
              {isCollapsed ? (
                <PanelLeftOpen className="w-4 h-4" strokeWidth={1.6} />
              ) : (
                <PanelLeftClose className="w-4 h-4" strokeWidth={1.6} />
              )}
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
