
export type MatchingRide = {
  pickupLat: number;
  pickupLng: number;

  destinationText: string;
  destinationLat: number | null;
  destinationLng: number | null;

  earliestTime: string;
  latestTime: string;
};

export type SearchPreferences = {
  pickupLat: number;
  pickupLng: number;
  destination: string;
  destinationLat: number;
  destinationLng: number;
  earliestTime?: string;
  latestTime?: string;
};

export type MatchResult = {
  score: number;
  destinationScore: number;
  pickupScore: number;
  timeScore: number;
  distanceKm: number;
};

function toMinutes(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

function haversineDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const earthRadiusKm = 6371;
  const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLng / 2) ** 2;

  return (
    2 *
    earthRadiusKm *
    Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  );
}

function calculateDestinationScore(
  requested: string,
  offered: string,
  requestedLat: number,
  requestedLng: number,
  offeredLat: number | null,
  offeredLng: number | null
): number {
  // If coordinates are unavailable, fall back to text similarity.
  if (offeredLat === null || offeredLng === null) {
    const normalize = (value: string) =>
      value
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, " ")
        .split(/\s+/)
        .filter((word) => word.length > 1);

    const requestedWords = new Set(normalize(requested));
    const offeredWords = new Set(normalize(offered));

    if (requestedWords.size === 0 || offeredWords.size === 0) {
      return 0;
    }

    const commonWords = [...requestedWords].filter((word) =>
      offeredWords.has(word)
    );

    const unionSize = new Set([
      ...requestedWords,
      ...offeredWords,
    ]).size;

    return (commonWords.length / unionSize) * 100;
  }

  const distanceKm = haversineDistance(
    requestedLat,
    requestedLng,
    offeredLat,
    offeredLng
  );

  // Exact or almost exact destination.
  if (distanceKm <= 1) return 100;

  // Nearby destinations receive progressively lower scores.
  if (distanceKm <= 5) return 90 - (distanceKm - 1) * 5;

  if (distanceKm <= 15) return 70 - (distanceKm - 5) * 4;

  if (distanceKm <= 30) return 30 - (distanceKm - 15) * 2;

  return 0;
}

function calculatePickupScore(distanceKm: number): number {
  const maximumUsefulDistance = 30;

  return Math.max(
    0,
    100 * (1 - distanceKm / maximumUsefulDistance)
  );
}

function calculateTimeScore(
  rideStart: string,
  rideEnd: string,
  preferredStart?: string,
  preferredEnd?: string
): number {
  // No preferred time means no time-based penalty.
  if (!preferredStart || !preferredEnd) {
    return 100;
  }

  const start = toMinutes(rideStart);
  const end = toMinutes(rideEnd);
  const preferredFrom = toMinutes(preferredStart);
  const preferredTo = toMinutes(preferredEnd);

  const overlapStart = Math.max(start, preferredFrom);
  const overlapEnd = Math.min(end, preferredTo);

  if (preferredFrom === preferredTo) {
    return start <= preferredFrom && end >= preferredFrom ? 100 : 0;
  }

  const overlap = Math.max(0, overlapEnd - overlapStart);
  const preferredDuration = preferredTo - preferredFrom;

  return (overlap / preferredDuration) * 100;
}

export function calculateMatchScore(
  ride: MatchingRide,
  preferences: SearchPreferences
): MatchResult {
  const distanceKm = haversineDistance(
    preferences.pickupLat,
    preferences.pickupLng,
    ride.pickupLat,
    ride.pickupLng
  );

  const destinationScore = calculateDestinationScore(
  preferences.destination,
  ride.destinationText,
  preferences.destinationLat,
  preferences.destinationLng,
  ride.destinationLat,
  ride.destinationLng
);

  const pickupScore = calculatePickupScore(distanceKm);

  const timeScore = calculateTimeScore(
    ride.earliestTime,
    ride.latestTime,
    preferences.earliestTime,
    preferences.latestTime
  );

  const score =
    destinationScore * 0.4 +
    pickupScore * 0.35 +
    timeScore * 0.25;

  return {
    score: Math.round(score),
    destinationScore: Math.round(destinationScore),
    pickupScore: Math.round(pickupScore),
    timeScore: Math.round(timeScore),
    distanceKm: Math.round(distanceKm * 10) / 10,
  };
}
