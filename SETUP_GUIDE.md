# 📋 Setup Guide - Converting TIF Files to Mapbox Tilesets

This guide walks you through converting your local climate TIF files into Mapbox tilesets.

## 🎯 Goal

Convert the 24 TIF files (12 months × 2 climate variables) into Mapbox raster tilesets that can be displayed on the globe.

## 📦 What You Have

```
data/
├── wc2.1_10m_prec/          # Precipitation data
│   ├── wc2.1_10m_prec_01.tif    # January
│   ├── wc2.1_10m_prec_02.tif    # February
│   └── ... (through 12)
└── wc2.1_10m_srad/          # Solar radiation data
    ├── wc2.1_10m_srad_01.tif    # January
    ├── wc2.1_10m_srad_02.tif    # February
    └── ... (through 12)
```

## 🚀 Method 1: Mapbox Studio (Recommended for Beginners)

### Step 1: Create Mapbox Account

1. Go to [mapbox.com/signup](https://account.mapbox.com/auth/signup/)
2. Sign up for a free account (500k tile requests/month)
3. Verify your email

### Step 2: Get Access Token

1. Go to [account.mapbox.com/access-tokens](https://account.mapbox.com/access-tokens/)
2. Copy your "Default public token" OR create a new token
3. Make sure these scopes are enabled:
   - ✅ `styles:tiles`
   - ✅ `styles:read`
   - ✅ `fonts:read`
   - ✅ `datasets:read`

### Step 3: Upload TIF Files to Mapbox Studio

1. Go to [studio.mapbox.com/tilesets](https://studio.mapbox.com/tilesets/)
2. Click **"New tileset"**
3. Click **"Upload"** or drag and drop your TIF file
4. Upload one TIF file at a time

**Important Notes:**
- **File size limit**: 300 MB per file (your files should be fine)
- **Processing time**: 1-10 minutes per file depending on size
- **Naming convention**: Use clear names like:
  - `prec_jan`, `prec_feb`, etc.
  - `srad_jan`, `srad_feb`, etc.

### Step 4: Get Tileset IDs

After each upload completes:

1. Click on the tileset name
2. Find the "Tileset ID" (format: `username.abc123xyz`)
3. The full URL will be: `mapbox://username.abc123xyz`
4. Copy this for later

### Step 5: Update Your Code

Open `js/layers.js` and update the `CLIMATE_DATA` object:

```javascript
export const CLIMATE_DATA = {
    prec: {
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
        12: 'mapbox://yourusername.prec_dec',
    },
    srad: {
        1: 'mapbox://yourusername.srad_jan',
        2: 'mapbox://yourusername.srad_feb',
        // ... continue for all months
    }
};
```

### Step 6: Update Your Token

Open `js/map.js` and add your token:

```javascript
const MAPBOX_TOKEN = 'pk.eyJ1IjoieW91cnVzZXJuYW1lIiwiYSI6ImFiYzEyMyJ9.xyz789';
```

## 🔧 Method 2: Mapbox Tiling Service (MTS) - Advanced

For automation and batch processing:

### Requirements
- [Mapbox CLI](https://github.com/mapbox/mapbox-cli-py)
- Python 3.7+
- Terminal/command line experience

### Installation

```bash
pip install mapboxcli
```

### Configuration

```bash
export MAPBOX_ACCESS_TOKEN=your_token_here
```

### Upload Script

Create `upload_tilesets.sh`:

```bash
#!/bin/bash

# Precipitation
for i in {01..12}; do
    mapbox upload yourusername.prec_${i} data/wc2.1_10m_prec/wc2.1_10m_prec_${i}.tif
done

# Solar Radiation
for i in {01..12}; do
    mapbox upload yourusername.srad_${i} data/wc2.1_10m_srad/wc2.1_10m_srad_${i}.tif
done
```

Run:
```bash
chmod +x upload_tilesets.sh
./upload_tilesets.sh
```

## 🌐 Method 3: Self-Hosted TMS Server (Free Alternative)

If you prefer not to use Mapbox hosting:

### Option A: TiTiler

1. Install Docker
2. Run TiTiler:
   ```bash
   docker run -p 8000:8000 ghcr.io/developmentseed/titiler:latest
   ```
3. Access tiles at: `http://localhost:8000/cog/tiles/{z}/{x}/{y}.png?url=file:///path/to/your.tif`

### Option B: MapServer

1. Install MapServer
2. Configure mapfile
3. Serve tiles via WMS/TMS

**Note**: Self-hosting requires more setup and doesn't include Mapbox's CDN benefits.

## ✅ Verification Checklist

Before running your app:

- [ ] All 24 TIF files uploaded to Mapbox Studio
- [ ] All tileset IDs copied
- [ ] `js/layers.js` updated with correct tileset URLs
- [ ] `js/map.js` updated with your access token
- [ ] Tilesets are public or token has access
- [ ] Web server running (`http-server`, Python server, etc.)

## 🧪 Testing Your Setup

1. Open browser console (F12)
2. Look for these messages:
   - ✅ "Map loaded successfully"
   - ✅ "Climate data loaded"
   - ❌ "Failed to load" → Check tileset URLs
   - ❌ "Unauthorized" → Check access token

3. Try clicking on the globe:
   - Should show popup with climate data
   - If no popup, check console for errors

## 📊 Understanding Tile Requests

**Free Tier Limits:**
- 50,000 map loads per month
- 500,000 tile requests per month
- Unlimited static API requests

**What counts as a tile request?**
- Each visible map tile at each zoom level
- Example: Globe view ≈ 20-50 tiles
- Zooming in increases tile count

**Tips to stay within limits:**
- Use caching
- Limit max zoom level
- Use appropriate tile size (256px recommended)

## 🔍 Troubleshooting

### "Upload failed" or "Processing error"
- Check file size (< 300 MB)
- Ensure TIF is valid (open in QGIS to verify)
- Try re-uploading
- Check internet connection

### "Invalid tileset URL"
- Format must be exactly: `mapbox://username.tilesetid`
- No spaces or special characters
- Username must match your Mapbox account

### "Tileset not found"
- Tileset must be public OR token must have access
- Check tileset visibility in Studio
- Verify token has correct scopes

### "Quota exceeded"
- Upgrade to paid plan
- Wait for monthly reset
- Optimize tile requests

## 💡 Pro Tips

1. **Name consistently**: Use a clear naming convention
2. **Test incrementally**: Upload and test one file first
3. **Document your IDs**: Keep a spreadsheet of tileset IDs
4. **Monitor usage**: Check [account.mapbox.com](https://account.mapbox.com/) regularly
5. **Optimize files**: Compress TIFs before uploading if needed

## 📚 Additional Resources

- [Mapbox Studio Manual](https://docs.mapbox.com/studio-manual/)
- [Mapbox Uploads API](https://docs.mapbox.com/api/maps/uploads/)
- [Raster Tiles Documentation](https://docs.mapbox.com/help/glossary/raster-tiles/)
- [GDAL for TIF Processing](https://gdal.org/)

---

**Need help?** Check the main README's troubleshooting section or Mapbox documentation.
