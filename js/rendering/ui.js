import { PARAMETERS, PARAMETER_LAYERS, VOLCANISM } from '../config.js';
import { getActiveParameters, clampParameter } from '../simulation/parameters.js';
import { checkProximity } from '../simulation/tipping-points.js';
import { getCanvasRect, screenToCanvas } from './canvas.js';
import { hitTestLayer, setSelectedLayer } from './cross-section.js';

let overlay = null;
let parameterBars = {};
let actionButtons = {};
let inspectTooltip = null;
let initialized = false;

const COUPLING_ARROWS = [
  { from: 'co2', to: 'surfaceTemp', label: 'Greenhouse', color: '#ff8844' },
  { from: 'magneticField', to: 'co2', label: 'Atmosphere retention', color: '#4488ff' },
  { from: 'coreEnergy', to: 'magneticField', label: 'Field generation', color: '#ff4444' },
  { from: 'surfaceTemp', to: 'h2o', label: 'Water cycle', color: '#44aaff' },
  { from: 'h2o', to: 'oceanCoverage', label: 'Ocean formation', color: '#2288cc' },
  { from: 'o2', to: 'ozone', label: 'Ozone production', color: '#88ff88' },
];

export function initUI(state) {
  overlay = document.getElementById('ui-overlay');
  if (!overlay) return;

  overlay.innerHTML = '';
  buildParameterPanel(state);
  buildActionPanel(state);
  buildInspectTooltip();
  setupCanvasInteraction();
  initialized = true;
}

function buildParameterPanel(state) {
  const panel = document.createElement('div');
  panel.id = 'param-panel';
  panel.style.cssText = `
    position: absolute; right: 8px; top: 8px;
    width: 220px; max-height: calc(100% - 16px);
    overflow-y: auto; padding: 8px;
    background: rgba(10,10,18,0.85);
    border: 1px solid #2a2a3a;
    font-family: monospace; font-size: 11px;
    pointer-events: auto;
  `;

  const active = getActiveParameters(state.epoch);
  let currentLayer = 0;

  for (const key of active) {
    const def = PARAMETERS[key];
    const layer = def.layer;

    if (layer !== currentLayer) {
      currentLayer = layer;
      const header = document.createElement('div');
      header.textContent = `─── Layer ${layer} ───`;
      header.style.cssText = 'color:#5a5a7a;text-align:center;margin:6px 0 4px;';
      panel.appendChild(header);
    }

    const row = document.createElement('div');
    row.style.cssText = 'margin-bottom: 4px;';

    const label = document.createElement('div');
    label.style.cssText = 'display:flex;justify-content:space-between;margin-bottom:1px;';
    label.innerHTML = `<span>${def.name}</span><span class="param-value" data-param="${key}">0</span>`;

    const barOuter = document.createElement('div');
    barOuter.style.cssText = `
      width:100%; height:6px;
      background:#1a1a2a; border:1px solid #2a2a3a;
    `;

    const barInner = document.createElement('div');
    barInner.className = 'param-bar-fill';
    barInner.dataset.param = key;
    barInner.style.cssText = `
      height:100%; width:0%; transition: width 0.3s;
    `;

    barOuter.appendChild(barInner);
    row.appendChild(label);
    row.appendChild(barOuter);
    panel.appendChild(row);

    parameterBars[key] = { bar: barInner, value: label.querySelector('.param-value') };
  }

  overlay.appendChild(panel);
}

function buildActionPanel(state) {
  const panel = document.createElement('div');
  panel.id = 'action-panel';
  panel.style.cssText = `
    position: absolute; left: 8px; bottom: 8px;
    display: flex; flex-direction: column; gap: 6px;
    pointer-events: auto;
  `;

  const volcanoBtn = document.createElement('button');
  volcanoBtn.className = 'btn-pixel';
  volcanoBtn.textContent = '🌋 Eruption';
  volcanoBtn.title = `Cost: ${VOLCANISM.ceCost} CE → +${VOLCANISM.co2Production} CO₂, +${VOLCANISM.n2Production} N₂, +${VOLCANISM.h2oProduction} H₂O`;
  volcanoBtn.addEventListener('click', () => triggerVolcanism(state));
  actionButtons.volcano = volcanoBtn;
  panel.appendChild(volcanoBtn);

  overlay.appendChild(panel);
}

