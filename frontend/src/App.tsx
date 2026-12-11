import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AdminLayout } from './layouts/AdminLayout';
import { TenantLayout } from './layouts/TenantLayout';
import { BrandMark } from './components/BrandMark';

// Pages
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { ProfileSettingsPage } from './pages/shared/ProfileSettingsPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { RoomsPage } from './pages/admin/RoomsPage';
import { BookingsPage } from './pages/admin/BookingsPage';
import { TenantsPage } from './pages/admin/TenantsPage';
import { InvoicesPage } from './pages/admin/InvoicesPage';
import { PaymentsPage } from './pages/admin/PaymentsPage';
import { DamageReportsPage } from './pages/admin/DamageReportsPage';
import { RevenueReportPage } from './pages/admin/RevenueReportPage';

import { TenantDashboardPage } from './pages/tenant/TenantDashboardPage';
import { MyRoomPage } from './pages/tenant/MyRoomPage';
import { TenantCatalogPage } from './pages/tenant/TenantCatalogPage';
import { TenantInvoicesPage } from './pages/tenant/TenantInvoicesPage';
import { TenantDamageReportsPage } from './pages/tenant/TenantDamageReportsPage';
import { RoomCatalogPage } from './pages/public/RoomCatalogPage';

export const App: React.FC = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center bg-canvas px-4">
        <div className="flex flex-col items-center gap-4 w-56">
          <div className="flex items-center gap-2.5">
            <BrandMark size="md" />
            <span className="font-bold text-base tracking-tight text-ink">KosManage</span>
          </div>
          <div className="w-full h-1.5 rounded-full overflow-hidden bg-hairline">
            <div className="h-full w-full skeleton-warm" />
          </div>
          <p className="text-xs text-ink-muted">Menyiapkan ruang kerja Anda...</p>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      {/* Public Catalog for Prospective Tenants */}
      <Route path="/katalog" element={<RoomCatalogPage />} />

      {/* Public Login & Register Routes */}
      <Route
        path="/login"
        element={
          user ? (
            <Navigate
              to={user.role === 'ADMIN' ? '/admin/dashboard' : '/tenant/dashboard'}
              replace
            />
          ) : (
            <LoginPage />
          )
        }
      />
      <Route
        path="/register"
        element={
          user ? (
            <Navigate
              to={user.role === 'ADMIN' ? '/admin/dashboard' : '/tenant/dashboard'}
              replace
            />
          ) : (
            <RegisterPage />
          )
        }
      />

      {/* Admin Protected Routes */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRole="ADMIN">
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboardPage />} />
        <Route path="rooms" element={<RoomsPage />} />
        <Route path="bookings" element={<BookingsPage />} />
        <Route path="tenants" element={<TenantsPage />} />
        <Route path="invoices" element={<InvoicesPage />} />
        <Route path="payments" element={<PaymentsPage />} />
        <Route path="damage-reports" element={<DamageReportsPage />} />
        <Route path="reports" element={<RevenueReportPage />} />
      </Route>

      {/* Tenant Protected Routes */}
      <Route
        path="/tenant"
        element={
          <ProtectedRoute allowedRole="TENANT">
            <TenantLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/tenant/dashboard" replace />} />
        <Route path="dashboard" element={<TenantDashboardPage />} />
        <Route path="my-room" element={<MyRoomPage />} />
        <Route path="catalog" element={<TenantCatalogPage />} />
        <Route path="invoices" element={<TenantInvoicesPage />} />
        <Route path="damage-reports" element={<TenantDamageReportsPage />} />
        <Route path="profile" element={<ProfileSettingsPage />} />
      </Route>

      {/* Default redirect based on auth: visitors see public room catalog */}
      <Route
        path="/"
        element={
          user ? (
            <Navigate
              to={user.role === 'ADMIN' ? '/admin/dashboard' : '/tenant/dashboard'}
              replace
            />
          ) : (
            <Navigate to="/katalog" replace />
          )
        }
      />

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};
