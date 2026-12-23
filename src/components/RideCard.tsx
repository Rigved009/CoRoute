
type Ride = {
  destination: string;
  pickup: string;
  date: string;
  time: string;
  seats: number;
  fare: number;
};

export default function RideCard({ ride }: { ride: Ride }) {
  return (
    <div className="ride-card">
      <div className="ride-card-top">
        <span className="availability-badge">Available</span>
        <span>{ride.seats} seats left</span>
      </div>

      <h3>{ride.destination}</h3>

      <p>Pickup: {ride.pickup}</p>

      <div className="ride-card-details">
        <span>{ride.date}</span>
        <span>{ride.time}</span>
      </div>

      <div className="ride-card-bottom">
        <strong>₹{ride.fare}</strong>
        <button>View details</button>
      </div>
    </div>
  );
}
