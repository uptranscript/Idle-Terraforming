import { PRESTIGE, PARAMETERS } from '../config.js';
import { initializeParameters } from '../simulation/parameters.js';
import { computeFingerprint, determinePlanetType, convertState } from './branching.js';

const HABITABILITY_THRESHOLDS = {
  surfaceTemp: { min: 260, max: 320 },
  co2: { min: 200, max: 600 },
  n2: { min: 2000, max: 5000 },
  magneticField: { min: 40, max: 100 },
};

export function checkPrestigeTrigger(state) {
  if (state._runawayGreenhouse || state._runawayGlaciation) {
    return {
      triggered: true,
      type: 'catastrophic',
      reason: state._runawayGreenhouse ? 'Runaway Greenhouse' : 'Runaway Glaciation',
    };
  }

  const hasGreatOxidation = state.tippingPointsCrossed &&
    state.tippingPointsCrossed.includes('great_oxidation');
  if (hasGreatOxidation) {
    return {
      triggered: true,
      type: 'catastrophic',
      reason: 'Great Oxidation Event',
    };
  }

  if (state._destabilizationEvent) {
    return {
      triggered: true,
      type: 'catastrophic',
      reason: `${state._destabilizationEvent.subsystem} Collapse`,
    };
  }

  if (checkAchievementPrestige(state)) {
    return {
      triggered: false,
      available: true,
      type: 'achievement',
      reason: 'Habitability Achieved',
    };
  }

  if (checkManualPrestige(state)) {
    return {
      triggered: false,
      available: true,
      type: 'manual',
      reason: 'Manual Prestige Available',
    };
  }

  return { triggered: false, available: false };
}

function checkAchievementPrestige(state) {
  for (const [param, range] of Object.entries(HABITABILITY_THRESHOLDS)) {
    const value = state.parameters[param];
    if (value === undefined) return false;
    if (value < range.min || value > range.max) return false;
  }
  return true;
}

function checkManualPrestige(state) {
  const elapsed = Date.now() - (state.epochStartTime || 0);
  return elapsed >= PRESTIGE.minEpochDurationMs;
}

export function calculateGeologicalMemory(state) {
  const totalChanges = state.totalParameterChanges || 0;
  return Math.floor(totalChanges * PRESTIGE.geologicalMemoryMultiplier);
}

export function applyPrestige(state, triggerType) {
  const memory = calculateGeologicalMemory(state);
  const previousMemory = state.geologicalMemory || 0;
  const newMemory = previousMemory + memory;

  state._prestigeTriggerReason = triggerType || checkPrestigeTrigger(state).reason;
  const fingerprint = computeFingerprint(state);
  const planetType = determinePlanetType(fingerprint);
  const conversions = convertState(state, planetType);

  state.prestigeHistory = state.prestigeHistory || [];
  state.prestigeHistory.push({
    epoch: state.epoch,
    memory: memory,
    reason: state._prestigeTriggerReason,
    planetType: planetType.id,
    fingerprint,
    conversions,
    timestamp: Date.now(),
  });

  const savedHistory = [...state.prestigeHistory];
  const savedMemory = newMemory;
  const savedPlanetType = planetType;

  initializeParameters(state);

  state.geologicalMemory = savedMemory;
  state.prestigeHistory = savedHistory;
  state.lastPlanetType = savedPlanetType.id;
  state.epochStartTime = Date.now();
  state.totalParameterChanges = 0;
  state.tippingPointsCrossed = [];
  state.varianceBuffer = {};
  state.stabilized = {};
  state.stabilizationOrder = [];
  state._runawayGreenhouse = false;
  state._runawayGlaciation = false;
  state._destabilizationEvent = null;
  state._prestigeTriggerReason = null;

  const ceBonus = savedMemory * PRESTIGE.ceRegenBonusPerMemory;
  state.parameters.coreEnergy = PARAMETERS.coreEnergy.initial + ceBonus;

  if (conversions.minerals) {
    state.parameters.co2 += conversions.minerals * 0.5;
  }

  return { planetType: savedPlanetType, conversions, memory, totalMemory: savedMemory };
}

