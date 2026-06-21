import { TIMING } from './config.js';
import { initCanvas, clearCanvas } from './rendering/canvas.js';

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

async function init() {
  initCanvas();

  try {
    const engine = await import('./simulation/engine.js');
    const params = await import('./simulation/parameters.js');

    params.initializeParameters(gameState);

    registerSystems({
      stepSimulation: engine.stepSimulation,
    });
  } catch (e) {
    console.warn('Simulation modules not yet available:', e.message);
  }

  try {
    const crossSection = await import('./rendering/cross-section.js');
    registerSystems({
      renderCrossSection: crossSection.renderCrossSection,
    });
  } catch (e) {
    console.warn('Cross-section renderer not yet available:', e.message);
  }

  try {
    const ui = await import('./rendering/ui.js');
    ui.initUI(gameState);
    registerSystems({
      renderUI: ui.renderUI,
    });
  } catch (e) {
    console.warn('UI module not yet available:', e.message);
  }

  running = true;
  lastTimestamp = 0;
  requestAnimationFrame(gameLoop);
}

init();
