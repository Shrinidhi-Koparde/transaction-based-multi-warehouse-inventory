import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Bell, CheckCircle2, Info } from 'lucide-react';
import { DEMO_EVENTS } from '../../data/demoData';
import { isDemoMode } from '../../config/env';
import { formatRelativeTime } from '../../utils/formatters';

function getIcon(severity) {
  if (severity === 'CRITICAL') return <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0" />;
  if (severity === 'WARNING') return <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />;
  if (severity === 'SUCCESS') return <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />;
  return <Info className="h-4 w-4 text-sky-600 shrink-0" />;
}

export function NotificationPopover() {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const items = isDemoMode() ? DEMO_EVENTS.slice(0, 5) : [];

  useEffect(() => {
    if (!open) return;
    const onOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="relative rounded-lg p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
        aria-label="Open notifications"
      >
        <Bell className="h-4.5 w-4.5" />
        {items.length > 0 && (
          <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-xl bg-white border border-slate-200 shadow-xl z-40 overflow-hidden animate-fade-in">
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-slate-50/70">
            <h3 className="text-xs font-semibold text-slate-900">Operational Alerts</h3>
            {isDemoMode() && (
              <span className="text-[10px] font-medium text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded">
                Sample Events
              </span>
            )}
          </div>
          <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
            {items.length === 0 ? (
              <p className="px-4 py-8 text-center text-xs text-slate-500">
                No unread notifications. Connect Flask events API for live alerts.
              </p>
            ) : (
              items.map((evt) => (
                <div key={evt.id} className="flex items-start gap-3 px-4 py-3 hover:bg-slate-50 transition-colors">
                  <div className="mt-0.5">{getIcon(evt.severity)}</div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-slate-900 truncate">{evt.title}</p>
                      <span className="text-[10px] text-slate-400 whitespace-nowrap">
                        {formatRelativeTime(evt.timestamp)}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">{evt.message}</p>
                  </div>
                </div>
              ))
            )}
          </div>
          <Link
            to="/monitoring"
            onClick={() => setOpen(false)}
            className="block text-center py-2.5 text-xs font-medium text-teal-700 hover:bg-teal-50/60 border-t border-slate-100 transition-colors"
          >
            View Operations Monitoring
          </Link>
        </div>
      )}
    </div>
  );
}
