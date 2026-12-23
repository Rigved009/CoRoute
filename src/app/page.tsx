import Navbar from "../components/Navbar";
import RideCard from "../components/RideCard";
import HeroSearch from "../components/HeroSearch";
import Footer from "../components/Footer";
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
      <Navbar />

      <HeroSearch />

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
            <RideCard key={index} ride={ride} />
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

      <Footer />
    </main>
  );
}
