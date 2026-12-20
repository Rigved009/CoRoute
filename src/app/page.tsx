
const rides = [
  {
    destination: "Dhanbad Railway Station",
    pickup: "IIT ISM Main Gate",
    date: "22 Dec 2026",
    time: "10:30 AM",
    seats: 3,
    fare: 120,
  },
  {
    destination: "City Centre, Dhanbad",
    pickup: "IIT ISM Main Gate",
    date: "22 Dec 2026",
    time: "12:00 PM",
    seats: 2,
    fare: 80,
  },
];

export default function Home() {
  return (
    <main>
      <nav className="navbar">
        <a href="/" className="logo">
          Co<span>Route</span>.
        </a>

        <div className="nav-links">
          <a href="#find">Find a Ride</a>
          <a href="#publish">Publish a Ride</a>
          <a href="#my-rides">My Rides</a>
        </div>

        <button className="profile-button">My Account</button>
      </nav>

      <section className="hero" id="find">
        <p className="eyebrow">CAMPUS MOBILITY, CONNECTED</p>
        <h1>
          Your journey.
          <br />
          <span>Better together.</span>
        </h1>
        <p className="hero-description">
          Find fellow students heading your way.
          Share journeys, split costs and travel together.
        </p>

        <div className="search-panel">
          <div className="search-field">
            <label>DESTINATION</label>
            <input placeholder="Where do you want to go?" />
          </div>

          <div className="search-field">
            <label>TRAVEL DATE</label>
            <input type="date" />
          </div>

          <button className="primary-button">
            Find Rides →
          </button>
        </div>
      </section>

      <section className="rides-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">EXPLORE JOURNEYS</p>
            <h2>Available rides</h2>
          </div>
          <a href="#all-rides">View all →</a>
        </div>

        <div className="ride-grid">
          {rides.map((ride, index) => (
            <article className="ride-card" key={index}>
              <div className="ride-top">
                <span className="ride-status">Available</span>
                <span className="ride-seats">
                  {ride.seats} seats left
                </span>
              </div>

              <h3>{ride.destination}</h3>
              <p className="pickup">From: {ride.pickup}</p>

              <div className="ride-details">
                <span>📅 {ride.date}</span>
                <span>🕒 {ride.time}</span>
              </div>

              <div className="ride-bottom">
                <div>
                  <small>Estimated fare / person</small>
                  <strong>₹{ride.fare}</strong>
                </div>
                <button className="secondary-button">
                  View details
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="publish-section" id="publish">
        <div>
          <p className="eyebrow">HAVE AN EMPTY SEAT?</p>
          <h2>Going somewhere?</h2>
          <p>Publish your journey and find students travelling with you.</p>
        </div>
        <button className="primary-button">
          Publish a Ride →
        </button>
      </section>

      <footer>
        <a href="/" className="logo">Co<span>Route</span>.</a>
        <p>Travel together. Make every journey count.</p>
      </footer>
    </main>
  );
}
