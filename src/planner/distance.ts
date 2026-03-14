/**
 * Haversine formula to compute great-circle distance between two points.
 * Returns distance in kilometers.
 * Pure function - no side effects.
 */
export function haversineKm(
  pointA: { lat: number; lng: number },
  pointB: { lat: number; lng: number }
): number {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(pointB.lat - pointA.lat);
  const dLng = toRad(pointB.lng - pointA.lng);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(pointA.lat)) *
      Math.cos(toRad(pointB.lat)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

/**
 * Total distance for a day's route (sum of segment distances).
 */
export function totalKm(
  route: Array<{ lat: number; lng: number }>
): number {
  if (route.length < 2) return 0;
  let sum = 0;
  for (let i = 0; i < route.length - 1; i++) {
    sum += haversineKm(route[i], route[i + 1]);
  }
  return sum;
}

/**
 * Detour penalty: extra distance to insert a candidate stop into the route
 * at the optimal position (minimum additional distance).
 */
export function detourKm(
  route: Array<{ lat: number; lng: number }>,
  candidateStop: { lat: number; lng: number }
): number {
  if (route.length === 0) return 0;
  if (route.length === 1) {
    return haversineKm(route[0], candidateStop) * 2; // there and back
  }

  let minDetour = Infinity;
  for (let i = 0; i <= route.length; i++) {
    let detour: number;
    if (i === 0) {
      detour = haversineKm(candidateStop, route[0]);
    } else if (i === route.length) {
      detour = haversineKm(route[route.length - 1], candidateStop);
    } else {
      const prev = route[i - 1];
      const next = route[i];
      const directDist = haversineKm(prev, next);
      const viaDist =
        haversineKm(prev, candidateStop) + haversineKm(candidateStop, next);
      detour = viaDist - directDist;
    }
    if (detour < minDetour) minDetour = detour;
  }
  return minDetour;
}
