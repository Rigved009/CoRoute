"use client";

import { useEffect, useState } from "react";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import Link from "next/link";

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

type Participant = {
  id: string;
  name: string;
  email: string;
  seatsRequested: number;
};

type ParticipantDetails = {
  host: {
    id: string;
    name: string;
    email: string;
  } | null;
  participants: Participant[];
};

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [cancellingRequestId, setCancellingRequestId] = useState<string | null>(
    null,
  );

  const [actionMessage, setActionMessage] = useState("");

  const [participantsByRide, setParticipantsByRide] = useState<
    Record<string, ParticipantDetails>
  >({});

  const [loadingParticipantsFor, setLoadingParticipantsFor] = useState<
    string | null
  >(null);

  const [expandedParticipants, setExpandedParticipants] = useState<
    Record<string, boolean>
  >({});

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

  async function handleLoadParticipants(rideId: string) {
    setLoadingParticipantsFor(rideId);
    setActionMessage("");

    try {
      const response = await fetch(`/api/rides/${rideId}/participants`);

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to load participant details.");
      }

      setParticipantsByRide((current) => ({
        ...current,
        [rideId]: data,
      }));
    } catch (error) {
      setActionMessage(
        error instanceof Error
          ? error.message
          : "Unable to load participant details.",
      );
    } finally {
      setLoadingParticipantsFor(null);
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
                      Your Estimated Contribution
                    </p>

                    <p className="mt-1 font-semibold text-green-700">
                      ₹{booking.totalFare * booking.seatsRequested}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      ₹{booking.totalFare} × {booking.seatsRequested} seat(s)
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

                {booking.bookingStatus === "approved" && (
                  <Link
                    href={`/rides/${booking.rideId}/chat`}
                    className="mt-4 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700"
                  >
                    <span>💬</span>
                    Open Ride Chat
                  </Link>
                )}

                {booking.bookingStatus === "approved" && (
                  <button
                    type="button"
                    onClick={() => {
                      const isExpanded = expandedParticipants[booking.rideId];

                      setExpandedParticipants((current) => ({
                        ...current,
                        [booking.rideId]: !isExpanded,
                      }));

                      if (!isExpanded && !participantsByRide[booking.rideId]) {
                        handleLoadParticipants(booking.rideId);
                      }
                    }}
                    className="mt-4 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
                  >
                    {expandedParticipants[booking.rideId]
                      ? "Hide Contact Details"
                      : "View Contact Details"}
                  </button>
                )}

                {expandedParticipants[booking.rideId] && (
                  <div className="mt-4 rounded-xl border border-gray-200 bg-gray-50 p-4">
                    <h3 className="text-base font-semibold text-gray-900">
                      Ride Participants
                    </h3>

                    {loadingParticipantsFor === booking.rideId ? (
                      <p className="mt-3 text-sm text-gray-500">
                        Loading contact details...
                      </p>
                    ) : participantsByRide[booking.rideId] ? (
                      <div className="mt-4 space-y-4">
                        {/* Host details */}
                        {participantsByRide[booking.rideId].host && (
                          <div>
                            <p className="text-sm font-semibold text-gray-800">
                              Ride Host
                            </p>
                            <p className="mt-1 text-sm text-gray-700">
                              {participantsByRide[booking.rideId]?.host?.name}
                            </p>
                            <a
                              href={`mailto:${participantsByRide[booking.rideId]?.host?.email}`}
                              className="text-sm text-blue-600 hover:underline"
                            >
                              {participantsByRide[booking.rideId]?.host?.email}
                            </a>
                          </div>
                        )}

                        {/* Approved participants */}
                        <div>
                          <p className="text-sm font-semibold text-gray-800">
                            Approved Participants
                          </p>

                          {participantsByRide[booking.rideId].participants
                            .length === 0 ? (
                            <p className="mt-1 text-sm text-gray-500">
                              No other approved participants yet.
                            </p>
                          ) : (
                            <div className="mt-2 space-y-3">
                              {participantsByRide[
                                booking.rideId
                              ].participants.map((participant) => (
                                <div
                                  key={participant.id}
                                  className="rounded-lg bg-white p-3"
                                >
                                  <p className="text-sm font-medium text-gray-800">
                                    {participant.name}
                                  </p>
                                  <p className="text-xs text-gray-500">
                                    {participant.seatsRequested} seat(s)
                                  </p>
                                  <a
                                    href={`mailto:${participant.email}`}
                                    className="text-sm text-blue-600 hover:underline"
                                  >
                                    {participant.email}
                                  </a>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    ) : null}
                  </div>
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
