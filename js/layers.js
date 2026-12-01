/**
 * layers.js
 *
 * Manages real WorldClim 2.1 climate data layers (precipitation and solar radiation)
 * using pre-rendered Web Mercator WebP overlays and in-place ImageSource updates.
 */

const MAX_LAT = 85.0511287798066;

export const IMAGE_COORDINATES = [
    [-180, MAX_LAT],
    [180, MAX_LAT],
    [180, -MAX_LAT],
    [-180, -MAX_LAT],
];

const SOURCE_ID = 'climate-source';
const LAYER_ID = 'climate-layer';

export const LAYER_CONFIG = {
    prec: {
        name: 'Rainfall',
        shortName: 'Precip',
        unit: 'mm',
        minLabel: '0 mm',
        midLabel: '100 mm',
        maxLabel: '420+ mm',
        legendGradient:
            'linear-gradient(to right, #804a26, #48566c, #1c7db2, #0ea5e9, #22d3ee, #a5f3fc, #f0fdff)',
    },
    srad: {
        name: 'Sunshine',
        shortName: 'Solar',
        unit: 'kJ/m²/day',
        minLabel: '≤ 4,000',
        midLabel: '16,000',
        maxLabel: '28,000+ kJ/m²/d',
        legendGradient:
            'linear-gradient(to right, #17255e, #4c3494, #be384e, #f28018, #facc15, #fefcd4)',
    },
};

const preloadedImages = new Set();

export function getLayerImageUrl(layerType, month) {
    const m = String(month).padStart(2, '0');
    return `data/processed/${layerType}/${layerType}_${m}.webp`;
}

/**
 * Preload all 12 months for a layer in the background for smooth animation.
 */
export function preloadLayerMonths(layerType) {
    for (let m = 1; m <= 12; m++) {
        const url = getLayerImageUrl(layerType, m);
        if (!preloadedImages.has(url)) {
            preloadedImages.add(url);
            const img = new Image();
            img.src = url;
        }
    }
}

/**
 * Initialize the climate image source and raster layer on the map.
 */
export function initClimateLayer(map, layerType = 'prec', month = 1, opacity = 0.85) {
    const url = getLayerImageUrl(layerType, month);

    if (map.getLayer(LAYER_ID)) {
        map.removeLayer(LAYER_ID);
    }
    if (map.getSource(SOURCE_ID)) {
        map.removeSource(SOURCE_ID);
    }

    // Place climate overlay below labels so city/country names remain crisp
    const layers = map.getStyle().layers || [];
    const firstSymbolLayer = layers.find((l) => l.type === 'symbol');

    map.addSource(SOURCE_ID, {
        type: 'image',
        url,
        coordinates: IMAGE_COORDINATES,
    });

    map.addLayer(
        {
            id: LAYER_ID,
            type: 'raster',
            source: SOURCE_ID,
            paint: {
                'raster-opacity': opacity,
                'raster-fade-duration': 180,
                'raster-resampling': 'linear',
            },
        },
        firstSymbolLayer ? firstSymbolLayer.id : undefined
    );

    preloadLayerMonths(layerType);
}

/**
 * Update the displayed month or layer type in-place without tearing down the layer.
 */
export function updateClimateLayer(map, layerType, month) {
    const url = getLayerImageUrl(layerType, month);
    const source = map.getSource(SOURCE_ID);

    if (source && typeof source.updateImage === 'function') {
        source.updateImage({
            url,
            coordinates: IMAGE_COORDINATES,
        });
    } else {
        initClimateLayer(map, layerType, month);
    }

    preloadLayerMonths(layerType);
}

/**
 * Set layer opacity (0..1).
 */
export function setLayerOpacity(map, opacity) {
    if (map.getLayer(LAYER_ID)) {
        map.setPaintProperty(LAYER_ID, 'raster-opacity', opacity);
    }
}
