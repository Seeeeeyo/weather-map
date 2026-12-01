/**
 * countries.js
 *
 * Reference coordinates (representative capitals / climate stations) for 60 countries
 * across all inhabited continents, plus an astronomical clearness-index estimator
 * for bright-sunshine days per year derived from WorldClim 2.1 solar radiation.
 */

import { queryAnnualProfile } from './data.js';

const DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const MID_MONTH_DOY = [15, 46, 74, 105, 135, 166, 196, 227, 258, 288, 319, 349];

export const COUNTRY_LOCATIONS = [
    // Europe
    { country: 'United Kingdom', city: 'London', region: 'Europe', lng: -0.13, lat: 51.51 },
    { country: 'France', city: 'Paris', region: 'Europe', lng: 2.35, lat: 48.86 },
    { country: 'Germany', city: 'Berlin', region: 'Europe', lng: 13.40, lat: 52.52 },
    { country: 'Spain', city: 'Madrid', region: 'Europe', lng: -3.70, lat: 40.42 },
    { country: 'Portugal', city: 'Lisbon', region: 'Europe', lng: -9.14, lat: 38.72 },
    { country: 'Italy', city: 'Rome', region: 'Europe', lng: 12.50, lat: 41.90 },
    { country: 'Greece', city: 'Athens', region: 'Europe', lng: 23.73, lat: 37.98 },
    { country: 'Netherlands', city: 'Amsterdam', region: 'Europe', lng: 4.90, lat: 52.37 },
    { country: 'Switzerland', city: 'Zurich', region: 'Europe', lng: 8.54, lat: 47.37 },
    { country: 'Sweden', city: 'Stockholm', region: 'Europe', lng: 18.07, lat: 59.33 },
    { country: 'Norway', city: 'Oslo', region: 'Europe', lng: 10.75, lat: 59.91 },
    { country: 'Iceland', city: 'Reykjavik', region: 'Europe', lng: -21.94, lat: 64.15 },
    { country: 'Poland', city: 'Warsaw', region: 'Europe', lng: 21.01, lat: 52.23 },
    { country: 'Turkey', city: 'Ankara', region: 'Europe', lng: 32.86, lat: 39.93 },

    // Africa & Middle East
    { country: 'Egypt', city: 'Cairo', region: 'Africa', lng: 31.24, lat: 30.04 },
    { country: 'Morocco', city: 'Marrakech', region: 'Africa', lng: -7.98, lat: 31.63 },
    { country: 'Algeria', city: 'Tamanrasset', region: 'Africa', lng: 5.52, lat: 22.79 },
    { country: 'Nigeria', city: 'Abuja', region: 'Africa', lng: 7.49, lat: 9.06 },
    { country: 'Kenya', city: 'Nairobi', region: 'Africa', lng: 36.82, lat: -1.29 },
    { country: 'Ethiopia', city: 'Addis Ababa', region: 'Africa', lng: 38.75, lat: 9.03 },
    { country: 'DR Congo', city: 'Kinshasa', region: 'Africa', lng: 15.27, lat: -4.44 },
    { country: 'South Africa', city: 'Johannesburg', region: 'Africa', lng: 28.05, lat: -26.20 },
    { country: 'Namibia', city: 'Windhoek', region: 'Africa', lng: 17.08, lat: -22.56 },
    { country: 'Saudi Arabia', city: 'Riyadh', region: 'Middle East', lng: 46.68, lat: 24.71 },
    { country: 'UAE', city: 'Dubai', region: 'Middle East', lng: 55.27, lat: 25.20 },
    { country: 'Israel', city: 'Jerusalem', region: 'Middle East', lng: 35.21, lat: 31.77 },

    // Asia
    { country: 'India', city: 'New Delhi', region: 'Asia', lng: 77.21, lat: 28.61 },
    { country: 'India (Meghalaya)', city: 'Cherrapunji', region: 'Asia', lng: 91.73, lat: 25.27 },
    { country: 'China', city: 'Beijing', region: 'Asia', lng: 116.41, lat: 39.90 },
    { country: 'Japan', city: 'Tokyo', region: 'Asia', lng: 139.69, lat: 35.69 },
    { country: 'South Korea', city: 'Seoul', region: 'Asia', lng: 126.98, lat: 37.57 },
    { country: 'Thailand', city: 'Bangkok', region: 'Asia', lng: 100.50, lat: 13.76 },
    { country: 'Vietnam', city: 'Ho Chi Minh City', region: 'Asia', lng: 106.63, lat: 10.82 },
    { country: 'Indonesia', city: 'Jakarta', region: 'Asia', lng: 106.85, lat: -6.21 },
    { country: 'Malaysia', city: 'Kuala Lumpur', region: 'Asia', lng: 101.69, lat: 3.14 },
    { country: 'Philippines', city: 'Manila', region: 'Asia', lng: 120.98, lat: 14.60 },
    { country: 'Pakistan', city: 'Islamabad', region: 'Asia', lng: 73.05, lat: 33.68 },
    { country: 'Kazakhstan', city: 'Astana', region: 'Asia', lng: 71.45, lat: 51.16 },
    { country: 'Russia', city: 'Moscow', region: 'Asia / Europe', lng: 37.62, lat: 55.76 },

    // Americas
    { country: 'United States (SW)', city: 'Phoenix', region: 'North America', lng: -112.07, lat: 33.45 },
    { country: 'United States (NE)', city: 'New York', region: 'North America', lng: -74.01, lat: 40.71 },
    { country: 'United States (NW)', city: 'Seattle', region: 'North America', lng: -122.33, lat: 47.61 },
    { country: 'Canada', city: 'Toronto', region: 'North America', lng: -79.38, lat: 43.65 },
    { country: 'Mexico', city: 'Mexico City', region: 'North America', lng: -99.13, lat: 19.43 },
    { country: 'Costa Rica', city: 'San Jose', region: 'Central America', lng: -84.09, lat: 9.93 },
    { country: 'Colombia', city: 'Bogota', region: 'South America', lng: -74.07, lat: 4.71 },
    { country: 'Brazil (Amazon)', city: 'Manaus', region: 'South America', lng: -60.02, lat: -3.12 },
    { country: 'Brazil (SE)', city: 'Sao Paulo', region: 'South America', lng: -46.63, lat: -23.55 },
    { country: 'Peru', city: 'Lima', region: 'South America', lng: -77.04, lat: -12.05 },
    { country: 'Chile', city: 'Santiago', region: 'South America', lng: -70.67, lat: -33.45 },
    { country: 'Argentina', city: 'Buenos Aires', region: 'South America', lng: -58.38, lat: -34.60 },

    // Oceania
    { country: 'Australia (SE)', city: 'Sydney', region: 'Oceania', lng: 151.21, lat: -33.87 },
    { country: 'Australia (Central)', city: 'Alice Springs', region: 'Oceania', lng: 133.88, lat: -23.70 },
    { country: 'New Zealand', city: 'Auckland', region: 'Oceania', lng: 174.76, lat: -36.85 },
];

