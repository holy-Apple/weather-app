async function getWeather() {
  const city = document.getElementById("city").value;

  const res = await fetch(
    "http://localhost:5000/weather?city=" + city
  );

  const data = await res.json();

  document.getElementById("result").innerHTML = `
    <p>${data.city}</p>
    <p>${data.temperature}°C</p>
    <p>${data.condition}</p>
    <p>${data.source}</p>
    <p>${data.cached ? "From Cache" : "Live"}</p>
  `;
}