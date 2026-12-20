/**
 * E2 — Source Selection & Route Optimization Utilities.
 *
 * Weighted Source Scoring (kept strictly separate from Dijkstra routing):
 *   Source Score = (wA * Availability) + (wD * Distance) + (wC * Capacity) + (wR * Reliability)
 *
 * Default normalized weights (sum = 1.00):
 *   Availability: 0.40 (40%)
 *   Distance:     0.25 (25%)
 *   Capacity:     0.20 (20%)
 *   Reliability:  0.15 (15%)
 */

export const SOURCE_WEIGHTS = Object.freeze({
  availability: 0.4,
  distance: 0.25,
  capacity: 0.2,
  reliability: 0.15,
});

function clamp01(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  return Math.max(0, Math.min(1, num));
}

/**
 * Computes weighted source score on a 0–100 scale from normalized component scores (0–100).
 */
export function calculateWeightedSourceScore(components, weights = SOURCE_WEIGHTS) {
  const availability = clamp01((components.availability ?? 0) / 100);
  const distance = clamp01((components.distance ?? 0) / 100);
  const capacity = clamp01((components.capacity ?? 0) / 100);
  const reliability = clamp01((components.reliability ?? 0) / 100);

  const weighted =
    weights.availability * availability +
    weights.distance * distance +
    weights.capacity * capacity +
    weights.reliability * reliability;

  return {
    totalScore: Number((weighted * 100).toFixed(1)),
    contributions: {
      availability: Number((weights.availability * availability * 100).toFixed(1)),
      distance: Number((weights.distance * distance * 100).toFixed(1)),
      capacity: Number((weights.capacity * capacity * 100).toFixed(1)),
      reliability: Number((weights.reliability * reliability * 100).toFixed(1)),
    },
  };
}

/**
 * Dijkstra shortest-path calculation for route optimization (separate from weighted scoring).
 * Graph format: { [nodeId]: [{ to: nodeId, distanceKm: number, transitMinutes?: number }] }
 */
export function computeDijkstraRoute(graph, startId, endId) {
  if (!graph || !graph[startId] || !endId) {
    return { found: false, path: [], segments: [], totalDistanceKm: null, totalTransitMinutes: null };
  }

  if (startId === endId) {
    return { found: true, path: [startId], segments: [], totalDistanceKm: 0, totalTransitMinutes: 0 };
  }

  const distances = {};
  const previous = {};
  const prevEdge = {};
  const unvisited = new Set(Object.keys(graph));

  for (const node of unvisited) {
    distances[node] = Infinity;
  }
  distances[startId] = 0;

  while (unvisited.size > 0) {
    let current = null;
    let smallest = Infinity;
    for (const node of unvisited) {
      if (distances[node] < smallest) {
        smallest = distances[node];
        current = node;
      }
    }

    if (current === null || smallest === Infinity) break;
    if (current === endId) break;
    unvisited.delete(current);

    const neighbors = graph[current] || [];
    for (const edge of neighbors) {
      if (!unvisited.has(edge.to)) continue;
      const alt = distances[current] + Number(edge.distanceKm || 0);
      if (alt < (distances[edge.to] ?? Infinity)) {
        distances[edge.to] = alt;
        previous[edge.to] = current;
        prevEdge[edge.to] = edge;
      }
    }
  }

  if (!Number.isFinite(distances[endId])) {
    return { found: false, path: [], segments: [], totalDistanceKm: null, totalTransitMinutes: null };
  }

  const path = [];
  const segments = [];
  let cursor = endId;
  let totalTransitMinutes = 0;

  while (cursor !== undefined) {
    path.unshift(cursor);
    if (prevEdge[cursor]) {
      const edge = prevEdge[cursor];
      segments.unshift({
        from: previous[cursor],
        to: cursor,
        distanceKm: Number(edge.distanceKm || 0),
        transitMinutes: Number(edge.transitMinutes || 0),
      });
      totalTransitMinutes += Number(edge.transitMinutes || 0);
    }
    cursor = previous[cursor];
  }

  return {
    found: true,
    path,
    segments,
    totalDistanceKm: Number(distances[endId].toFixed(1)),
    totalTransitMinutes,
  };
}
