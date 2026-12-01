/**
 * data.js
 *
 * Loads the pre-processed 0.5-degree WorldClim 2.1 binary grid (`climate_grid.bin`)
 * and provides fast, real-time coordinate lookups and 12-month annual profiles.
 */

const GRID_ROWS = 360;
const GRID_COLS = 720;
const CELLS_PER_SLICE = GRID_ROWS * GRID_COLS;
const NODATA = 65535;

let gridData = null;
let loadPromise = null;

export const CLIMATE_PRESETS = [
    { name: 'Manaus', region: 'Amazon Basin', lng: -60.02, lat: -3.12, zoom: 4.2 },
    { name: 'Cherrapunji', region: 'Meghalaya Monsoon', lng: 91.73, lat: 25.27, zoom: 4.5 },
    { name: 'Tamanrasset', region: 'Central Sahara', lng: 5.52, lat: 22.79, zoom: 4.2 },
    { name: 'Tokyo', region: 'East Asia', lng: 139.69, lat: 35.69, zoom: 4.5 },
    { name: 'Reykjavik', region: 'Subpolar Atlantic', lng: -21.94, lat: 64.15, zoom: 4.2 },
    { name: 'Sydney', region: 'Tasman Coast', lng: 151.21, lat: -33.87, zoom: 4.5 },
];

/**
 * Load the binary climate grid asynchronously.
 * Safe to call multiple times; returns the same promise.
 */
export function loadClimateGrid() {
    if (loadPromise) return loadPromise;

    loadPromise = fetch('data/processed/climate_grid.bin')
        .then((res) => {
            if (!res.ok) throw new Error(`HTTP ${res.status} loading climate_grid.bin`);
            return res.arrayBuffer();
        })
        .then((buf) => {
            gridData = new Uint16Array(buf);
            return gridData;
        })
        .catch((err) => {
            console.error('Failed to load climate grid:', err);
            loadPromise = null;
            return null;
        });

    return loadPromise;
}

export function isGridLoaded() {
    return gridData !== null;
}

function coordsToIndex(lng, lat) {
    // Wrap longitude to [-180, 180)
    const wrappedLng = ((((lng + 180) % 360) + 360) % 360) - 180;
    const clampedLat = Math.max(-89.99, Math.min(89.99, lat));

    const row = Math.min(GRID_ROWS - 1, Math.max(0, Math.floor((90 - clampedLat) * 2)));
    const col = Math.min(GRID_COLS - 1, Math.max(0, Math.floor((wrappedLng + 180) * 2)));
    return row * GRID_COLS + col;
}

/**
 * Query precipitation (mm) and solar radiation (kJ/m2/day) for a single month (1-12).
 */
export function queryPoint(lng, lat, month) {
    if (!gridData) return null;

    const cellIdx = coordsToIndex(lng, lat);
    const precOffset = (month - 1) * CELLS_PER_SLICE + cellIdx;
    const sradOffset = (12 + month - 1) * CELLS_PER_SLICE + cellIdx;

    const prec = gridData[precOffset];
    const srad = gridData[sradOffset];

    if (prec === NODATA && srad === NODATA) {
        return { isOcean: true, rainfall: null, solarRad: null };
    }

    return {
        isOcean: false,
        rainfall: prec === NODATA ? null : prec,
        solarRad: srad === NODATA ? null : srad,
    };
}

/**
 * Query full 12-month climate profile at [lng, lat].
 */
export function queryAnnualProfile(lng, lat) {
    if (!gridData) return null;

    const cellIdx = coordsToIndex(lng, lat);
    const rainfall = [];
    const solarRad = [];
    let validPrecCount = 0;
    let validSradCount = 0;
    let annualRainfall = 0;
    let solarSum = 0;

    for (let m = 0; m < 12; m++) {
        const p = gridData[m * CELLS_PER_SLICE + cellIdx];
        const s = gridData[(12 + m) * CELLS_PER_SLICE + cellIdx];

        if (p !== NODATA) {
            rainfall.push(p);
            annualRainfall += p;
            validPrecCount++;
        } else {
            rainfall.push(null);
        }

        if (s !== NODATA) {
            solarRad.push(s);
            solarSum += s;
            validSradCount++;
        } else {
            solarRad.push(null);
        }
    }

    if (validPrecCount === 0 && validSradCount === 0) {
        return { isOcean: true, rainfall, solarRad, annualRainfall: null, avgSolarRad: null };
    }

    return {
        isOcean: false,
        rainfall,
        solarRad,
        annualRainfall: validPrecCount > 0 ? annualRainfall : null,
        avgSolarRad: validSradCount > 0 ? Math.round(solarSum / validSradCount) : null,
    };
}
