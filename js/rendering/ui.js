import { PARAMETERS, PARAMETER_LAYERS, VOLCANISM, GAS_VENT, MAGNETIC_PULSE } from '../config.js';
import { getActiveParameters, clampParameter } from '../simulation/parameters.js';
import { checkProximity } from '../simulation/tipping-points.js';
import { getCanvasRect, screenToCanvas } from './canvas.js';
import { hitTestLayer, setSelectedLayer } from './cross-section.js';
import {
  getActiveSubsystems, checkSubsystemEligibility,
  stabilizeSubsystem, getHealthState,
  isParameterLocked, getLockedResources, getClosedPlanetPaths,
} from '../systems/simplification.js';
import { checkPrestigeTrigger, showManualPrestigeButton } from '../systems/prestige.js';

let overlay = null;
let parameterBars = {};
let actionButtons = {};
let stabilizeButtons = {};
let healthMeters = {};
let inspectTooltip = null;
let initialized = false;
let currentState = null;
let clickState = null;

const CLICK_REWARDS = {
  core:       { param: 'coreEnergy', amount: 3, label: '+3 CE', color: '#ffcc44' },
  mantle:     { param: 'coreEnergy', amount: 1, label: '+1 CE', color: '#ff8844' },
  crust:      { param: 'co2',        amount: 2, label: '+2 CO₂', color: '#ffaa44' },
  atmosphere: { param: 'n2',         amount: 1, label: '+1 N₂', color: '#88aaff' },
  space:      { param: 'magneticField', amount: 0.5, label: '+0.5% Field', color: '#4488ff' },
};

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
  parameterBars = {};
  actionButtons = {};
  stabilizeButtons = {};
  healthMeters = {};
  currentState = state;
  buildParameterPanel(state);
  buildActionPanel(state);
  buildSubsystemPanel(state);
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

  const ventBtn = document.createElement('button');
  ventBtn.className = 'btn-pixel';
  ventBtn.textContent = '💨 Gas Vent';
  ventBtn.title = `${GAS_VENT.ceCost} CE → +${GAS_VENT.co2Production} CO₂`;
  ventBtn.addEventListener('click', () => {
    if (state.parameters.coreEnergy < GAS_VENT.ceCost) return;
    state.parameters.coreEnergy -= GAS_VENT.ceCost;
    const prev = state.parameters.co2;
    state.parameters.co2 = clampParameter('co2', state.parameters.co2 + GAS_VENT.co2Production);
    showFloatingText(`+${Math.floor(state.parameters.co2 - prev)} CO₂`, '#ffaa44');
  });
  actionButtons.vent = ventBtn;
  panel.appendChild(ventBtn);

  const volcanoBtn = document.createElement('button');
  volcanoBtn.className = 'btn-pixel';
  volcanoBtn.textContent = '🌋 Eruption';
  volcanoBtn.title = `${VOLCANISM.ceCost} CE → +${VOLCANISM.co2Production} CO₂, +${VOLCANISM.n2Production} N₂`;
  volcanoBtn.addEventListener('click', () => triggerVolcanism(state));
  actionButtons.volcano = volcanoBtn;
  panel.appendChild(volcanoBtn);

  const magnetBtn = document.createElement('button');
  magnetBtn.className = 'btn-pixel';
  magnetBtn.textContent = '🧲 Magnetic Pulse';
  magnetBtn.title = `${MAGNETIC_PULSE.ceCost} CE → +${MAGNETIC_PULSE.fieldBoost}% Magnetic Field`;
  magnetBtn.addEventListener('click', () => {
    if (state.parameters.coreEnergy < MAGNETIC_PULSE.ceCost) return;
    state.parameters.coreEnergy -= MAGNETIC_PULSE.ceCost;
    const prev = state.parameters.magneticField;
    state.parameters.magneticField = clampParameter('magneticField', state.parameters.magneticField + MAGNETIC_PULSE.fieldBoost);
    showFloatingText(`+${Math.floor(state.parameters.magneticField - prev)}% Field`, '#4488ff');
  });
  actionButtons.magnet = magnetBtn;
  panel.appendChild(magnetBtn);

  const prestigeSlot = document.createElement('div');
  prestigeSlot.id = 'prestige-slot';
  panel.appendChild(prestigeSlot);

  overlay.appendChild(panel);
}

