export function formatNumber(value, decimals = 0) {
  const num = Number(value);
  if (!Number.isFinite(num)) return '—';
  return num.toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatDOI(doi) {
  if (doi === null || doi === undefined || !Number.isFinite(Number(doi))) {
    return 'N/A (No Demand)';
  }
  return `${Number(doi).toFixed(1)} days`;
}

export function formatPercent(value, decimals = 1) {
  const num = Number(value);
  if (!Number.isFinite(num)) return '—';
  return `${num.toFixed(decimals)}%`;
}

export function formatDistance(km) {
  const num = Number(km);
  if (!Number.isFinite(num)) return '—';
  return `${num.toFixed(1)} km`;
}

export function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatRelativeTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  const diffMs = Date.now() - date.getTime();
  const diffMin = Math.round(diffMs / 60000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.round(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.round(diffHr / 24);
  return `${diffDays}d ago`;
}

export function getTierLabel(tier) {
  switch (Number(tier)) {
    case 1:
      return 'Tier 1 · Dark Store';
    case 2:
      return 'Tier 2 · Mother Warehouse';
    case 3:
      return 'Tier 3 · Regional Warehouse';
    default:
      return `Tier ${tier}`;
  }
}

export function getTierShortLabel(tier) {
  switch (Number(tier)) {
    case 1:
      return 'Tier 1';
    case 2:
      return 'Tier 2';
    case 3:
      return 'Tier 3';
    default:
      return `T${tier}`;
  }
}
