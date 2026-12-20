import { Loader2 } from 'lucide-react';

export function LoadingState({ label = 'Loading operational data...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-14 px-6 text-slate-500">
      <Loader2 className="h-6 w-6 animate-spin text-teal-600 mb-2.5" />
      <p className="text-xs font-medium">{label}</p>
    </div>
  );
}
