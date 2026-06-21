import { PRESTIGE, PARAMETERS } from '../config.js';
import { initializeParameters } from '../simulation/parameters.js';

export function checkPrestigeTrigger(state) {
  if (state._runawayGreenhouse || state._runawayGlaciation) {
    return {
      triggered: true,
      reason: state._runawayGreenhouse ? 'Runaway Greenhouse' : 'Runaway Glaciation',
      catastrophic: true,
    };
  }

  const hasGreatOxidation = state.tippingPointsCrossed &&
    state.tippingPointsCrossed.includes('great_oxidation');
  if (hasGreatOxidation) {
    return {
      triggered: true,
      reason: 'Great Oxidation Event',
      catastrophic: true,
    };
  }

  return { triggered: false };
}

export function calculateGeologicalMemory(state) {
  const totalChanges = state.totalParameterChanges || 0;
  return Math.floor(totalChanges * PRESTIGE.geologicalMemoryMultiplier);
}

export function applyPrestige(state) {
  const memory = calculateGeologicalMemory(state);
  const previousMemory = state.geologicalMemory || 0;
  const newMemory = previousMemory + memory;

  state.prestigeHistory = state.prestigeHistory || [];
  state.prestigeHistory.push({
    epoch: state.epoch,
    memory: memory,
    reason: checkPrestigeTrigger(state).reason,
    timestamp: Date.now(),
  });

  const savedHistory = [...state.prestigeHistory];
  const savedMemory = newMemory;

  initializeParameters(state);

  state.geologicalMemory = savedMemory;
  state.prestigeHistory = savedHistory;
  state.epochStartTime = Date.now();
  state.totalParameterChanges = 0;
  state.tippingPointsCrossed = [];
  state.varianceBuffer = {};
  state._runawayGreenhouse = false;
  state._runawayGlaciation = false;

  const ceBonus = savedMemory * PRESTIGE.ceRegenBonusPerMemory;
  state.parameters.coreEnergy = PARAMETERS.coreEnergy.initial + ceBonus;
}

export function showPrestigeScreen(container, state, onContinue) {
  const trigger = checkPrestigeTrigger(state);
  const memory = calculateGeologicalMemory(state);

  const panel = document.createElement('div');
  panel.className = 'overlay-panel';
  panel.innerHTML = `
    <h2>💫 Geological Prestige</h2>
    <div style="max-width:380px;text-align:center;line-height:1.8">
      <p style="color:#ff8866;margin-bottom:12px">${trigger.reason}</p>
      <p>Your planet's story is written in stone.</p>
      <div style="margin:16px 0;padding:12px;background:#1a1a2a;border:1px solid #2a2a3a">
        <div style="color:#88aacc">Geological Memory Earned</div>
        <div style="font-size:24px;color:#ffcc44;margin:8px 0">+${memory}</div>
        <div style="color:#6688aa;font-size:11px">
          Total: ${(state.geologicalMemory || 0) + memory}
        </div>
      </div>
      <p style="font-size:11px;color:#8888aa">
        Memory increases Core Energy regeneration.
        <br>CE Bonus: +${((state.geologicalMemory || 0) + memory) * PRESTIGE.ceRegenBonusPerMemory} CE/s
      </p>
    </div>
    <button class="btn-pixel" style="margin-top:16px">Begin New Epoch</button>
  `;

  panel.querySelector('.btn-pixel').addEventListener('click', () => {
    applyPrestige(state);
    panel.remove();
    if (onContinue) onContinue(state);
  });

  container.appendChild(panel);
}
