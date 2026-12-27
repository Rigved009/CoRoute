"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import L from "leaflet";

import {
  MapContainer,
  TileLayer,
  Marker,
  useMap,
  useMapEvents,
} from "react-leaflet";

type Position = {
  latitude: number;
  longitude: number;
};

type SearchResult = Position & {
  placeId: number;
  displayName: string;
};

type PickupMapProps = {
  onLocationSelect: (
    latitude: number,
    longitude: number,
    label?: string,
  ) => void;
  locationType?: "pickup" | "destination";
  initialLocation?: {
    latitude: number;
    longitude: number;
    label: string;
  };
};

const pickupIcon = L.divIcon({
  className: "",
  html: `<div style="width:22px;height:22px;background:#2563eb;border:4px solid white;border-radius:50%;box-shadow:0 2px 8px rgba(0,0,0,0.35)"></div>`,
  iconSize: [22, 22],
  iconAnchor: [11, 11],
});

// Moves the map whenever a new position is selected.
function MapViewportUpdater({ position }: { position: Position }) {
  const map = useMap();

  useEffect(() => {
    map.flyTo(
      [position.latitude, position.longitude],
      Math.max(map.getZoom(), 15),
    );
  }, [position, map]);

  return null;
}

// Handles clicks anywhere on the map.
function MapClickHandler({
  onSelect,
}: {
  onSelect: (latitude: number, longitude: number) => void;
}) {
  useMapEvents({
    click(event) {
      onSelect(event.latlng.lat, event.latlng.lng);
    },
  });

  return null;
}

export default function PickupMapInner({
  onLocationSelect,
  locationType = "pickup",
  initialLocation,
}: PickupMapProps) {
  const [position, setPosition] = useState<Position>(() => ({
    latitude: initialLocation?.latitude ?? 23.7957,
    longitude: initialLocation?.longitude ?? 86.4304,
  }));

  const [label, setLabel] = useState(
    initialLocation?.label ?? "IIT (ISM), Dhanbad",
  );
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Tracks the latest reverse-geocoding request.
  const reverseRequestId = useRef(0);

  function updatePosition(
    latitude: number,
    longitude: number,
    newLabel: string,
  ) {
    const nextPosition = { latitude, longitude };

    setPosition(nextPosition);
    setLabel(newLabel);

    onLocationSelect(latitude, longitude, newLabel);
  }

  async function searchPlaces(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (query.trim().length < 3) {
      setError("Enter at least 3 characters.");
      return;
    }

    setLoading(true);
    setError("");
    setResults([]);

    try {
      const response = await fetch(
        `/api/geocode/search?q=${encodeURIComponent(query.trim())}`,
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Location search failed.");
      }

      setResults(data.results);

      if (data.results.length === 0) {
        setError("No matching places found.");
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to search for this location.",
      );
    } finally {
      setLoading(false);
    }
  }

  // Converts coordinates into a readable address.
  async function identifyLocation(latitude: number, longitude: number) {
    const requestId = ++reverseRequestId.current;

    updatePosition(latitude, longitude, "Finding address...");

    try {
      const response = await fetch(
        `/api/geocode/reverse?lat=${latitude}&lon=${longitude}`,
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Address lookup failed.");
      }

      // Ignore outdated responses.
      if (requestId !== reverseRequestId.current) return;

      updatePosition(latitude, longitude, data.label);
    } catch {
      if (requestId !== reverseRequestId.current) return;

      updatePosition(latitude, longitude, "Selected map location");
    }
  }

  function selectResult(result: SearchResult) {
    // Invalidate any older reverse-geocoding request.
    reverseRequestId.current++;

    updatePosition(result.latitude, result.longitude, result.displayName);

    setResults([]);
    setQuery(result.displayName);
  }

  return (
    <div className="space-y-4">
      {/* Place search */}
      <div className="flex gap-2">
        <input
          type="text"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search any location..."
          className="min-w-0 flex-1 rounded-lg border border-gray-300 px-4 py-3 text-sm"
        />

        <button
          type="button"
          disabled={loading}
          onClick={() => {
            void searchPlaces({
              preventDefault: () => {},
            } as FormEvent<HTMLFormElement>);
          }}
          className="rounded-lg bg-blue-600 px-5 py-3 text-white disabled:opacity-50"
        >
          {loading ? "Searching..." : "Search"}
        </button>
      </div>

      {/* Search results */}
      {results.length > 0 && (
        <div className="overflow-hidden rounded-lg border border-gray-200">
          {results.map((result) => (
            <button
              key={result.placeId}
              type="button"
              onClick={() => selectResult(result)}
              className="block w-full border-b border-gray-100 p-3 text-left text-sm hover:bg-gray-100 last:border-b-0"
            >
              <span className="font-medium">{result.displayName}</span>

              <span className="mt-1 block text-xs text-gray-500">
                {result.latitude.toFixed(5)}, {result.longitude.toFixed(5)}
              </span>
            </button>
          ))}
        </div>
      )}

      {error && <p className="text-sm text-red-600">{error}</p>}

      {/* Interactive map */}
      <div className="overflow-hidden rounded-xl border border-gray-300">
        <MapContainer
          center={[position.latitude, position.longitude]}
          zoom={13}
          scrollWheelZoom={true}
          className="h-[420px] w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <MapViewportUpdater position={position} />

          <MapClickHandler
            onSelect={(latitude, longitude) => {
              void identifyLocation(latitude, longitude);
            }}
          />

          <Marker
            position={[position.latitude, position.longitude]}
            icon={pickupIcon}
            draggable={true}
            eventHandlers={{
              dragend(event) {
                const coordinates = event.target.getLatLng();

                void identifyLocation(coordinates.lat, coordinates.lng);
              },
            }}
          />
        </MapContainer>
      </div>

      {/* Selected location information */}
      <div className="rounded-lg bg-gray-100 p-4 text-sm text-gray-800">
        <p className="font-semibold">Selected {locationType} location</p>

        <p className="mt-1 break-words">{label}</p>

        <div className="mt-2 text-gray-600">
          <p>Latitude: {position.latitude.toFixed(6)}</p>
          <p>Longitude: {position.longitude.toFixed(6)}</p>
        </div>

        <p className="mt-3 text-xs text-gray-500">
          Search for a place, click anywhere on the map, or drag the marker to
          adjust your {locationType} point.
        </p>
      </div>
    </div>
  );
}
