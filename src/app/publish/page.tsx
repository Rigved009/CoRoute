
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";

export default function PublishPage() {
  return (
    <>
      <Navbar />

      <main className="publish-page">
        <div className="publish-header">
          <span className="hero-tag">SHARE YOUR JOURNEY</span>
          <h1>Publish a Ride</h1>
          <p>
            Going somewhere? Find fellow students
            travelling the same way.
          </p>
        </div>

        <form className="publish-form">
          <div className="form-section">
            <h2>Route Details</h2>

            <div className="form-group">
              <label htmlFor="pickup">Campus Pickup Point</label>
              <input
                id="pickup"
                name="pickup"
                type="text"
                placeholder="Enter an approved campus pickup point"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="destination">Destination</label>
              <input
                id="destination"
                name="destination"
                type="text"
                placeholder="e.g. Kolkata Airport"
                required
              />
            </div>
          </div>

          <div className="form-section">
            <h2>Departure Details</h2>

            <div className="form-group">
              <label htmlFor="date">Departure Date</label>
              <input
                id="date"
                name="date"
                type="date"
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="earliestTime">
                  Earliest Departure
                </label>
                <input
                  id="earliestTime"
                  name="earliestTime"
                  type="time"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="latestTime">
                  Latest Departure
                </label>
                <input
                  id="latestTime"
                  name="latestTime"
                  type="time"
                  required
                />
              </div>
            </div>
          </div>

          <div className="form-section">
            <h2>Ride Capacity & Fare</h2>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="seats">
                  Available Passenger Seats
                </label>
                <input
                  id="seats"
                  name="seats"
                  type="number"
                  min="1"
                  max="7"
                  placeholder="e.g. 3"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="fare">
                  Total Estimated Fare (₹)
                </label>
                <input
                  id="fare"
                  name="fare"
                  type="number"
                  min="1"
                  placeholder="e.g. 600"
                  required
                />
              </div>
            </div>
          </div>

          <button type="submit" className="publish-submit">
            Publish Ride
          </button>
        </form>
      </main>

      <Footer />
    </>
  );
}
