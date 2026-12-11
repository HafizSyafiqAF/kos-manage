import React, { useState, useEffect } from 'react';
import {
  User,
  Lock,
  KeyRound,
  Eye,
  EyeOff,
  Save,
  ShieldCheck,
  Phone,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/StatusBadge';
import { buildWhatsAppUrl } from '../../config/property';

export const ProfileSettingsPage: React.FC = () => {
  const { user, isTenant, isAdmin, refreshUser, updateUser } = useAuth();
  const { success, error } = useToast();

  // Profile form state
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [emergencyContact, setEmergencyContact] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  // Password form state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    refreshUser();
  }, []);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setPhone(user.tenant?.phone || user.phone || '');
      setEmergencyContact(user.tenant?.emergencyContact || '');
    }
  }, [user]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      error('Nama lengkap minimal 2 karakter.');
      return;
    }
    if (phone.replace(/\D/g, '').length < 8) {
      error('Nomor telepon / WhatsApp minimal 8 digit.');
      return;
    }

    setSavingProfile(true);
    try {
      const updated = await api.updateProfile({
        name: name.trim(),
        phone: phone.trim(),
        ...(isTenant ? { emergencyContact: emergencyContact.trim() || null } : {}),
      });
      updateUser(updated);
      success('Perubahan data profil berhasil disimpan.');
    } catch (err: any) {
      error(err.message || 'Gagal memperbarui data profil.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!currentPassword || !newPassword) {
      error('Kata sandi saat ini dan kata sandi baru wajib diisi.');
      return;
    }
    if (newPassword.length < 6) {
      error('Kata sandi baru minimal 6 karakter.');
      return;
    }
    if (newPassword !== confirmPassword) {
      error('Konfirmasi kata sandi baru tidak cocok.');
      return;
    }

    setSavingPassword(true);
    try {
      await api.changePassword({
        currentPassword,
        newPassword,
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      success('Kata sandi akun berhasil diperbarui.');
    } catch (err: any) {
      error(err.message || 'Gagal memperbarui kata sandi.');
    } finally {
      setSavingPassword(false);
    }
  };

  const tenant = user?.tenant;
  const initials = (user?.name || 'U')
    .split(' ')
    .slice(0, 2)
    .map((p) => p.charAt(0).toUpperCase())
    .join('');

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-[22px] font-bold text-ink tracking-tight">
            Pengaturan profil & keamanan
          </h2>
          <p className="text-xs sm:text-[13px] text-ink-muted mt-1">
            Perbarui data kontak dan kata sandi akun Anda. Data identitas utama (NIK) dikunci untuk
            keamanan arsip hunian.
          </p>
        </div>

        <div className="inline-flex items-center gap-3 px-3.5 py-2 rounded-xl bg-ivory border border-hairline self-start sm:self-auto">
          <div className="w-8 h-8 rounded-full bg-accent-soft border border-accent-border text-accent flex items-center justify-center font-bold text-xs shrink-0">
            {initials}
          </div>
          <div className="text-xs leading-tight">
            <span className="font-semibold text-ink block">{user?.name}</span>
            <span className="text-[11px] text-ink-muted">
              {isAdmin
                ? 'Pengelola Kos'
                : tenant?.roomNumber && tenant?.status === 'AKTIF'
                  ? `Kamar ${tenant.roomNumber}`
                  : 'Akun Penghuni'}
            </span>
          </div>
          {isTenant && tenant?.status && <StatusBadge status={tenant.status} />}
        </div>
      </div>

      {/* Asymmetric 7:5 Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left (7 cols): Editable Personal Data + Locked Identity Fields */}
        <section className="lg:col-span-7 surface-card overflow-hidden">
          <div className="px-6 py-4 border-b border-hairline flex items-center gap-2.5">
            <User className="w-4 h-4 text-ink-muted" strokeWidth={1.7} />
            <div>
              <h3 className="text-[15px] font-bold text-ink tracking-tight">Informasi pribadi</h3>
              <p className="text-xs text-ink-muted">
                Perubahan nama dan nomor telepon otomatis tersinkronisasi di seluruh portal.
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveProfile} className="p-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="profile-name" className="field-label">
                  Nama Lengkap <span className="text-crimson">*</span>
                </label>
                <input
                  id="profile-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nama lengkap Anda"
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label htmlFor="profile-phone" className="field-label">
                  Nomor Telepon / WhatsApp <span className="text-crimson">*</span>
                </label>
                <input
                  id="profile-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0812xxxxxxxx"
                  className="input-field font-mono"
                  required
                />
              </div>
            </div>

            {isTenant && (
              <div>
                <label htmlFor="profile-emergency" className="field-label">
                  Kontak Darurat
                </label>
                <input
                  id="profile-emergency"
                  type="text"
                  value={emergencyContact}
                  onChange={(e) => setEmergencyContact(e.target.value)}
                  placeholder="Contoh: Ibu Siti (0813xxxxxxxx)"
                  className="input-field"
                />
                <p className="text-[11px] text-ink-muted mt-1">
                  Nama dan nomor telepon keluarga/kerabat yang dapat dihubungi dalam keadaan
                  darurat.
                </p>
              </div>
            )}

            {/* Locked Identity Fields */}
            <div className="pt-4 border-t border-sand space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="eyebrow-mono text-ink-muted">DATA IDENTITAS TERKUNCI</span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-semibold bg-linen text-ink-muted border border-hairline">
                  <Lock className="w-3 h-3" strokeWidth={1.8} />
                  Hanya Baca
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="profile-email-locked" className="field-label text-ink-muted">
                    Email Akun
                  </label>
                  <div className="relative">
                    <input
                      id="profile-email-locked"
                      type="email"
                      value={user?.email || ''}
                      disabled
                      readOnly
                      className="input-field pr-9 bg-linen text-ink-muted cursor-not-allowed font-mono text-xs"
                    />
                    <Lock
                      className="w-3.5 h-3.5 text-ink-faint absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      strokeWidth={1.7}
                    />
                  </div>
                </div>

                {isTenant && (
                  <div>
                    <label htmlFor="profile-nik-locked" className="field-label text-ink-muted">
                      Nomor KTP (NIK)
                    </label>
                    <div className="relative">
                      <input
                        id="profile-nik-locked"
                        type="text"
                        value={tenant?.idCardNumber || 'Belum dicatat'}
                        disabled
                        readOnly
                        className="input-field pr-9 bg-linen text-ink-muted cursor-not-allowed font-mono text-xs"
                      />
                      <Lock
                        className="w-3.5 h-3.5 text-ink-faint absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                        strokeWidth={1.7}
                      />
                    </div>
                  </div>
                )}
              </div>

              {isTenant && (
                <div className="p-3.5 rounded-xl bg-linen border border-hairline flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
                  <p className="text-ink-muted leading-relaxed">
                    NIK dikunci untuk menjaga keaslian data identitas penghuni. Jika terdapat
                    kesalahan penulisan, hubungi pengelola untuk pembaruan.
                  </p>
                  <a
                    href={buildWhatsAppUrl(
                      `Halo Pengelola KosManage, saya ${user?.name || 'penghuni'} ingin mengajukan pembaruan data NIK pada akun saya (${user?.email}).`
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-accent hover:text-accent-hover shrink-0"
                  >
                    <Phone className="w-3.5 h-3.5" strokeWidth={1.8} />
                    Hubungi Pengelola
                  </a>
                </div>
              )}
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={savingProfile}
                className="btn-primary text-xs px-5 py-2.5"
              >
                <Save className="w-3.5 h-3.5" strokeWidth={1.8} />
                {savingProfile ? 'Menyimpan...' : 'Simpan Perubahan'}
              </button>
            </div>
          </form>
        </section>

        {/* Right (5 cols): Security & Change Password */}
        <section className="lg:col-span-5 surface-card overflow-hidden">
          <div className="px-6 py-4 border-b border-hairline flex items-center gap-2.5">
            <KeyRound className="w-4 h-4 text-ink-muted" strokeWidth={1.7} />
            <div>
              <h3 className="text-[15px] font-bold text-ink tracking-tight">Ganti kata sandi</h3>
              <p className="text-xs text-ink-muted">
                Gunakan kata sandi yang kuat dan tidak digunakan di layanan lain.
              </p>
            </div>
          </div>

          <form onSubmit={handleChangePassword} className="p-6 space-y-4">
            <div>
              <label htmlFor="current-password" className="field-label">
                Kata Sandi Saat Ini <span className="text-crimson">*</span>
              </label>
              <div className="relative">
                <input
                  id="current-password"
                  type={showCurrent ? 'text' : 'password'}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Masukkan kata sandi lama"
                  className="input-field pr-10"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowCurrent(!showCurrent)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-ink-muted hover:text-ink rounded-lg transition-colors"
                  aria-label={showCurrent ? 'Sembunyikan sandi lama' : 'Lihat sandi lama'}
                >
                  {showCurrent ? (
                    <EyeOff className="w-4 h-4" strokeWidth={1.6} />
                  ) : (
                    <Eye className="w-4 h-4" strokeWidth={1.6} />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="new-password" className="field-label">
                Kata Sandi Baru <span className="text-crimson">*</span>
              </label>
              <div className="relative">
                <input
                  id="new-password"
                  type={showNew ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="input-field pr-10"
                  autoComplete="new-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowNew(!showNew)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-ink-muted hover:text-ink rounded-lg transition-colors"
                  aria-label={showNew ? 'Sembunyikan sandi baru' : 'Lihat sandi baru'}
                >
                  {showNew ? (
                    <EyeOff className="w-4 h-4" strokeWidth={1.6} />
                  ) : (
                    <Eye className="w-4 h-4" strokeWidth={1.6} />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="confirm-new-password" className="field-label">
                Konfirmasi Kata Sandi Baru <span className="text-crimson">*</span>
              </label>
              <input
                id="confirm-new-password"
                type={showNew ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Ulangi kata sandi baru"
                className="input-field"
                autoComplete="new-password"
                required
              />
            </div>

            <div className="p-3 rounded-xl bg-canvas border border-hairline flex items-start gap-2.5 text-[11.5px] text-ink-muted leading-relaxed">
              <ShieldCheck className="w-4 h-4 text-sage shrink-0 mt-0.5" strokeWidth={1.7} />
              <span>
                Setelah diperbarui, gunakan kata sandi baru saat masuk kembali ke Portal KosManage.
              </span>
            </div>

            <button
              type="submit"
              disabled={savingPassword}
              className="btn-secondary w-full text-xs py-2.5"
            >
              {savingPassword ? 'Memperbarui Sandi...' : 'Perbarui Kata Sandi'}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
};
