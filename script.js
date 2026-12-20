// Access HTML elements

const rideForm = document.getElementById("ride-form");

const ridesContainer = document.getElementById("rides-container");

const destinationInput = document.getElementById("destination");
const pickupInput = document.getElementById("pickup");
const dateInput = document.getElementById("date");
const timeInput = document.getElementById("time");
const seatsInput = document.getElementById("seats");
const fareInput = document.getElementById("fare");
const searchForm = document.getElementById("search-form");
const searchDestination = document.getElementById("search-destination");



// Retrieve previously saved rides

let rides = [];

try {
    const savedRides = localStorage.getItem("coroute-rides");

    rides = savedRides ? JSON.parse(savedRides) : [];

    if (!Array.isArray(rides)) {
        rides = [];
    }
} catch (error) {
    console.error("Unable to load saved rides:", error);
    rides = [];
}

function saveRides() {
    localStorage.setItem(
        "coroute-rides",
        JSON.stringify(rides)
    );
}

function renderRides(ridesToDisplay = rides) {

    // Clear existing cards
    ridesContainer.replaceChildren();

    // Show message if there are no rides
    if (rides.length === 0) {

        const message = document.createElement("p");

        message.textContent = "No rides available yet. Be the first to publish one!";

        ridesContainer.appendChild(message);

        return;
    }

    // Create a card for every ride
    rides.forEach(function(ride) {

        const card = document.createElement("article");

        card.className = "ride-card";

        const heading = document.createElement("h3");
        heading.textContent = ride.destination;

        const pickup = document.createElement("p");
        pickup.textContent = "Pickup: " + ride.pickup;

        const date = document.createElement("p");
        date.textContent = "Date: " + ride.date;

        const time = document.createElement("p");
        time.textContent = "Departure: " + ride.time;

        const seats = document.createElement("p");
        seats.textContent = "Available seats: " + ride.seats;

        const fare = document.createElement("p");
        fare.className = "fare";
        fare.textContent = "Total estimated fare: ₹" + ride.fare;

        card.append(
            heading,
            pickup,
            date,
            time,
            seats,
            fare
        );

        ridesContainer.appendChild(card);

    });
}

rideForm.addEventListener("submit", function(event) {

    // Prevent page refresh
    event.preventDefault();

    // Capture form data
    const destination = destinationInput.value.trim();
    const pickup = pickupInput.value.trim();
    const date = dateInput.value;
    const time = timeInput.value;
    const seats = Number(seatsInput.value);
    const fare = Number(fareInput.value);

    // Basic validation
    if (!destination || !pickup || !date || !time) {
        alert("Please fill in all fields.");
        return;
    }

    if (seats < 1 || seats > 7 || !Number.isInteger(seats)) {
        alert("Please enter between 1 and 7 seats.");
        return;
    }

    if (!Number.isFinite(fare) || fare < 0) {
        alert("Please enter a valid fare.");
        return;
    }

    // Create a new ride object
    const newRide = {

        id: crypto.randomUUID(),

        destination: destination,

        pickup: pickup,

        date: date,

        time: time,

        seats: seats,

        fare: fare

    };

    // Add ride to our array
    rides.push(newRide);

    // Save rides in browser storage
    saveRides();

    // Update the webpage
    renderRides();

    // Clear the form
    rideForm.reset();

    alert("Your ride has been published!");

});