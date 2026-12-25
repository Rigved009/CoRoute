
"use client";

import { useState } from "react";
import PickupMap from "../../components/PickupMap";

export default function MapTestPage() {
  const [coordinates, setCoordinates] = useState({
    latitude: 23.7957,
    longitude: 86.4304,
  });

  return (
    <main className="mx-auto max-w-4xl space-y-5 p-6">
      <h1 className="text-2xl font-bold">
        CoRoute - Pickup Location
      </h1>

      <PickupMap
        onLocationSelect={(latitude, longitude) => {
          setCoordinates({ latitude, longitude });
        }}
      />

      <button
        className="rounded-lg bg-blue-600 px-5 py-3 text-white"
        onClick={() => console.log("Confirmed:", coordinates)}
      >
        Confirm Pickup
      </button>
    </main>
  );
}
