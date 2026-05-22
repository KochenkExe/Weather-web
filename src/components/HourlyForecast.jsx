import { useState, useMemo } from 'react';
import {
    ResponsiveContainer,
    ComposedChart,
    Line,
    Bar,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip
} from 'recharts';

function formatHourlyTime(timeStr) {
    if (!timeStr) return '';
    const parts = timeStr.split('T');
    if (parts.length < 2) return timeStr;
    return parts[1]; // 24h format
}

const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
        const data = payload[0].payload;
        return (
            <div className="telemetry-tooltip-overlay-recharts">
                <div className="tooltip-row"><span className="tooltip-lbl">TIME:</span> <span className="tooltip-val">{data.time}</span></div>
                <div className="tooltip-row"><span className="tooltip-lbl">TEMP:</span> <span className="tooltip-val">{data.temp.toFixed(1)}°C</span></div>
                <div className="tooltip-row"><span className="tooltip-lbl">PRECIP CHANCE:</span> <span className="tooltip-val">{data.precip}%</span></div>
                <div className="tooltip-row"><span className="tooltip-lbl">WIND:</span> <span className="tooltip-val">{data.wind.toFixed(1)} km/h</span></div>
                <div className="tooltip-row"><span className="tooltip-lbl">GUSTS:</span> <span className="tooltip-val">{data.gust.toFixed(1)} km/h</span></div>
            </div>
        );
    }
    return null;
};

