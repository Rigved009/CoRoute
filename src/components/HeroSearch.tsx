"use client";

import { useState, type FormEvent } from "react";
import PickupMap from "./PickupMap";

type TimePickerProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
};

function TimePicker({ label, value, onChange }: TimePickerProps) {
  const options = Array.from({ length: 96 }, (_, i) => {
    const hours = Math.floor(i / 4);
    const minutes = (i % 4) * 15;

    const value = `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;

    const displayHour = hours % 12 || 12;
    const period = hours >= 12 ? "PM" : "AM";

    const label = `${String(displayHour).padStart(2, "0")}:${String(minutes).padStart(2, "0")} ${period}`;

    return { value, label };
  });

  return (
    <div className="time-picker">
      <label className="time-picker-label">{label}</label>

      <select
        className="time-picker-select"
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="">Select time</option>

        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export default function HeroSearch() {
  const [destination, setDestination] = useState({
    latitude: 0,
    longitude: 0,
    label: "",
  });
  const [date, setDate] = useState("");
  const [earliestTime, setEarliestTime] = useState("");
  const [latestTime, setLatestTime] = useState("");

  const [showPickupMap, setShowPickupMap] = useState(false);
  const [showDestinationMap, setShowDestinationMap] = useState(false);

  const [pickup, setPickup] = useState({
    latitude: 0,
    longitude: 0,
    label: "",
  });

  const [error, setError] = useState("");

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!destination.label) {
      setError("Please select your destination.");
      setShowDestinationMap(true);
      return;
    }

    if (!pickup.label) {
      setError("Please select your pickup location.");
      setShowPickupMap(true);
      return;
    }

    if ((earliestTime && !latestTime) || (!earliestTime && latestTime)) {
      setError("Please enter both departure times.");
      return;
    }

    if (earliestTime && latestTime && earliestTime > latestTime) {
      setError("Latest departure must be after earliest departure.");
      return;
    }

    const params = new URLSearchParams({
      destination: destination.label,
      destinationLat: String(destination.latitude),
      destinationLng: String(destination.longitude),
      date,
      pickupLat: String(pickup.latitude),
      pickupLng: String(pickup.longitude),
      pickupLabel: pickup.label,
    });

    if (earliestTime && latestTime) {
      params.set("earliestTime", earliestTime);
      params.set("latestTime", latestTime);
    }

    window.location.href = `/?${params.toString()}#all-rides`;
  }

  return (
    <section className="hero">
      <div className="hero-content">
        <span className="hero-tag">CAMPUS RIDE SHARING</span>

        <h1>Your journey. Better together.</h1>

        <p>
          Share your journey with fellow students. Find affordable rides and
          travel together.
        </p>

        <form className="search-panel" onSubmit={handleSearch}>
          <div className="search-field">
            <label>Where are you going?</label>

            <button
              type="button"
              onClick={() => setShowDestinationMap(true)}
              className="pickup-select"
              title={destination.label || "Select destination on map"}
            >
              {destination.label || "Select destination on map"}
            </button>
          </div>

          <div className="search-field">
            <label htmlFor="search-date">When are you travelling?</label>
            <input
              id="search-date"
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              min={new Date().toLocaleDateString("en-CA")}
              required
            />
          </div>

          <div className="search-field">
            <label>Departure window (optional)</label>

            <div className="time-picker-group">
              <TimePicker
                label="Earliest"
                value={earliestTime}
                onChange={setEarliestTime}
              />

              <TimePicker
                label="Latest"
                value={latestTime}
                onChange={setLatestTime}
              />
            </div>
          </div>

          <div className="search-field">
            <label>Where should your ride pick you up?</label>

            <button
              type="button"
              onClick={() => setShowPickupMap(true)}
              className="pickup-select"
              title={pickup.label || "Select pickup location on map"}
            >
              {pickup.label || "Select pickup location on map"}
            </button>
          </div>

          {error && (
            <p className="text-sm text-red-600 md:col-span-2">{error}</p>
          )}

          <button type="submit">Find Rides</button>
        </form>
      </div>

      {showPickupMap && (
        <div
          className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/60 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowPickupMap(false);
            }
          }}
        >
          <div className="pickup-modal relative max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  Choose pickup location
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Search for a place or select a point on the map.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowPickupMap(false)}
                className="rounded-full px-3 py-2 text-xl text-gray-500 hover:bg-gray-100"
                aria-label="Close map"
              >
                ×
              </button>
            </div>

            <PickupMap
              onLocationSelect={(latitude, longitude, label) => {
                setPickup({
                  latitude,
                  longitude,
                  label: label || "Selected map location",
                });
              }}
            />

            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-gray-600">
                {pickup.label || "No location selected yet"}
              </p>

              <button
                type="button"
                disabled={!pickup.label}
                onClick={() => setShowPickupMap(false)}
                className="rounded-lg bg-black px-6 py-3 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                Confirm location
              </button>
            </div>
          </div>
        </div>
      )}

      {showDestinationMap && (
        <div
          className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/60 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowDestinationMap(false);
            }
          }}
        >
          <div className="pickup-modal relative max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  Choose destination
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Search for a place or select a point on the map.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowDestinationMap(false)}
                className="rounded-full px-3 py-2 text-xl text-gray-500 hover:bg-gray-100"
                aria-label="Close map"
              >
                ×
              </button>
            </div>

            <PickupMap
              locationType="destination"
              onLocationSelect={(latitude, longitude, label) => {
                setDestination({
                  latitude,
                  longitude,
                  label: label || "Selected map location",
                });
              }}
            />

            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-gray-600">
                {destination.label || "No destination selected yet"}
              </p>

              <button
                type="button"
                disabled={!destination.label}
                onClick={() => setShowDestinationMap(false)}
                className="rounded-lg bg-black px-6 py-3 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                Confirm destination
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
