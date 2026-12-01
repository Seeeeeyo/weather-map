/**
 * controls.js
 *
 * Manages UI controls, timeline playback, live hover readout,
 * quick region presets, and rich 12-month climate popups.
 */

import { updateClimateLayer, setLayerOpacity, LAYER_CONFIG } from './layers.js';
import { queryPoint, queryAnnualProfile, CLIMATE_PRESETS } from './data.js';
import { flyToLocation, resetMapView, setGlobeSpin, setMapProjection, searchLocations } from './map.js';

const MONTH_NAMES = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
];

const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTH_LETTERS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
const PLAY_SPEEDS = [
    { label: '1×', ms: 850 },
    { label: '2×', ms: 425 },
    { label: '0.5×', ms: 1400 },
];

const currentState = {
    layerType: 'prec',
    month: 1,
    opacity: 0.85,
    isPlaying: false,
    speedIndex: 0,
    isSpinning: false,
    projection: 'globe',
};

let playInterval = null;
let activePopup = null;
let lastPopupLngLat = null;
let lastPopupLabel = null;
let setLayerFn = null;
let togglePlayFn = null;
let stopPlayFn = null;

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function initControls(map) {
    initLayerToggle(map);
    initTimeline(map);
    initOpacitySlider(map);
    initPresets(map);
    initViewActions(map);
    initPanelToggle();
    initSearch(map);
    initKeyboardShortcuts(map);
    initMapInteraction(map);
    updateLegend(currentState.layerType);
    updateInfoDisplay();
}

function initLayerToggle(map) {
    const rainfallBtn = document.getElementById('layer-rainfall');
    const sunshineBtn = document.getElementById('layer-sunshine');

    const setLayer = (type) => {
        if (currentState.layerType === type) return;
        currentState.layerType = type;

        const isPrec = type === 'prec';
        rainfallBtn.classList.toggle('active', isPrec);
        rainfallBtn.setAttribute('aria-pressed', String(isPrec));
        sunshineBtn.classList.toggle('active', !isPrec);
        sunshineBtn.setAttribute('aria-pressed', String(!isPrec));

        document.body.classList.toggle('mode-srad', !isPrec);

        updateClimateLayer(map, type, currentState.month);
        updateLegend(type);
        updateInfoDisplay();
    };

    setLayerFn = setLayer;
    rainfallBtn.addEventListener('click', () => setLayer('prec'));
    sunshineBtn.addEventListener('click', () => setLayer('srad'));
}

function initTimeline(map) {
    const pillsContainer = document.getElementById('month-pills');
    const playBtn = document.getElementById('btn-play');
    const speedBtn = document.getElementById('btn-speed');
    const iconPlay = document.getElementById('icon-play');
    const iconPause = document.getElementById('icon-pause');

    MONTH_SHORT.forEach((label, idx) => {
        const monthNum = idx + 1;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `month-pill${monthNum === currentState.month ? ' active' : ''}`;
        btn.textContent = label;
        btn.dataset.month = String(monthNum);
        btn.setAttribute('role', 'tab');
        btn.setAttribute('aria-selected', String(monthNum === currentState.month));
        btn.setAttribute('aria-label', MONTH_NAMES[idx]);

        btn.addEventListener('click', () => {
            stopPlayback();
            setMonth(map, monthNum);
        });

        pillsContainer.appendChild(btn);
    });

    function stopPlayback() {
        if (!currentState.isPlaying) return;
        currentState.isPlaying = false;
        clearInterval(playInterval);
        playInterval = null;
        playBtn.setAttribute('aria-pressed', 'false');
        playBtn.setAttribute('aria-label', 'Play monthly animation (Space)');
        iconPlay.classList.remove('hidden');
        iconPause.classList.add('hidden');
    }

    function scheduleInterval() {
        clearInterval(playInterval);
        const { ms } = PLAY_SPEEDS[currentState.speedIndex];
        playInterval = setInterval(() => {
            const nextMonth = (currentState.month % 12) + 1;
            setMonth(map, nextMonth);
        }, ms);
    }

    function startPlayback() {
        currentState.isPlaying = true;
        playBtn.setAttribute('aria-pressed', 'true');
        playBtn.setAttribute('aria-label', 'Pause monthly animation (Space)');
        iconPlay.classList.add('hidden');
        iconPause.classList.remove('hidden');
        scheduleInterval();
    }

    stopPlayFn = stopPlayback;
    togglePlayFn = () => {
        if (currentState.isPlaying) {
            stopPlayback();
        } else {
            startPlayback();
        }
    };

    playBtn.addEventListener('click', togglePlayFn);

    speedBtn.addEventListener('click', () => {
        currentState.speedIndex = (currentState.speedIndex + 1) % PLAY_SPEEDS.length;
        const { label } = PLAY_SPEEDS[currentState.speedIndex];
        speedBtn.textContent = label;
        speedBtn.setAttribute('aria-label', `Animation speed: ${label}`);
        if (currentState.isPlaying) {
            scheduleInterval();
        }
    });
}

