import { useState, useEffect, useRef } from "react";

export default function Header({
  onSelectLocation,
  onGPS,
  onToggleSidebar,
  utcOffsetSeconds,
  timezoneName,
  lat,
  lon,
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [localTime, setLocalTime] = useState("");
  const containerRef = useRef(null);

  // Debounce geocoding suggestions API call
  useEffect(() => {
    if (searchQuery.trim().length < 2) {
      return;
    }

    const delayDebounce = setTimeout(async () => {
      try {
        const response = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(searchQuery)}&count=5&language=en&format=json`,
        );
        const data = await response.json();
        if (data.results) {
          setSuggestions(data.results);
        } else {
          setSuggestions([]);
        }
      } catch (error) {
        console.error("Error fetching geocoding suggestions:", error);
      }
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [searchQuery]);

  // Handle clicking outside suggestions to close dropdown
  useEffect(() => {
    function handleClickOutside(event) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Sync Clock to timezone
  useEffect(() => {
    const updateClock = () => {
      if (utcOffsetSeconds !== undefined && utcOffsetSeconds !== null) {
        // Calculate local time using UTC offset
        const utc =
          new Date().getTime() + new Date().getTimezoneOffset() * 60000;
        const local = new Date(utc + utcOffsetSeconds * 1000);

        // Format: HH:MM:SS
        const hours = String(local.getHours()).padStart(2, "0");
        const minutes = String(local.getMinutes()).padStart(2, "0");
        const seconds = String(local.getSeconds()).padStart(2, "0");
        setLocalTime(`${hours}:${minutes}:${seconds}`);
      } else {
        // Fallback to system time
        const local = new Date();
        const hours = String(local.getHours()).padStart(2, "0");
        const minutes = String(local.getMinutes()).padStart(2, "0");
        const seconds = String(local.getSeconds()).padStart(2, "0");
        setLocalTime(`${hours}:${minutes}:${seconds}`);
      }
    };

    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, [utcOffsetSeconds]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (suggestions.length > 0) {
      handleSelectSuggestion(suggestions[0]);
    }
  };

  const handleSelectSuggestion = (item) => {
    const locationName = `${item.name}${item.admin1 ? `, ${item.admin1}` : ""}, ${item.country}`;
    onSelectLocation(item.latitude, item.longitude, locationName);
    setSearchQuery("");
    setSuggestions([]);
    setShowSuggestions(false);
  };

  return (
    <header className="app-header">
      <div className="header-left">
        <button
          id="toggle-sidebar"
          className="brutal-btn header-btn"
          onClick={onToggleSidebar}
          aria-label="Open Saved Locations"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
          >
            <line x1="3" y1="12" x2="21" y2="12"></line>
            <line x1="3" y1="6" x2="21" y2="6"></line>
            <line x1="3" y1="18" x2="21" y2="18"></line>
          </svg>
        </button>
      </div>

      <div className="search-container" ref={containerRef}>
        <form onSubmit={handleSubmit} className="search-wrapper">
          <input
            type="text"
            id="search-input"
            placeholder="SEARCH CITY..."
            value={searchQuery}
            onChange={(e) => {
              const val = e.target.value;
              setSearchQuery(val);
              if (val.trim().length < 2) {
                setSuggestions([]);
              }
              setShowSuggestions(true);
            }}
            onFocus={() => setShowSuggestions(true)}
            autoComplete="off"
          />
          <button
            type="button"
            id="gps-btn"
            className="search-btn"
            onClick={onGPS}
            title="Use Current Location"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
            >
              <circle cx="12" cy="12" r="10"></circle>
              <circle cx="12" cy="12" r="3"></circle>
              <line x1="12" y1="1" x2="12" y2="4"></line>
              <line x1="12" y1="20" x2="12" y2="23"></line>
              <line x1="1" y1="12" x2="4" y2="12"></line>
              <line x1="20" y1="12" x2="23" y2="12"></line>
            </svg>
          </button>
          <button type="submit" className="search-btn-submit">
            GO
          </button>
        </form>

        {showSuggestions && suggestions.length > 0 && (
          <div className="suggestions-list">
            {suggestions.map((item) => (
              <div
                key={item.id}
                className="suggestion-item"
                onClick={() => handleSelectSuggestion(item)}
              >
                <span style={{ fontWeight: 900 }}>{item.name}</span>
                <span className="suggestion-country">
                  {item.admin1 ? `${item.admin1}, ` : ""}
                  {item.country}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="header-right">
        <div className="header-diagnostics">
          <span className="diag-item diag-sync">METEO: SYNCED</span>
        </div>
        <div className="header-gps-meta">
          <span className="header-gps-coords">
            LAT {lat?.toFixed(4)}° / LON {lon?.toFixed(4)}°
          </span>
          {timezoneName && (
            <span className="header-timezone">TZ: {timezoneName}</span>
          )}
        </div>
        <div className="time-widget" id="current-time">
          {localTime || "00:00:00"}
        </div>
      </div>
    </header>
  );
}
