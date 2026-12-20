import { AlertTriangle, Check, XCircle } from 'lucide-react';
import {
  EXCEPTION_STATUSES,
  PRIMARY_LIFECYCLE,
  TRANSFER_STATUS,
  getTransferStatusMeta,
} from '../../utils/transferWorkflow';

const SHORT_LABELS = {
  REQUESTED: 'Requested',
  RECOMMENDED: 'Recommended',
  PENDING_APPROVAL: 'Pending',
  APPROVED: 'Approved',
  RESERVED: 'Reserved',
  DISPATCHED: 'Dispatched',
  IN_TRANSIT: 'In Transit',
  RECEIVED: 'Received',
};

export function TransferStatusStepper({ status }) {
  const isException = EXCEPTION_STATUSES.includes(status);
  const currentIndex = PRIMARY_LIFECYCLE.indexOf(status);

  if (isException) {
    const meta = getTransferStatusMeta(status);
    const isPartial = status === TRANSFER_STATUS.PARTIALLY_FULFILLED;
    return (
      <div
        className={`flex items-center gap-2.5 rounded-lg border px-3.5 py-2.5 text-xs ${
          isPartial
            ? 'border-amber-200 bg-amber-50 text-amber-900'
            : status === TRANSFER_STATUS.REJECTED
            ? 'border-rose-200 bg-rose-50 text-rose-800'
            : 'border-slate-200 bg-slate-100 text-slate-700'
        }`}
      >
        {isPartial ? (
          <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
        ) : (
          <XCircle className="h-4 w-4 shrink-0" />
        )}
        <span>
          Exception state: <strong>{meta.label}</strong>
          {isPartial
            ? ' — delivered with quantity variance.'
            : status === TRANSFER_STATUS.REJECTED
            ? ' — stopped during approval review.'
            : ' — transfer cancelled prior to dispatch.'}
        </span>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto pb-1">
      <ol className="flex items-center min-w-[600px]">
        {PRIMARY_LIFECYCLE.map((step, idx) => {
          const completed = currentIndex > idx || status === TRANSFER_STATUS.RECEIVED;
          const active = currentIndex === idx && status !== TRANSFER_STATUS.RECEIVED;
          return (
            <li key={step} className="flex-1 flex items-center">
              <div className="flex flex-col items-center gap-1.5 w-full relative">
                <div className="flex items-center w-full">
                  <div
                    className={`h-0.5 flex-1 ${
                      idx === 0
                        ? 'bg-transparent'
                        : idx <= currentIndex
                        ? 'bg-teal-600'
                        : 'bg-slate-200'
                    }`}
                  />
                  <div
                    className={`h-6 w-6 rounded-full flex items-center justify-center text-[10px] font-semibold shrink-0 border transition-colors ${
                      completed
                        ? 'bg-teal-600 border-teal-600 text-white'
                        : active
                        ? 'bg-white border-2 border-teal-600 text-teal-700 ring-4 ring-teal-50'
                        : 'bg-white border-slate-300 text-slate-400'
                    }`}
                  >
                    {completed ? <Check className="h-3.5 w-3.5" /> : idx + 1}
                  </div>
                  <div
                    className={`h-0.5 flex-1 ${
                      idx === PRIMARY_LIFECYCLE.length - 1
                        ? 'bg-transparent'
                        : idx < currentIndex
                        ? 'bg-teal-600'
                        : 'bg-slate-200'
                    }`}
                  />
                </div>
                <span
                  className={`text-[10px] font-medium whitespace-nowrap ${
                    active ? 'text-teal-700 font-semibold' : completed ? 'text-slate-700' : 'text-slate-400'
                  }`}
                >
                  {SHORT_LABELS[step]}
                </span>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
