import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { BrandMark } from './BrandMark';
import { UserRole } from '../types';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRole?: UserRole;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  allowedRole,
}) => {
  const { user, loading } = useAuth();
  const location = useLocation();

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
          <p className="text-xs text-ink-muted">Memuat ruang kerja...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRole && user.role !== allowedRole) {
    const target = user.role === 'ADMIN' ? '/admin/dashboard' : '/tenant/dashboard';
    return <Navigate to={target} replace />;
  }

  return <>{children}</>;
};
