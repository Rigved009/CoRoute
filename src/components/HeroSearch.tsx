
export default function HeroSearch() {
  return (
    <section className="hero">
      <div className="hero-content">
        <span className="hero-tag">CAMPUS RIDE SHARING</span>

        <h1>Your journey. Better together.</h1>

        <p>
          Share your journey with fellow students.
          Find affordable rides and travel together.
        </p>

        <form className="search-panel">
          <div className="search-field">
            <label htmlFor="destination">Where are you going?</label>
            <input
              id="destination"
              type="text"
              placeholder="Enter destination"
            />
          </div>

          <div className="search-field">
            <label htmlFor="date">When are you travelling?</label>
            <input id="date" type="date" />
          </div>

          <button type="submit">Find Rides</button>
        </form>
      </div>
    </section>
  );
}
