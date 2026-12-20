import { Database, FlaskConical } from 'lucide-react';
import { ENV, isDemoMode } from '../../config/env';

export function DemoBanner({ compact = false }) {
  if (!isDemoMode()) return null;

  if (compact) {
    return (
      <span
        className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-200 px-2.5 py-1 text-[11px] font-medium whitespace-nowrap"
        title={`Sample demonstration dataset. Backend target: ${ENV.API_BASE_URL}`}
      >
        <FlaskConical className="h-3 w-3 shrink-0" />
        Demo Data Mode
      </span>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-200 bg-amber-50/80 px-4 py-2.5 text-xs text-amber-900">
      <div className="flex items-center gap-2 min-w-0">
        <FlaskConical className="h-4 w-4 text-amber-600 shrink-0" />
        <span>
          <strong className="font-semibold">Demo Data Mode:</strong> Displaying isolated sample records for UI preview — not live PostgreSQL database data.
        </span>
      </div>
      <span className="inline-flex items-center gap-1 text-[11px] text-amber-800/90 font-medium whitespace-nowrap">
        <Database className="h-3.5 w-3.5" />
        API target: {ENV.API_BASE_URL}
      </span>
    </div>
  );
}