/**
 * Compute astronomical extraterrestrial radiation Ra (kJ/m2/day) for latitude and month index (0..11).
 */
function extraterrestrialRadiationKj(latDeg, monthIdx) {
    const doy = MID_MONTH_DOY[monthIdx];
    const phi = (latDeg * Math.PI) / 180;
    const dr = 1 + 0.033 * Math.cos((2 * Math.PI * doy) / 365);
    const delta = 0.409 * Math.sin((2 * Math.PI * doy) / 365 - 1.39);
    const cosWs = Math.max(-1, Math.min(1, -Math.tan(phi) * Math.tan(delta)));
    const ws = Math.acos(cosWs);
    const raMj =
        ((24 * 60) / Math.PI) *
        0.082 *
        dr *
        (ws * Math.sin(phi) * Math.sin(delta) + Math.cos(phi) * Math.cos(delta) * Math.sin(ws));
    return Math.max(0, raMj * 1000);
}

/**
 * Estimate bright-sunshine days per year from 12-month WorldClim solar radiation
 * via the astronomical clearness index Kt = srad / Ra.
 */
export function estimateSunnyDaysPerYear(latDeg, monthlySrad) {
    let totalDays = 0;

    for (let m = 0; m < 12; m++) {
        const srad = monthlySrad[m];
        if (srad === null || srad === undefined) continue;

        const ra = extraterrestrialRadiationKj(latDeg, m);
        if (ra < 1500) {
            // Polar winter: minimal direct sun
            totalDays += DAYS_IN_MONTH[m] * 0.05;
            continue;
        }

        const kt = srad / ra;
        const sunFrac = Math.max(0.06, Math.min(0.94, (kt - 0.18) / 0.5));
        totalDays += DAYS_IN_MONTH[m] * sunFrac;
    }

    return Math.round(totalDays);
}

/**
 * Build climate rows for all countries from the loaded WorldClim binary grid.
 */
export function buildCountryClimateRows(activeMonth) {
    return COUNTRY_LOCATIONS.map((loc) => {
        const profile = queryAnnualProfile(loc.lng, loc.lat);
        if (!profile || profile.isOcean) {
            return {
                ...loc,
                sunnyDays: null,
                avgSolar: null,
                annualRain: null,
                wettestMonth: null,
                monthRain: null,
                monthSolar: null,
            };
        }

        const sunnyDays = estimateSunnyDaysPerYear(loc.lat, profile.solarRad);
        const wettestMonth = Math.max(...profile.rainfall.map((v) => v ?? 0));

        return {
            ...loc,
            sunnyDays,
            avgSolar: profile.avgSolarRad,
            annualRain: profile.annualRainfall,
            wettestMonth,
            monthRain: profile.rainfall[activeMonth - 1],
            monthSolar: profile.solarRad[activeMonth - 1],
        };
    }).filter((row) => row.annualRain !== null);
}
