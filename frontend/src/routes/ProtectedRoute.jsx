import { Navigate, useLocation } from 'react-router-dom';
import { ShieldOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ROLE_META } from '../utils/roles';
import { Button, LoadingState } from '../components/common';

export function ProtectedRoute({ permission, children }) {
  const { isAuthenticated, initializing, can, user } = useAuth();
  const location = useLocation();

  if (initializing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC]">
        <LoadingState label="Restoring operator session..." />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (permission && !can(permission)) {
    const roleLabel = ROLE_META[user?.role]?.label || user?.role || 'Current Role';
    return (
      <div className="max-w-lg mx-auto my-12 bg-white border border-slate-200 rounded-xl p-8 text-center shadow-xs">
        <div className="h-12 w-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-3">
          <ShieldOff className="h-6 w-6" />
        </div>
        <h2 className="text-base font-semibold text-slate-900">Access Restricted</h2>
        <p className="text-sm text-slate-500 mt-1.5 leading-relaxed">
          Your current role (<strong>{roleLabel}</strong>) does not have permission to access this module.
          Final authorization is always enforced by the Flask backend.
        </p>
        <Button variant="secondary" size="sm" className="mt-5" onClick={() => window.history.back()}>
          Go Back
        </Button>
      </div>
    );
  }

  return children;
}
