import { useMemo } from "react";

// Helper to format ISO time strings from Open-Meteo into 24-hour format
function formatLocalTime(isoString) {
  if (!isoString) return "--:--";
  const parts = isoString.split("T");
  if (parts.length < 2) return isoString;
  return parts[1]; // e.g. "05:43"
}

function getUvLevel(uv) {
  if (uv <= 2) return { text: "LOW", class: "uv-low" };
  if (uv <= 5) return { text: "MODERATE", class: "uv-moderate" };
  if (uv <= 7) return { text: "HIGH", class: "uv-high" };
  if (uv <= 10) return { text: "VERY HIGH", class: "uv-very-high" };
  return { text: "EXTREME", class: "uv-extreme" };
}

export default function MetricsGrid({
  apparentTemp,
  windSpeed,
  windDirection,
  humidity,
  precipitation,
  sunrise,
  sunset,
  telemetry,
  currentTime,
}) {
  // Calculate sun position progress (0 to 1) along the daytime trajectory arc
  const sunProgress = useMemo(() => {
    if (!currentTime || !sunrise || !sunset) return -1;

    const getFloatHour = (isoString) => {
      if (!isoString) return 0;
      const parts = isoString.split("T");
      if (parts.length < 2) return 0;
      const [h, m] = parts[1].split(":").map(Number);
      return h + m / 60;
    };

    const currentHour = getFloatHour(currentTime);
    const sunriseHour = getFloatHour(sunrise);
    const sunsetHour = getFloatHour(sunset);

    if (currentHour < sunriseHour || currentHour > sunsetHour) {
      return -1; // Under the horizon
    }

    const duration = sunsetHour - sunriseHour;
    if (duration <= 0) return -1;

    return (currentHour - sunriseHour) / duration;
  }, [currentTime, sunrise, sunset]);

  // Sun coordinate computation on the parabolic path (M 25 80 Q 150 10 275 80)
  const sunCoords = useMemo(() => {
    if (sunProgress < 0 || sunProgress > 1) return null;
    const t = sunProgress;
    const x = 25 + 250 * t;
    const y = 80 - 140 * t + 140 * t * t; // peak at y=45 when t=0.5
    return { x, y };
  }, [sunProgress]);

  const uv = telemetry?.uvIndex ?? 0;
  const uvLevel = getUvLevel(uv);
  const dewPoint = telemetry?.dewPoint ?? 0;
  const visibilityKm = telemetry?.visibility
    ? (telemetry.visibility / 1000).toFixed(1)
    : "10.0";
  const cloudCover = telemetry?.cloudCover ?? 0;
  const windGusts = telemetry?.windGusts ?? 0;
  const precipProb = telemetry?.precipitationProbability ?? 0;

  return (
    <div className="metrics-grid">
      {/* Feels Like Card */}
      <div className="metric-card brutal-card" id="metric-feels-like">
        <div className="metric-header-terminal">
          <span className="metric-idx">01</span>
          <span className="metric-label">FEELS LIKE</span>
        </div>
        <div className="metric-value">
          {apparentTemp !== undefined
            ? `${Math.round(apparentTemp)}°C`
            : "--°C"}
        </div>
        <span className="metric-meta">APPARENT TEMP TELEMETRY</span>
      </div>

      {/* Wind and Gusts Card */}
      <div className="metric-card brutal-card" id="metric-wind">
        <div className="metric-header-terminal">
          <span className="metric-idx">02</span>
          <span className="metric-label">WIND VELOCITY</span>
        </div>
        <div className="metric-value-wrapper">
          <div className="metric-value">
            {windSpeed !== undefined ? `${Math.round(windSpeed)}` : "--"}
            <span className="metric-unit"> km/h</span>
          </div>
          {windDirection !== undefined && (
            <span
              className="wind-arrow-technical"
              id="wind-dir-icon"
              style={{ transform: `rotate(${windDirection}deg)` }}
              title={`Wind Vector: ${windDirection}°`}
            >
              ↑
            </span>
          )}
        </div>
        <span className="metric-meta">
          GUSTS: {Math.round(windGusts)} km/h | VEC:{" "}
          {Math.round(windDirection ?? 0)}°
        </span>
      </div>

      {/* Humidity and Dew Point Card */}
      <div className="metric-card brutal-card" id="metric-humidity">
        <div className="metric-header-terminal">
          <span className="metric-idx">03</span>
          <span className="metric-label">HUMIDITY INDEX</span>
        </div>
        <div className="metric-value">
          {humidity !== undefined ? `${humidity}%` : "--%"}
        </div>
        <span className="metric-meta">DEW POINT: {Math.round(dewPoint)}°C</span>
      </div>

      {/* Precipitation and Probability Card */}
      <div className="metric-card brutal-card" id="metric-precipitation">
        <div className="metric-header-terminal">
          <span className="metric-idx">04</span>
          <span className="metric-label">PRECIP ACCUM</span>
        </div>
        <div className="metric-value">
          {precipitation !== undefined ? `${precipitation.toFixed(1)}` : "0.0"}
          <span className="metric-unit"> mm</span>
        </div>
        <span className="metric-meta">PROBABILITY: {precipProb}%</span>
      </div>

      {/* UV Index Card */}
      <div className="metric-card brutal-card" id="metric-uv">
        <div className="metric-header-terminal">
          <span className="metric-idx">05</span>
          <span className="metric-label">UV RADIATION</span>
        </div>
        <div className="metric-value-row">
          <div className="metric-value">{uv.toFixed(1)}</div>
          <div className={`uv-badge-tag ${uvLevel.class}`}>{uvLevel.text}</div>
        </div>
        <span className="metric-meta">SOLAR IRRADIANCE LEVEL</span>
      </div>

      {/* Visibility & Cloud Cover Card */}
      <div className="metric-card brutal-card" id="metric-visibility">
        <div className="metric-header-terminal">
          <span className="metric-idx">06</span>
          <span className="metric-label">VISIBILITY</span>
        </div>
        <div className="metric-value">
          {visibilityKm}
          <span className="metric-unit"> km</span>
        </div>
        <span className="metric-meta">CLOUD COVERAGE: {cloudCover}%</span>
      </div>

      {/* Sunrise & Sunset Solar Trajectory (Spans 2 columns) */}
      <div className="metric-card brutal-card span-2" id="metric-sun">
        <div className="metric-header-terminal">
          <span className="metric-idx">07</span>
          <span className="metric-label">SOLAR DIURNAL TRAJECTORY</span>
        </div>

        <div className="solar-tracker-container">
          <div className="solar-trajectory-svg-wrapper">
            <svg
              className="solar-trajectory-svg"
              viewBox="0 0 300 65"
              fill="none"
            >
              {/* Ground horizon line */}
              <line
                x1="10"
                y1="56"
                x2="290"
                y2="56"
                stroke="var(--color-grid-line, #3a4e69)"
                strokeWidth="0.75"
              />

              {/* Day arc */}
              <path
                d="M 25 56 Q 150 6 275 56"
                stroke="var(--color-grid-line, #3a4e69)"
                strokeWidth="1"
                strokeDasharray="2 2"
              />

              {/* Sun coordinates plot */}
              {sunCoords ? (
                <>
                  {/* Vertical dashed line to horizon */}
                  <line
                    x1={sunCoords.x}
                    y1={sunCoords.y * (56 / 80)}
                    x2={sunCoords.x}
                    y2="56"
                    stroke="var(--color-accent-teal, #8aaec3)"
                    strokeWidth="0.5"
                    strokeDasharray="1.5 1.5"
                  />
                  {/* Sun active dot */}
                  <circle
                    cx={sunCoords.x}
                    cy={sunCoords.y * (56 / 80)}
                    r="3.5"
                    fill="var(--color-sun-marker, #deba48)"
                    className="sun-marker-glowing"
                  />
                </>
              ) : (
                <path
                  d="M 25 56 Q 150 6 275 56"
                  stroke="var(--color-accent-orange, #d77e69)"
                  strokeWidth="0.5"
                  opacity="0.2"
                />
              )}
            </svg>
          </div>

          <div className="solar-times-technical">
            <div className="solar-time-node">
              <span className="solar-node-lbl">SUNRISE</span>
              <span className="solar-node-time">
                {formatLocalTime(sunrise)}
              </span>
            </div>
            <div className="solar-status-technical">
              {sunProgress >= 0 && sunProgress <= 1 ? (
                <span className="solar-status-badge day-active">
                  SUN POSITION: {(sunProgress * 100).toFixed(0)}% ARC
                </span>
              ) : (
                <span className="solar-status-badge night-active">
                  DIURNAL: HORIZON INACTIVE
                </span>
              )}
            </div>
            <div className="solar-time-node align-right">
              <span className="solar-node-lbl">SUNSET</span>
              <span className="solar-node-time">{formatLocalTime(sunset)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
