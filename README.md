# How's the Weather?

A meteorological telemetry dashboard built with React and Vite. Inspired by professional weather station interfaces, the app delivers real-time weather data through a visually striking, data-rich UI complete with animated particle effects, interactive charts, and dynamic theming.

---

## Features

### Core Weather Data

- **Real-time conditions** — temperature, humidity, wind speed/direction, precipitation, and weather code via the [Open-Meteo API](https://open-meteo.com/)
- **Hourly forecast** — interactive 24-hour charts for temperature, precipitation probability, wind gusts, UV index, visibility, dew point, cloud cover, and soil metrics (powered by [Recharts](https://recharts.org/))
- **7-day daily forecast** — high/low temperatures and weather codes for the week ahead
- **Solar diurnal trajectory** — SVG arc showing sun position between sunrise and sunset with real-time tracking

### Telemetry Dashboard

- **Station-style readouts** — barometric pressure (with 3-hour trend), air density (ρ), dewpoint depression, elevation (MSL), and surface codes
- **Diagnostics console** — simulated satellite downlink frequency, signal strength, link status, and latency
- **Animated radar scope** — spinning sweep line with blinking blips

### Visual Design

- **Dynamic theme system** — background gradients shift based on time of day (day, night, sunrise, sunset) and weather condition (clear, cloudy, rain, storm, snow), producing 20 unique theme combinations
- **Particle effects** — canvas-based animated overlays: raindrops with splash physics, snowflakes with drift, wind streaks, and twinkling night stars — all responsive to real wind speed data
- **Meteocons icons** — unified weather icon set from [@meteocons/svg](https://github.com/basmilius/weather-icons) (fill style) mapped to WMO weather codes
- **Neubrutalist aesthetic** — monospaced typography (JetBrains Mono), technical labels, and a meteorological station visual language

### User Experience

- **Location search** — geocoding via [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api) with debounced autocomplete suggestions
- **GPS detection** — browser geolocation with reverse geocoding through [Nominatim](https://nominatim.openstreetmap.org/)
- **Bookmarked locations** — save/remove locations persisted in `localStorage` with a slide-out sidebar
- **Light & dark modes** — full CSS variable theming across all 20 weather/time combinations
- **Responsive layout** — adapts from desktop two-column grid to single-column on smaller screens

---

## Tech Stack

| Layer         | Technology                                                                                                                           |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Framework     | [React 19](https://react.dev/)                                                                                                       |
| Build Tool    | [Vite 8](https://vite.dev/)                                                                                                          |
| Charts        | [Recharts 3](https://recharts.org/)                                                                                                  |
| Weather Icons | [@meteocons/svg](https://github.com/basmilius/weather-icons) (fill)                                                                  |
| Styling       | Vanilla CSS with CSS custom properties                                                                                               |
| Fonts         | [JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono) (mono), [Outfit](https://fonts.google.com/specimen/Outfit) (sans) |
| Weather API   | [Open-Meteo](https://open-meteo.com/) (free, no API key required)                                                                    |
| Geocoding     | Open-Meteo Geocoding + OpenStreetMap Nominatim                                                                                       |

---

## Project Structure

```
How's the weather/
├── index.html                  # Entry HTML with Google Fonts preconnect
├── package.json                # Dependencies and scripts
├── vite.config.js              # Vite + React plugin configuration
├── eslint.config.js            # ESLint configuration
├── public/
│   ├── favicon.svg             # App favicon
│   └── icons.svg               # Shared SVG icon sprite
└── src/
    ├── main.jsx                # React DOM entry point
    ├── App.jsx                 # Root component — state, API calls, theming
    ├── index.css               # Complete design system (~1400 lines)
    ├── assets/
    │   └── hero.png            # Hero image asset
    └── components/
        ├── Header.jsx          # Search bar, GPS button, sidebar toggle, clock
        ├── HeroCard.jsx        # Primary station display — temp, icon, telemetry
        ├── MetricsGrid.jsx     # 2×3 metric cards + solar trajectory panel
        ├── HourlyForecast.jsx  # 24-hour interactive chart tabs (Recharts)
        ├── DailyForecast.jsx   # 7-day forecast list
        ├── WeatherIcon.jsx     # WMO code → Meteocons SVG mapper
        ├── ParticlesBackground.jsx  # Canvas particle engine (rain/snow/wind/stars)
        └── Sidebar.jsx         # Bookmarked locations slide-out panel
```

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or later
- npm (included with Node.js)

### Installation

```bash
# Clone or navigate to the project directory
cd "How's the weather"

# Install dependencies
npm install

# Start the development server
npm run dev
```

The app will be available at `http://localhost:5173` (default Vite port).

### Build for Production

```bash
npm run build
```

Output is written to the `dist/` directory as a static site.

### Preview Production Build

```bash
npm run preview
```

---

## API Usage

This project uses the **Open-Meteo API** which is free and requires no API key. The following endpoints are called:

| Endpoint                                 | Purpose                                      |
| ---------------------------------------- | -------------------------------------------- |
| `api.open-meteo.com/v1/forecast`         | Current conditions, hourly & daily forecasts |
| `geocoding-api.open-meteo.com/v1/search` | Location search autocomplete                 |
| `nominatim.openstreetmap.org/reverse`    | GPS reverse geocoding                        |

All data is fetched client-side with no backend required.

---

## Theme System

The app applies a CSS class to `<body>` in the format `theme-{period}-{condition}`:

| Period    | Conditions                                 |
| --------- | ------------------------------------------ |
| `day`     | `clear`, `cloudy`, `rain`, `storm`, `snow` |
| `night`   | `clear`, `cloudy`, `rain`, `storm`, `snow` |
| `sunrise` | `clear`, `cloudy`, `rain`, `storm`, `snow` |
| `sunset`  | `clear`, `cloudy`, `rain`, `storm`, `snow` |

Each theme adjusts background gradients, card backgrounds, text colors, accent colors, border colors, and SVG stroke colors through CSS custom properties.

---

## Credits

- Weather data by [Open-Meteo](https://open-meteo.com/)
- Weather icons by [Bas Milius (Meteocons)](https://github.com/basmilius/weather-icons)
- Geocoding by [OpenStreetMap Nominatim](https://nominatim.openstreetmap.org/)
- Fonts by [Google Fonts](https://fonts.google.com/)

---

## License

This project is private and not licensed for redistribution.
