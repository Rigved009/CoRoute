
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
        <span className="availability-badge">Available : </span>
        <span><strong>{ride.seats}</strong> seats offered</span>
      </div>

      <h3><strong>To:</strong>{ride.destination}</h3>

      <p><strong>Pickup:</strong> {ride.pickup}</p>

      <div className="ride-card-details">
        <span><strong>Date:</strong>{ride.date}</span><br />
        <span><strong>Time Window: </strong>{ride.time}</span>
      </div>

      <div className="ride-card-bottom">
        <strong>Total fare: <i>₹{ride.fare}</i></strong>
        < br />
        <button type="button">View details</button>
      </div>
    </div>
  );
}