function setMonth(map, month) {
    currentState.month = month;

    document.querySelectorAll('.month-pill').forEach((pill) => {
        const isSelected = Number(pill.dataset.month) === month;
        pill.classList.toggle('active', isSelected);
        pill.setAttribute('aria-selected', String(isSelected));
        if (isSelected) {
            pill.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
        }
    });

    updateClimateLayer(map, currentState.layerType, month);
    updateInfoDisplay();

    // Refresh open popup if user has one open
    if (activePopup && activePopup.isOpen() && lastPopupLngLat) {
        showPopup(map, lastPopupLngLat, lastPopupLabel);
    }
}

function initOpacitySlider(map) {
    const slider = document.getElementById('opacity-slider');
    const display = document.getElementById('opacity-value');
    slider.style.setProperty('--slider-pct', `${slider.value}%`);

    slider.addEventListener('input', (e) => {
        const pct = Number(e.target.value);
        currentState.opacity = pct / 100;
        setLayerOpacity(map, currentState.opacity);
        display.textContent = `${pct}%`;
        slider.style.setProperty('--slider-pct', `${pct}%`);
    });
}

function clearActivePreset() {
    document.querySelectorAll('.preset-btn.active').forEach((el) => el.classList.remove('active'));
}

function initPresets(map) {
    const grid = document.getElementById('presets-grid');

    CLIMATE_PRESETS.forEach((preset) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'preset-btn';
        btn.innerHTML = `
            <span class="preset-name">${preset.name}</span>
            <span class="preset-region">${preset.region}</span>
        `;

        btn.addEventListener('click', () => {
            clearActivePreset();
            btn.classList.add('active');
            flyToLocation(map, preset.lng, preset.lat, preset.zoom);
            const lngLat = new maplibregl.LngLat(preset.lng, preset.lat);
            showPopup(map, lngLat, preset.name);
        });

        grid.appendChild(btn);
    });
}

function initViewActions(map) {
    const projBtn = document.getElementById('btn-projection');
    const projLabel = document.getElementById('projection-label');
    const spinBtn = document.getElementById('btn-spin');
    const resetBtn = document.getElementById('btn-reset');

    projBtn.addEventListener('click', () => {
        const toMercator = currentState.projection === 'globe';
        currentState.projection = toMercator ? 'mercator' : 'globe';
        setMapProjection(map, currentState.projection);
        projBtn.classList.toggle('active', toMercator);
        projBtn.setAttribute('aria-pressed', String(toMercator));
        projLabel.textContent = toMercator ? '3D Globe' : '2D Map';
    });

    spinBtn.addEventListener('click', () => {
        currentState.isSpinning = !currentState.isSpinning;
        setGlobeSpin(map, currentState.isSpinning);
        spinBtn.classList.toggle('active', currentState.isSpinning);
        spinBtn.setAttribute('aria-pressed', String(currentState.isSpinning));
    });

    resetBtn.addEventListener('click', () => {
        clearActivePreset();
        if (activePopup) {
            activePopup.remove();
            activePopup = null;
        }
        resetMapView(map);
    });
}