export function showPrestigeScreen(container, state, onContinue) {
  const trigger = checkPrestigeTrigger(state);
  const memory = calculateGeologicalMemory(state);

  state._prestigeTriggerReason = trigger.reason;
  const fingerprint = computeFingerprint(state);
  const planetType = determinePlanetType(fingerprint);
  const conversions = convertState(state, planetType);

  const isCatastrophic = trigger.type === 'catastrophic';
  const totalMemory = (state.geologicalMemory || 0) + memory;
  const ceBonus = totalMemory * PRESTIGE.ceRegenBonusPerMemory;

  const conversionLines = [];
  if (conversions.minerals > 0) conversionLines.push(`Minerals: +${conversions.minerals}`);
  if (conversions.fuel > 0) conversionLines.push(`Fuel: +${conversions.fuel}`);
  if (conversions.geologicalLayers > 0) conversionLines.push(`Geological Layers: +${conversions.geologicalLayers}`);
  const conversionHtml = conversionLines.length > 0
    ? conversionLines.map(l => `<div style="color:#aaccee;padding:2px 0">${l}</div>`).join('')
    : '<div style="color:#666">No conversions</div>';

  const bonusText = planetType.bonus && Object.keys(planetType.bonus).length > 0
    ? Object.entries(planetType.bonus).map(([k, v]) => `${k}: ×${v}`).join(', ')
    : 'None';

  const panel = document.createElement('div');
  panel.className = 'overlay-panel';
  panel.innerHTML = `
    <h2>${isCatastrophic ? '💥' : '💫'} Geological Prestige</h2>
    <div style="max-width:420px;text-align:center;line-height:1.6">
      <p style="color:${isCatastrophic ? '#ff8866' : '#88cc88'};margin-bottom:8px;font-size:14px">
        ${trigger.reason}
      </p>

      <div style="margin:12px 0;padding:12px;background:#1a2a3a;border:1px solid #2a4a5a">
        <div style="color:#88aacc;font-size:12px">Planet Classification</div>
        <div style="font-size:18px;color:#ffcc44;margin:6px 0">${planetType.name}</div>
        <div style="font-size:11px;color:#8888aa">${planetType.description}</div>
        <div style="font-size:10px;color:#6688aa;margin-top:4px">Bonus: ${bonusText}</div>
      </div>

      <div style="display:flex;gap:12px;margin:12px 0">
        <div style="flex:1;padding:10px;background:#1a1a2a;border:1px solid #2a2a3a">
          <div style="color:#88aacc;font-size:11px">Memory Earned</div>
          <div style="font-size:20px;color:#ffcc44;margin:4px 0">+${memory}</div>
          <div style="color:#6688aa;font-size:10px">Total: ${totalMemory}</div>
        </div>
        <div style="flex:1;padding:10px;background:#1a1a2a;border:1px solid #2a2a3a">
          <div style="color:#88aacc;font-size:11px">CE Bonus</div>
          <div style="font-size:20px;color:#88ff88;margin:4px 0">+${ceBonus.toFixed(1)}/s</div>
          <div style="color:#6688aa;font-size:10px">From memory</div>
        </div>
      </div>

      <div style="margin:12px 0;padding:10px;background:#1a1a2a;border:1px solid #2a2a3a;text-align:left">
        <div style="color:#88aacc;font-size:11px;margin-bottom:6px;text-align:center">State Conversion</div>
        ${conversionHtml}
      </div>

      <div style="margin-top:4px;font-size:10px;color:#6666aa">
        Epoch ${state.epoch} → Epoch ${state.epoch + 1}
      </div>
    </div>
    <button class="btn-pixel" style="margin-top:16px">Begin Epoch ${state.epoch + 1}</button>
  `;

  panel.querySelector('.btn-pixel').addEventListener('click', () => {
    applyPrestige(state, trigger.reason);
    panel.remove();
    if (onContinue) onContinue(state);
  });

  container.appendChild(panel);
}

export function showManualPrestigeButton(container, state) {
  const trigger = checkPrestigeTrigger(state);
  if (!trigger.available) return null;

  const btn = document.createElement('button');
  btn.className = 'btn-pixel';
  btn.style.cssText = 'font-size:10px;padding:3px 8px;';
  btn.textContent = trigger.type === 'achievement'
    ? '🌟 Prestige (Habitability)'
    : '🔄 Prestige (Manual)';
  btn.addEventListener('click', () => {
    showPrestigeScreen(container, state, (newState) => {
      const paramPanel = document.querySelector('#param-panel');
      if (paramPanel) paramPanel.remove();
      const actionPanel = document.querySelector('#action-panel');
      if (actionPanel) actionPanel.remove();
      const subPanel = document.querySelector('#subsystem-panel');
      if (subPanel) subPanel.remove();
      initUI(newState);
    });
  });

  return btn;
}
