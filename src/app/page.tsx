
import Navbar from "../components/Navbar";
import RideList from "../components/RideList";
import HeroSearch from "../components/HeroSearch";
import Footer from "../components/Footer";

export default function Home() {
  return (
    <main>
      <Navbar />

      <HeroSearch />

      <section className="rides-section" id="all-rides">
        <div className="section-heading">
          <div>
            <p className="eyebrow">EXPLORE JOURNEYS</p>
            <h2>Available rides</h2>
          </div>

          <a href="#all-rides">View all →</a>
        </div>

        <RideList />
      </section>

      <section className="publish-section" id="publish">
        <div>
          <p className="eyebrow">HAVE AN EMPTY SEAT?</p>
          <h2>Going somewhere?</h2>
          <p>
            Publish your journey and find students travelling with you.
          </p>
        </div>

        <a href="/publish" className="primary-button">
          Publish a Ride →
        </a>
      </section>

      <Footer />
    </main>
  );
}
