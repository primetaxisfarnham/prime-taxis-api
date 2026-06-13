const express = require('express');
const app = express();
app.use(express.json());

const GOOGLE_KEY = 'AIzaSyDAd-sZdUrJGTiCR4ki7yDk1o1PHBf-x78';

async function getDistance(origin, destination) {
  const url = `https://maps.googleapis.com/maps/api/distancematrix/json?origins=${encodeURIComponent(origin)}&destinations=${encodeURIComponent(destination)}&units=imperial&key=${GOOGLE_KEY}`;
  const res = await fetch(url);
  const data = await res.json();
  return data.rows[0].elements[0].distance.value / 1609.34;
}

function calcFare(miles, passengers) {
  let fare = (miles * 2.50) + 0.60;
  if (fare < 15) fare = 15;
  if (passengers >= 7) fare += 20;
  else if (passengers >= 5) fare += 5;
  return Math.round(fare);
}

app.post('/fare', async (req, res) => {
  console.log('Fare request received:', JSON.stringify(req.body));
  try {
    const args = req.body.args || req.body;
    const { pickup_address, destination_address, passengers } = args;
    const miles = await getDistance(pickup_address, destination_address);
    const fare = calcFare(miles, parseInt(passengers) || 1);
    res.json({ miles: miles.toFixed(2), fare: fare });
  } catch (e) {
    console.log('Fare error:', e.message);
    res.status(500).json({ error: e.message });
  }
});

app.post('/booking', async (req, res) => {
  console.log('Booking
