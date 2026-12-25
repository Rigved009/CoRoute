"use client";

import { useEffect, useState } from "react";
import RideCard from "./RideCard";

type ApiRide = {
  id: string;
  pickupLabel: string;
  destinationText: string;
  departureDate: string;
  earliestTime: string;
  latestTime: string;
  totalSeats: number;
  totalFare: number;
};

type DisplayRide = {
  destination: string;
  pickup: string;
  date: string;
  time: string;
  seats: number;
  fare: number;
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
        const date = searchParams.get("date");

        const apiParams = new URLSearchParams();

        if (destination) {
          apiParams.set("destination", destination);
        }

        if (date) {
          apiParams.set("date", date);
        }

        const query = apiParams.toString();

        const response = await fetch(`/api/rides${query ? `?${query}` : ""}`, {
          signal: controller.signal,
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Unable to load rides.");
        }

        setRides(data.rides);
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
        const displayRide: DisplayRide = {
          destination: ride.destinationText,
          pickup: ride.pickupLabel,
          date: formatDate(ride.departureDate),
          time: `${formatTime(ride.earliestTime)} – ${formatTime(ride.latestTime)}`,
          seats: ride.totalSeats,
          fare: ride.totalFare,
        };

        return <RideCard key={ride.id} ride={displayRide} />;
      })}
    </div>
  );
}
