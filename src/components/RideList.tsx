"use client";

import { useEffect, useState } from "react";
import RideCard from "./RideCard";
import { calculateMatchScore, type SearchPreferences } from "../lib/matching";

type ApiRide = {
  id: string;
  pickupLabel: string;
  destinationText: string;
  departureDate: string;
  destinationLat: number | null;
  destinationLng: number | null;
  pickupLat: number;
  pickupLng: number;
  earliestTime: string;
  latestTime: string;
  totalSeats: number;
  availableSeats: number,
  totalFare: number;
};

type DisplayRide = {
  id: string;
  destination: string;
  pickup: string;
  date: string;
  time: string;
  seats: number;
  availableSeats: number,
  fare: number;
  match?: {
    score: number;
    destinationScore: number;
    pickupScore: number;
    timeScore: number;
    distanceKm: number;
  };
};

function formatDate(value: string) {
  const date = new Date(`${value}T00:00:00`);

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatTime(value: string) {
  const [hours, minutes] = value.split(":").map(Number);

  const date = new Date(2000, 0, 1, hours, minutes);

  return new Intl.DateTimeFormat("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

export default function RideList() {
  const [rides, setRides] = useState<ApiRide[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function fetchRides() {
      try {
        const searchParams = new URLSearchParams(window.location.search);

        const destination = searchParams.get("destination");
        const destinationLat = Number(searchParams.get("destinationLat"));
        const destinationLng = Number(searchParams.get("destinationLng"));
        const date = searchParams.get("date");
        const pickupLat = searchParams.get("pickupLat");
        const pickupLng = searchParams.get("pickupLng");
        const earliestTime = searchParams.get("earliestTime");
        const latestTime = searchParams.get("latestTime");
        const parsedLat = pickupLat ? Number(pickupLat) : NaN;
        const parsedLng = pickupLng ? Number(pickupLng) : NaN;

        const preferences: SearchPreferences | null =
          destination?.trim() &&
          Number.isFinite(destinationLat) &&
          Number.isFinite(destinationLng) &&
          destinationLat >= -90 &&
          destinationLat <= 90 &&
          destinationLng >= -180 &&
          destinationLng <= 180 &&
          Number.isFinite(parsedLat) &&
          Number.isFinite(parsedLng) &&
          parsedLat >= -90 &&
          parsedLat <= 90 &&
          parsedLng >= -180 &&
          parsedLng <= 180
            ? {
                destination: destination.trim(),
                pickupLat: parsedLat,
                pickupLng: parsedLng,
                destinationLat,
                destinationLng,
                ...(earliestTime && latestTime
                  ? { earliestTime, latestTime }
                  : {}),
              }
            : null;

        const pickupLabel = searchParams.get("pickupLabel");
        const apiParams = new URLSearchParams();

        if (destination) apiParams.set("destination", destination);
        if (date) apiParams.set("date", date);
        if (pickupLat) apiParams.set("pickupLat", pickupLat);
        if (pickupLng) apiParams.set("pickupLng", pickupLng);
        if (pickupLabel) apiParams.set("pickupLabel", pickupLabel);
        if (earliestTime) apiParams.set("earliestTime", earliestTime);
        if (latestTime) apiParams.set("latestTime", latestTime);

        const query = apiParams.toString();

        const response = await fetch(`/api/rides${query ? `?${query}` : ""}`, {
          signal: controller.signal,
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Unable to load rides.");
        }

        const fetchedRides: ApiRide[] = data.rides;

        if (preferences) {
          fetchedRides.sort((a, b) => {
            const scoreA = calculateMatchScore(a, preferences).score;
            const scoreB = calculateMatchScore(b, preferences).score;

            return scoreB - scoreA;
          });
        }

        setRides(fetchedRides);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }

        setError(err instanceof Error ? err.message : "Something went wrong.");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchRides();

    return () => controller.abort();
  }, []);

  if (loading) {
    return <p>Loading available rides...</p>;
  }

  if (error) {
    return <p className="text-red-600">{error}</p>;
  }

  if (rides.length === 0) {
    return <p>No active rides yet. Be the first to publish a journey!</p>;
  }

  return (
    <div className="ride-grid">
      {rides.map((ride) => {
        const matchPreferences = (() => {
          const params = new URLSearchParams(window.location.search);

          const destination = params.get("destination");
          const destinationLat = Number(params.get("destinationLat"));
          const destinationLng = Number(params.get("destinationLng"));
          const lat = Number(params.get("pickupLat"));
          const lng = Number(params.get("pickupLng"));

          if (
            !Number.isFinite(destinationLat) ||
            !Number.isFinite(destinationLng) ||
            destinationLat < -90 ||
            destinationLat > 90 ||
            destinationLng < -180 ||
            destinationLng > 180 ||
            !destination?.trim() ||
            !Number.isFinite(lat) ||
            !Number.isFinite(lng) ||
            lat < -90 ||
            lat > 90 ||
            lng < -180 ||
            lng > 180
          ) {
            return null;
          }

          const earliestTime = params.get("earliestTime");
          const latestTime = params.get("latestTime");

          return {
            destination: destination.trim(),
            pickupLat: lat,
            pickupLng: lng,
            destinationLat,
            destinationLng,
            ...(earliestTime && latestTime ? { earliestTime, latestTime } : {}),
          };
        })();

        const match = matchPreferences
          ? calculateMatchScore(ride, matchPreferences)
          : undefined;

        const displayRide: DisplayRide = {
          id: ride.id,
          destination: ride.destinationText,
          pickup: ride.pickupLabel,
          date: formatDate(ride.departureDate),
          time: `${formatTime(ride.earliestTime)} – ${formatTime(ride.latestTime)}`,
          seats: ride.totalSeats,
          availableSeats: ride.availableSeats,
          fare: ride.totalFare,
          match,
        };

        return <RideCard key={ride.id} ride={displayRide} />;
      })}
    </div>
  );
}