function buildSubsystemPanel(state) {
  const panel = document.createElement('div');
  panel.id = 'subsystem-panel';
  panel.style.cssText = `
    position: absolute; right: 8px; bottom: 8px;
    width: 220px; padding: 8px;
    background: rgba(10,10,18,0.85);
    border: 1px solid #2a2a3a;
    font-family: monospace; font-size: 11px;
    pointer-events: auto;
  `;

  const title = document.createElement('div');
  title.textContent = '─── Subsystems ───';
  title.style.cssText = 'color:#5a5a7a;text-align:center;margin-bottom:6px;';
  panel.appendChild(title);

  const active = getActiveSubsystems(state.epoch);
  for (const [id, sub] of Object.entries(active)) {
    const row = document.createElement('div');
    row.style.cssText = 'margin-bottom: 6px;';

    const isStabilized = state.stabilized && state.stabilized[id];

    if (isStabilized) {
      const label = document.createElement('div');
      label.style.cssText = 'display:flex;justify-content:space-between;margin-bottom:2px;';
      label.innerHTML = `<span style="color:#88aacc">🔒 ${sub.name}</span><span class="health-value" data-sub="${id}">100%</span>`;
      row.appendChild(label);

      const meterOuter = document.createElement('div');
      meterOuter.style.cssText = 'width:100%;height:8px;background:#1a1a2a;border:1px solid #2a2a3a;';
      const meterInner = document.createElement('div');
      meterInner.className = 'health-meter-fill';
      meterInner.dataset.sub = id;
      meterInner.style.cssText = 'height:100%;width:100%;background:#44aa44;transition:width 0.3s;';
      meterOuter.appendChild(meterInner);
      row.appendChild(meterOuter);

      healthMeters[id] = {
        bar: meterInner,
        value: label.querySelector('.health-value'),
      };
    } else {
      const label = document.createElement('div');
      label.textContent = sub.name;
      label.style.cssText = 'margin-bottom:2px;color:#8888aa;';
      row.appendChild(label);

      const btn = document.createElement('button');
      btn.className = 'btn-pixel';
      btn.style.cssText = 'width:100%;font-size:10px;padding:3px 8px;';
      btn.textContent = 'Stabilize';
      btn.disabled = true;
      btn.addEventListener('click', () => showStabilizationConfirm(state, id));
      row.appendChild(btn);

      const reason = document.createElement('div');
      reason.className = 'stabilize-reason';
      reason.dataset.sub = id;
      reason.style.cssText = 'color:#666;font-size:9px;margin-top:2px;';
      row.appendChild(reason);

      stabilizeButtons[id] = { btn, reason };
    }

    panel.appendChild(row);
  }

  overlay.appendChild(panel);
}

