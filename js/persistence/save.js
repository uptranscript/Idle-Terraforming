const SAVE_KEY = 'planet_autobiography_save';
const SAVE_VERSION = 1;

export function saveGame(state) {
  const saveData = {
    version: SAVE_VERSION,
    timestamp: Date.now(),
    epoch: state.epoch,
    parameters: { ...state.parameters },
    stabilized: { ...state.stabilized },
    geologicalMemory: state.geologicalMemory || 0,
    prestigeHistory: state.prestigeHistory || [],
    epochStartTime: state.epochStartTime,
    totalParameterChanges: state.totalParameterChanges || 0,
    varianceBuffer: state.varianceBuffer || {},
    tippingPointsCrossed: state.tippingPointsCrossed || [],
    stabilizationOrder: state.stabilizationOrder || [],
  };

  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
    return true;
  } catch (e) {
    console.error('Save failed:', e);
    return false;
  }
}

export function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;

    const data = JSON.parse(raw);

    if (!data || typeof data.version !== 'number') {
      return { error: 'corrupt', message: 'Save data is corrupted.' };
    }

    if (data.version > SAVE_VERSION) {
      return {
        error: 'future_version',
        message: `Save requires version ${data.version}, but game is version ${SAVE_VERSION}.`,
      };
    }

    const migrated = migrate(data);
    return { save: migrated };
  } catch (e) {
    console.error('Load failed:', e);
    return { error: 'corrupt', message: 'Failed to parse save data.' };
  }
}

function migrate(data) {
  let current = data;
  const migrations = [
    // v1 is the initial version, no migration needed
  ];

  for (let v = current.version; v < SAVE_VERSION; v++) {
    if (migrations[v]) {
      current = migrations[v](current);
      current.version = v + 1;
    }
  }

  return current;
}

export function applySaveToState(state, saveData) {
  state.epoch = saveData.epoch;
  state.parameters = { ...saveData.parameters };
  state.stabilized = saveData.stabilized || {};
  state.geologicalMemory = saveData.geologicalMemory || 0;
  state.prestigeHistory = saveData.prestigeHistory || [];
  state.epochStartTime = saveData.epochStartTime;
  state.totalParameterChanges = saveData.totalParameterChanges || 0;
  state.varianceBuffer = saveData.varianceBuffer || {};
  state.tippingPointsCrossed = saveData.tippingPointsCrossed || [];
  state.stabilizationOrder = saveData.stabilizationOrder || [];
}

export function deleteSave() {
  localStorage.removeItem(SAVE_KEY);
}

export function hasSave() {
  return localStorage.getItem(SAVE_KEY) !== null;
}

export function showSaveError(container, errorType, message) {
  const panel = document.createElement('div');
  panel.className = 'overlay-panel';
  panel.innerHTML = `
    <h2>${errorType === 'future_version' ? '⚠ Version Mismatch' : '⚠ Save Error'}</h2>
    <p style="max-width:400px;text-align:center;margin-bottom:16px;line-height:1.6">${message}</p>
    <div style="display:flex;gap:12px">
      ${errorType === 'corrupt' ? '<button class="btn-pixel" data-action="delete">Delete Save & Start New</button>' : ''}
      <button class="btn-pixel" data-action="new">Start New Game</button>
    </div>
  `;

  panel.querySelector('[data-action="new"]')?.addEventListener('click', () => {
    panel.remove();
  });

  panel.querySelector('[data-action="delete"]')?.addEventListener('click', () => {
    deleteSave();
    panel.remove();
  });

  container.appendChild(panel);
}
