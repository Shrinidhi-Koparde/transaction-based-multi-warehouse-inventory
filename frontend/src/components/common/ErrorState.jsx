import { AlertTriangle, PlugZap, RefreshCw } from 'lucide-react';
import { Button } from './Button';

export function ErrorState({ error, onRetry, title }) {
  const isPending = Boolean(error?.isPendingBackend);
  const Icon = isPending ? PlugZap : AlertTriangle;

  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-rose-200 bg-rose-50/60 py-10 px-6 text-center">
      <div className="h-12 w-12 rounded-2xl bg-rose-100 border border-rose-200/70 text-rose-600 flex items-center justify-center mb-3.5">
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="text-sm font-semibold text-slate-900">
        {title || (isPending ? 'Backend Integration Pending' : 'Unable to Load Data')}
      </h3>
      <p className="text-xs text-slate-600 mt-1 max-w-md leading-relaxed">
        {error?.message || 'An unexpected error occurred while fetching data.'}
      </p>
      {error?.code && (
        <span className="mt-2 text-[11px] font-mono bg-white border border-rose-200 text-rose-700 px-2 py-0.5 rounded">
          {error.code}
        </span>
      )}
      {onRetry && (
        <Button variant="secondary" size="sm" icon={RefreshCw} onClick={onRetry} className="mt-4">
          Retry Request
        </Button>
      )}
    </div>
  );
}
