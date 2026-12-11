import React, { useState, useEffect, useRef } from 'react';
import { Menu, Bell, Check, MessageSquare } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { NotificationItem } from '../types';

interface TopbarProps {
  onMenuClick: () => void;
  title: string;
}

export const Topbar: React.FC<TopbarProps> = ({ onMenuClick, title }) => {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [isNotifOpen, setIsNotifOpen] = useState<boolean>(false);
  const [healthStatus, setHealthStatus] = useState<any>(null);

  const notifRef = useRef<HTMLDivElement>(null);

  const fetchNotifications = async () => {
    try {
      const data = await api.getNotifications({ limit: 10 });
      setNotifications(data.items || []);
      setUnreadCount(data.unreadCount || 0);
    } catch (err) {
      console.error('Failed to load notifications', err);
    }
  };

  const fetchHealth = async () => {
    try {
      const health = await api.getHealth();
      setHealthStatus(health);
    } catch (err) {
      console.error('Failed to check health', err);
    }
  };

  useEffect(() => {
    fetchNotifications();
    fetchHealth();
    const interval = setInterval(fetchNotifications, 20000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setIsNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMarkAsRead = async (id: string, link?: string | null) => {
    try {
      await api.markNotificationRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
      setUnreadCount((c) => Math.max(0, c - 1));
      setIsNotifOpen(false);
      if (link) {
        navigate(link);
      }
    } catch (err) {
      console.error('Failed to mark read', err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.markAllNotificationsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error('Failed to mark all read', err);
    }
  };

  const waActive = Boolean(healthStatus?.whatsapp?.configured);
  const initials = (user?.name || 'U')
    .split(' ')
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between h-[60px] px-4 sm:px-6 lg:px-8 bg-canvas/90 backdrop-blur-sm border-b border-hairline">
      {/* Left: Mobile Drawer Trigger & Page Title */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onMenuClick}
          className="p-2 -ml-2 rounded-[10px] text-ink-secondary hover:text-ink hover:bg-linen transition-colors lg:hidden min-w-[40px] min-h-[40px] flex items-center justify-center"
          aria-label="Buka menu navigasi"
        >
          <Menu className="w-5 h-5" strokeWidth={1.6} />
        </button>

        <h1 className="text-[16px] sm:text-[17px] font-bold text-ink tracking-tight truncate">
          {title}
        </h1>
      </div>

      {/* Right: WhatsApp Status (Admin), Notifications, Single User Chip */}
      <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
        {isAdmin && (
          <div
            className="hidden md:inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium bg-ivory border border-hairline text-ink-secondary"
            title={
              waActive
                ? 'Meta WhatsApp Cloud API aktif dan terhubung'
                : 'WhatsApp berjalan dalam mode simulasi demo'
            }
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                waActive ? 'bg-sage animate-pulse' : 'bg-stonebadge'
              }`}
            />
            <MessageSquare className="w-3.5 h-3.5 text-ink-muted" strokeWidth={1.6} />
            <span>
              WhatsApp:{' '}
              <span className={waActive ? 'text-sage font-semibold' : 'text-ink font-semibold'}>
                {waActive ? 'Aktif' : 'Mode Demo'}
              </span>
            </span>
          </div>
        )}

        {/* Notifications Bell */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setIsNotifOpen(!isNotifOpen)}
            className="relative p-2 rounded-[10px] text-ink-muted hover:text-ink hover:bg-linen transition-colors min-w-[40px] min-h-[40px] flex items-center justify-center"
            title="Pusat Notifikasi"
            aria-label="Pusat Notifikasi"
          >
            <Bell className="w-[18px] h-[18px]" strokeWidth={1.6} />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 flex h-4 min-w-[16px] px-1 items-center justify-center rounded-full bg-crimson font-mono text-[10px] font-semibold text-ivory">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {isNotifOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-ivory border border-hairline shadow-popover overflow-hidden z-50 animate-fade-up">
              <div className="flex items-center justify-between px-4 py-3 border-b border-hairline bg-linen/60">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sm text-ink">Notifikasi</span>
                  {unreadCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full font-mono text-[10px] font-semibold bg-accent-soft text-accent border border-accent-border">
                      {unreadCount} baru
                    </span>
                  )}
                </div>
                {unreadCount > 0 && (
                  <button
                    onClick={handleMarkAllRead}
                    className="text-xs font-medium text-accent hover:text-accent-hover flex items-center gap-1 transition-colors"
                  >
                    <Check className="w-3.5 h-3.5" strokeWidth={1.8} />
                    Tandai dibaca
                  </button>
                )}
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-sand">
                {notifications.length === 0 ? (
                  <div className="p-6 text-center text-xs text-ink-muted">
                    Belum ada notifikasi saat ini.
                  </div>
                ) : (
                  notifications.map((n) => (
                    <button
                      type="button"
                      key={n.id}
                      onClick={() => handleMarkAsRead(n.id, n.link)}
                      className={`w-full text-left p-3.5 hover:bg-hoverbg transition-colors flex items-start gap-3 ${
                        !n.isRead ? 'bg-accent-soft/35' : ''
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${
                          !n.isRead ? 'bg-accent' : 'bg-transparent'
                        }`}
                      />
                      <div className="flex-1 min-w-0 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-ink truncate">{n.title}</span>
                          <span className="font-mono text-[10px] text-ink-muted shrink-0">
                            {new Date(n.createdAt).toLocaleDateString('id-ID', {
                              day: '2-digit',
                              month: 'short',
                            })}
                          </span>
                        </div>
                        <p className="text-ink-muted mt-0.5 line-clamp-2 leading-relaxed">
                          {n.message}
                        </p>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Single User Profile Chip (clickable to Profile Settings for Tenants only) */}
        {isAdmin ? (
          <div className="flex items-center gap-2.5 pl-2.5 border-l border-hairline">
            <div className="w-8 h-8 rounded-full bg-accent-soft border border-accent-border text-accent flex items-center justify-center font-semibold text-xs shrink-0">
              {initials}
            </div>
            <div className="hidden sm:flex flex-col text-left leading-tight">
              <span className="text-xs font-semibold text-ink truncate max-w-[140px]">
                {user?.name || 'Pengguna'}
              </span>
              <span className="text-[11px] text-ink-muted">Pengelola</span>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => navigate('/tenant/profile')}
            title="Pengaturan Profil & Keamanan"
            className="flex items-center gap-2.5 pl-2.5 pr-1.5 py-1 rounded-[10px] border-l border-hairline hover:bg-linen transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-accent-soft border border-accent-border text-accent flex items-center justify-center font-semibold text-xs shrink-0">
              {initials}
            </div>
            <div className="hidden sm:flex flex-col text-left leading-tight">
              <span className="text-xs font-semibold text-ink truncate max-w-[140px]">
                {user?.name || 'Pengguna'}
              </span>
              <span className="text-[11px] text-ink-muted">
                {user?.tenant?.roomNumber ? `Kamar ${user.tenant.roomNumber}` : 'Penghuni'}
              </span>
            </div>
          </button>
        )}
      </div>
    </header>
  );
};
