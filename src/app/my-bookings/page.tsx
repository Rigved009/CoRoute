"use client";

import { useEffect, useState } from "react";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";

type Booking = {
  requestId: string;
  seatsRequested: number;
  bookingStatus: "pending" | "approved" | "declined" | "cancelled";
  requestedAt: string;

  rideId: string;
  pickupLabel: string;
  destinationText: string;
  departureDate: string;
  earliestTime: string;
  latestTime: string;
  totalFare: number;
  totalSeats: number;
  rideStatus: "active" | "cancelled" | "completed";

  hostId: string;
  hostName: string;
};

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [cancellingRequestId, setCancellingRequestId] = useState<string | null>(
    null,
  );

  const [actionMessage, setActionMessage] = useState("");

  useEffect(() => {
    async function fetchBookings() {
      try {
        const response = await fetch("/api/my-bookings");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Unable to load bookings.");
        }

        setBookings(data.bookings);
      } catch (error) {
        setError(
          error instanceof Error ? error.message : "Something went wrong.",
        );
      } finally {
        setLoading(false);
      }
    }

    fetchBookings();
  }, []);

  async function handleCancelBooking(rideId: string, requestId: string) {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?",
    );

    if (!confirmed) return;

    setCancellingRequestId(requestId);
    setActionMessage("");

    try {
      const response = await fetch(
        `/api/rides/${rideId}/requests/${requestId}`,
        {
          method: "DELETE",
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to cancel booking.");
      }

      setBookings((current) =>
        current.map((booking) =>
          booking.requestId === requestId
            ? { ...booking, bookingStatus: "cancelled" }
            : booking,
        ),
      );

      setActionMessage("Booking cancelled successfully.");
    } catch (error) {
      setActionMessage(
        error instanceof Error ? error.message : "Something went wrong.",
      );
    } finally {
      setCancellingRequestId(null);
    }
  }

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-gray-50 px-4 py-10">
        <div className="mx-auto max-w-5xl">
          <h1 className="text-3xl font-bold text-gray-900">My Bookings</h1>

          <p className="mt-2 text-gray-600">
            Track your ride requests and booking status.
          </p>

          {actionMessage && (
            <p className="mt-4 rounded-lg bg-blue-50 p-3 text-sm text-blue-700">
              {actionMessage}
            </p>
          )}

          {loading && (
            <p className="mt-8 text-gray-500">Loading your bookings...</p>
          )}

          {error && <p className="mt-8 text-red-600">{error}</p>}

          {!loading && !error && bookings.length === 0 && (
            <p className="mt-8 rounded-xl bg-white p-8 text-center text-gray-500 shadow-sm">
              You haven't requested any rides yet.
            </p>
          )}

          <div className="mt-8 space-y-5">
            {bookings.map((booking) => (
              <article
                key={booking.requestId}
                className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
              >
                {/* Header */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-lg font-semibold text-gray-900">
                    {booking.destinationText}
                  </h2>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                      booking.bookingStatus === "approved"
                        ? "bg-green-100 text-green-700"
                        : booking.bookingStatus === "pending"
                          ? "bg-yellow-100 text-yellow-700"
                          : booking.bookingStatus === "declined"
                            ? "bg-red-100 text-red-700"
                            : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {booking.bookingStatus}
                  </span>
                </div>

                {/* Route */}
                <div className="mt-5 space-y-2">
                  <p className="text-sm text-gray-500">Pickup</p>
                  <p className="font-medium text-gray-800">
                    {booking.pickupLabel}
                  </p>

                  <p className="text-sm text-gray-500">Destination</p>
                  <p className="font-medium text-gray-800">
                    {booking.destinationText}
                  </p>
                </div>

                {/* Ride information */}
                <div className="mt-5 grid grid-cols-2 gap-4 border-t border-gray-100 pt-5 sm:grid-cols-3">
                  <div>
                    <p className="text-xs text-gray-500">Departure Date</p>
                    <p className="mt-1 font-medium text-gray-800">
                      {new Date(booking.departureDate).toLocaleDateString(
                        "en-IN",
                      )}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">Departure Window</p>
                    <p className="mt-1 font-medium text-gray-800">
                      {booking.earliestTime.slice(0, 5)} –{" "}
                      {booking.latestTime.slice(0, 5)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">Seats Requested</p>
                    <p className="mt-1 font-medium text-gray-800">
                      {booking.seatsRequested}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">
                      Estimated Total Fare
                    </p>
                    <p className="mt-1 font-medium text-gray-800">
                      ₹{booking.totalFare}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">Host</p>
                    <p className="mt-1 font-medium text-gray-800">
                      {booking.hostName}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">Ride Status</p>
                    <p className="mt-1 font-medium capitalize text-gray-800">
                      {booking.rideStatus}
                    </p>
                  </div>
                </div>

                {/* Booking status message */}
                {booking.bookingStatus === "pending" && (
                  <p className="mt-5 rounded-lg bg-yellow-50 p-3 text-sm text-yellow-800">
                    Your request is waiting for the host's approval.
                  </p>
                )}

                {booking.bookingStatus === "approved" && (
                  <p className="mt-5 rounded-lg bg-green-50 p-3 text-sm text-green-800">
                    Your booking has been approved!
                  </p>
                )}

                {booking.bookingStatus === "declined" && (
                  <p className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-800">
                    Unfortunately, the host declined your request.
                  </p>
                )}

                {booking.bookingStatus === "cancelled" && (
                  <p className="mt-5 rounded-lg bg-gray-50 p-3 text-sm text-gray-600">
                    This booking request was cancelled.
                  </p>
                )}

                {(booking.bookingStatus === "pending" ||
                  booking.bookingStatus === "approved") && (
                  <button
                    type="button"
                    onClick={() =>
                      handleCancelBooking(booking.rideId, booking.requestId)
                    }
                    disabled={cancellingRequestId === booking.requestId}
                    className="mt-5 rounded-lg border border-red-200 px-4 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                  >
                    {cancellingRequestId === booking.requestId
                      ? "Cancelling..."
                      : "Cancel Booking"}
                  </button>
                )}
              </article>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
