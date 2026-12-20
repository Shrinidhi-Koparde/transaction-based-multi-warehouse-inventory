import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeftRight,
  CheckCircle2,
  PackageCheck,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { Card, CardBody, CardHeader, EmptyState } from '../common';
import { formatRelativeTime } from '../../utils/formatters';

function getEventIcon(type) {
  switch (type) {
    case 'TRANSFER_REQUESTED':
      return { icon: ArrowLeftRight, cls: 'bg-sky-50 text-sky-600' };
    case 'TRANSFER_APPROVED':
      return { icon: CheckCircle2, cls: 'bg-emerald-50 text-emerald-600' };
    case 'INVENTORY_RESERVED':
      return { icon: ShieldCheck, cls: 'bg-teal-50 text-teal-700' };
    case 'DISPATCHED':
    case 'IN_TRANSIT':
      return { icon: Truck, cls: 'bg-sky-50 text-sky-700' };
    case 'GOODS_RECEIVED':
      return { icon: PackageCheck, cls: 'bg-emerald-50 text-emerald-700' };
    default:
      return { icon: AlertTriangle, cls: 'bg-amber-50 text-amber-600' };
  }
}

export function RecentEventsFeed({ events = [] }) {
  return (
    <Card className="h-full flex flex-col">
      <CardHeader
        title="Recent Activities"
        subtitle="System workflow & engine events"
        action={
          <Link to="/monitoring" className="text-xs font-medium text-teal-700 hover:text-teal-800">
            Full log →
          </Link>
        }
      />
      <CardBody className="flex-1">
        {events.length === 0 ? (
          <EmptyState title="No recent events" message="Operational events will stream here once logged." />
        ) : (
          <ol className="relative space-y-4">
            {events.map((evt, idx) => {
              const { icon: Icon, cls } = getEventIcon(evt.type);
              return (
                <li key={evt.id} className="relative flex items-start gap-3">
                  {idx < events.length - 1 && (
                    <span
                      className="absolute left-3.5 top-8 bottom-[-16px] w-px bg-slate-200"
                      aria-hidden="true"
                    />
                  )}
                  <div className={`h-7 w-7 rounded-full flex items-center justify-center shrink-0 z-10 ${cls}`}>
                    <Icon className="h-3.5 w-3.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-slate-900 truncate">{evt.title}</p>
                      <span className="text-[10px] text-slate-400 whitespace-nowrap">
                        {formatRelativeTime(evt.timestamp)}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">{evt.message}</p>
                    <p className="text-[10px] text-slate-400 mt-1">
                      {evt.engine && <span className="font-semibold text-slate-500 mr-1.5">{evt.engine}</span>}
                      {evt.actor}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </CardBody>
    </Card>
  );
}