function showStabilizationConfirm(state, subsystemId) {
  const sub = getActiveSubsystems(state.epoch)[subsystemId];
  if (!sub) return;

  const panel = document.createElement('div');
  panel.className = 'overlay-panel';
  panel.style.cssText += 'padding:24px;';

  const lockedResources = getLockedResources(subsystemId);
  const closedPaths = getClosedPlanetPaths(state, subsystemId);

  const paramSnapshot = sub.parameters
    .filter(p => state.parameters[p] !== undefined)
    .map(p => {
      const def = PARAMETERS[p];
      return `<div style="display:flex;justify-content:space-between;padding:2px 0">
        <span>${def.name}</span><span>${Math.floor(state.parameters[p])} ${def.unit}</span>
      </div>`;
    }).join('');

  const lostList = lockedResources.length > 0
    ? lockedResources.map(r => `<div style="color:#ff8866;padding:1px 0">✕ ${r.name} (no longer adjustable)</div>`).join('')
    : '<div style="color:#88aa88">No resources lost</div>';

  const pathsList = closedPaths.length > 0
    ? closedPaths.map(p => `<div style="color:#ffaa44;padding:1px 0">⚠ ${p}</div>`).join('')
    : '<div style="color:#88aa88">No paths closed</div>';

  panel.innerHTML = `
    <h2>Stabilize ${sub.name}?</h2>
    <div style="max-width:380px;margin-top:16px">
      <div style="margin-bottom:16px">
        <div style="color:#88aacc;margin-bottom:6px;font-size:12px">Parameter Values (will be locked)</div>
        <div style="background:#1a1a2a;padding:8px;border:1px solid #2a2a3a">${paramSnapshot}</div>
      </div>
      <div style="margin-bottom:16px">
        <div style="color:#88aacc;margin-bottom:6px;font-size:12px">Resources Lost</div>
        <div style="background:#1a1a2a;padding:8px;border:1px solid #2a2a3a">${lostList}</div>
      </div>
      <div style="margin-bottom:24px">
        <div style="color:#88aacc;margin-bottom:6px;font-size:12px">Planet Paths Closed</div>
        <div style="background:#1a1a2a;padding:8px;border:1px solid #2a2a3a">${pathsList}</div>
      </div>
      <div style="display:flex;justify-content:space-between">
        <button class="btn-pixel" data-action="cancel">Cancel</button>
        <button class="btn-pixel" data-action="confirm" style="background:#2a3a2a;border-color:#4a7a4a">
          Confirm Stabilization
        </button>
      </div>
    </div>
  `;

  panel.querySelector('[data-action="cancel"]').addEventListener('click', () => panel.remove());
  panel.querySelector('[data-action="confirm"]').addEventListener('click', () => {
    stabilizeSubsystem(state, subsystemId);
    panel.remove();
    const subPanel = document.querySelector('#subsystem-panel');
    if (subPanel) subPanel.remove();
    buildSubsystemPanel(state);
  });

  document.getElementById('game-container').appendChild(panel);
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
    if (layerId && clickState) {
      handleLayerClick(layerId, e.clientX, e.clientY);
    }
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

function handleLayerClick(layerId, screenX, screenY) {
  const reward = CLICK_REWARDS[layerId];
  if (!reward || !clickState) return;
  clickState.parameters[reward.param] = clampParameter(
    reward.param,
    (clickState.parameters[reward.param] || 0) + reward.amount
  );
  showFloatingTextAt(reward.label, reward.color, screenX, screenY);
}

function showFloatingTextAt(text, color, screenX, screenY) {
  if (!overlay) return;
  const rect = overlay.getBoundingClientRect();
  const el = document.createElement('div');
  el.textContent = text;
  el.style.cssText = `
    position: absolute;
    left: ${screenX - rect.left}px;
    top: ${screenY - rect.top - 20}px;
    color: ${color};
    font-family: monospace;
    font-size: 14px;
    font-weight: bold;
    pointer-events: none;
    text-shadow: 0 0 4px rgba(0,0,0,0.8);
    animation: floatUp 0.8s ease-out forwards;
    z-index: 60;
  `;
  overlay.appendChild(el);
  setTimeout(() => el.remove(), 800);
}

function triggerVolcanism(state) {
  if (state.parameters.coreEnergy < VOLCANISM.ceCost) return;

  state.parameters.coreEnergy -= VOLCANISM.ceCost;
  state.parameters.co2 = clampParameter('co2', state.parameters.co2 + VOLCANISM.co2Production);
  state.parameters.n2 = clampParameter('n2', state.parameters.n2 + VOLCANISM.n2Production);

  if (state.epoch >= 2 && state.parameters.h2o !== undefined) {
    state.parameters.h2o = clampParameter('h2o', state.parameters.h2o + VOLCANISM.h2oProduction);
  }

  showFloatingText(`+${VOLCANISM.co2Production} CO₂  +${VOLCANISM.n2Production} N₂`, '#ff8844');
}

function showFloatingText(text, color) {
  if (!overlay) return;
  const el = document.createElement('div');
  el.textContent = text;
  el.style.cssText = `
    position: absolute;
    left: 120px; bottom: 80px;
    color: ${color};
    font-family: monospace;
    font-size: 16px;
    font-weight: bold;
    pointer-events: none;
    text-shadow: 0 0 4px rgba(0,0,0,0.8);
    animation: floatUp 1.2s ease-out forwards;
    z-index: 60;
  `;
  overlay.appendChild(el);
  setTimeout(() => el.remove(), 1200);
}

export function renderUI(state) {
  if (!initialized) return;
  currentState = state;
  clickState = state;

  const active = getActiveParameters(state.epoch);
  for (const key of active) {
    const bar = parameterBars[key];
    if (!bar) continue;

    const def = PARAMETERS[key];
    const value = state.parameters[key] || 0;
    const pct = ((value - def.min) / (def.max - def.min)) * 100;
    const locked = isParameterLocked(state, key);

    bar.bar.style.width = `${Math.min(100, Math.max(0, pct))}%`;
    bar.bar.style.background = locked ? '#4a6a8a' : getBarColor(key, pct, state);
    bar.value.textContent = locked
      ? `🔒 ${Math.floor(value)} ${def.unit}`
      : `${Math.floor(value)} ${def.unit}`;
  }

  if (actionButtons.volcano) {
    actionButtons.volcano.disabled = state.parameters.coreEnergy < VOLCANISM.ceCost;
  }
  if (actionButtons.vent) {
    actionButtons.vent.disabled = state.parameters.coreEnergy < GAS_VENT.ceCost;
  }
  if (actionButtons.magnet) {
    actionButtons.magnet.disabled = state.parameters.coreEnergy < MAGNETIC_PULSE.ceCost;
  }

  updateSubsystemPanel(state);
  updatePrestigeButton(state);
}

function updatePrestigeButton(state) {
  const slot = document.getElementById('prestige-slot');
  if (!slot) return;

  const trigger = checkPrestigeTrigger(state);
  if (trigger.available && !slot.hasChildNodes()) {
    const btn = showManualPrestigeButton(document.getElementById('game-container'), state);
    if (btn) slot.appendChild(btn);
  } else if (!trigger.available && slot.hasChildNodes()) {
    slot.innerHTML = '';
  }
}

function updateSubsystemPanel(state) {
  for (const [id, meter] of Object.entries(healthMeters)) {
    if (!state.stabilized || !state.stabilized[id]) continue;
    const health = state.stabilized[id].health;
    const healthState = getHealthState(health);
    meter.bar.style.width = `${Math.max(0, health)}%`;
    meter.bar.style.background =
      healthState === 'green' ? '#44aa44' :
      healthState === 'yellow' ? '#aaaa44' : '#aa4444';
    meter.value.textContent = `${Math.floor(health)}%`;

    if (healthState === 'yellow') {
      meter.bar.style.outline = '1px solid #aaaa44';
    } else if (healthState === 'red') {
      meter.bar.style.outline = '1px solid #ff4444';
      meter.bar.style.animation = 'none';
    } else {
      meter.bar.style.outline = 'none';
    }
  }

  for (const [id, ui] of Object.entries(stabilizeButtons)) {
    const eligibility = checkSubsystemEligibility(state, id);
    ui.btn.disabled = !eligibility.eligible;
    ui.reason.textContent = eligibility.reason;
    ui.reason.style.color = eligibility.eligible ? '#88cc88' : '#666';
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
