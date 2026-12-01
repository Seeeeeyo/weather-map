/**
 * main.js
 *
 * Application entry point.
 * Orchestrates Mapbox initialization, real WorldClim layer setup,
 * background climate grid loading, and UI controls.
 */

import { initMap } from './map.js';
import { initClimateLayer } from './layers.js';
import { loadClimateGrid } from './data.js';
import { initControls, getActiveMonth, focusLocation, showLoading, hideLoading } from './controls.js';
import { initTableView, refreshTableView } from './table.js';

function initApp() {
    showLoading();

    try {
        const map = initMap();
        window.mapInstance = map;

        // Populate UI controls immediately so there is no empty-panel flash
        initControls(map);

        const tableApi = initTableView({
            getActiveMonth,
            onSelectLocation: (lng, lat, label) => {
                tableApi.setMode('globe');
                focusLocation(map, lng, lat, label);
            },
        });

        // Start fetching the 0.5-deg binary lookup grid immediately in parallel
        loadClimateGrid().then(() => {
            refreshTableView();
        });

        map.on('load', () => {
            initClimateLayer(map, 'prec', 1, 0.85);
            hideLoading();
        });

        map.on('error', (e) => {
            console.error('Map error:', e);
        });
    } catch (error) {
        console.error('Initialization error:', error);
        hideLoading();
        showError(`Map initialization failed: ${error?.message || error}`);
    }
}

function showError(message) {
    const el = document.getElementById('loading-indicator');
    el.innerHTML = `
        <div style="color: #f87171; text-align: center; max-width: 260px;">
            <p style="font-weight: 600; margin-bottom: 6px;">Unable to Load Map</p>
            <p style="font-size: 13px; color: #cbd5e1;">${message}</p>
        </div>
    `;
    el.classList.remove('hidden');
}

function checkBrowserSupport() {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    if (!gl) {
        showError('Your browser does not support WebGL, which is required for the 3D globe.');
        return false;
    }
    return true;
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        if (checkBrowserSupport()) initApp();
    });
} else if (checkBrowserSupport()) {
    initApp();
}
