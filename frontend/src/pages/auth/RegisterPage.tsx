import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, ArrowRight, ArrowLeft, Lock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { api } from '../../services/api';
import { BrandMark } from '../../components/BrandMark';
import { LOGIN_ARCHITECTURAL_PHOTO } from '../../utils/roomMedia';

export const RegisterPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [idCardNumber, setIdCardNumber] = useState('');
  const [emergencyContact, setEmergencyContact] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const { success, error } = useToast();
  const navigate = useNavigate();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();

    if (name.trim().length < 2) {
      error('Nama lengkap wajib diisi minimal 2 karakter.');
      return;
    }

    if (idCardNumber.trim() && !/^\d{16}$/.test(idCardNumber.trim())) {
      error('Nomor KTP (NIK) harus terdiri dari tepat 16 digit angka.');
      return;
    }

    if (password.length < 6) {
      error('Kata sandi minimal 6 karakter.');
      return;
    }

    if (password !== confirmPassword) {
      error('Konfirmasi kata sandi tidak cocok.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.register({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
        emergencyContact: emergencyContact.trim() || undefined,
        idCardNumber: idCardNumber.trim() || undefined,
      });

      login(res.token, res.user);
      success(
        `Akun berhasil dibuat, selamat datang ${res.user.name}. Silakan pilih kamar di katalog.`
      );
      navigate('/tenant/catalog');
    } catch (err: any) {
      error(err.message || 'Pendaftaran gagal. Periksa kembali data Anda.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-canvas text-ink grid grid-cols-1 lg:grid-cols-12">
      {/* Left Architectural Visual Panel (Desktop) */}
      <div className="hidden lg:flex lg:col-span-5 p-6 bg-linen border-r border-hairline flex-col">
        <div className="relative flex-1 rounded-[20px] overflow-hidden border border-hairline bg-sand flex flex-col justify-between">
          <img
            src={LOGIN_ARCHITECTURAL_PHOTO}
            alt="Suasana ruang hunian KosManage yang bersih dan hangat"
            className="absolute inset-0 w-full h-full object-cover"
          />

          <div className="relative z-10 p-6">
            <div className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-canvas/95 backdrop-blur-sm border border-hairline">
              <BrandMark size="sm" />
              <span className="font-bold text-sm tracking-tight text-ink">KosManage</span>
            </div>
          </div>

          <div className="relative z-10 p-6">
            <div className="p-5 rounded-2xl bg-canvas/95 backdrop-blur-sm border border-hairline space-y-2.5">
              <div className="eyebrow-mono">PENDAFTARAN PENGHUNI BARU</div>
              <p className="text-[15px] font-semibold text-ink leading-snug">
                Buat akun portal penghuni untuk mengajukan sewa kamar, memantau persetujuan, dan
                mengakses kuitansi digital Anda.
              </p>
              <p className="font-mono text-[11px] text-ink-muted pt-1">
                Pilih Unit Real-Time &middot; Pengajuan Transparan &middot; Pembayaran Terverifikasi
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Registration Form Column */}
      <div className="lg:col-span-7 flex flex-col justify-between px-5 py-6 sm:px-10 sm:py-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5 lg:invisible">
            <BrandMark size="sm" />
            <span className="font-bold text-sm tracking-tight text-ink">KosManage</span>
          </div>

          <button
            type="button"
            onClick={() => navigate('/katalog')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink transition-colors py-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.7} />
            Lihat Katalog Kamar Publik
          </button>
        </div>

        <div className="w-full max-w-[460px] mx-auto py-6 animate-fade-up">
          <div className="mb-6">
            <div className="hidden lg:inline-flex items-center gap-2.5 mb-4">
              <BrandMark size="md" />
              <span className="font-bold text-base tracking-tight text-ink">KosManage</span>
            </div>
            <h1 className="text-[25px] font-bold text-ink tracking-[-0.025em] leading-tight">
              Daftar akun penghuni
            </h1>
            <p className="text-sm text-ink-muted mt-1.5 leading-relaxed">
              Isi data diri Anda untuk mulai mengajukan sewa kamar di KosManage.
            </p>
          </div>

          <form onSubmit={handleRegister} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label htmlFor="reg-name" className="field-label">
                  Nama Lengkap <span className="text-crimson">*</span>
                </label>
                <input
                  id="reg-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Raka Pratama"
                  className="input-field"
                  autoComplete="name"
                  required
                />
              </div>

              <div>
                <label htmlFor="reg-phone" className="field-label">
                  Nomor Telepon / WA <span className="text-crimson">*</span>
                </label>
                <input
                  id="reg-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0812xxxxxxxx"
                  className="input-field font-mono"
                  autoComplete="tel"
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="reg-email" className="field-label">
                Alamat Email <span className="text-crimson">*</span>
              </label>
              <input
                id="reg-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className="input-field"
                autoComplete="email"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label htmlFor="reg-nik" className="field-label">
                  Nomor KTP / NIK{' '}
                  <span className="text-ink-faint font-normal">(opsional, 16 digit)</span>
                </label>
                <input
                  id="reg-nik"
                  type="text"
                  inputMode="numeric"
                  maxLength={16}
                  value={idCardNumber}
                  onChange={(e) => setIdCardNumber(e.target.value.replace(/\D/g, '').slice(0, 16))}
                  placeholder="3201xxxxxxxxxxxx"
                  className="input-field font-mono"
                />
                <p className="text-[11px] text-ink-muted mt-1 flex items-center gap-1">
                  <Lock className="w-3 h-3 text-ink-faint shrink-0" strokeWidth={1.7} />
                  <span>NIK dikunci permanen setelah terdaftar.</span>
                </p>
              </div>

              <div>
                <label htmlFor="reg-emergency" className="field-label">
                  Kontak Darurat{' '}
                  <span className="text-ink-faint font-normal">(opsional)</span>
                </label>
                <input
                  id="reg-emergency"
                  type="text"
                  value={emergencyContact}
                  onChange={(e) => setEmergencyContact(e.target.value)}
                  placeholder="Nama / No. HP keluarga"
                  className="input-field"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label htmlFor="reg-password" className="field-label">
                  Kata Sandi <span className="text-crimson">*</span>
                </label>
                <div className="relative">
                  <input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min. 6 karakter"
                    className="input-field pr-10"
                    autoComplete="new-password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-ink-muted hover:text-ink rounded-lg transition-colors"
                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" strokeWidth={1.6} />
                    ) : (
                      <Eye className="w-4 h-4" strokeWidth={1.6} />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="reg-confirm-password" className="field-label">
                  Konfirmasi Sandi <span className="text-crimson">*</span>
                </label>
                <input
                  id="reg-confirm-password"
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Ulangi kata sandi"
                  className="input-field"
                  autoComplete="new-password"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3 mt-1"
            >
              {loading ? (
                'Mendaftarkan Akun...'
              ) : (
                <>
                  Buat Akun Penghuni
                  <ArrowRight className="w-4 h-4" strokeWidth={1.8} />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-hairline text-center text-xs text-ink-muted">
            Sudah memiliki akun?{' '}
            <Link
              to="/login"
              className="font-semibold text-accent hover:text-accent-hover transition-colors"
            >
              Masuk ke portal
            </Link>
          </div>
        </div>

        <div className="text-center text-[11.5px] text-ink-muted">
          KosManage &middot; Sistem Informasi Manajemen Kos &copy; 2026
        </div>
      </div>
    </div>
  );
};
