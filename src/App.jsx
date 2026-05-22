import { useState, useEffect } from "react";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import HeroCard from "./components/HeroCard";
import MetricsGrid from "./components/MetricsGrid";
import HourlyForecast from "./components/HourlyForecast";
import DailyForecast from "./components/DailyForecast";
import ParticlesBackground from "./components/ParticlesBackground";

// Default initial location: Jakarta, Indonesia
const DEFAULT_LOCATION = {
  lat: -6.2088,
  lon: 106.8456,
  name: "Jakarta, Indonesia",
};

export default function App() {
  const [coords, setCoords] = useState(DEFAULT_LOCATION);
  const [forecast, setForecast] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [savedLocations, setSavedLocations] = useState(() => {
    try {
      const saved = localStorage.getItem("brutal_weather_locations");
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.error("Error loading saved locations:", e);
      return [];
    }
  });

  // Fetch weather data whenever coordinates change
  useEffect(() => {
    let isMounted = true;

    async function fetchWeather() {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,wind_direction_10m,is_day&hourly=temperature_2m,weather_code,is_day,precipitation_probability,pressure_msl,wind_gusts_10m,uv_index,visibility,dew_point_2m,cloud_cover,soil_temperature_0cm,soil_moisture_0_to_1cm&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset&timezone=auto`,
        );

        if (!response.ok) {
          throw new Error("Failed to fetch weather data for this location.");
        }

        const data = await response.json();
        if (isMounted) {
          setForecast(data);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || "An error occurred while fetching weather.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchWeather();
    return () => {
      isMounted = false;
    };
  }, [coords.lat, coords.lon]);

  // Apply background classes dynamically depending on time-period & weather condition
  useEffect(() => {
    if (!forecast || !forecast.current) {
      document.body.className = "theme-day-clear";
      return;
    }

    const weatherCode = forecast.current.weather_code;
    const isDay = forecast.current.is_day;
    const currentTime = forecast.current.time;

    // Map weather code to condition keyword
    let condition = "clear";
    if (weatherCode === 0 || weatherCode === 1) condition = "clear";
    else if (
      weatherCode === 2 ||
      weatherCode === 3 ||
      weatherCode === 45 ||
      weatherCode === 48
    )
      condition = "cloudy";
    else if (
      [51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(weatherCode)
    )
      condition = "rain";
    else if ([95, 96, 99].includes(weatherCode)) condition = "storm";
    else if ([71, 73, 75, 77, 85, 86].includes(weatherCode)) condition = "snow";

    // Parse time to float hours for sunrise/sunset logic
    const getFloatHour = (isoString) => {
      if (!isoString) return 0;
      const parts = isoString.split("T");
      if (parts.length < 2) return 0;
      const [h, m] = parts[1].split(":").map(Number);
      return h + m / 60;
    };

    const currentHour = getFloatHour(currentTime);
    const sunriseHour = forecast.daily
      ? getFloatHour(forecast.daily.sunrise[0])
      : 6;
    const sunsetHour = forecast.daily
      ? getFloatHour(forecast.daily.sunset[0])
      : 18;

    // Determine diurnal period
    let period;
    if (Math.abs(currentHour - sunriseHour) <= 1) {
      period = "sunrise";
    } else if (Math.abs(currentHour - sunsetHour) <= 1) {
      period = "sunset";
    } else if (isDay === 0) {
      period = "night";
    } else {
      period = "day";
    }

    // Apply body class
    document.body.className = `theme-${period}-${condition}`;
  }, [forecast]);

  // Handle user selection of suggestions / bookmarks
  const handleSelectLocation = (lat, lon, name) => {
    setCoords({ lat, lon, name });
  };

  // Geolocation retrieval using browser GPS APIs + reverse lookup fallback
  const handleGPS = () => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser.");
      return;
    }

    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;

        try {
          // Reverse geocoding via Nominatim
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json&accept-language=en`,
          );

          if (!response.ok) {
            throw new Error(
              "Failed to resolve reverse-geocoded location name.",
            );
          }

          const data = await response.json();
          const address = data.address || {};
          const cityName =
            address.city ||
            address.town ||
            address.village ||
            address.suburb ||
            address.state ||
            "My Location";
          const countryName = address.country ? `, ${address.country}` : "";

          setCoords({
            lat: latitude,
            lon: longitude,
            name: `${cityName}${countryName}`,
          });
        } catch (err) {
          console.error("Error reverse-geocoding coordinates:", err);
          // Use coordinates as name on geocode failure
          setCoords({
            lat: latitude,
            lon: longitude,
            name: `GPS Location (${latitude.toFixed(2)}, ${longitude.toFixed(2)})`,
          });
        } finally {
          setLoading(false);
        }
      },
      (error) => {
        console.error("GPS localization error:", error);
        setError(
          "Unable to fetch GPS location. Please check browser permissions.",
        );
        setLoading(false);
      },
      { enableHighAccuracy: true, timeout: 8000 },
    );
  };

  // Bookmarked locations local storage handlers
  const isCurrentLocationSaved = savedLocations.some(
    (loc) =>
      Math.abs(loc.lat - coords.lat) < 0.01 &&
      Math.abs(loc.lon - coords.lon) < 0.01,
  );

  const handleToggleSave = () => {
    let updated;
    if (isCurrentLocationSaved) {
      updated = savedLocations.filter(
        (loc) =>
          !(
            Math.abs(loc.lat - coords.lat) < 0.01 &&
            Math.abs(loc.lon - coords.lon) < 0.01
          ),
      );
    } else {
      const newLoc = {
        name: coords.name,
        lat: coords.lat,
        lon: coords.lon,
        temp: forecast?.current?.temperature_2m,
      };
      updated = [...savedLocations, newLoc];
    }
    setSavedLocations(updated);
    localStorage.setItem("brutal_weather_locations", JSON.stringify(updated));
  };

  const handleRemoveSavedLocation = (lat, lon) => {
    const updated = savedLocations.filter(
      (loc) =>
        !(Math.abs(loc.lat - lat) < 0.01 && Math.abs(loc.lon - lon) < 0.01),
    );
    setSavedLocations(updated);
    localStorage.setItem("brutal_weather_locations", JSON.stringify(updated));
  };

  // Derive active time period & condition for ParticlesOverlay
  let condition = "clear";
  let period = "day";
  let windSpeed = 0;
  if (forecast && forecast.current) {
    const weatherCode = forecast.current.weather_code;
    windSpeed = forecast.current.wind_speed_10m;

    if (weatherCode === 0 || weatherCode === 1) condition = "clear";
    else if (
      weatherCode === 2 ||
      weatherCode === 3 ||
      weatherCode === 45 ||
      weatherCode === 48
    )
      condition = "cloudy";
    else if (
      [51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(weatherCode)
    )
      condition = "rain";
    else if ([95, 96, 99].includes(weatherCode)) condition = "storm";
    else if ([71, 73, 75, 77, 85, 86].includes(weatherCode)) condition = "snow";

    const getFloatHour = (isoString) => {
      if (!isoString) return 0;
      const parts = isoString.split("T");
      if (parts.length < 2) return 0;
      const [h, m] = parts[1].split(":").map(Number);
      return h + m / 60;
    };

    const currentHour = getFloatHour(forecast.current.time);
    const sunriseHour = forecast.daily
      ? getFloatHour(forecast.daily.sunrise[0])
      : 6;
    const sunsetHour = forecast.daily
      ? getFloatHour(forecast.daily.sunset[0])
      : 18;

    if (Math.abs(currentHour - sunriseHour) <= 1) {
      period = "sunrise";
    } else if (Math.abs(currentHour - sunsetHour) <= 1) {
      period = "sunset";
    } else if (forecast.current.is_day === 0) {
      period = "night";
    }
  }

  // Parse current hourly conditions matching current time for professional telemetry display
  let currentTelemetry = null;
  if (forecast && forecast.current && forecast.hourly) {
    const timeStr = forecast.current.time.slice(0, 13) + ":00";
    const idx = forecast.hourly.time.indexOf(timeStr);
    if (idx !== -1) {
      const currentPressure = forecast.hourly.pressure_msl?.[idx] ?? 1013.25;
      const prevPressure =
        idx >= 3
          ? (forecast.hourly.pressure_msl?.[idx - 3] ?? currentPressure)
          : currentPressure;
      const pressureDiff = currentPressure - prevPressure;

      currentTelemetry = {
        uvIndex: forecast.hourly.uv_index?.[idx] ?? 0,
        dewPoint: forecast.hourly.dew_point_2m?.[idx] ?? 0,
        visibility: forecast.hourly.visibility?.[idx] ?? 10000,
        windGusts: forecast.hourly.wind_gusts_10m?.[idx] ?? 0,
        precipitationProbability:
          forecast.hourly.precipitation_probability?.[idx] ?? 0,
        pressure: currentPressure,
        pressureDiff: pressureDiff,
        elevation: forecast.elevation ?? 0,
        cloudCover: forecast.hourly.cloud_cover?.[idx] ?? 0,
        soil_temperature_0cm: forecast.hourly.soil_temperature_0cm?.[idx] ?? null,
        soil_moisture_0_to_1cm: forecast.hourly.soil_moisture_0_to_1cm?.[idx] ?? null,
      };
    }
  }

  return (
    <>
      {/* Particles Canvas Overlays */}
      <ParticlesBackground
        condition={condition}
        period={period}
        windSpeed={windSpeed}
      />

      {/* Loading Indicator */}
      {loading && (
        <div className="loading-overlay" id="loading-overlay">
          <div className="loading-card brutal-card">
            <div className="loading-text">SYNCING METEO SATELLITE...</div>
          </div>
        </div>
      )}

      <div className="app-layout">
        {/* Bookmarks Sidebar */}
        <Sidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          savedLocations={savedLocations}
          activeLocation={coords}
          onSelectSavedLocation={(lat, lon, name) => {
            handleSelectLocation(lat, lon, name);
            setSidebarOpen(false);
          }}
          onRemoveSavedLocation={handleRemoveSavedLocation}
        />

        <main className="main-content">
          {/* App Header Controls */}
          <Header
            onSelectLocation={handleSelectLocation}
            onGPS={handleGPS}
            onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
            utcOffsetSeconds={forecast?.utc_offset_seconds}
            timezoneName={forecast?.timezone}
            lat={coords.lat}
            lon={coords.lon}
          />

          {/* Error Banner */}
          {error && (
            <div className="error-banner" id="error-banner">
              <div className="error-content">
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                >
                  <polygon points="7.86 2 16.14 2 22 7.86 22 16.14 16.14 22 7.86 22 2 16.14 2 7.86 7.86 2"></polygon>
                  <line x1="12" y1="8" x2="12" y2="12"></line>
                  <line x1="12" y1="16" x2="12.01" y2="16"></line>
                </svg>
                <span id="error-message">{error}</span>
              </div>
              <button
                id="close-error"
                className="brutal-btn mini-btn"
                onClick={() => setError(null)}
              >
                ✕
              </button>
            </div>
          )}

          {/* Weather Dashboard grid details */}
          {forecast && (
            <div className="weather-dashboard">
              {/* Hero Card */}
              <HeroCard
                name={coords.name}
                lat={coords.lat}
                lon={coords.lon}
                temp={forecast.current.temperature_2m}
                weatherCode={forecast.current.weather_code}
                isDay={forecast.current.is_day}
                tempMax={forecast.daily.temperature_2m_max[0]}
                tempMin={forecast.daily.temperature_2m_min[0]}
                isSaved={isCurrentLocationSaved}
                onToggleSave={handleToggleSave}
                telemetry={currentTelemetry}
              />

              {/* Secondary Metrics */}
              <MetricsGrid
                apparentTemp={forecast.current.apparent_temperature}
                windSpeed={forecast.current.wind_speed_10m}
                windDirection={forecast.current.wind_direction_10m}
                humidity={forecast.current.relative_humidity_2m}
                precipitation={forecast.current.precipitation}
                sunrise={forecast.daily.sunrise[0]}
                sunset={forecast.daily.sunset[0]}
                telemetry={currentTelemetry}
                currentTime={forecast.current.time}
              />

              {/* Hourly forecast carousel */}
              <HourlyForecast
                hourlyData={forecast.hourly}
                currentUtcTime={forecast.current.time}
              />

              {/* Daily forecast list */}
              <DailyForecast dailyData={forecast.daily} />
            </div>
          )}
        </main>
      </div>

      {/* Footer with attribution */}
      <footer className="app-footer">
        <span className="footer-credit">Weather data provided by <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">Open-Meteo</a></span>
      </footer>
    </>
  );
}
