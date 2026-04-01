const express = require("express");
const axios = require("axios");
const cors = require("cors");

const app = express();
app.use(cors());

const cache = new Map();
const TTL = 10 * 60 * 1000;

const PRIMARY_API_KEY = "a9faf4f3c7bb80cc40c28fb44f5b7eae";
const FALLBACK_API_KEY = "bd1834a2016a2902c8320dd19e92662e";

function normalize(data, source) {
  return {
    temperature: data.temperature,
    condition: data.condition,
    city: data.city,
    source
  };
}

async function fetchPrimary(city) {
  const res = await axios.get(
    `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${PRIMARY_API_KEY}&units=metric`
  );

  return normalize({
    temperature: res.data.main.temp,
    condition: res.data.weather[0].description,
    city: res.data.name
  }, "PRIMARY");
}

async function fetchFallback(city) {
  const res = await axios.get(
    `http://api.weatherapi.com/v1/current.json?key=${FALLBACK_API_KEY}&q=${city}`
  );

  return normalize({
    temperature: res.data.current.temp_c,
    condition: res.data.current.condition.text,
    city: res.data.location.name
  }, "FALLBACK");
}

app.get("/weather", async (req, res) => {
  const city = req.query.city?.toLowerCase();
  if (!city) return res.status(400).json({ error: "City required" });

  if (cache.has(city)) {
    const cached = cache.get(city);
    if (Date.now() < cached.expiry) {
      return res.json({ ...cached.data, cached: true });
    }
  }

  let data;

 try {
  data = await fetchPrimary(city);
} catch (err) {
  console.log("PRIMARY ERROR:", err.response?.data || err.message);

  try {
    data = await fetchFallback(city);
  } catch (err2) {
    console.log("FALLBACK ERROR:", err2.response?.data || err2.message);
    return res.status(500).json({ error: "All APIs failed" });
  }
}
  res.json({ ...data, cached: false });
});

app.listen(5000, () => console.log("Server running on 5000"));