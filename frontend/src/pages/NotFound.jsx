import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { Button } from '../components/common';

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white border border-[#E2E8F0] rounded-2xl p-8 text-center shadow-[0_1px_3px_rgba(23,43,77,0.04)]">
        <div className="h-12 w-12 rounded-2xl bg-[#F0FDFA] border border-[#99F6E4]/80 text-[#0D9488] flex items-center justify-center mx-auto mb-3.5">
          <Compass className="h-6 w-6" />
        </div>
        <p className="text-xs font-bold text-[#0D9488] uppercase tracking-wider">404</p>
        <h1 className="text-lg font-bold text-[#172B4D] mt-1">Page Not Found</h1>
        <p className="text-sm text-[#64748B] mt-1.5">
          The operational route you requested does not exist or has been moved.
        </p>
        <Link to="/dashboard" className="inline-block mt-5">
          <Button variant="primary" size="sm">Return to Dashboard</Button>
        </Link>
      </div>
    </div>
  );
}
