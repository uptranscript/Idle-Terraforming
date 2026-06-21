import { TIMING } from './config.js';
import { initCanvas, clearCanvas } from './rendering/canvas.js';
import { initPlaceholderSprites } from './rendering/sprites.js';
import { saveGame, loadGame, applySaveToState, showSaveError } from './persistence/save.js';
import { checkCrossings, applyTippingPointEffects } from './simulation/tipping-points.js';
import { stepSimulation, registerPostStepHook } from './simulation/engine.js';
import { initializeParameters } from './simulation/parameters.js';
import { renderCrossSection } from './rendering/cross-section.js';
import { initUI, renderUI } from './rendering/ui.js';
import { handleOfflineReturn } from './systems/offline.js';
import { checkPrestigeTrigger, showPrestigeScreen } from './systems/prestige.js';
import { shouldShowTutorial, showTutorial } from './systems/tutorial.js';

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
let autoSaveTimer = 0;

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
    handleOfflineReturn(gameState, accumulator / 1000);
    accumulator = 0;
  } else {
    while (accumulator >= TIMING.tickMs) {
      stepSimulation(gameState, TIMING.tickMs / 1000);
      accumulator -= TIMING.tickMs;
    }
  }

  clearCanvas();
  renderCrossSection(gameState);
  renderUI(gameState);

  requestAnimationFrame(gameLoop);
}

function tippingPointHook(state, _dt, prevValues) {
  const crossings = checkCrossings(prevValues, state);
  if (crossings.length > 0) {
    applyTippingPointEffects(state, crossings);

    const trigger = checkPrestigeTrigger(state);
    if (trigger.triggered) {
      running = false;
      saveGame(state);
      showPrestigeScreen(document.getElementById('game-container'), state, (newState) => {
        const paramPanel = document.querySelector('#param-panel');
        if (paramPanel) paramPanel.remove();
        const actionPanel = document.querySelector('#action-panel');
        if (actionPanel) actionPanel.remove();
        initUI(newState);
        saveGame(newState);
        running = true;
        lastTimestamp = 0;
        requestAnimationFrame(gameLoop);
      });
    }
  }
}

function init() {
  initCanvas();
  initPlaceholderSprites();
  initializeParameters(gameState);
  registerPostStepHook(tippingPointHook);

  const result = loadGame();
  if (result) {
    if (result.error) {
      showSaveError(document.getElementById('game-container'), result.error, result.message);
    } else if (result.save) {
      applySaveToState(gameState, result.save);
    }
  }

  initUI(gameState);

  autoSaveTimer = setInterval(() => {
    saveGame(gameState);
  }, TIMING.autoSaveIntervalMs);

  const isNewGame = !result || !result.save;
  if (isNewGame && shouldShowTutorial()) {
    clearCanvas();
    renderCrossSection(gameState);
    renderUI(gameState);
    showTutorial(document.getElementById('game-container'), () => {
      running = true;
      lastTimestamp = 0;
      requestAnimationFrame(gameLoop);
    });
  } else {
    running = true;
    lastTimestamp = 0;
    requestAnimationFrame(gameLoop);
  }
}

init();
