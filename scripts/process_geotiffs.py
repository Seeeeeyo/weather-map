#!/usr/bin/env python3
"""
Process WorldClim 2.1 10-minute GeoTIFFs into:
1. Web Mercator (EPSG:3857) RGBA WebP overlays for Mapbox GL JS `image` sources.
2. A compact 0.5-degree binary lookup grid (`climate_grid.bin`) for real-time
   client-side coordinate queries and 12-month annual climate profiles.
"""

import os
import json
import numpy as np
import tifffile
from PIL import Image
from scipy.ndimage import map_coordinates

OUTPUT_DIR = os.path.join("data", "processed")
IMG_SIZE = 1536  # 1536x1536 square in Web Mercator [-85.051129, 85.051129]
MAX_LAT = 85.0511287798066

# Perceptual high-contrast color stops: (normalized_value 0..1, (R, G, B, A))
PREC_STOPS = [
    (0.00, (128, 74, 38, 130)),    # Arid / desert: warm burnt ochre
    (0.10, (72, 86, 108, 160)),    # Semi-arid: slate
    (0.24, (28, 125, 178, 195)),   # Light rain: steel blue
    (0.45, (14, 165, 233, 225)),   # Moderate: vivid azure
    (0.70, (34, 211, 238, 242)),   # Heavy: bright cyan
    (0.90, (165, 243, 252, 252)),  # Very heavy: ice cyan
    (1.00, (240, 253, 255, 255)),  # Extreme: crisp white-cyan
]

SRAD_STOPS = [
    (0.00, (23, 37, 94, 195)),     # Low sun: deep indigo
    (0.20, (76, 52, 148, 208)),    # Cool-low: violet
    (0.42, (190, 56, 78, 222)),    # Moderate: crimson-coral
    (0.64, (242, 128, 24, 238)),   # High: vivid orange
    (0.84, (250, 204, 21, 248)),   # Very high: bright gold
    (1.00, (254, 252, 212, 255)),  # Extreme: blazing pale gold
]


def build_mercator_coords(src_h: int, src_w: int, dst_size: int):
    """Precompute source (row, col) coordinates for EPSG:4326 -> EPSG:3857."""
    # y in Web Mercator goes from +pi (north) to -pi (south)
    y_norm = np.linspace(1.0, -1.0, dst_size, dtype=np.float64)
    lat_rad = 2.0 * np.arctan(np.exp(y_norm * np.pi)) - np.pi / 2.0
    lat_deg = np.degrees(lat_rad)

    # Source rows: 0 at +90 deg, src_h - 1 at -90 deg
    src_rows = (90.0 - lat_deg) / 180.0 * (src_h - 1)
    src_cols = np.linspace(0.0, src_w - 1, dst_size, dtype=np.float64)

    row_grid, col_grid = np.meshgrid(src_rows, src_cols, indexing="ij")
    return np.array([row_grid, col_grid])


def apply_color_ramp(norm_vals: np.ndarray, valid_mask: np.ndarray, stops) -> np.ndarray:
    """Map normalized [0, 1] values to RGBA uint8 array."""
    h, w = norm_vals.shape
    rgba = np.zeros((h, w, 4), dtype=np.uint8)

    xs = np.array([s[0] for s in stops], dtype=np.float32)
    rs = np.array([s[1][0] for s in stops], dtype=np.float32)
    gs = np.array([s[1][1] for s in stops], dtype=np.float32)
    bs = np.array([s[1][2] for s in stops], dtype=np.float32)
    als = np.array([s[1][3] for s in stops], dtype=np.float32)

    v = np.clip(norm_vals[valid_mask], 0.0, 1.0)
    rgba[valid_mask, 0] = np.interp(v, xs, rs).astype(np.uint8)
    rgba[valid_mask, 1] = np.interp(v, xs, gs).astype(np.uint8)
    rgba[valid_mask, 2] = np.interp(v, xs, bs).astype(np.uint8)
    rgba[valid_mask, 3] = np.interp(v, xs, als).astype(np.uint8)
    return rgba


