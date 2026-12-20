import { ArrowRight, Clock, GitBranch, MapPin } from 'lucide-react';
import { formatDistance } from '../../utils/formatters';

/**
 * Renders Dijkstra shortest-path route independently from weighted source scoring.
 */
export function DijkstraRouteVisualizer({ route }) {
  if (!route || !route.found || !route.namedPath?.length) {
    return (
      <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-500">
        No connected Dijkstra route path found in the road network graph.
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-sky-200/80 bg-sky-50/40 p-3.5 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-sky-900">
          <GitBranch className="h-3.5 w-3.5 text-sky-600" />
          Dijkstra Shortest-Path Route (Computed Separately)
        </span>
        <div className="flex items-center gap-3 text-[11px] font-medium text-slate-700 tabular-nums">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3 w-3 text-sky-600" />
            {formatDistance(route.totalDistanceKm)}
          </span>
          {route.totalTransitMinutes > 0 && (
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3 w-3 text-slate-500" />
              ~{route.totalTransitMinutes} mins
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-y-2 gap-x-1.5">
        {route.namedPath.map((node, idx) => {
          const segment = route.segments?.[idx];
          const isEndpoint = idx === 0 || idx === route.namedPath.length - 1;
          return (
            <div key={`${node.id}-${idx}`} className="flex items-center gap-1.5">
              <div
                className={`rounded-md px-2.5 py-1 text-[11px] font-medium border ${
                  idx === 0
                    ? 'bg-teal-600 text-white border-teal-600'
                    : idx === route.namedPath.length - 1
                    ? 'bg-[#0B192C] text-white border-[#0B192C]'
                    : 'bg-white text-slate-800 border-slate-300'
                }`}
                title={node.fullName}
              >
                <span>{node.name}</span>
                {isEndpoint && (
                  <span className="ml-1 opacity-75 text-[10px]">
                    ({idx === 0 ? 'Src' : 'Dst'})
                  </span>
                )}
              </div>

              {segment && (
                <div className="flex items-center gap-1 text-[10px] text-sky-700 font-mono tabular-nums px-1">
                  <ArrowRight className="h-3 w-3 text-sky-500" />
                  <span>{segment.distanceKm} km</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
