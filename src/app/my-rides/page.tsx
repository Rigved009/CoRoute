"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import PickupMap from "../../components/PickupMap";
import Navbar from "@/src/components/Navbar";

type Ride = {
  id: string;

  pickupLabel: string;
  pickupLat: number;
  pickupLng: number;

  destinationText: string;
  destinationLat: number;
  destinationLng: number;

  departureDate: string;
  earliestTime: string;
  latestTime: string;

  totalSeats: number;
  totalFare: number;

  status: "active" | "cancelled" | "completed";
};

type BookingRequest = {
  id: string;
  studentId: string;
  studentName: string;
  seatsRequested: number;
  status: "pending" | "approved" | "declined" | "cancelled";
  createdAt: string;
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

export default function MyRidesPage() {
  const [rides, setRides] = useState<Ride[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingRideId, setCancellingRideId] = useState<string | null>(null);
  const [editingRideId, setEditingRideId] = useState<string | null>(null);
  const [isSavingEdit, setIsSavingEdit] = useState(false);
  const [editMessage, setEditMessage] = useState("");
  const [editPickup, setEditPickup] = useState({
    latitude: 0,
    longitude: 0,
    label: "",
  });

  const [editDestination, setEditDestination] = useState({
    latitude: 0,
    longitude: 0,
    label: "",
  });

  const [requestsByRide, setRequestsByRide] = useState<
    Record<string, BookingRequest[]>
  >({});

  const [availabilityByRide, setAvailabilityByRide] = useState<
    Record<
      string,
      {
        totalSeats: number;
        occupiedSeats: number;
        availableSeats: number;
      }
    >
  >({});

  const [loadingRequestsFor, setLoadingRequestsFor] = useState<string | null>(
    null,
  );

  const [expandedRequests, setExpandedRequests] = useState<
    Record<string, boolean>
  >({});

  const [requestMessages, setRequestMessages] = useState<
    Record<string, string>
  >({});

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
    async function fetchMyRides() {
      try {
        const response = await fetch("/api/rides?mine=true");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Unable to load your rides.");
        }

        setRides(data.rides);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong.");
      } finally {
        setLoading(false);
      }
    }

    fetchMyRides();
  }, []);

  function formatDate(date: string) {
    return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  function handleEditRide(ride: Ride) {
    setEditingRideId(ride.id);
    setEditMessage("");

    setEditPickup({
      latitude: ride.pickupLat,
      longitude: ride.pickupLng,
      label: ride.pickupLabel,
    });

    setEditDestination({
      latitude: ride.destinationLat,
      longitude: ride.destinationLng,
      label: ride.destinationText,
    });
  }

  function handleEditPickupSelect(
    latitude: number,
    longitude: number,
    label?: string,
  ) {
    setEditPickup({
      latitude,
      longitude,
      label: label || "Selected map location",
    });
  }

  function handleEditDestinationSelect(
    latitude: number,
    longitude: number,
    label?: string,
  ) {
    setEditDestination({
      latitude,
      longitude,
      label: label || "Selected map location",
    });
  }

  async function handleSaveEdit(
    event: FormEvent<HTMLFormElement>,
    rideId: string,
  ) {
    event.preventDefault();

    if (!editPickup.label) {
      setEditMessage("Please select a pickup location.");
      return;
    }

    if (!editDestination.label) {
      setEditMessage("Please select a destination.");
      return;
    }

    const formData = new FormData(event.currentTarget);

    const rideData = {
      pickupLat: editPickup.latitude,
      pickupLng: editPickup.longitude,
      pickupLabel: editPickup.label,

      destinationText: editDestination.label,
      destinationLat: editDestination.latitude,
      destinationLng: editDestination.longitude,

      departureDate: formData.get("date"),
      earliestTime: formData.get("earliestTime"),
      latestTime: formData.get("latestTime"),

      totalSeats: Number(formData.get("seats")),
      totalFare: Number(formData.get("fare")),
    };

    setIsSavingEdit(true);
    setEditMessage("");

    try {
      const response = await fetch(`/api/rides/${rideId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(rideData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to update ride.");
      }

      setRides((currentRides) =>
        currentRides.map((ride) =>
          ride.id === rideId ? { ...ride, ...result.ride } : ride,
        ),
      );

      setEditingRideId(null);
      setEditMessage("Ride updated successfully.");
    } catch (error) {
      setEditMessage(
        error instanceof Error ? error.message : "Something went wrong.",
      );
    } finally {
      setIsSavingEdit(false);
    }
  }

  async function handleCancelRide(rideId: string) {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this ride?",
    );

    if (!confirmed) return;

    setCancellingRideId(rideId);

    try {
      const response = await fetch(`/api/rides/${rideId}`, {
        method: "PATCH",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to cancel ride.");
      }

      setRides((currentRides) =>
        currentRides.map((ride) =>
          ride.id === rideId ? { ...ride, status: "cancelled" } : ride,
        ),
      );
    } catch (err) {
      alert(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setCancellingRideId(null);
    }
  }

  async function handleLoadRequests(rideId: string) {
    setLoadingRequestsFor(rideId);

    setRequestMessages((current) => ({
      ...current,
      [rideId]: "",
    }));

    try {
      const response = await fetch(`/api/rides/${rideId}/requests`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to load booking requests.");
      }

      setRequestsByRide((current) => ({
        ...current,
        [rideId]: data.requests,
      }));

      setAvailabilityByRide((current) => ({
        ...current,
        [rideId]: {
          totalSeats: data.totalSeats,
          occupiedSeats: data.occupiedSeats,
          availableSeats: data.availableSeats,
        },
      }));
    } catch (error) {
      setRequestMessages((current) => ({
        ...current,
        [rideId]:
          error instanceof Error ? error.message : "Something went wrong.",
      }));
    } finally {
      setLoadingRequestsFor(null);
    }
  }

  async function handleLoadParticipants(rideId: string) {
    setLoadingParticipantsFor(rideId);

    setRequestMessages((current) => ({
      ...current,
      [rideId]: "",
    }));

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
      setRequestMessages((current) => ({
        ...current,
        [rideId]:
          error instanceof Error
            ? error.message
            : "Unable to load participant details.",
      }));
    } finally {
      setLoadingParticipantsFor(null);
    }
  }

  async function handleUpdateRequest(
    rideId: string,
    requestId: string,
    status: "approved" | "declined",
  ) {
    setRequestMessages((current) => ({
      ...current,
      [rideId]: "",
    }));

    try {
      const response = await fetch(
        `/api/rides/${rideId}/requests/${requestId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to update booking request.");
      }

      await handleLoadRequests(rideId);

      setRequestMessages((current) => ({
        ...current,
        [rideId]:
          status === "approved"
            ? "Booking request approved."
            : "Booking request declined.",
      }));
    } catch (error) {
      setRequestMessages((current) => ({
        ...current,
        [rideId]:
          error instanceof Error ? error.message : "Something went wrong.",
      }));
    }
  }

  return (
    <>
      <Navbar />
      <main className="mx-auto min-h-screen max-w-6xl px-5 py-12">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">My Rides</h1>
            <p className="mt-2 text-gray-600">
              Manage the rides you've published.
            </p>
          </div>

          <Link
            href="/publish"
            className="rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700"
          >
            Publish a Ride
          </Link>
        </div>

        {loading && <p className="text-gray-600">Loading your rides...</p>}

        {error && (
          <div className="rounded-lg bg-red-50 p-4 text-red-700">
            {error}
            {error.includes("logged in") && (
              <Link href="/login" className="ml-2 underline">
                Log in
              </Link>
            )}
          </div>
        )}

        {!loading && !error && rides.length === 0 && (
          <div className="rounded-xl border border-gray-200 bg-white p-10 text-center">
            <h2 className="text-xl font-semibold text-gray-900">
              No rides published yet
            </h2>
            <p className="mt-2 text-gray-600">
              Your published rides will appear here.
            </p>
            <Link
              href="/publish"
              className="mt-5 inline-block text-blue-600 hover:underline"
            >
              Publish your first ride
            </Link>
          </div>
        )}

        <div
          className={`grid items-start gap-5 ${
            editingRideId ? "grid-cols-1" : "md:grid-cols-2"
          }`}
        >
          {rides.map((ride) => (
            <article
              key={ride.id}
              className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
            >
              <div className="mb-5 flex items-center justify-between gap-3">
                <span className="text-sm font-medium text-gray-500">
                  {formatDate(ride.departureDate)}
                </span>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    ride.status === "active"
                      ? "bg-green-100 text-green-700"
                      : ride.status === "completed"
                        ? "bg-gray-100 text-gray-700"
                        : "bg-red-100 text-red-700"
                  }`}
                >
                  {ride.status.toUpperCase()}
                </span>
              </div>

              <div className="space-y-4">
                <div>
                  <p className="text-xs text-gray-500">PICKUP</p>
                  <p className="mt-1 font-medium text-gray-900">
                    {ride.pickupLabel}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">DESTINATION</p>
                  <p className="mt-1 font-medium text-gray-900">
                    {ride.destinationText}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4 border-t border-gray-100 pt-4">
                  <div>
                    <p className="text-xs text-gray-500">DEPARTURE WINDOW</p>
                    <p className="mt-1 text-sm font-medium text-gray-900">
                      {ride.earliestTime} – {ride.latestTime}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">TOTAL SEATS</p>
                    <p className="mt-1 text-sm font-medium text-gray-900">
                      {ride.totalSeats}
                    </p>
                  </div>
                </div>

                <div className="border-t border-gray-100 pt-4">
                  <p className="text-xs text-gray-500">Fare per seat: </p>
                  <p className="mt-1 text-xl font-bold text-gray-900">
                    ₹{ride.totalFare}
                  </p>
                </div>
                {ride.status === "active" && (
                  <div className="border-t border-gray-100 pt-4">
                    <button
                      type="button"
                      onClick={() => {
                        if (expandedRequests[ride.id]) {
                          setExpandedRequests((current) => ({
                            ...current,
                            [ride.id]: false,
                          }));
                        } else {
                          setExpandedRequests((current) => ({
                            ...current,
                            [ride.id]: true,
                          }));

                          if (!requestsByRide[ride.id]) {
                            handleLoadRequests(ride.id);
                          }
                        }
                      }}
                      disabled={loadingRequestsFor === ride.id}
                      className="w-full rounded-lg border border-indigo-200 px-4 py-2.5 font-medium text-indigo-600 transition hover:bg-indigo-50 disabled:opacity-50"
                    >
                      {loadingRequestsFor === ride.id
                        ? "Loading requests..."
                        : expandedRequests[ride.id]
                          ? "Hide Booking Requests"
                          : "View Booking Requests"}
                    </button>
                  </div>
                )}
                {ride.status === "active" && (
                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => handleEditRide(ride)}
                      className="rounded-lg border border-blue-200 px-4 py-2.5 font-medium text-blue-600 transition hover:bg-blue-50"
                    >
                      Edit Ride
                    </button>

                    <button
                      type="button"
                      onClick={() => handleCancelRide(ride.id)}
                      disabled={cancellingRideId === ride.id}
                      className="rounded-lg border border-red-200 px-4 py-2.5 font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                    >
                      {cancellingRideId === ride.id
                        ? "Cancelling..."
                        : "Cancel Ride"}
                    </button>
                  </div>
                )}
                {expandedRequests[ride.id] && requestsByRide[ride.id] && (
                  <div className="mt-5 space-y-4 rounded-xl border border-indigo-100 bg-indigo-50/40 p-5">
                    <h3 className="font-semibold text-gray-900">
                      Booking Requests
                    </h3>

                    {availabilityByRide[ride.id] && (
                      <div className="grid grid-cols-3 gap-2 text-center">
                        <div className="rounded-lg bg-white p-3">
                          <p className="text-xs text-gray-500">Total Seats</p>
                          <p className="text-lg font-bold">
                            {availabilityByRide[ride.id].totalSeats}
                          </p>
                        </div>

                        <div className="rounded-lg bg-white p-3">
                          <p className="text-xs text-gray-500">Occupied</p>
                          <p className="text-lg font-bold">
                            {availabilityByRide[ride.id].occupiedSeats}
                          </p>
                        </div>

                        <div className="rounded-lg bg-white p-3">
                          <p className="text-xs text-gray-500">Available</p>
                          <p className="text-lg font-bold">
                            {availabilityByRide[ride.id].availableSeats}
                          </p>
                        </div>
                      </div>
                    )}

                    {requestMessages[ride.id] && (
                      <p className="text-sm text-indigo-700">
                        {requestMessages[ride.id]}
                      </p>
                    )}

                    {requestsByRide[ride.id].length === 0 ? (
                      <p className="text-sm text-gray-500">
                        No booking requests yet.
                      </p>
                    ) : (
                      requestsByRide[ride.id].map((request) => (
                        <div
                          key={request.id}
                          className="rounded-lg border border-gray-200 bg-white p-4"
                        >
                          <div className="flex flex-wrap justify-between gap-2">
                            <p className="font-medium text-gray-900">
                              {request.studentName.trim()}
                            </p>

                            <span className="text-sm capitalize text-gray-500">
                              {request.status}
                            </span>
                          </div>

                          <p className="mt-1 text-sm text-gray-600">
                            {request.seatsRequested} seat(s) requested
                          </p>

                          <p className="mt-1 text-sm font-medium text-green-700">
                            Estimated contribution: ₹
                            {ride.totalFare * request.seatsRequested}
                          </p>

                          {request.status === "pending" && (
                            <div className="mt-3 grid grid-cols-2 gap-3">
                              <button
                                type="button"
                                onClick={() =>
                                  handleUpdateRequest(
                                    ride.id,
                                    request.id,
                                    "approved",
                                  )
                                }
                                className="rounded-lg bg-green-600 px-3 py-2 text-sm font-medium text-white hover:bg-green-700"
                              >
                                Approve
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  handleUpdateRequest(
                                    ride.id,
                                    request.id,
                                    "declined",
                                  )
                                }
                                className="rounded-lg bg-red-600 px-3 py-2 text-sm font-medium text-white hover:bg-red-700"
                              >
                                Decline
                              </button>
                            </div>
                          )}
                          {request.status === "approved" && (
                            <button
                              type="button"
                              onClick={() => {
                                const isExpanded =
                                  expandedParticipants[ride.id];

                                setExpandedParticipants((current) => ({
                                  ...current,
                                  [ride.id]: !isExpanded,
                                }));

                                if (
                                  !isExpanded &&
                                  !participantsByRide[ride.id]
                                ) {
                                  handleLoadParticipants(ride.id);
                                }
                              }}
                              className="mt-3 w-full rounded-lg border border-blue-200 px-3 py-2 text-sm font-medium text-blue-600 transition hover:bg-blue-50"
                            >
                              {expandedParticipants[ride.id]
                                ? "Hide Participant Contacts"
                                : "View Participant Contacts"}
                            </button>
                          )}

                          {request.status === "approved" && (
                            <Link
                              href={`/rides/${ride.id}/chat`}
                              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-indigo-700"
                            >
                              💬 Open Ride Chat
                            </Link>
                          )}

                          {expandedParticipants[ride.id] && (
                            <div className="mt-3 rounded-lg border border-blue-100 bg-blue-50/50 p-3">
                              <h4 className="text-sm font-semibold text-gray-900">
                                Approved Participants
                              </h4>

                              {loadingParticipantsFor === ride.id ? (
                                <p className="mt-2 text-sm text-gray-500">
                                  Loading contacts...
                                </p>
                              ) : participantsByRide[ride.id] ? (
                                <div className="mt-3 space-y-3">
                                  {participantsByRide[ride.id].participants
                                    .length === 0 ? (
                                    <p className="text-sm text-gray-500">
                                      No approved participants yet.
                                    </p>
                                  ) : (
                                    participantsByRide[
                                      ride.id
                                    ].participants.map((participant) => (
                                      <div
                                        key={participant.id}
                                        className="rounded-lg bg-white p-3"
                                      >
                                        <p className="text-sm font-medium text-gray-900">
                                          {participant.name}
                                        </p>

                                        <p className="mt-1 text-xs text-gray-500">
                                          {participant.seatsRequested} seat(s)
                                        </p>

                                        <a
                                          href={`mailto:${participant.email}`}
                                          className="text-sm text-blue-600 hover:underline"
                                        >
                                          {participant.email}
                                        </a>
                                      </div>
                                    ))
                                  )}
                                </div>
                              ) : null}
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                )}
                {editingRideId === ride.id && (
                  <form
                    onSubmit={(event) => handleSaveEdit(event, ride.id)}
                    className="mt-5 space-y-5 rounded-xl border border-blue-100 bg-blue-50/40 p-5"
                  >
                    <h3 className="text-lg font-semibold text-gray-900">
                      Edit Ride Details
                    </h3>

                    {/* Pickup Location */}
                    <div>
                      <label className="mb-2 block font-medium text-gray-700">
                        Pickup Location
                      </label>

                      <PickupMap
                        onLocationSelect={handleEditPickupSelect}
                        initialLocation={editPickup}
                      />

                      {editPickup.label && (
                        <p className="mt-2 break-words text-sm text-gray-600">
                          {editPickup.label}
                        </p>
                      )}
                    </div>

                    {/* Destination */}
                    <div>
                      <label className="mb-2 block font-medium text-gray-700">
                        Destination
                      </label>

                      <PickupMap
                        locationType="destination"
                        onLocationSelect={handleEditDestinationSelect}
                        initialLocation={editDestination}
                      />

                      {editDestination.label && (
                        <p className="mt-2 break-words text-sm text-gray-600">
                          {editDestination.label}
                        </p>
                      )}
                    </div>

                    {/* Departure Date */}
                    <div>
                      <label className="mb-2 block font-medium text-gray-700">
                        Departure Date
                      </label>
                      <input
                        name="date"
                        type="date"
                        defaultValue={ride.departureDate.slice(0, 10)}
                        required
                        className="w-full rounded-lg border border-gray-300 bg-white p-3"
                      />
                    </div>

                    {/* Departure Times */}
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                          Earliest Departure
                        </label>
                        <input
                          name="earliestTime"
                          type="time"
                          defaultValue={ride.earliestTime.slice(0, 5)}
                          required
                          className="w-full rounded-lg border border-gray-300 bg-white p-3"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                          Latest Departure
                        </label>
                        <input
                          name="latestTime"
                          type="time"
                          defaultValue={ride.latestTime.slice(0, 5)}
                          required
                          className="w-full rounded-lg border border-gray-300 bg-white p-3"
                        />
                      </div>
                    </div>

                    {/* Seats and Fare */}
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                          Available Seats
                        </label>
                        <input
                          name="seats"
                          type="number"
                          min="1"
                          max="7"
                          defaultValue={ride.totalSeats}
                          required
                          className="w-full rounded-lg border border-gray-300 bg-white p-3"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                          Total Fare (₹)
                        </label>
                        <input
                          name="fare"
                          type="number"
                          min="1"
                          defaultValue={ride.totalFare}
                          required
                          className="w-full rounded-lg border border-gray-300 bg-white p-3"
                        />
                      </div>
                    </div>

                    {editMessage && (
                      <p className="text-sm text-red-600">{editMessage}</p>
                    )}

                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="submit"
                        disabled={isSavingEdit}
                        className="rounded-lg bg-blue-600 px-4 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                      >
                        {isSavingEdit ? "Saving..." : "Save Changes"}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setEditingRideId(null);
                          setEditMessage("");
                        }}
                        disabled={isSavingEdit}
                        className="rounded-lg border border-gray-300 bg-white px-4 py-3 font-medium text-gray-700 hover:bg-gray-50"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </article>
          ))}
        </div>
      </main>
    </>
  );
}
