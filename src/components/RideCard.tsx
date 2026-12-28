import { useState } from "react";

type MatchDetails = {
  score: number;
  destinationScore: number;
  pickupScore: number;
  timeScore: number;
  distanceKm: number;
};

type Ride = {
  id: string;
  destination: string;
  pickup: string;
  date: string;
  time: string;
  seats: number;
  availableSeats: number;
  fare: number;
  match?: MatchDetails;
};

export default function RideCard({ ride }: { ride: Ride }) {
  const [showBooking, setShowBooking] = useState(false);
  const [seatsRequested, setSeatsRequested] = useState(1);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingMessage, setBookingMessage] = useState("");

  async function handleBooking() {
    setBookingLoading(true);
    setBookingMessage("");

    try {
      const response = await fetch(`/api/rides/${ride.id}/requests`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          seatsRequested,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to submit booking request.");
      }

      setBookingMessage("Request submitted successfully!");
      setShowBooking(false);
    } catch (error) {
      setBookingMessage(
        error instanceof Error ? error.message : "Something went wrong.",
      );
    } finally {
      setBookingLoading(false);
    }
  }

  return (
    <div className="ride-card">
      <div className="ride-card-top">
        <span className="availability-badge">
          {ride.availableSeats > 0 ? "Available: " : "Full"}
        </span>

        <span className="text-black-500">
          <strong> {ride.availableSeats}</strong> seats available
          <span className="text-gray-500"> of {ride.seats} offered</span>
        </span>
      </div>

      <h3>
        <strong>To: </strong>
        {ride.destination}
      </h3>

      <p>
        <strong>Pickup:</strong> {ride.pickup}
      </p>

      <div className="ride-card-details">
        <span>
          <strong>Date:</strong> {ride.date}
        </span>
        <br />
        <span>
          <strong>Time Window:</strong> {ride.time}
        </span>
      </div>

      {ride.match && (
        <div className="match-details">
          <div className="match-heading">
            <strong>Compatibility</strong>
            <strong>{ride.match.score}%</strong>
          </div>

          <div className="match-score-bar">
            <div
              className="match-score-fill"
              style={{ width: `${ride.match.score}%` }}
            />
          </div>

          <p>Destination match: {ride.match.destinationScore}%</p>
          <p>Pickup proximity: {ride.match.pickupScore}%</p>
          <p>Time compatibility: {ride.match.timeScore}%</p>
          <p>Pickup distance: {ride.match.distanceKm} km</p>
        </div>
      )}

      <div className="ride-card-bottom">
        <strong>
          Fare per seat: <i>₹{ride.fare}</i>
        </strong>
        <button
          type="button"
          disabled={ride.availableSeats === 0}
          onClick={() => {
            setShowBooking(!showBooking);
            setBookingMessage("");
          }}
        >
          {ride.availableSeats === 0 ? "Fully booked" : "Request seats"}
        </button>
      </div>
      {showBooking && (
        <div className="booking-section">
          <h4>Request a seat</h4>

          <label htmlFor={`seats-${ride.id}`}>Number of seats</label>

          <select
            id={`seats-${ride.id}`}
            value={seatsRequested}
            onChange={(event) => setSeatsRequested(Number(event.target.value))}
          >
            {Array.from(
              { length: ride.availableSeats },
              (_, index) => index + 1,
            ).map((count) => (
              <option key={count} value={count}>
                {count} {count === 1 ? "seat" : "seats"}
              </option>
            ))}
          </select>

          <p className="mt-2 text-sm font-medium text-green-700">
            Your estimated contribution: ₹{ride.fare * seatsRequested}
          </p>

          <button
            type="button"
            disabled={bookingLoading}
            onClick={handleBooking}
          >
            {bookingLoading ? "Submitting..." : "Confirm request"}
          </button>
        </div>
      )}

      {bookingMessage && <p role="status">{bookingMessage}</p>}
    </div>
  );
}