function initSearch(map) {
    const input = document.getElementById('location-search');
    const clearBtn = document.getElementById('search-clear');
    const resultsEl = document.getElementById('search-results');

    let debounceTimer = null;
    let abortCtrl = null;
    let currentResults = [];
    let selectedIndex = -1;

    const closeResults = () => {
        resultsEl.classList.add('hidden');
        input.setAttribute('aria-expanded', 'false');
        selectedIndex = -1;
    };

    const selectResult = (item) => {
        clearActivePreset();
        input.value = item.name;
        clearBtn.classList.remove('hidden');
        closeResults();
        flyToLocation(map, item.lng, item.lat, item.zoom);
        showPopup(map, new maplibregl.LngLat(item.lng, item.lat), item.name);
    };

    const renderResults = (items) => {
        currentResults = items;
        selectedIndex = -1;
        resultsEl.innerHTML = '';

        if (items.length === 0) {
            resultsEl.innerHTML = '<li class="search-empty">No matching places found</li>';
            resultsEl.classList.remove('hidden');
            input.setAttribute('aria-expanded', 'true');
            return;
        }

        items.forEach((item, idx) => {
            const li = document.createElement('li');
            li.className = 'search-result-item';
            li.setAttribute('role', 'option');
            li.setAttribute('aria-selected', 'false');
            li.innerHTML = `
                <span class="search-result-name">${escapeHtml(item.name)}</span>
                <span class="search-result-ctx">${escapeHtml(item.context)}</span>
            `;
            li.addEventListener('mousedown', (e) => {
                e.preventDefault();
                selectResult(item);
            });
            li.addEventListener('mouseenter', () => {
                selectedIndex = idx;
                updateSelection();
            });
            resultsEl.appendChild(li);
        });

        resultsEl.classList.remove('hidden');
        input.setAttribute('aria-expanded', 'true');
    };

    const updateSelection = () => {
        const rows = resultsEl.querySelectorAll('.search-result-item');
        rows.forEach((row, idx) => {
            const isSel = idx === selectedIndex;
            row.classList.toggle('selected', isSel);
            row.setAttribute('aria-selected', String(isSel));
        });
    };

    input.addEventListener('input', () => {
        const q = input.value;
        clearBtn.classList.toggle('hidden', q.length === 0);
        clearTimeout(debounceTimer);
        if (abortCtrl) abortCtrl.abort();

        if (q.trim().length < 2) {
            closeResults();
            return;
        }

        debounceTimer = setTimeout(async () => {
            abortCtrl = new AbortController();
            try {
                const items = await searchLocations(q, abortCtrl.signal);
                renderResults(items);
            } catch (err) {
                if (err.name !== 'AbortError') {
                    console.error('Location search failed:', err);
                }
            }
        }, 220);
    });

    input.addEventListener('keydown', (e) => {
        if (resultsEl.classList.contains('hidden') || currentResults.length === 0) {
            if (e.key === 'Escape') {
                input.blur();
            }
            return;
        }

        if (e.key === 'ArrowDown') {
            e.preventDefault();
            selectedIndex = (selectedIndex + 1) % currentResults.length;
            updateSelection();
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            selectedIndex = (selectedIndex - 1 + currentResults.length) % currentResults.length;
            updateSelection();
        } else if (e.key === 'Enter' && selectedIndex >= 0) {
            e.preventDefault();
            selectResult(currentResults[selectedIndex]);
        } else if (e.key === 'Escape') {
            e.preventDefault();
            closeResults();
        }
    });

    clearBtn.addEventListener('click', () => {
        input.value = '';
        clearBtn.classList.add('hidden');
        closeResults();
        input.focus();
    });

    document.addEventListener('click', (e) => {
        if (!e.target.closest('.search-box')) {
            closeResults();
        }
    });
}

function initKeyboardShortcuts(map) {
    document.addEventListener('keydown', (e) => {
        const tag = document.activeElement?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        if (e.metaKey || e.ctrlKey || e.altKey) return;

        if (e.code === 'Space') {
            e.preventDefault();
            if (togglePlayFn) togglePlayFn();
        } else if (e.key === 'ArrowRight') {
            e.preventDefault();
            if (stopPlayFn) stopPlayFn();
            setMonth(map, (currentState.month % 12) + 1);
        } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            if (stopPlayFn) stopPlayFn();
            setMonth(map, ((currentState.month + 10) % 12) + 1);
        } else if (e.key === '1' || e.key.toLowerCase() === 'r') {
            if (setLayerFn) setLayerFn('prec');
        } else if (e.key === '2' || e.key.toLowerCase() === 's') {
            if (setLayerFn) setLayerFn('srad');
        } else if (e.key.toLowerCase() === 'g') {
            document.getElementById('btn-projection')?.click();
        } else if (e.key === 'Escape' && activePopup) {
            activePopup.remove();
            activePopup = null;
        }
    });
}

function initPanelToggle() {
    const toggleBtn = document.getElementById('panel-toggle');
    const panel = document.getElementById('control-panel');

    if (window.innerWidth <= 900) {
        panel.classList.add('collapsed');
        toggleBtn.setAttribute('aria-expanded', 'false');
    }

    toggleBtn.addEventListener('click', () => {
        const isCollapsed = panel.classList.toggle('collapsed');
        toggleBtn.setAttribute('aria-expanded', String(!isCollapsed));
    });
}

