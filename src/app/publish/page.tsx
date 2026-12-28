"use client";

import { useState, type FormEvent } from "react";

import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import PickupMap from "../../components/PickupMap";

export default function PublishPage() {
  const [pickup, setPickup] = useState({
    latitude: 0,
    longitude: 0,
    label: "",
  });

  const [destination, setDestination] = useState({
    latitude: 0,
    longitude: 0,
    label: "",
  });

  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handlePickupSelect(
    latitude: number,
    longitude: number,
    label?: string,
  ) {
    setPickup({
      latitude,
      longitude,
      label: label || "Selected map location",
    });
  }

  function handleDestinationSelect(
    latitude: number,
    longitude: number,
    label?: string,
  ) {
    setDestination({
      latitude,
      longitude,
      label: label || "Selected map location",
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formElement = event.currentTarget;

    if (!pickup.label) {
      setMessage("Please select a pickup location on the map.");
      return;
    }

    if (!destination.label) {
      setMessage("Please select a destination on the map.");
      return;
    }

    const formData = new FormData(formElement);

    const rideData = {
      pickupLat: pickup.latitude,
      pickupLng: pickup.longitude,
      pickupLabel: pickup.label,

      destinationText: destination.label,
      destinationLat: destination.latitude,
      destinationLng: destination.longitude,

      departureDate: formData.get("date"),
      earliestTime: formData.get("earliestTime"),
      latestTime: formData.get("latestTime"),

      totalSeats: Number(formData.get("seats")),
      totalFare: Number(formData.get("fare")),
    };

    setIsSubmitting(true);
    setMessage("");

    try {
      const response = await fetch("/api/rides", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(rideData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to publish ride.");
      }

      setMessage(`Ride published successfully! Ride ID: ${result.ride.id}`);

      formElement.reset();
      setPickup({
        latitude: 0,
        longitude: 0,
        label: "",
      });

      setDestination({
        latitude: 0,
        longitude: 0,
        label: "",
      });
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Something went wrong.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <Navbar />

      <main className="publish-page">
        <div className="publish-header">
          <span className="hero-tag">SHARE YOUR JOURNEY</span>
          <h1>Publish a Ride</h1>
          <p>Going somewhere? Find fellow students travelling the same way.</p>
        </div>

        <form className="publish-form" onSubmit={handleSubmit}>
          <div className="form-section">
            <h2>Route Details</h2>

            <div className="form-group">
              <label>Pickup Location</label>

              <p className="mb-3 text-sm text-gray-500">
                Search for any location or select a point directly on the map.
              </p>

              <PickupMap onLocationSelect={handlePickupSelect} />

              {pickup.label && (
                <div className="mt-3 rounded-lg bg-gray-100 p-3 text-sm">
                  <p className="font-semibold">Selected pickup</p>

                  <p className="mt-1 break-words">{pickup.label}</p>

                  <p className="mt-2 text-gray-500">
                    {pickup.latitude.toFixed(6)}, {pickup.longitude.toFixed(6)}
                  </p>
                </div>
              )}
            </div>

            <div className="form-group">
              <label>Destination</label>

              <p className="mb-3 text-sm text-gray-500">
                Search for your destination or select a point directly on the
                map.
              </p>

              <PickupMap
                locationType="destination"
                onLocationSelect={handleDestinationSelect}
              />

              {destination.label && (
                <div className="mt-3 rounded-lg bg-gray-100 p-3 text-sm">
                  <p className="font-semibold">Selected destination</p>

                  <p className="mt-1 break-words">{destination.label}</p>

                  <p className="mt-2 text-gray-500">
                    {destination.latitude.toFixed(6)},{" "}
                    {destination.longitude.toFixed(6)}
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="form-section">
            <h2>Departure Details</h2>

            <div className="form-group">
              <label htmlFor="date">Departure Date</label>
              <input id="date" name="date" type="date" required />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="earliestTime">Earliest Departure</label>
                <input
                  id="earliestTime"
                  name="earliestTime"
                  type="time"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="latestTime">Latest Departure</label>
                <input id="latestTime" name="latestTime" type="time" required />
              </div>
            </div>
          </div>

          <div className="form-section">
            <h2>Ride Capacity & Fare</h2>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="seats">Available Passenger Seats</label>
                <input
                  id="seats"
                  name="seats"
                  type="number"
                  min="1"
                  max="7"
                  placeholder="e.g. 3"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="fare">Estimated Fare Per Seat (₹)</label>
                <input
                  id="fare"
                  name="fare"
                  type="number"
                  min="1"
                  placeholder="e.g. 400"
                  required
                />
                <p className="mt-1 text-xs text-gray-500">
                  Enter the amount each passenger must pay for one seat.
                </p>
              </div>
            </div>
          </div>

          {message && <p className="my-3 text-sm text-blue-700">{message}</p>}

          <button
            type="submit"
            className="publish-submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Publishing..." : "Publish Ride"}
          </button>
        </form>
      </main>

      <Footer />
    </>
  );
}
