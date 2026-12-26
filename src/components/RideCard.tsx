
type MatchDetails = {
  score: number;
  destinationScore: number;
  pickupScore: number;
  timeScore: number;
  distanceKm: number;
};

type Ride = {
  destination: string;
  pickup: string;
  date: string;
  time: string;
  seats: number;
  fare: number;
  match?: MatchDetails;
};

export default function RideCard({ ride }: { ride: Ride }) {
  return (
    <div className="ride-card">
      <div className="ride-card-top">
        <span className="availability-badge">Available :</span>
        <span><strong>{ride.seats}</strong> seats offered</span>
      </div>

      <h3><strong>To: </strong>{ride.destination}</h3>

      <p><strong>Pickup:</strong> {ride.pickup}</p>

      <div className="ride-card-details">
        <span><strong>Date:</strong> {ride.date}</span><br />
        <span><strong>Time Window:</strong> {ride.time}</span>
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
        <strong>Total fare: <i>₹{ride.fare}</i></strong>
        <button type="button">View details</button>
      </div>
    </div>
  );
}
