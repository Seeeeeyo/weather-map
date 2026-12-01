/**
 * table.js
 *
 * Sortable, searchable country climate table view derived from WorldClim 2.1 data.
 * Clicking a row flies the 3D globe to that location and opens its 12-month profile.
 */

import { buildCountryClimateRows } from './countries.js';
import { isGridLoaded } from './data.js';

const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

let sortKey = 'sunnyDays';
let sortDir = 'desc';
let searchQuery = '';
let cachedRows = [];
let callbacks = null;

export function initTableView(opts) {
    callbacks = opts;

    const btnGlobe = document.getElementById('view-globe');
    const btnTable = document.getElementById('view-table');
    const tableView = document.getElementById('table-view');
    const searchInput = document.getElementById('table-search');

    const setMode = (mode) => {
        const isTable = mode === 'table';
        tableView.classList.toggle('hidden', !isTable);
        document.body.classList.toggle('table-active', isTable);

        btnGlobe.classList.toggle('active', !isTable);
        btnGlobe.setAttribute('aria-pressed', String(!isTable));
        btnTable.classList.toggle('active', isTable);
        btnTable.setAttribute('aria-pressed', String(isTable));

        if (isTable) {
            refreshTableView();
        }
    };

    btnGlobe.addEventListener('click', () => setMode('globe'));
    btnTable.addEventListener('click', () => setMode('table'));

    searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value.trim().toLowerCase();
        renderRows();
    });

    document.querySelectorAll('#climate-table th[data-sort]').forEach((th) => {
        th.addEventListener('click', () => {
            const key = th.dataset.sort;
            if (sortKey === key) {
                sortDir = sortDir === 'desc' ? 'asc' : 'desc';
            } else {
                sortKey = key;
                sortDir = key === 'country' || key === 'region' ? 'asc' : 'desc';
            }
            updateSortHeaders();
            renderRows();
        });
    });

    updateSortHeaders();

    return { setMode };
}

export function refreshTableView() {
    if (!isGridLoaded() || !callbacks) return;
    const month = callbacks.getActiveMonth();
    cachedRows = buildCountryClimateRows(month);

    const monthLabel = MONTH_SHORT[month - 1];
    const mRainHeader = document.getElementById('th-month-rain');
    const mSolarHeader = document.getElementById('th-month-solar');
    if (mRainHeader) mRainHeader.querySelector('.th-label').textContent = `${monthLabel} Rain`;
    if (mSolarHeader) mSolarHeader.querySelector('.th-label').textContent = `${monthLabel} Solar`;

    renderRows();
}

function updateSortHeaders() {
    document.querySelectorAll('#climate-table th[data-sort]').forEach((th) => {
        const key = th.dataset.sort;
        if (key === sortKey) {
            th.setAttribute('aria-sort', sortDir === 'asc' ? 'ascending' : 'descending');
            th.classList.add('sorted');
        } else {
            th.setAttribute('aria-sort', 'none');
            th.classList.remove('sorted');
        }
    });
}

function renderRows() {
    const tbody = document.getElementById('climate-table-body');
    const countEl = document.getElementById('table-count');
    if (!tbody) return;

    if (!isGridLoaded()) {
        tbody.innerHTML = `<tr><td colspan="7" class="table-empty">Loading WorldClim 2.1 grid...</td></tr>`;
        return;
    }

    const filtered = cachedRows.filter((r) => {
        if (!searchQuery) return true;
        return (
            r.country.toLowerCase().includes(searchQuery) ||
            r.city.toLowerCase().includes(searchQuery) ||
            r.region.toLowerCase().includes(searchQuery)
        );
    });

    filtered.sort((a, b) => {
        const va = a[sortKey];
        const vb = b[sortKey];
        if (typeof va === 'string' && typeof vb === 'string') {
            return sortDir === 'asc' ? va.localeCompare(vb) : vb.localeCompare(va);
        }
        const na = va ?? -Infinity;
        const nb = vb ?? -Infinity;
        return sortDir === 'asc' ? na - nb : nb - na;
    });

    if (countEl) {
        countEl.textContent = `${filtered.length} locations`;
    }

    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" class="table-empty">No matching countries or cities.</td></tr>`;
        return;
    }

    const maxSun = 345;
    const maxRain = 4000;

    tbody.innerHTML = filtered
        .map((r) => {
            const sunPct = Math.min(100, Math.round(((r.sunnyDays ?? 0) / maxSun) * 100));
            const rainPct = Math.min(100, Math.round(((r.annualRain ?? 0) / maxRain) * 100));
            return `
                <tr class="climate-row" data-lng="${r.lng}" data-lat="${r.lat}" data-label="${r.country} (${r.city})" tabindex="0">
                    <td>
                        <div class="cell-country">${r.country}</div>
                        <div class="cell-city">${r.city}</div>
                    </td>
                    <td class="cell-region">${r.region}</td>
                    <td class="cell-num">
                        <div class="bar-cell">
                            <span class="bar-val sun-val">${r.sunnyDays} d</span>
                            <div class="mini-bar"><div class="mini-fill sun-fill" style="width:${sunPct}%"></div></div>
                        </div>
                    </td>
                    <td class="cell-num">${r.avgSolar !== null ? r.avgSolar.toLocaleString() : '--'}</td>
                    <td class="cell-num">
                        <div class="bar-cell">
                            <span class="bar-val rain-val">${r.annualRain.toLocaleString()} mm</span>
                            <div class="mini-bar"><div class="mini-fill rain-fill" style="width:${rainPct}%"></div></div>
                        </div>
                    </td>
                    <td class="cell-num">${r.monthRain !== null ? `${r.monthRain} mm` : '--'}</td>
                    <td class="cell-num">${r.monthSolar !== null ? r.monthSolar.toLocaleString() : '--'}</td>
                </tr>
            `;
        })
        .join('');

    tbody.querySelectorAll('.climate-row').forEach((tr) => {
        const activate = () => {
            const lng = Number(tr.dataset.lng);
            const lat = Number(tr.dataset.lat);
            const label = tr.dataset.label;
            callbacks.onSelectLocation(lng, lat, label);
        };
        tr.addEventListener('click', activate);
        tr.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                activate();
            }
        });
    });
}
