import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, ArrowRight, ArrowLeft, ShieldCheck, UserCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { api } from '../../services/api';
import { BrandMark } from '../../components/BrandMark';
import { LOGIN_ARCHITECTURAL_PHOTO } from '../../utils/roomMedia';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const { success, error } = useToast();
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      error('Mohon isi email dan kata sandi.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.login({ email, password });
      login(res.token, res.user);
      success(`Selamat datang kembali, ${res.user.name}.`);

      if (res.user.role === 'ADMIN') {
        navigate('/admin/dashboard');
      } else {
        navigate('/tenant/dashboard');
      }
    } catch (err: any) {
      error(err.message || 'Login gagal. Periksa kembali email dan kata sandi Anda.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (role: 'admin' | 'tenant') => {
    if (role === 'admin') {
      setEmail('admin@kosmanage.com');
      setPassword('admin123');
    } else {
      setEmail('budi@gmail.com');
      setPassword('penghuni123');
    }
  };

  return (
    <div className="min-h-[100dvh] bg-canvas text-ink grid grid-cols-1 lg:grid-cols-12">
      {/* Left Architectural Visual Panel (Desktop) */}
      <div className="hidden lg:flex lg:col-span-6 p-6 bg-linen border-r border-hairline flex-col">
        <div className="relative flex-1 rounded-[20px] overflow-hidden border border-hairline bg-sand flex flex-col justify-between">
          <img
            src={LOGIN_ARCHITECTURAL_PHOTO}
            alt="Suasana ruang hunian KosManage yang bersih dan hangat"
            className="absolute inset-0 w-full h-full object-cover"
          />

          {/* Separated Top Brand Tag */}
          <div className="relative z-10 p-6">
            <div className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-canvas/95 backdrop-blur-sm border border-hairline">
              <BrandMark size="sm" />
              <span className="font-bold text-sm tracking-tight text-ink">KosManage</span>
            </div>
          </div>

          {/* Separated Crisp Architectural Summary Bar (Zero raw text colliding on bright photo) */}
          <div className="relative z-10 p-6">
            <div className="p-5 rounded-2xl bg-canvas/95 backdrop-blur-sm border border-hairline space-y-2.5">
              <div className="eyebrow-mono">KOSMANAGE &middot; PENGELOLAAN HUNIAN</div>
              <p className="text-[15px] font-semibold text-ink leading-snug">
                Satu sistem terintegrasi untuk pengelola dan penghuni kos — dari ketersediaan
                kamar hingga kuitansi pembayaran resmi.
              </p>
              <p className="font-mono text-[11px] text-ink-muted pt-1">
                Katalog Real-Time &middot; Pengingat WhatsApp &middot; Kuitansi Digital
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Clean Authentication Column */}
      <div className="lg:col-span-6 flex flex-col justify-between px-5 py-6 sm:px-10 sm:py-8">
        {/* Top Row: Catalog Entry */}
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

        {/* Centered Restrained Form */}
        <div className="w-full max-w-[400px] mx-auto py-8 animate-fade-up">
          <div className="mb-7">
            <div className="hidden lg:inline-flex items-center gap-2.5 mb-5">
              <BrandMark size="md" />
              <span className="font-bold text-base tracking-tight text-ink">KosManage</span>
            </div>
            <h1 className="text-[26px] font-bold text-ink tracking-[-0.025em] leading-tight">
              Masuk ke portal
            </h1>
            <p className="text-sm text-ink-muted mt-1.5 leading-relaxed">
              Gunakan akun pengelola atau penghuni kos Anda untuk melanjutkan.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="login-email" className="field-label">
                Email
              </label>
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className="input-field"
                autoComplete="email"
                required
              />
            </div>

            <div>
              <label htmlFor="login-password" className="field-label">
                Kata sandi
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi"
                  className="input-field pr-11"
                  autoComplete="current-password"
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

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3 mt-1"
            >
              {loading ? (
                'Memproses...'
              ) : (
                <>
                  Masuk sekarang
                  <ArrowRight className="w-4 h-4" strokeWidth={1.8} />
                </>
              )}
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-ink-muted">
            Calon penghuni baru?{' '}
            <Link
              to="/register"
              className="font-semibold text-accent hover:text-accent-hover transition-colors"
            >
              Daftar akun sekarang
            </Link>
          </p>

          {/* Hairline-Separated 1-Click Demo Access */}
          <div className="mt-7 pt-6 border-t border-hairline">
            <p className="text-xs font-medium text-ink-muted text-center mb-3">
              Akses demo cepat (1-klik)
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => fillDemo('admin')}
                className="p-3 rounded-[10px] bg-ivory border border-hairline-strong hover:border-accent hover:bg-hoverbg text-left transition-all active:scale-[0.98]"
              >
                <div className="flex items-center gap-1.5 text-xs font-semibold text-ink">
                  <ShieldCheck className="w-3.5 h-3.5 text-ink-muted" strokeWidth={1.6} />
                  Demo Pengelola
                </div>
                <span className="block font-mono text-[10.5px] text-ink-muted mt-1 truncate">
                  admin@kosmanage.com
                </span>
              </button>

              <button
                type="button"
                onClick={() => fillDemo('tenant')}
                className="p-3 rounded-[10px] bg-ivory border border-hairline-strong hover:border-accent hover:bg-hoverbg text-left transition-all active:scale-[0.98]"
              >
                <div className="flex items-center gap-1.5 text-xs font-semibold text-ink">
                  <UserCheck className="w-3.5 h-3.5 text-ink-muted" strokeWidth={1.6} />
                  Demo Penghuni
                </div>
                <span className="block font-mono text-[10.5px] text-ink-muted mt-1 truncate">
                  budi@gmail.com
                </span>
              </button>
            </div>
            <p className="text-[11px] text-center text-ink-muted mt-3">
              Sandi demo:{' '}
              <code className="font-mono text-ink-secondary bg-linen px-1.5 py-0.5 rounded">
                admin123
              </code>{' '}
              /{' '}
              <code className="font-mono text-ink-secondary bg-linen px-1.5 py-0.5 rounded">
                penghuni123
              </code>
            </p>
          </div>
        </div>

        {/* Quiet Footnote */}
        <div className="text-center text-[11.5px] text-ink-muted">
          KosManage &middot; Sistem Informasi Manajemen Kos &copy; 2026
        </div>
      </div>
    </div>
  );
};
