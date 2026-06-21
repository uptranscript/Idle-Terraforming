import { TIMING } from './config.js';
import { initCanvas, clearCanvas } from './rendering/canvas.js';
import { initPlaceholderSprites } from './rendering/sprites.js';
import { saveGame, loadGame, applySaveToState, showSaveError } from './persistence/save.js';
import { checkCrossings, applyTippingPointEffects } from './simulation/tipping-points.js';
import { registerPostStepHook } from './simulation/engine.js';
import { handleOfflineReturn } from './systems/offline.js';
import { checkPrestigeTrigger, showPrestigeScreen } from './systems/prestige.js';

const gameState = {
  epoch: 1,
  parameters: {},
  stabilized: {},
  geologicalMemory: 0,
  prestigeHistory: [],
  epochStartTime: Date.now(),
  totalParameterChanges: 0,
  varianceBuffer: {},
  tippingPointsCrossed: [],
};

let lastTimestamp = 0;
let accumulator = 0;
let running = false;

let stepSimulation = null;
let renderCrossSection = null;
let renderUI = null;
let checkTippingPoints = null;
let handleOffline = null;

export function getState() {
  return gameState;
}

export function setState(newState) {
  Object.assign(gameState, newState);
}

function gameLoop(timestamp) {
  if (!running) return;

  if (lastTimestamp === 0) {
    lastTimestamp = timestamp;
    requestAnimationFrame(gameLoop);
    return;
  }

  const delta = timestamp - lastTimestamp;
  lastTimestamp = timestamp;
  accumulator += delta;

  if (accumulator > TIMING.panicThresholdMs) {
    if (handleOffline) {
      handleOffline(gameState, accumulator / 1000);
    }
    accumulator = 0;
  } else {
    while (accumulator >= TIMING.tickMs) {
      if (stepSimulation) {
        stepSimulation(gameState, TIMING.tickMs / 1000);
      }
      accumulator -= TIMING.tickMs;
    }
  }

  render(accumulator / TIMING.tickMs);
  requestAnimationFrame(gameLoop);
}

function render(_interpolation) {
  clearCanvas();
  if (renderCrossSection) {
    renderCrossSection(gameState);
  }
  if (renderUI) {
    renderUI(gameState);
  }
}

export function registerSystems(systems) {
  if (systems.stepSimulation) stepSimulation = systems.stepSimulation;
  if (systems.renderCrossSection) renderCrossSection = systems.renderCrossSection;
  if (systems.renderUI) renderUI = systems.renderUI;
  if (systems.checkTippingPoints) checkTippingPoints = systems.checkTippingPoints;
  if (systems.handleOffline) handleOffline = systems.handleOffline;
}

let autoSaveTimer = 0;

function tippingPointHook(state, _dt, prevValues) {
  const crossings = checkCrossings(prevValues, state);
  if (crossings.length > 0) {
    applyTippingPointEffects(state, crossings);

    const trigger = checkPrestigeTrigger(state);
    if (trigger.triggered) {
      running = false;
      saveGame(state);
      showPrestigeScreen(document.getElementById('game-container'), state, (newState) => {
        const ui = document.querySelector('#param-panel');
        if (ui) ui.remove();
        import('./rendering/ui.js').then(uiMod => {
          uiMod.initUI(newState);
        });
        saveGame(newState);
        running = true;
        lastTimestamp = 0;
        requestAnimationFrame(gameLoop);
      });
    }
  }
}

async function init() {
  initCanvas();
  initPlaceholderSprites();

  const engine = await import('./simulation/engine.js');
  const params = await import('./simulation/parameters.js');

  params.initializeParameters(gameState);
  registerPostStepHook(tippingPointHook);

  registerSystems({
    stepSimulation: engine.stepSimulation,
    handleOffline: handleOfflineReturn,
  });

  const result = loadGame();
  if (result) {
    if (result.error) {
      showSaveError(document.getElementById('game-container'), result.error, result.message);
    } else if (result.save) {
      applySaveToState(gameState, result.save);
    }
  }

  const crossSection = await import('./rendering/cross-section.js');
  registerSystems({
    renderCrossSection: crossSection.renderCrossSection,
  });

  const ui = await import('./rendering/ui.js');
  ui.initUI(gameState);
  registerSystems({
    renderUI: ui.renderUI,
  });

  autoSaveTimer = setInterval(() => {
    saveGame(gameState);
  }, TIMING.autoSaveIntervalMs);

  running = true;
  lastTimestamp = 0;
  requestAnimationFrame(gameLoop);
}

init();
