# 🌍 Climate Globe - Interactive Weather Visualization

A modern, high-performance 3D globe visualization for exploring global climate patterns. Built with Mapbox GL JS, this application displays monthly precipitation and solar radiation data on an interactive 3D globe.

![Climate Globe](https://img.shields.io/badge/Mapbox-GL%20JS-blue) ![Version](https://img.shields.io/badge/version-1.0.0-green)

## ✨ Features

- **3D Globe Projection**: Smooth, interactive 3D globe with atmospheric fog effects
- **Climate Data Layers**: Toggle between rainfall and sunshine (solar radiation) datasets
- **Monthly Time Series**: View data for all 12 months with smooth transitions
- **Interactive Popups**: Click anywhere to see detailed climate data
- **Adjustable Opacity**: Fine-tune layer visibility with an opacity slider
- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **Performance Optimized**: Smooth animations and efficient rendering

## 🚀 Quick Start

### Prerequisites

1. **Mapbox Account**: Sign up at [mapbox.com](https://www.mapbox.com/) (free tier available)
2. **Mapbox Access Token**: Get your token at [account.mapbox.com/access-tokens](https://account.mapbox.com/access-tokens/)
3. **Web Server**: Any local web server (Python, Node.js, Live Server, etc.)

### Installation

1. **Clone or download this repository**

2. **Add your Mapbox token**:
   - Open `js/map.js`
   - Replace `YOUR_MAPBOX_TOKEN_HERE` with your actual token:
   ```javascript
   const MAPBOX_TOKEN = 'pk.eyJ1IjoieW91cnVzZXJuYW1lIiwi...';
   ```

3. **Upload climate data to Mapbox Studio**:
   
   You have two options:

   **Option A: Upload TIF files to Mapbox Studio (Recommended)**
   
   - Go to [Mapbox Studio Tilesets](https://studio.mapbox.com/tilesets/)
   - Click "New tileset" → Upload your TIF files from `data/` folder
   - Upload all 12 months for both precipitation and solar radiation
   - Note the tileset IDs (format: `mapbox://username.tileset-id`)
   - Update `js/layers.js` with your tileset URLs

   **Option B: Use a TMS server**
   
   - Set up a Tile Map Service server (e.g., with TiTiler or MapServer)
   - Update `js/layers.js` with your TMS endpoints

4. **Update tileset URLs** in `js/layers.js`:

   ```javascript
   export const CLIMATE_DATA = {
       prec: {
           1: 'mapbox://yourusername.prec_jan',
           2: 'mapbox://yourusername.prec_feb',
           // ... continue for all months
       },
       srad: {
           1: 'mapbox://yourusername.srad_jan',
           2: 'mapbox://yourusername.srad_feb',
           // ... continue for all months
       }
   };
   ```

5. **Start a local web server**:

   **Python 3**:
   ```bash
   python -m http.server 8000
   ```

   **Node.js (http-server)**:
   ```bash
   npx http-server -p 8000
   ```

   **VS Code Live Server**:
   - Install "Live Server" extension
   - Right-click `index.html` → "Open with Live Server"

6. **Open in browser**: Navigate to `http://localhost:8000`

## 📁 Project Structure

```
weather-map/
├── index.html              # Main HTML file
├── css/
│   └── style.css          # All styles and responsive design
├── js/
│   ├── main.js            # Application entry point
│   ├── map.js             # Mapbox initialization and globe setup
│   ├── layers.js          # Climate layer management
│   └── controls.js        # UI controls and interactions
├── data/
│   ├── wc2.1_10m_prec/   # Precipitation TIF files (12 months)
│   └── wc2.1_10m_srad/   # Solar radiation TIF files (12 months)
└── README.md              # This file
```

## 🎯 How to Use

### Basic Navigation

- **Rotate**: Click and drag
- **Zoom**: Scroll or pinch
- **Tilt**: Right-click and drag (or two-finger drag on trackpad)
- **Reset View**: Use the compass control in bottom-right

### Climate Layer Controls

1. **Switch Layers**: Click "Rainfall" or "Sunshine" buttons
2. **Change Month**: Use the dropdown menu
3. **Adjust Opacity**: Drag the opacity slider
4. **View Data**: Click anywhere on the globe to see climate values

### Understanding the Data

**Precipitation (Rainfall)**
- Unit: millimeters (mm)
- Color: Light blue (low) → Deep blue (high)
- Shows monthly average rainfall

**Solar Radiation (Sunshine)**
- Unit: kilojoules per square meter per day (kJ/m²/day)
- Color: Yellow (moderate) → Orange → White (intense)
- Shows monthly average solar radiation

## 🛠 Customization

### Changing Colors

Edit color ramps in `js/layers.js`:

```javascript
export const LAYER_CONFIG = {
    prec: {
        colorRamp: [
            [0, 'rgba(240, 249, 255, 0)'],
            [255, 'rgba(2, 132, 199, 1)']
        ],
        // ...
    }
};
```

### Adjusting Globe Settings

Modify map configuration in `js/map.js`:

```javascript
const map = new mapboxgl.Map({
    center: [0, 20],      // Starting position
    zoom: 1.5,            // Starting zoom level
    pitch: 0,             // Tilt angle (0-60)
    // ...
});
```

### Enabling Globe Rotation

Uncomment in `js/map.js`:

```javascript
map.on('load', () => {
    startGlobeRotation(map);  // Uncomment this line
});
```

## 📊 Data Sources

This project uses climate data from [WorldClim](https://www.worldclim.org/):
- **Precipitation**: Monthly average rainfall (mm)
- **Solar Radiation**: Monthly average solar radiation (kJ/m²/day)
- **Resolution**: 10 arc-minutes (~18.5 km at equator)
- **Period**: 1970-2000 climatology

## 🔧 Troubleshooting

### Map doesn't load
- Check that your Mapbox token is valid
- Open browser console (F12) to see error messages
- Ensure you're running a web server (not opening HTML directly)

### Layers don't appear
- Verify tileset URLs in `js/layers.js`
- Check that tilesets are public or accessible with your token
- Look for network errors in browser console

### Performance issues
- Reduce layer opacity
- Close other browser tabs
- Try a different browser (Chrome/Edge recommended)
- Check GPU acceleration is enabled in browser settings

### Blank screen on mobile
- Ensure WebGL is supported on your device
- Try landscape orientation for better performance
- Clear browser cache and reload

## 🌐 Browser Support

- ✅ Chrome 79+
- ✅ Firefox 70+
- ✅ Safari 13+
- ✅ Edge 79+
- ⚠️ Mobile browsers (performance varies)

**Requirements**:
- WebGL support
- ES6 modules support
- Modern JavaScript features

## 📝 Technical Details

### Architecture

The application follows a modular ES6 architecture:

- **map.js**: Handles Mapbox GL JS initialization, globe projection, and navigation controls
- **layers.js**: Manages raster sources, layer switching, and color ramps
- **controls.js**: Handles all UI interactions and user input
- **main.js**: Orchestrates initialization and error handling

### Performance Optimizations

- Raster tile caching
- Smooth layer transitions (300ms fade)
- Efficient event listeners
- Mobile-optimized rendering
- Lazy loading of controls

### Data Pipeline

1. Raw TIF files → Mapbox Studio
2. Studio generates optimized raster tiles
3. Tiles served via Mapbox CDN
4. Client fetches tiles on-demand
5. WebGL renders tiles on globe

## 🚧 Future Enhancements

Potential features to add:

- [ ] Temperature data layer
- [ ] Wind patterns visualization
- [ ] Historical data comparison
- [ ] Climate change projections
- [ ] Location search
- [ ] Export screenshots
- [ ] Share custom views
- [ ] Animation (play through months)
- [ ] Multi-layer comparison mode
- [ ] Advanced data filtering

## 📄 License

This project is provided as-is for educational and research purposes.

Climate data from WorldClim is licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

## 🤝 Contributing

Contributions welcome! Areas for improvement:
- Additional climate datasets
- Performance optimizations
- UI/UX enhancements
- Mobile responsiveness
- Accessibility features

## 📬 Support

For issues or questions:
1. Check the Troubleshooting section above
2. Review Mapbox GL JS [documentation](https://docs.mapbox.com/mapbox-gl-js/)
3. Check browser console for errors
4. Verify your Mapbox token has the necessary scopes

## 🎓 Resources

- [Mapbox GL JS Documentation](https://docs.mapbox.com/mapbox-gl-js/)
- [WorldClim Climate Data](https://www.worldclim.org/)
- [WebGL Fundamentals](https://webglfundamentals.org/)
- [Climate Data Visualization Best Practices](https://www.climate.gov/maps-data/data-visualization)

---

**Built with** ❤️ **using Mapbox GL JS and modern web technologies**