function initMapInteraction(map) {
    const coordsEl = document.getElementById('readout-coords');
    const metricEl = document.getElementById('readout-metric');

    map.getCanvas().style.cursor = 'crosshair';

    map.on('mousemove', (e) => {
        const { lng, lat } = e.lngLat;
        const latDir = lat >= 0 ? 'N' : 'S';
        const lngDir = lng >= 0 ? 'E' : 'W';
        coordsEl.textContent = `${Math.abs(lat).toFixed(1)}°${latDir} ${Math.abs(lng).toFixed(1)}°${lngDir}`;

        const sample = queryPoint(lng, lat, currentState.month);
        if (!sample) {
            metricEl.textContent = 'Loading grid...';
        } else if (sample.isOcean) {
            metricEl.textContent = 'Ocean';
        } else if (currentState.layerType === 'prec') {
            metricEl.textContent = `${sample.rainfall} mm`;
        } else {
            metricEl.textContent = `${sample.solarRad.toLocaleString()} kJ/m²/d`;
        }
    });

    map.on('click', (e) => {
        clearActivePreset();
        showPopup(map, e.lngLat, null);
    });
}

function buildAnnualChartSvg(profile, activeMonth) {
    const w = 248;
    const h = 76;
    const padX = 4;
    const padY = 6;
    const plotW = w - padX * 2;
    const plotH = h - padY * 2;
    const barW = plotW / 12;

    const maxRain = Math.max(100, ...profile.rainfall.map((v) => v ?? 0));
    const maxSolar = Math.max(20000, ...profile.solarRad.map((v) => v ?? 0));

    const bars = profile.rainfall
        .map((val, i) => {
            const v = val ?? 0;
            const bh = (v / maxRain) * (plotH - 4);
            const x = padX + i * barW + 2;
            const y = h - padY - bh;
            const isCurrent = i + 1 === activeMonth;
            const fill = isCurrent ? '#38bdf8' : 'rgba(56, 189, 248, 0.35)';
            const hitX = padX + i * barW;
            return `
                <g class="popup-bar-hit" data-month="${i + 1}">
                    <title>${MONTH_NAMES[i]}: ${val !== null ? `${val} mm` : '--'} · ${profile.solarRad[i] !== null ? `${profile.solarRad[i].toLocaleString()} kJ/m²/d` : '--'}</title>
                    <rect x="${hitX.toFixed(1)}" y="0" width="${barW.toFixed(1)}" height="${h}" fill="transparent" />
                    <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(barW - 4).toFixed(1)}" height="${Math.max(1, bh).toFixed(1)}" rx="2" fill="${fill}" />
                </g>
            `;
        })
        .join('');

    const solarPts = profile.solarRad
        .map((val, i) => {
            const v = val ?? 0;
            const x = padX + i * barW + barW / 2;
            const y = h - padY - (v / maxSolar) * (plotH - 4);
            return `${x.toFixed(1)},${y.toFixed(1)}`;
        })
        .join(' ');

    const activeX = padX + (activeMonth - 1) * barW + barW / 2;
    const activeSolar = profile.solarRad[activeMonth - 1] ?? 0;
    const activeY = h - padY - (activeSolar / maxSolar) * (plotH - 4);

    const monthLabels = MONTH_LETTERS.map(
        (ltr, idx) => `<span class="${idx + 1 === activeMonth ? 'active' : ''}">${ltr}</span>`
    ).join('');

    return `
        <svg viewBox="0 0 ${w} ${h}" width="100%" height="${h}" role="img" aria-label="12-month rainfall and solar radiation profile">
            ${bars}
            <polyline fill="none" stroke="#fbbf24" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" pointer-events="none" points="${solarPts}" />
            <circle cx="${activeX.toFixed(1)}" cy="${activeY.toFixed(1)}" r="3.2" fill="#fbbf24" stroke="#0b101c" stroke-width="1.5" pointer-events="none" />
        </svg>
        <div class="popup-chart-months" aria-hidden="true">${monthLabels}</div>
    `;
}