function buildInspectTooltip() {
  inspectTooltip = document.createElement('div');
  inspectTooltip.id = 'inspect-tooltip';
  inspectTooltip.className = 'hidden';
  inspectTooltip.style.cssText = `
    position: absolute;
    padding: 6px 10px;
    background: rgba(10,10,18,0.95);
    border: 1px solid #4a4a6a;
    font-family: monospace; font-size: 11px;
    pointer-events: none; z-index: 50;
    max-width: 200px; line-height: 1.4;
  `;
  overlay.appendChild(inspectTooltip);
}

function setupCanvasInteraction() {
  const canvas = document.getElementById('game-canvas');
  if (!canvas) return;

  let hoverTimeout = null;

  canvas.addEventListener('click', (e) => {
    const { x, y } = screenToCanvas(e.clientX, e.clientY);
    const layerId = hitTestLayer(x, y);
    setSelectedLayer(layerId);
  });

  canvas.addEventListener('mousemove', (e) => {
    const { x, y } = screenToCanvas(e.clientX, e.clientY);

    clearTimeout(hoverTimeout);
    inspectTooltip.classList.add('hidden');

    hoverTimeout = setTimeout(() => {
      const arrow = hitTestCouplingArrow(x, y);
      if (arrow) {
        showArrowTooltip(arrow, e.clientX, e.clientY);
      }
    }, 400);
  });

  canvas.addEventListener('mouseleave', () => {
    clearTimeout(hoverTimeout);
    inspectTooltip.classList.add('hidden');
  });
}

function hitTestCouplingArrow(_x, _y) {
  return null;
}

function showArrowTooltip(arrow, screenX, screenY) {
  inspectTooltip.textContent = `${arrow.label}: ${arrow.from} → ${arrow.to}`;
  inspectTooltip.style.left = `${screenX + 12}px`;
  inspectTooltip.style.top = `${screenY - 20}px`;
  inspectTooltip.classList.remove('hidden');
}

function triggerVolcanism(state) {
  if (state.parameters.coreEnergy < VOLCANISM.ceCost) return;

  state.parameters.coreEnergy -= VOLCANISM.ceCost;
  state.parameters.co2 = clampParameter('co2', state.parameters.co2 + VOLCANISM.co2Production);
  state.parameters.n2 = clampParameter('n2', state.parameters.n2 + VOLCANISM.n2Production);

  if (state.epoch >= 2 && state.parameters.h2o !== undefined) {
    state.parameters.h2o = clampParameter('h2o', state.parameters.h2o + VOLCANISM.h2oProduction);
  }
}

export function renderUI(state) {
  if (!initialized) return;

  const active = getActiveParameters(state.epoch);
  for (const key of active) {
    const bar = parameterBars[key];
    if (!bar) continue;

    const def = PARAMETERS[key];
    const value = state.parameters[key] || 0;
    const pct = ((value - def.min) / (def.max - def.min)) * 100;

    bar.bar.style.width = `${Math.min(100, Math.max(0, pct))}%`;
    bar.bar.style.background = getBarColor(key, pct, state);
    bar.value.textContent = `${Math.floor(value)} ${def.unit}`;
  }

  if (actionButtons.volcano) {
    actionButtons.volcano.disabled = state.parameters.coreEnergy < VOLCANISM.ceCost;
  }
}

function getBarColor(key, pct, state) {
  const warnings = checkProximity(state);
  const hasWarning = warnings.some(w => w.parameter === key);

  if (hasWarning) {
    return pct > 80 ? '#ff4444' : '#ffaa00';
  }

  if (pct > 80) return '#44aa44';
  if (pct > 40) return '#88aa44';
  if (pct > 20) return '#aaaa44';
  return '#aa6644';
}

export function renderCouplingArrows(ctx, state) {
  const active = getActiveParameters(state.epoch);

  for (const arrow of COUPLING_ARROWS) {
    if (!active.includes(arrow.from) || !active.includes(arrow.to)) continue;

    ctx.strokeStyle = arrow.color + '66';
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.stroke();
    ctx.setLineDash([]);
  }
}