def reproject_to_mercator(arr: np.ndarray, nodata_val: float, coords: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
    """Reproject EPSG:4326 array to Web Mercator using nearest-neighbor for mask + bilinear for values."""
    valid = arr != nodata_val
    # Nearest neighbor for valid land mask so nodata never bleeds into ocean
    mask_merc = map_coordinates(valid.astype(np.float32), coords, order=0, mode="nearest") > 0.5

    # Replace nodata with 0 before bilinear interpolation, then normalize by interpolated mask weight
    clean = np.where(valid, arr.astype(np.float32), 0.0)
    val_num = map_coordinates(clean, coords, order=1, mode="nearest")
    val_den = map_coordinates(valid.astype(np.float32), coords, order=1, mode="nearest")
    val_merc = np.where(mask_merc & (val_den > 0.01), val_num / np.maximum(val_den, 1e-4), 0.0)
    return val_merc, mask_merc


def downsample_half_degree(arr: np.ndarray, nodata_val: float) -> np.ndarray:
    """Downsample 1080x2160 (10-min) to 360x720 (0.5-deg) using 3x3 block median/mean."""
    valid = arr != nodata_val
    blocks = arr.reshape(360, 3, 720, 3).astype(np.float32)
    v_blocks = valid.reshape(360, 3, 720, 3)

    counts = v_blocks.sum(axis=(1, 3))
    sums = np.where(v_blocks, blocks, 0.0).sum(axis=(1, 3))
    out = np.full((360, 720), 65535, dtype=np.uint16)
    has_data = counts > 0
    out[has_data] = np.clip(np.round(sums[has_data] / counts[has_data]), 0, 65534).astype(np.uint16)
    return out


def main():
    os.makedirs(os.path.join(OUTPUT_DIR, "prec"), exist_ok=True)
    os.makedirs(os.path.join(OUTPUT_DIR, "srad"), exist_ok=True)

    print("Precomputing Web Mercator coordinate grid...")
    coords = build_mercator_coords(1080, 2160, IMG_SIZE)

    # Store 24 layers of 360x720 uint16: [prec 1..12, srad 1..12]
    grid_stack = np.full((24, 360, 720), 65535, dtype=np.uint16)

    for month in range(1, 13):
        m_str = f"{month:02d}"

        # 1. Precipitation (mm)
        prec_path = os.path.join("data", "wc2.1_10m_prec", f"wc2.1_10m_prec_{m_str}.tif")
        prec_arr = tifffile.TiffFile(prec_path).asarray()
        prec_merc, prec_mask = reproject_to_mercator(prec_arr, -32768, coords)
        # Non-linear gamma 0.48 up to 420mm for strong arid-vs-wet contrast
        prec_norm = np.power(np.clip(prec_merc / 420.0, 0.0, 1.0), 0.48)
        prec_rgba = apply_color_ramp(prec_norm, prec_mask, PREC_STOPS)
        prec_out = os.path.join(OUTPUT_DIR, "prec", f"prec_{m_str}.webp")
        Image.fromarray(prec_rgba, "RGBA").save(prec_out, "WEBP", quality=88, method=4)
        grid_stack[month - 1] = downsample_half_degree(prec_arr, -32768)

        # 2. Solar Radiation (kJ/m2/day)
        srad_path = os.path.join("data", "wc2.1_10m_srad", f"wc2.1_10m_srad_{m_str}.tif")
        srad_arr = tifffile.TiffFile(srad_path).asarray()
        srad_merc, srad_mask = reproject_to_mercator(srad_arr, 65535, coords)
        # Stretch 4,000..28,000 kJ/m2/day so temperate vs. sunny countries contrast sharply
        srad_norm = np.clip((srad_merc - 4000.0) / 24000.0, 0.0, 1.0)
        srad_rgba = apply_color_ramp(srad_norm, srad_mask, SRAD_STOPS)
        srad_out = os.path.join(OUTPUT_DIR, "srad", f"srad_{m_str}.webp")
        Image.fromarray(srad_rgba, "RGBA").save(srad_out, "WEBP", quality=88, method=4)
        grid_stack[12 + month - 1] = downsample_half_degree(srad_arr, 65535)

        print(f"Processed month {m_str}/12")

    bin_path = os.path.join(OUTPUT_DIR, "climate_grid.bin")
    grid_stack.astype("<u2").tofile(bin_path)

    meta = {
        "rows": 360,
        "cols": 720,
        "degPerCell": 0.5,
        "nodata": 65535,
        "layers": ["prec", "srad"],
        "months": 12,
        "imageBounds": [
            [-180, MAX_LAT],
            [180, MAX_LAT],
            [180, -MAX_LAT],
            [-180, -MAX_LAT],
        ],
    }
    with open(os.path.join(OUTPUT_DIR, "metadata.json"), "w") as f:
        json.dump(meta, f, indent=2)

    bin_mb = os.path.getsize(bin_path) / (1024 * 1024)
    print(f"Done! Wrote 24 WebP overlays + {bin_path} ({bin_mb:.2f} MB)")


if __name__ == "__main__":
    main()