function showPopup(map, lngLat, label = null) {
    lastPopupLngLat = lngLat;
    lastPopupLabel = label;

    const { lng, lat } = lngLat;
    const profile = queryAnnualProfile(lng, lat);
    const monthName = MONTH_NAMES[currentState.month - 1];
    const latDir = lat >= 0 ? 'N' : 'S';
    const lngDir = lng >= 0 ? 'E' : 'W';
    const coordStr = `${Math.abs(lat).toFixed(2)}°${latDir}, ${Math.abs(lng).toFixed(2)}°${lngDir}`;
    const safeLabel = label ? escapeHtml(label) : null;
    const title = safeLabel ? `${safeLabel} · ${monthName}` : monthName;

    let bodyHtml;
    if (!profile) {
        bodyHtml = `<p class="popup-ocean-msg">Climate grid is still loading...</p>`;
    } else if (profile.isOcean) {
        bodyHtml = `<p class="popup-ocean-msg">Open ocean — WorldClim 2.1 covers global land surfaces.</p>`;
    } else {
        const rainVal = profile.rainfall[currentState.month - 1];
        const sradVal = profile.solarRad[currentState.month - 1];
        const chartSvg = buildAnnualChartSvg(profile, currentState.month);

        let wetIdx = -1;
        let wetMax = -1;
        let sunIdx = -1;
        let sunMax = -1;
        for (let i = 0; i < 12; i++) {
            if (profile.rainfall[i] !== null && profile.rainfall[i] > wetMax) {
                wetMax = profile.rainfall[i];
                wetIdx = i;
            }
            if (profile.solarRad[i] !== null && profile.solarRad[i] > sunMax) {
                sunMax = profile.solarRad[i];
                sunIdx = i;
            }
        }

        const peakHtml =
            wetIdx >= 0 || sunIdx >= 0
                ? `<div class="popup-peak-row">
                    <span>${wetIdx >= 0 ? `Wettest: ${MONTH_SHORT[wetIdx]} (${wetMax} mm)` : ''}</span>
                    <span>${sunIdx >= 0 ? `Peak Solar: ${MONTH_SHORT[sunIdx]}` : ''}</span>
                   </div>`
                : '';

        bodyHtml = `
            <div class="popup-metrics">
                <div class="popup-metric-box">
                    <div class="popup-metric-label">Rainfall</div>
                    <div class="popup-metric-value" style="color: #38bdf8">${rainVal !== null ? `${rainVal} mm` : '--'}</div>
                    <div class="popup-metric-sub">${profile.annualRainfall !== null ? `${profile.annualRainfall.toLocaleString()} mm/yr` : ''}</div>
                </div>
                <div class="popup-metric-box">
                    <div class="popup-metric-label">Solar Rad.</div>
                    <div class="popup-metric-value" style="color: #fbbf24">${sradVal !== null ? sradVal.toLocaleString() : '--'}</div>
                    <div class="popup-metric-sub">kJ/m²/day</div>
                </div>
            </div>
            <div class="popup-chart-wrap">
                <div class="popup-chart-caption">
                    <span>12-Month Cycle (click bar)</span>
                    <span>Bars: Rain · Line: Solar</span>
                </div>
                ${chartSvg}
                ${peakHtml}
            </div>
        `;
    }

    const html = `
        <div class="popup-header">
            <span class="popup-title">${title}</span>
            <span class="popup-coords">${coordStr}</span>
        </div>
        ${bodyHtml}
    `;

    if (activePopup) {
        activePopup.remove();
    }

    activePopup = new maplibregl.Popup({
        closeButton: true,
        closeOnClick: false,
        maxWidth: '320px',
    })
        .setLngLat(lngLat)
        .setHTML(html)
        .addTo(map);

    const popupEl = activePopup.getElement();
    if (popupEl) {
        popupEl.querySelectorAll('.popup-bar-hit').forEach((bar) => {
            bar.addEventListener('click', () => {
                if (stopPlayFn) stopPlayFn();
                setMonth(map, Number(bar.dataset.month));
            });
        });
    }
}

function updateLegend(layerType) {
    const legend = document.getElementById('legend');
    const unitTag = document.getElementById('legend-unit');
    const config = LAYER_CONFIG[layerType];

    unitTag.textContent = layerType === 'prec' ? 'mm / month' : 'kJ/m²/day';

    legend.innerHTML = `
        <div class="legend-gradient" style="background: ${config.legendGradient}"></div>
        <div class="legend-labels">
            <span>${config.minLabel}</span>
            <span>${config.midLabel}</span>
            <span>${config.maxLabel}</span>
        </div>
    `;
}

function updateInfoDisplay() {
    const layerEl = document.getElementById('current-layer-name');
    const monthEl = document.getElementById('current-month-name');

    layerEl.textContent = LAYER_CONFIG[currentState.layerType].name;
    monthEl.textContent = MONTH_NAMES[currentState.month - 1];
}

export function getActiveMonth() {
    return currentState.month;
}

export function focusLocation(map, lng, lat, label) {
    flyToLocation(map, lng, lat, 4.5);
    const lngLat = new maplibregl.LngLat(lng, lat);
    showPopup(map, lngLat, label);
}

export function showLoading() {
    document.getElementById('loading-indicator').classList.remove('hidden');
}

export function hideLoading() {
    document.getElementById('loading-indicator').classList.add('hidden');
}
