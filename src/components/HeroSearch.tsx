
"use client";

import { useState, type FormEvent } from "react";

export default function HeroSearch() {
  const [destination, setDestination] = useState("");
  const [date, setDate] = useState("");

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedDestination = destination.trim();

    if (!trimmedDestination) {
      return;
    }

    const params = new URLSearchParams({
      destination: trimmedDestination,
    });

    if (date) {
      params.set("date", date);
    }

    window.location.href = `/?${params.toString()}#all-rides`;
  }

  return (
    <section className="hero">
      <div className="hero-content">
        <span className="hero-tag">CAMPUS RIDE SHARING</span>

        <h1>Your journey. Better together.</h1>

        <p>
          Share your journey with fellow students.
          Find affordable rides and travel together.
        </p>

        <form className="search-panel" onSubmit={handleSearch}>
          <div className="search-field">
            <label htmlFor="destination">Where are you going?</label>
            <input
              id="destination"
              type="text"
              placeholder="Enter destination"
              value={destination}
              onChange={(event) => setDestination(event.target.value)}
              required
            />
          </div>

          <div className="search-field">
            <label htmlFor="date">When are you travelling?</label>
            <input
              id="date"
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
            />
          </div>

          <button type="submit">Find Rides</button>
        </form>
      </div>
    </section>
  );
}
