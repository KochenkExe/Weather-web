import WeatherIcon from './WeatherIcon';

function getDayName(dateStr, isToday) {
    if (isToday) return 'TODAY';
    const parts = dateStr.split('-');
    if (parts.length < 3) return dateStr;
    const year = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10);
    const day = parseInt(parts[2], 10);
    const date = new Date(year, month - 1, day);
    return date.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
}

export default function DailyForecast({ dailyData }) {
    if (!dailyData || !dailyData.time) return null;

    const { time, weather_code, temperature_2m_max, temperature_2m_min } = dailyData;

    // Find week-wide absolute temperature limits for scaling the tracks
    const weekMin = Math.min(...temperature_2m_min);
    const weekMax = Math.max(...temperature_2m_max);
    const weekRange = weekMax - weekMin || 1;

    return (
        <div className="brutal-card span-all">
            <h2 className="section-title-technical">7-DAY OUTLOOK TELEMETRY</h2>
            <div className="daily-forecast-technical-list">
                {time.map((dateStr, index) => {
                    const isToday = index === 0;
                    const code = weather_code[index];
                    const maxTemp = temperature_2m_max[index];
                    const minTemp = temperature_2m_min[index];
                    const dayName = getDayName(dateStr, isToday);

                    // Track percentages
                    const leftPercent = ((minTemp - weekMin) / weekRange) * 100;
                    const widthPercent = ((maxTemp - minTemp) / weekRange) * 100;

                    return (
                        <div 
                            key={dateStr} 
                            className={`daily-technical-row ${isToday ? 'row-today' : ''}`}
                        >
                            {/* Day label */}
                            <span className="daily-row-day">{dayName}</span>
                            
                            {/* Weather condition code/desc */}
                            <div className="daily-row-icon-cell">
                                <div className="daily-row-icon">
                                    <WeatherIcon code={code} isDay={true} size="20px" />
                                </div>
                                <span className="daily-row-code-label">WMO {code.toString().padStart(2, '0')}</span>
                            </div>

                            {/* Min temperature */}
                            <span className="daily-row-temp-min">{Math.round(minTemp)}°C</span>

                            {/* Range Track Visualizer */}
                            <div className="daily-row-track-container">
                                <div className="daily-row-track-bg">
                                    <div 
                                        className="daily-row-track-bar"
                                        style={{ 
                                            left: `${leftPercent}%`, 
                                            width: `${widthPercent}%` 
                                        }}
                                    />
                                </div>
                            </div>

                            {/* Max temperature */}
                            <span className="daily-row-temp-max">{Math.round(maxTemp)}°C</span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
