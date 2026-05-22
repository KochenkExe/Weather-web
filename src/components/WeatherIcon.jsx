import clearDay from '@meteocons/svg/fill/clear-day.svg';
import clearNight from '@meteocons/svg/fill/clear-night.svg';
import partlyCloudyDay from '@meteocons/svg/fill/partly-cloudy-day.svg';
import partlyCloudyNight from '@meteocons/svg/fill/partly-cloudy-night.svg';
import overcast from '@meteocons/svg/fill/overcast.svg';
import fog from '@meteocons/svg/fill/fog.svg';
import drizzle from '@meteocons/svg/fill/drizzle.svg';
import rain from '@meteocons/svg/fill/rain.svg';
import snow from '@meteocons/svg/fill/snow.svg';
import thunderstormsDay from '@meteocons/svg/fill/thunderstorms-day.svg';
import thunderstormsNight from '@meteocons/svg/fill/thunderstorms-night.svg';
import thunderstorms from '@meteocons/svg/fill/thunderstorms.svg';

export default function WeatherIcon({ code, isDay, size = '100%' }) {
    let iconUrl = clearDay;

    // Map WMO Weather Codes to Meteocons SVG Files
    if (code === 0 || code === 1) {
        iconUrl = isDay ? clearDay : clearNight;
    } else if (code === 2) {
        iconUrl = isDay ? partlyCloudyDay : partlyCloudyNight;
    } else if (code === 3) {
        iconUrl = overcast;
    } else if (code === 45 || code === 48) {
        iconUrl = fog;
    } else if ([51, 53, 55, 56, 57].includes(code)) {
        iconUrl = drizzle;
    } else if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) {
        iconUrl = rain;
    } else if ([71, 73, 75, 77, 85, 86].includes(code)) {
        iconUrl = snow;
    } else if (code === 95) {
        iconUrl = isDay ? thunderstormsDay : thunderstormsNight;
    } else if ([96, 99].includes(code)) {
        iconUrl = thunderstorms;
    }

    return (
        <img 
            src={iconUrl} 
            alt={`Weather code ${code}`} 
            style={{ 
                width: size, 
                height: size, 
                display: 'block',
                margin: 'auto'
            }} 
        />
    );
}
