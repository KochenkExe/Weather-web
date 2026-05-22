import WeatherIcon from "./WeatherIcon";

function getWeatherDescription(code) {
  if (code === 0) return "Clear Sky";
  if (code === 1) return "Mainly Clear";
  if (code === 2) return "Partly Cloudy";
  if (code === 3) return "Overcast";
  if (code === 45 || code === 48) return "Foggy";
  if ([51, 53, 55].includes(code)) return "Drizzle";
  if ([56, 57].includes(code)) return "Freezing Drizzle";
  if ([61, 63, 65].includes(code)) return "Rainy";
  if ([66, 67].includes(code)) return "Freezing Rain";
  if ([71, 73, 75].includes(code)) return "Snowy";
  if (code === 77) return "Snow Grains";
  if ([80, 81, 82].includes(code)) return "Rain Showers";
  if ([85, 86].includes(code)) return "Snow Showers";
  if (code === 95) return "Thunderstorm";
  if ([96, 99].includes(code)) return "Storm with Hail";
  return "Weather Unknown";
}

export default function HeroCard({
  name,
  lat,
  lon,
  temp,
  weatherCode,
  isDay,
  tempMax,
  tempMin,
  isSaved,
  onToggleSave,
  telemetry,
}) {
  const desc = getWeatherDescription(weatherCode);
  const pressure = telemetry?.pressure ?? 1013.25;
  const diff = telemetry?.pressureDiff ?? 0;
  const elevation = telemetry?.elevation ?? 0;

  let trendArrow = "→";
  let trendClass = "trend-steady";
  if (diff > 0.5) {
    trendArrow = "↑";
    trendClass = "trend-rising";
  } else if (diff < -0.5) {
    trendArrow = "↓";
    trendClass = "trend-falling";
  }

  const pressureDiffText = `${diff > 0 ? "+" : ""}${diff.toFixed(1)} hPa`;

  const dewPoint = telemetry?.dewPoint ?? temp - 4;
  const airDensity = (pressure * 100) / (287.05 * (temp + 273.15));
  const dewpointDepression = Math.max(0, temp - dewPoint);

  return (
    <div className="hero-weather-card brutal-card">
      <div className="hero-top">
        <div className="location-details">
          <span className="station-label">METEOROLOGICAL STATION</span>
          <h1 id="location-name">{name.split(",")[0].toUpperCase()}</h1>
          <span id="location-coords">
            COORDINATES: {lat.toFixed(4)}°N / {lon.toFixed(4)}°E
          </span>
        </div>
        <button
          id="save-location-btn"
          className={`brutal-btn fav-btn ${isSaved ? "saved" : ""}`}
          onClick={onToggleSave}
          aria-label={isSaved ? "Remove Bookmark" : "Bookmark Location"}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill={isSaved ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="2.5"
          >
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
          </svg>
        </button>
      </div>

      {/* CENTER: temp + icon in the highlighted middle space */}
      <div className="hero-center">
        <div className="telemetry-main-stat">
          <span className="telemetry-label">TEMPERATURE READOUT</span>
          <div className="large-temp" id="current-temp">
            {Math.round(temp)}
            <span className="temp-unit">°C</span>
          </div>
          <div className="weather-condition-wrapper">
            <div className="weather-condition-tag" id="weather-desc">
              WMO: {weatherCode.toString().padStart(2, "0")} (
              {desc.toUpperCase()})
            </div>
            <div className="temp-range-tag" id="temp-range">
              HIGH: {Math.round(tempMax)}°C / LOW: {Math.round(tempMin)}°C
            </div>
          </div>
        </div>

        <div className="weather-art-icon" id="weather-art-icon">
          <WeatherIcon code={weatherCode} isDay={isDay} size="100%" />
        </div>
      </div>

      {/* BOTTOM: secondary stats row */}
      <div className="hero-bottom">
        <div className="telemetry-secondary-stats">
          <div className="telemetry-item">
            <span className="telemetry-small-label">ELEVATION (MSL)</span>
            <span className="telemetry-small-val">{Math.round(elevation)} meters</span>
          </div>
          <div className="telemetry-item">
            <span className="telemetry-small-label">BAROMETRIC PRESSURE</span>
            <span className="telemetry-small-val">
              {pressure.toFixed(1)} hPa{" "}
              <span className={`trend-tag ${trendClass}`}>
                {trendArrow} ({pressureDiffText})
              </span>
            </span>
          </div>
          <div className="telemetry-item">
            <span className="telemetry-small-label">SOIL TEMP (0cm)</span>
            <span className="telemetry-small-val">{telemetry?.soil_temperature_0cm != null ? `${Math.round(telemetry.soil_temperature_0cm)}°C` : 'N/A'}</span>
          </div>
          <div className="telemetry-item">
            <span className="telemetry-small-label">SOIL MOISTURE (0-1cm)</span>
            <span className="telemetry-small-val">{telemetry?.soil_moisture_0_to_1cm != null ? `${(telemetry.soil_moisture_0_to_1cm * 100).toFixed(1)}%` : 'N/A'}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
