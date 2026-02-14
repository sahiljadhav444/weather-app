// ======= CONFIG =======
const API_KEY ="9badd65269255a65eac5e6b4741cdd1b"; // <- Replace this!
const BASE_URL = "https://api.openweathermap.org/data/2.5/weather";
const ICON_URL = "https://openweathermap.org/img/wn/"; // e.g. 10d@2x.png

// ======= ELEMENTS =======
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const locBtn = document.getElementById("locBtn");
const statusEl = document.getElementById("status");
const resultEl = document.getElementById("result");

const cityNameEl = document.getElementById("cityName");
const updatedAtEl = document.getElementById("updatedAt");
const iconEl = document.getElementById("icon");
const tempValueEl = document.getElementById("tempValue");
const descEl = document.getElementById("desc");
const feelsLikeEl = document.getElementById("feelsLike");
const humidityEl = document.getElementById("humidity");
const windEl = document.getElementById("wind");
const pressureEl = document.getElementById("pressure");

// ======= HELPERS =======
function setStatus(msg = "") {
  statusEl.textContent = msg;
}

function showResult(show) {
  resultEl.classList.toggle("hidden", !show);
}

function formatTime(ts) {
  const d = new Date(ts * 1000);
  return d.toLocaleString();
}

function renderWeather(data) {
  const { name } = data;
  const { temp, feels_like, humidity, pressure } = data.main;
  const { speed: windSpeed } = data.wind;
  const { description, icon } = data.weather[0];
  const { dt } = data;

  cityNameEl.textContent = name || "—";
  updatedAtEl.textContent = `Updated: ${formatTime(dt)}`;

  tempValueEl.textContent = Math.round(temp);
  descEl.textContent = description;

  feelsLikeEl.textContent = `${Math.round(feels_like)} °C`;
  humidityEl.textContent = `${humidity} %`;
  windEl.textContent = `${windSpeed} m/s`;
  pressureEl.textContent = `${pressure} hPa`;

  iconEl.src = `${ICON_URL}${icon}@2x.png`;
  iconEl.alt = description;

  showResult(true);
}

// ======= API CALLS =======
async function fetchByCity(city) {
  const url = `${BASE_URL}?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;
  return fetchJson(url);
}

async function fetchByCoords(lat, lon) {
  const url = `${BASE_URL}?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;
  return fetchJson(url);
}

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    const msg = err?.message ? `Error: ${err.message}` : `Error: ${res.status}`;
    throw new Error(msg);
  }
  return res.json();
}

// ======= EVENTS =======
searchBtn.addEventListener("click", async () => {
  const city = cityInput.value.trim();
  if (!city) {
    setStatus("Please enter a city name.");
    showResult(false);
    return;
  }

  try {
    setStatus("Fetching weather…");
    showResult(false);
    const data = await fetchByCity(city);
    renderWeather(data);
    setStatus("");
  } catch (e) {
    setStatus(e.message || "Something went wrong.");
    showResult(false);
  }
});

cityInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    searchBtn.click();
  }
});

locBtn.addEventListener("click", () => {
  if (!navigator.geolocation) {
    setStatus("Geolocation is not supported by your browser.");
    return;
  }

  setStatus("Getting your location…");
  showResult(false);

  navigator.geolocation.getCurrentPosition(async (pos) => {
    const { latitude, longitude } = pos.coords;
    try {
      setStatus("Fetching weather…");
      const data = await fetchByCoords(latitude, longitude);
      renderWeather(data);
      setStatus("");
    } catch (e) {
      setStatus(e.message || "Could not fetch weather for your location.");
    }
  }, (err) => {
    setStatus("Location permission denied or unavailable.");
  }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 });
});

// ======= OPTIONAL: Load a default city on first open =======
window.addEventListener("load", async () => {
  try {
    const data = await fetchByCity("Pune");
    renderWeather(data);
    setStatus("");
  } catch {
    // silent
  }
});
