/**
 * map.js
 *
 * Handles MapLibre GL JS initialization, 3D globe / 2D mercator projection,
 * and smooth camera navigation (no API token required).
 */

const BASEMAP_STYLE = 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json';

const INITIAL_VIEW = {
    center: [12, 20],
    zoom: 1.65,
    pitch: 0,
    bearing: 0,
};

let spinEnabled = false;
let userInteracting = false;
let spinRafId = null;

/**
 * Initialize the MapLibre map with 3D globe projection.
 * @returns {maplibregl.Map}
 */
export function initMap() {
    const map = new maplibregl.Map({
        container: 'map',
        style: BASEMAP_STYLE,
        center: INITIAL_VIEW.center,
        zoom: INITIAL_VIEW.zoom,
        pitch: INITIAL_VIEW.pitch,
        bearing: INITIAL_VIEW.bearing,
        antialias: true,
        maxZoom: 8,
        minZoom: 1,
    });

    map.on('style.load', () => {
        if (typeof map.setProjection === 'function') {
            map.setProjection({ type: 'globe' });
        }
    });

    map.addControl(
        new maplibregl.NavigationControl({
            visualizePitch: true,
            showZoom: true,
            showCompass: true,
        }),
        'bottom-right'
    );

    map.addControl(
        new maplibregl.ScaleControl({
            maxWidth: 100,
            unit: 'metric',
        }),
        'bottom-left'
    );

    const pauseSpin = () => {
        userInteracting = true;
    };
    const resumeSpin = () => {
        userInteracting = false;
    };

    map.on('mousedown', pauseSpin);
    map.on('touchstart', pauseSpin);
    map.on('wheel', pauseSpin);
    map.on('mouseup', resumeSpin);
    map.on('touchend', resumeSpin);
    map.on('moveend', () => {
        userInteracting = false;
    });

    return map;
}

/**
 * Toggle gentle globe auto-rotation.
 */
export function setGlobeSpin(map, enabled) {
    spinEnabled = enabled;

    if (spinRafId) {
        cancelAnimationFrame(spinRafId);
        spinRafId = null;
    }

    if (!enabled) return;

    let lastTime = performance.now();

    function step(now) {
        if (!spinEnabled) return;
        const dt = Math.min(now - lastTime, 100);
        lastTime = now;

        if (!userInteracting && map.getZoom() < 4.5) {
            const center = map.getCenter();
            center.lng += (dt / 1000) * 3.5;
            map.setCenter(center);
        }
        spinRafId = requestAnimationFrame(step);
    }

    spinRafId = requestAnimationFrame(step);
}

/**
 * Toggle between 3D globe and 2D Mercator projection.
 */
export function setMapProjection(map, projectionName) {
    if (typeof map.setProjection === 'function') {
        map.setProjection({ type: projectionName });
    }
}

/**
 * Fly smoothly to a specific coordinate.
 */
export function flyToLocation(map, lng, lat, zoom = 4.5) {
    map.flyTo({
        center: [lng, lat],
        zoom,
        pitch: 15,
        bearing: 0,
        duration: 1600,
        essential: true,
    });
}

/**
 * Reset map view to initial globe overview.
 */
export function resetMapView(map) {
    map.flyTo({
        center: INITIAL_VIEW.center,
        zoom: INITIAL_VIEW.zoom,
        pitch: INITIAL_VIEW.pitch,
        bearing: INITIAL_VIEW.bearing,
        duration: 1200,
        essential: true,
    });
}

/**
 * Geocode a city or region using OpenStreetMap Nominatim (no API token required).
 */
export async function searchLocations(query) {
    const trimmed = query.trim();
    if (!trimmed) return [];

    const url = `https://nominatim.openstreetmap.org/search?format=json&limit=5&q=${encodeURIComponent(trimmed)}`;
    const res = await fetch(url, { headers: { Accept: 'application/json' } });
    if (!res.ok) return [];

    const data = await res.json();
    return (data || []).map((f) => ({
        name: f.display_name,
        shortName: f.name || f.display_name.split(',')[0],
        center: [parseFloat(f.lon), parseFloat(f.lat)],
    }));
}
