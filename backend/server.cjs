const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());

// Serve frontend
app.use(express.static(path.join(__dirname, "../public")));
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../public/index.html"));
});

// Flight data
let initialFlights = [
  { id: 1, number: "AI101", from: "Delhi", to: "Mumbai", seats: 5, booked: 0 },
  { id: 2, number: "AI202", from: "Mumbai", to: "Bangalore", seats: 3, booked: 0 },
];

let flights = JSON.parse(JSON.stringify(initialFlights));

// GET flights
app.get("/flights", (req, res) => res.json(flights));

// Add flight
app.post("/flights", (req, res) => {
  const { number, from, to, seats } = req.body;
  if (!number || !from || !to || !seats)
    return res.status(400).json({ error: "Missing fields" });
  const id = flights.length + 1;
  flights.push({ id, number, from, to, seats, booked: 0 });
  res.status(201).json({ id });
});

// Book
app.put("/flights/:id/book", (req, res) => {
  const id = Number(req.params.id);
  const flight = flights.find(f => f.id === id);
  if (!flight) return res.status(404).json({ error: "Flight not found" });
  if (flight.booked >= flight.seats) return res.status(400).json({ error: "Flight full" });
  flight.booked++;
  res.json(flight);
});

// Cancel
app.put("/flights/:id/cancel", (req, res) => {
  const id = Number(req.params.id);
  const flight = flights.find(f => f.id === id);
  if (!flight) return res.status(404).json({ error: "Flight not found" });
  if (flight.booked <= 0) return res.status(400).json({ error: "No bookings to cancel" });
  flight.booked--;
  res.json(flight);
});

// Reset flights
app.post("/flights/reset", (req, res) => {
  flights = JSON.parse(JSON.stringify(initialFlights));
  res.json({ status: "ok" });
});

const PORT = 4000;
app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