export default function HourlyForecast({ hourlyData, currentUtcTime }) {
    const [activeTab, setActiveTab] = useState('temp'); // 'temp', 'precip', 'wind'

    // Find the starting index matching the current time
    const startIndex = useMemo(() => {
        if (!hourlyData || !hourlyData.time || !currentUtcTime) return 0;
        const targetTimeStr = currentUtcTime.slice(0, 13) + ':00';
        const foundIndex = hourlyData.time.indexOf(targetTimeStr);
        return foundIndex !== -1 ? foundIndex : 0;
    }, [hourlyData, currentUtcTime]);

    // Slice the next 24 hours of data
    const slice24 = useMemo(() => {
        if (!hourlyData || !hourlyData.time) {
            return {
                times: [],
                temps: [],
                precips: [],
                winds: [],
                gusts: [],
                weatherCodes: []
            };
        }
        const endIdx = startIndex + 24;
        return {
            times: hourlyData.time.slice(startIndex, endIdx),
            temps: hourlyData.temperature_2m.slice(startIndex, endIdx),
            precips: hourlyData.precipitation_probability ? hourlyData.precipitation_probability.slice(startIndex, endIdx) : Array(24).fill(0),
            winds: hourlyData.wind_speed_10m ? hourlyData.wind_speed_10m.slice(startIndex, endIdx) : Array(24).fill(0),
            gusts: hourlyData.wind_gusts_10m ? hourlyData.wind_gusts_10m.slice(startIndex, endIdx) : Array(24).fill(0),
            weatherCodes: hourlyData.weather_code.slice(startIndex, endIdx)
        };
    }, [hourlyData, startIndex]);

    // Format data for Recharts
    const chartData = useMemo(() => {
        const { times, temps, precips, winds, gusts } = slice24;
        if (!times || times.length === 0) return [];
        return times.map((t, idx) => ({
            time: formatHourlyTime(t),
            temp: temps[idx],
            precip: precips[idx],
            wind: winds[idx],
            gust: gusts[idx]
        }));
    }, [slice24]);

    if (!hourlyData || !hourlyData.time) return null;

    return (
        <div className="brutal-card span-all" style={{ position: 'relative' }}>
            <div className="hourly-forecast-header">
                <h2>24-HOUR TELEMETRY FORECAST</h2>
                <div className="telemetry-tabs">
                    <button 
                        className={`telemetry-tab-btn ${activeTab === 'temp' ? 'active' : ''}`}
                        onClick={() => setActiveTab('temp')}
                    >
                        [01] TEMPERATURE
                    </button>
                    <button 
                        className={`telemetry-tab-btn ${activeTab === 'precip' ? 'active' : ''}`}
                        onClick={() => setActiveTab('precip')}
                    >
                        [02] PRECIPITATION PROB
                    </button>
                    <button 
                        className={`telemetry-tab-btn ${activeTab === 'wind' ? 'active' : ''}`}
                        onClick={() => setActiveTab('wind')}
                    >
                        [03] WIND SPEED / GUSTS
                    </button>
                </div>
            </div>

            <div className="telemetry-chart-viewport" style={{ height: 220, width: '100%' }}>
                <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={chartData} margin={{ top: 20, right: 10, left: -20, bottom: 0 }}>
                        <defs>
                            <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="var(--color-accent-teal, #8aaec3)" stopOpacity={0.4}/>
                                <stop offset="95%" stopColor="var(--color-accent-teal, #8aaec3)" stopOpacity={0}/>
                            </linearGradient>
                            <linearGradient id="precipGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="var(--color-accent-teal, #8aaec3)" stopOpacity={0.8}/>
                                <stop offset="95%" stopColor="var(--color-accent-teal, #8aaec3)" stopOpacity={0.2}/>
                            </linearGradient>
                            <linearGradient id="windGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="var(--color-accent-teal, #8aaec3)" stopOpacity={0.3}/>
                                <stop offset="95%" stopColor="var(--color-accent-teal, #8aaec3)" stopOpacity={0}/>
                            </linearGradient>
                        </defs>

                        <CartesianGrid strokeDasharray="3 3" stroke="var(--color-grid-line, #3a4e69)" vertical={false} />

                        <XAxis 
                            dataKey="time" 
                            stroke="var(--color-slate-blue)" 
                            tick={{ fontFamily: 'monospace', fontSize: 10, fill: 'var(--color-slate-blue)' }} 
                            tickLine={{ stroke: 'var(--color-grid-line, #3a4e69)' }}
                            interval={2}
                        />

                        {activeTab === 'temp' && (
                            <YAxis 
                                domain={['auto', 'auto']} 
                                stroke="var(--color-slate-blue)" 
                                tick={{ fontFamily: 'monospace', fontSize: 10, fill: 'var(--color-slate-blue)' }}
                                tickFormatter={(v) => `${v.toFixed(0)}°`}
                                tickLine={false}
                                axisLine={false}
                            />
                        )}

                        {activeTab === 'precip' && (
                            <YAxis 
                                domain={[0, 100]} 
                                stroke="var(--color-slate-blue)" 
                                tick={{ fontFamily: 'monospace', fontSize: 10, fill: 'var(--color-slate-blue)' }}
                                tickFormatter={(v) => `${v}%`}
                                tickLine={false}
                                axisLine={false}
                            />
                        )}

                        {activeTab === 'wind' && (
                            <YAxis 
                                stroke="var(--color-slate-blue)" 
                                tick={{ fontFamily: 'monospace', fontSize: 10, fill: 'var(--color-slate-blue)' }}
                                tickFormatter={(v) => `${v.toFixed(0)}`}
                                tickLine={false}
                                axisLine={false}
                            />
                        )}

                        <Tooltip 
                            content={<CustomTooltip />} 
                            cursor={{ stroke: 'var(--color-accent-teal)', strokeWidth: 1, strokeDasharray: '2 2' }}
                            allowEscapeViewBox={{ x: false, y: true }}
                        />

                        {activeTab === 'temp' && (
                            <Area 
                                type="monotone" 
                                dataKey="temp" 
                                stroke="var(--color-accent-teal, #8aaec3)" 
                                strokeWidth={2} 
                                fill="url(#tempGradient)" 
                                activeDot={{ r: 5, strokeWidth: 1.5, fill: "var(--color-card-bg)" }} 
                                dot={{ r: 2, fill: "var(--color-accent-teal)" }} 
                            />
                        )}

                        {activeTab === 'precip' && (
                            <Bar 
                                dataKey="precip" 
                                fill="url(#precipGradient)" 
                                stroke="var(--color-accent-teal, #8aaec3)" 
                                strokeWidth={1}
                                activeBar={{ fill: 'var(--color-accent-teal)' }}
                            />
                        )}

                        {activeTab === 'wind' && (
                            <>
                                <Area 
                                    type="monotone" 
                                    dataKey="wind" 
                                    stroke="var(--color-accent-teal, #8aaec3)" 
                                    strokeWidth={2} 
                                    fill="url(#windGradient)" 
                                    activeDot={{ r: 5, strokeWidth: 1.5, fill: "var(--color-card-bg)" }} 
                                    dot={{ r: 2, fill: "var(--color-accent-teal)" }}
                                />
                                <Line 
                                    type="monotone" 
                                    dataKey="gust" 
                                    stroke="var(--color-accent-orange, #d77e69)" 
                                    strokeWidth={1.5} 
                                    strokeDasharray="3 3" 
                                    dot={{ r: 1.5, fill: "var(--color-accent-orange)" }}
                                    activeDot={{ r: 4 }}
                                />
                            </>
                        )}
                    </ComposedChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}
