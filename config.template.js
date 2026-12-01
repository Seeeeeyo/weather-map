/**
 * Configuration Template
 * 
 * Copy this file to 'config.js' and fill in your actual values.
 * Add 'config.js' to .gitignore to keep your tokens private.
 * 
 * Then import this in your modules instead of hardcoding values.
 */

export const CONFIG = {
    // Your Mapbox access token
    // Get it from: https://account.mapbox.com/access-tokens/
    MAPBOX_TOKEN: 'YOUR_MAPBOX_TOKEN_HERE',
    
    // Precipitation tileset URLs
    // Format: mapbox://username.tileset-id
    PRECIPITATION_TILESETS: {
        1: 'mapbox://yourusername.prec_jan',
        2: 'mapbox://yourusername.prec_feb',
        3: 'mapbox://yourusername.prec_mar',
        4: 'mapbox://yourusername.prec_apr',
        5: 'mapbox://yourusername.prec_may',
        6: 'mapbox://yourusername.prec_jun',
        7: 'mapbox://yourusername.prec_jul',
        8: 'mapbox://yourusername.prec_aug',
        9: 'mapbox://yourusername.prec_sep',
        10: 'mapbox://yourusername.prec_oct',
        11: 'mapbox://yourusername.prec_nov',
        12: 'mapbox://yourusername.prec_dec'
    },
    
    // Solar radiation tileset URLs
    // Format: mapbox://username.tileset-id
    SOLAR_RADIATION_TILESETS: {
        1: 'mapbox://yourusername.srad_jan',
        2: 'mapbox://yourusername.srad_feb',
        3: 'mapbox://yourusername.srad_mar',
        4: 'mapbox://yourusername.srad_apr',
        5: 'mapbox://yourusername.srad_may',
        6: 'mapbox://yourusername.srad_jun',
        7: 'mapbox://yourusername.srad_jul',
        8: 'mapbox://yourusername.srad_aug',
        9: 'mapbox://yourusername.srad_sep',
        10: 'mapbox://yourusername.srad_oct',
        11: 'mapbox://yourusername.srad_nov',
        12: 'mapbox://yourusername.srad_dec'
    },
    
    // Map settings
    MAP_SETTINGS: {
        center: [0, 20],
        zoom: 1.5,
        pitch: 0,
        bearing: 0,
        style: 'mapbox://styles/mapbox/dark-v11',
        maxZoom: 8,
        minZoom: 1
    },
    
    // Layer settings
    LAYER_SETTINGS: {
        defaultOpacity: 0.8,
        transitionDuration: 300
    }
};
