/**
 * countries.js
 *
 * Reference coordinates (capitals and major climate stations) for 180+ countries
 * and regions worldwide, plus an astronomical clearness-index estimator for
 * bright-sunshine days per year derived from WorldClim 2.1 solar radiation.
 */

import { queryAnnualProfile } from './data.js';

const DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const MID_MONTH_DOY = [15, 46, 74, 105, 135, 166, 196, 227, 258, 288, 319, 349];

export const COUNTRY_LOCATIONS = [
    // Europe
    { country: 'Albania', city: 'Tirana', region: 'Europe', lng: 19.82, lat: 41.33 },
    { country: 'Austria', city: 'Vienna', region: 'Europe', lng: 16.37, lat: 48.21 },
    { country: 'Belarus', city: 'Minsk', region: 'Europe', lng: 27.56, lat: 53.90 },
    { country: 'Belgium', city: 'Brussels', region: 'Europe', lng: 4.35, lat: 50.85 },
    { country: 'Bosnia & Herzegovina', city: 'Sarajevo', region: 'Europe', lng: 18.41, lat: 43.86 },
    { country: 'Bulgaria', city: 'Sofia', region: 'Europe', lng: 23.32, lat: 42.70 },
    { country: 'Croatia', city: 'Zagreb', region: 'Europe', lng: 15.98, lat: 45.81 },
    { country: 'Cyprus', city: 'Nicosia', region: 'Europe', lng: 33.38, lat: 35.19 },
    { country: 'Czechia', city: 'Prague', region: 'Europe', lng: 14.44, lat: 50.08 },
    { country: 'Denmark', city: 'Copenhagen', region: 'Europe', lng: 12.57, lat: 55.68 },
    { country: 'Estonia', city: 'Tallinn', region: 'Europe', lng: 24.75, lat: 59.44 },
    { country: 'Finland', city: 'Helsinki', region: 'Europe', lng: 24.94, lat: 60.17 },
    { country: 'France', city: 'Paris', region: 'Europe', lng: 2.35, lat: 48.86 },
    { country: 'France (South)', city: 'Marseille', region: 'Europe', lng: 5.37, lat: 43.30 },
    { country: 'Germany', city: 'Berlin', region: 'Europe', lng: 13.40, lat: 52.52 },
    { country: 'Germany (South)', city: 'Munich', region: 'Europe', lng: 11.58, lat: 48.14 },
    { country: 'Greece', city: 'Athens', region: 'Europe', lng: 23.73, lat: 37.98 },
    { country: 'Hungary', city: 'Budapest', region: 'Europe', lng: 19.04, lat: 47.50 },
    { country: 'Iceland', city: 'Reykjavik', region: 'Europe', lng: -21.94, lat: 64.15 },
    { country: 'Ireland', city: 'Dublin', region: 'Europe', lng: -6.26, lat: 53.35 },
    { country: 'Italy', city: 'Rome', region: 'Europe', lng: 12.50, lat: 41.90 },
    { country: 'Italy (North)', city: 'Milan', region: 'Europe', lng: 9.19, lat: 45.46 },
    { country: 'Latvia', city: 'Riga', region: 'Europe', lng: 24.11, lat: 56.95 },
    { country: 'Lithuania', city: 'Vilnius', region: 'Europe', lng: 25.28, lat: 54.69 },
    { country: 'Luxembourg', city: 'Luxembourg', region: 'Europe', lng: 6.13, lat: 49.61 },
    { country: 'Moldova', city: 'Chisinau', region: 'Europe', lng: 28.86, lat: 47.01 },
    { country: 'Montenegro', city: 'Podgorica', region: 'Europe', lng: 19.26, lat: 42.44 },
    { country: 'Netherlands', city: 'Amsterdam', region: 'Europe', lng: 4.90, lat: 52.37 },
    { country: 'North Macedonia', city: 'Skopje', region: 'Europe', lng: 21.43, lat: 42.00 },
    { country: 'Norway', city: 'Oslo', region: 'Europe', lng: 10.75, lat: 59.91 },
    { country: 'Norway (North)', city: 'Tromso', region: 'Europe', lng: 18.96, lat: 69.65 },
    { country: 'Poland', city: 'Warsaw', region: 'Europe', lng: 21.01, lat: 52.23 },
    { country: 'Portugal', city: 'Lisbon', region: 'Europe', lng: -9.14, lat: 38.72 },
    { country: 'Romania', city: 'Bucharest', region: 'Europe', lng: 26.10, lat: 44.43 },
    { country: 'Serbia', city: 'Belgrade', region: 'Europe', lng: 20.45, lat: 44.79 },
    { country: 'Slovakia', city: 'Bratislava', region: 'Europe', lng: 17.11, lat: 48.15 },
    { country: 'Slovenia', city: 'Ljubljana', region: 'Europe', lng: 14.51, lat: 46.06 },
    { country: 'Spain', city: 'Madrid', region: 'Europe', lng: -3.70, lat: 40.42 },
    { country: 'Spain (South)', city: 'Seville', region: 'Europe', lng: -5.98, lat: 37.39 },
    { country: 'Sweden', city: 'Stockholm', region: 'Europe', lng: 18.07, lat: 59.33 },
    { country: 'Switzerland', city: 'Zurich', region: 'Europe', lng: 8.54, lat: 47.37 },
    { country: 'Turkey', city: 'Ankara', region: 'Europe', lng: 32.86, lat: 39.93 },
    { country: 'Turkey (West)', city: 'Istanbul', region: 'Europe', lng: 28.98, lat: 41.01 },
    { country: 'Ukraine', city: 'Kyiv', region: 'Europe', lng: 30.52, lat: 50.45 },
    { country: 'United Kingdom', city: 'London', region: 'Europe', lng: -0.13, lat: 51.51 },
    { country: 'United Kingdom (North)', city: 'Edinburgh', region: 'Europe', lng: -3.19, lat: 55.95 },

    // Africa
    { country: 'Algeria', city: 'Algiers', region: 'Africa', lng: 3.06, lat: 36.75 },
    { country: 'Algeria (Sahara)', city: 'Tamanrasset', region: 'Africa', lng: 5.52, lat: 22.79 },
    { country: 'Angola', city: 'Luanda', region: 'Africa', lng: 13.23, lat: -8.84 },
    { country: 'Benin', city: 'Porto-Novo', region: 'Africa', lng: 2.63, lat: 6.50 },
    { country: 'Botswana', city: 'Gaborone', region: 'Africa', lng: 25.91, lat: -24.63 },
    { country: 'Burkina Faso', city: 'Ouagadougou', region: 'Africa', lng: -1.52, lat: 12.37 },
    { country: 'Burundi', city: 'Gitega', region: 'Africa', lng: 29.93, lat: -3.43 },
    { country: 'Cameroon', city: 'Yaounde', region: 'Africa', lng: 11.52, lat: 3.87 },
    { country: 'Central African Republic', city: 'Bangui', region: 'Africa', lng: 18.56, lat: 4.39 },
    { country: 'Chad', city: 'N\'Djamena', region: 'Africa', lng: 15.05, lat: 12.13 },
    { country: 'Congo', city: 'Brazzaville', region: 'Africa', lng: 15.28, lat: -4.27 },
    { country: 'DR Congo', city: 'Kinshasa', region: 'Africa', lng: 15.27, lat: -4.44 },
    { country: 'Cote d\'Ivoire', city: 'Yamoussoukro', region: 'Africa', lng: -5.28, lat: 6.82 },
    { country: 'Djibouti', city: 'Djibouti', region: 'Africa', lng: 43.15, lat: 11.59 },
    { country: 'Egypt', city: 'Cairo', region: 'Africa', lng: 31.24, lat: 30.04 },
    { country: 'Egypt (South)', city: 'Aswan', region: 'Africa', lng: 32.90, lat: 24.09 },
    { country: 'Eritrea', city: 'Asmara', region: 'Africa', lng: 38.93, lat: 15.32 },
    { country: 'Ethiopia', city: 'Addis Ababa', region: 'Africa', lng: 38.75, lat: 9.03 },
    { country: 'Gabon', city: 'Libreville', region: 'Africa', lng: 9.45, lat: 0.42 },
    { country: 'Ghana', city: 'Accra', region: 'Africa', lng: -0.19, lat: 5.60 },
    { country: 'Guinea', city: 'Conakry', region: 'Africa', lng: -13.68, lat: 9.54 },
    { country: 'Kenya', city: 'Nairobi', region: 'Africa', lng: 36.82, lat: -1.29 },
    { country: 'Liberia', city: 'Monrovia', region: 'Africa', lng: -10.80, lat: 6.31 },
    { country: 'Libya', city: 'Tripoli', region: 'Africa', lng: 13.19, lat: 32.89 },
    { country: 'Madagascar', city: 'Antananarivo', region: 'Africa', lng: 47.51, lat: -18.88 },
    { country: 'Malawi', city: 'Lilongwe', region: 'Africa', lng: 33.79, lat: -13.97 },
    { country: 'Mali', city: 'Bamako', region: 'Africa', lng: -8.00, lat: 12.64 },
    { country: 'Mauritania', city: 'Nouakchott', region: 'Africa', lng: -15.96, lat: 18.09 },
    { country: 'Morocco', city: 'Marrakech', region: 'Africa', lng: -7.98, lat: 31.63 },
    { country: 'Mozambique', city: 'Maputo', region: 'Africa', lng: 32.58, lat: -25.97 },
    { country: 'Namibia', city: 'Windhoek', region: 'Africa', lng: 17.08, lat: -22.56 },
    { country: 'Niger', city: 'Niamey', region: 'Africa', lng: 2.13, lat: 13.51 },
    { country: 'Nigeria', city: 'Abuja', region: 'Africa', lng: 7.49, lat: 9.06 },
    { country: 'Rwanda', city: 'Kigali', region: 'Africa', lng: 30.06, lat: -1.94 },
    { country: 'Senegal', city: 'Dakar', region: 'Africa', lng: -17.44, lat: 14.72 },
    { country: 'Sierra Leone', city: 'Freetown', region: 'Africa', lng: -13.23, lat: 8.47 },
    { country: 'Somalia', city: 'Mogadishu', region: 'Africa', lng: 45.32, lat: 2.05 },
    { country: 'South Africa', city: 'Johannesburg', region: 'Africa', lng: 28.05, lat: -26.20 },
    { country: 'South Africa (Cape)', city: 'Cape Town', region: 'Africa', lng: 18.42, lat: -33.92 },
    { country: 'South Sudan', city: 'Juba', region: 'Africa', lng: 31.58, lat: 4.85 },
    { country: 'Sudan', city: 'Khartoum', region: 'Africa', lng: 32.56, lat: 15.50 },
    { country: 'Tanzania', city: 'Dodoma', region: 'Africa', lng: 35.75, lat: -6.16 },
    { country: 'Togo', city: 'Lome', region: 'Africa', lng: 1.22, lat: 6.13 },
    { country: 'Tunisia', city: 'Tunis', region: 'Africa', lng: 10.18, lat: 36.81 },
    { country: 'Uganda', city: 'Kampala', region: 'Africa', lng: 32.58, lat: 0.35 },
    { country: 'Zambia', city: 'Lusaka', region: 'Africa', lng: 28.32, lat: -15.39 },
    { country: 'Zimbabwe', city: 'Harare', region: 'Africa', lng: 31.05, lat: -17.83 },

    // Middle East
    { country: 'Iraq', city: 'Baghdad', region: 'Middle East', lng: 44.37, lat: 33.31 },
    { country: 'Iran', city: 'Tehran', region: 'Middle East', lng: 51.39, lat: 35.69 },
    { country: 'Israel', city: 'Jerusalem', region: 'Middle East', lng: 35.21, lat: 31.77 },
    { country: 'Jordan', city: 'Amman', region: 'Middle East', lng: 35.93, lat: 31.95 },
    { country: 'Kuwait', city: 'Kuwait City', region: 'Middle East', lng: 47.98, lat: 29.38 },
    { country: 'Lebanon', city: 'Beirut', region: 'Middle East', lng: 35.50, lat: 33.89 },
    { country: 'Oman', city: 'Muscat', region: 'Middle East', lng: 58.38, lat: 23.59 },
    { country: 'Qatar', city: 'Doha', region: 'Middle East', lng: 51.53, lat: 25.29 },
    { country: 'Saudi Arabia', city: 'Riyadh', region: 'Middle East', lng: 46.68, lat: 24.71 },
    { country: 'Syria', city: 'Damascus', region: 'Middle East', lng: 36.28, lat: 33.51 },
    { country: 'UAE', city: 'Dubai', region: 'Middle East', lng: 55.27, lat: 25.20 },
    { country: 'Yemen', city: 'Sanaa', region: 'Middle East', lng: 44.21, lat: 15.37 },

    // Asia
    { country: 'Afghanistan', city: 'Kabul', region: 'Asia', lng: 69.21, lat: 34.56 },
    { country: 'Armenia', city: 'Yerevan', region: 'Asia', lng: 44.51, lat: 40.18 },
    { country: 'Azerbaijan', city: 'Baku', region: 'Asia', lng: 49.87, lat: 40.41 },
    { country: 'Bangladesh', city: 'Dhaka', region: 'Asia', lng: 90.41, lat: 23.81 },
    { country: 'Bhutan', city: 'Thimphu', region: 'Asia', lng: 89.64, lat: 27.47 },
    { country: 'Cambodia', city: 'Phnom Penh', region: 'Asia', lng: 104.92, lat: 11.56 },
    { country: 'China (North)', city: 'Beijing', region: 'Asia', lng: 116.41, lat: 39.90 },
    { country: 'China (East)', city: 'Shanghai', region: 'Asia', lng: 121.47, lat: 31.23 },
    { country: 'China (West)', city: 'Lhasa', region: 'Asia', lng: 91.11, lat: 29.65 },
    { country: 'China (South)', city: 'Guangzhou', region: 'Asia', lng: 113.26, lat: 23.13 },
    { country: 'Georgia', city: 'Tbilisi', region: 'Asia', lng: 44.83, lat: 41.72 },
    { country: 'India (North)', city: 'New Delhi', region: 'Asia', lng: 77.21, lat: 28.61 },
    { country: 'India (West)', city: 'Mumbai', region: 'Asia', lng: 72.88, lat: 19.08 },
    { country: 'India (Meghalaya)', city: 'Cherrapunji', region: 'Asia', lng: 91.73, lat: 25.27 },
    { country: 'India (South)', city: 'Bengaluru', region: 'Asia', lng: 77.59, lat: 12.97 },
    { country: 'Indonesia', city: 'Jakarta', region: 'Asia', lng: 106.85, lat: -6.21 },
    { country: 'Japan', city: 'Tokyo', region: 'Asia', lng: 139.69, lat: 35.69 },
    { country: 'Japan (North)', city: 'Sapporo', region: 'Asia', lng: 141.35, lat: 43.06 },
    { country: 'Kazakhstan', city: 'Astana', region: 'Asia', lng: 71.45, lat: 51.16 },
    { country: 'Kyrgyzstan', city: 'Bishkek', region: 'Asia', lng: 74.57, lat: 42.87 },
    { country: 'Laos', city: 'Vientiane', region: 'Asia', lng: 102.63, lat: 17.97 },
    { country: 'Malaysia', city: 'Kuala Lumpur', region: 'Asia', lng: 101.69, lat: 3.14 },
    { country: 'Mongolia', city: 'Ulaanbaatar', region: 'Asia', lng: 106.91, lat: 47.92 },
    { country: 'Myanmar', city: 'Yangon', region: 'Asia', lng: 96.17, lat: 16.87 },
    { country: 'Nepal', city: 'Kathmandu', region: 'Asia', lng: 85.32, lat: 27.72 },
    { country: 'Pakistan', city: 'Islamabad', region: 'Asia', lng: 73.05, lat: 33.68 },
    { country: 'Pakistan (South)', city: 'Karachi', region: 'Asia', lng: 67.01, lat: 24.86 },
    { country: 'Philippines', city: 'Manila', region: 'Asia', lng: 120.98, lat: 14.60 },
    { country: 'Russia (West)', city: 'Moscow', region: 'Asia / Europe', lng: 37.62, lat: 55.76 },
    { country: 'Russia (Siberia)', city: 'Novosibirsk', region: 'Asia', lng: 82.93, lat: 55.01 },
    { country: 'Russia (Far East)', city: 'Vladivostok', region: 'Asia', lng: 131.89, lat: 43.12 },
    { country: 'South Korea', city: 'Seoul', region: 'Asia', lng: 126.98, lat: 37.57 },
    { country: 'Sri Lanka', city: 'Colombo', region: 'Asia', lng: 79.86, lat: 6.93 },
    { country: 'Taiwan', city: 'Taipei', region: 'Asia', lng: 121.57, lat: 25.03 },
    { country: 'Tajikistan', city: 'Dushanbe', region: 'Asia', lng: 68.79, lat: 38.56 },
    { country: 'Thailand', city: 'Bangkok', region: 'Asia', lng: 100.50, lat: 13.76 },
    { country: 'Thailand (North)', city: 'Chiang Mai', region: 'Asia', lng: 98.99, lat: 18.79 },
    { country: 'Turkmenistan', city: 'Ashgabat', region: 'Asia', lng: 58.38, lat: 37.96 },
    { country: 'Uzbekistan', city: 'Tashkent', region: 'Asia', lng: 69.24, lat: 41.30 },
    { country: 'Vietnam (North)', city: 'Hanoi', region: 'Asia', lng: 105.83, lat: 21.03 },
    { country: 'Vietnam (South)', city: 'Ho Chi Minh City', region: 'Asia', lng: 106.63, lat: 10.82 },

    // North & Central America
    { country: 'Belize', city: 'Belmopan', region: 'Central America', lng: -88.77, lat: 17.25 },
    { country: 'Canada (East)', city: 'Toronto', region: 'North America', lng: -79.38, lat: 43.65 },
    { country: 'Canada (West)', city: 'Vancouver', region: 'North America', lng: -123.12, lat: 49.28 },
    { country: 'Canada (Prairies)', city: 'Calgary', region: 'North America', lng: -114.07, lat: 51.04 },
    { country: 'Canada (Quebec)', city: 'Montreal', region: 'North America', lng: -73.57, lat: 45.50 },
    { country: 'Costa Rica', city: 'San Jose', region: 'Central America', lng: -84.09, lat: 9.93 },
    { country: 'Cuba', city: 'Havana', region: 'Caribbean', lng: -82.37, lat: 23.11 },
    { country: 'Dominican Republic', city: 'Santo Domingo', region: 'Caribbean', lng: -69.93, lat: 18.49 },
    { country: 'El Salvador', city: 'San Salvador', region: 'Central America', lng: -89.22, lat: 13.69 },
    { country: 'Guatemala', city: 'Guatemala City', region: 'Central America', lng: -90.51, lat: 14.63 },
    { country: 'Haiti', city: 'Port-au-Prince', region: 'Caribbean', lng: -72.31, lat: 18.59 },
    { country: 'Honduras', city: 'Tegucigalpa', region: 'Central America', lng: -87.21, lat: 14.07 },
    { country: 'Jamaica', city: 'Kingston', region: 'Caribbean', lng: -76.79, lat: 18.00 },
    { country: 'Mexico', city: 'Mexico City', region: 'North America', lng: -99.13, lat: 19.43 },
    { country: 'Mexico (North)', city: 'Monterrey', region: 'North America', lng: -100.32, lat: 25.69 },
    { country: 'Nicaragua', city: 'Managua', region: 'Central America', lng: -86.25, lat: 12.11 },
    { country: 'Panama', city: 'Panama City', region: 'Central America', lng: -79.52, lat: 8.98 },
    { country: 'United States (SW)', city: 'Phoenix', region: 'North America', lng: -112.07, lat: 33.45 },
    { country: 'United States (West)', city: 'Los Angeles', region: 'North America', lng: -118.24, lat: 34.05 },
    { country: 'United States (NW)', city: 'Seattle', region: 'North America', lng: -122.33, lat: 47.61 },
    { country: 'United States (Mountain)', city: 'Denver', region: 'North America', lng: -104.99, lat: 39.74 },
    { country: 'United States (Midwest)', city: 'Chicago', region: 'North America', lng: -87.63, lat: 41.88 },
    { country: 'United States (NE)', city: 'New York', region: 'North America', lng: -74.01, lat: 40.71 },
    { country: 'United States (SE)', city: 'Miami', region: 'North America', lng: -80.19, lat: 25.76 },
    { country: 'United States (Alaska)', city: 'Anchorage', region: 'North America', lng: -149.90, lat: 61.22 },

    // South America
    { country: 'Argentina', city: 'Buenos Aires', region: 'South America', lng: -58.38, lat: -34.60 },
    { country: 'Argentina (Patagonia)', city: 'Ushuaia', region: 'South America', lng: -68.30, lat: -54.80 },
    { country: 'Bolivia', city: 'La Paz', region: 'South America', lng: -68.12, lat: -16.49 },
    { country: 'Brazil (Amazon)', city: 'Manaus', region: 'South America', lng: -60.02, lat: -3.12 },
    { country: 'Brazil (SE)', city: 'Sao Paulo', region: 'South America', lng: -46.63, lat: -23.55 },
    { country: 'Brazil (NE)', city: 'Fortaleza', region: 'South America', lng: -38.54, lat: -3.72 },
    { country: 'Chile', city: 'Santiago', region: 'South America', lng: -70.67, lat: -33.45 },
    { country: 'Chile (Atacama)', city: 'Antofagasta', region: 'South America', lng: -70.40, lat: -23.65 },
    { country: 'Colombia', city: 'Bogota', region: 'South America', lng: -74.07, lat: 4.71 },
    { country: 'Ecuador', city: 'Quito', region: 'South America', lng: -78.47, lat: -0.18 },
    { country: 'Guyana', city: 'Georgetown', region: 'South America', lng: -58.16, lat: 6.80 },
    { country: 'Paraguay', city: 'Asuncion', region: 'South America', lng: -57.58, lat: -25.26 },
    { country: 'Peru', city: 'Lima', region: 'South America', lng: -77.04, lat: -12.05 },
    { country: 'Peru (Andes)', city: 'Cusco', region: 'South America', lng: -71.97, lat: -13.53 },
    { country: 'Suriname', city: 'Paramaribo', region: 'South America', lng: -55.20, lat: 5.85 },
    { country: 'Uruguay', city: 'Montevideo', region: 'South America', lng: -56.16, lat: -34.90 },
    { country: 'Venezuela', city: 'Caracas', region: 'South America', lng: -66.90, lat: 10.48 },

    // Oceania
    { country: 'Australia (SE)', city: 'Sydney', region: 'Oceania', lng: 151.21, lat: -33.87 },
    { country: 'Australia (South)', city: 'Melbourne', region: 'Oceania', lng: 144.96, lat: -37.81 },
    { country: 'Australia (West)', city: 'Perth', region: 'Oceania', lng: 115.86, lat: -31.95 },
    { country: 'Australia (North)', city: 'Darwin', region: 'Oceania', lng: 130.84, lat: -12.46 },
    { country: 'Australia (Central)', city: 'Alice Springs', region: 'Oceania', lng: 133.88, lat: -23.70 },
    { country: 'New Zealand', city: 'Auckland', region: 'Oceania', lng: 174.76, lat: -36.85 },
    { country: 'New Zealand (South)', city: 'Christchurch', region: 'Oceania', lng: 172.64, lat: -43.53 },
    { country: 'Papua New Guinea', city: 'Port Moresby', region: 'Oceania', lng: 147.18, lat: -9.44 },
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
