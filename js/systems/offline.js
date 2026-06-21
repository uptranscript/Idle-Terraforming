import { OFFLINE, TIMING, VARIANCE } from '../config.js';
import { stepSimulation } from '../simulation/engine.js';
import { isNearTippingPoint, checkCrossings, applyTippingPointEffects } from '../simulation/tipping-points.js';

export function offlineCatchUp(state, elapsedSeconds) {
  const timeline = [];
  let simulated = 0;
  let tippingEvents = [];

  while (simulated < elapsedSeconds) {
    const nearTipping = isNearTippingPoint(state);
    const dt = nearTipping ? OFFLINE.refinedDt : OFFLINE.defaultDt;
    const step = Math.min(dt, elapsedSeconds - simulated);

    const prevValues = {};
    for (const [key, val] of Object.entries(state.parameters)) {
      prevValues[key] = val;
    }

    stepSimulation(state, step);

    const crossings = checkCrossings(prevValues, state);
    if (crossings.length > 0) {
      applyTippingPointEffects(state, crossings);
      for (const c of crossings) {
        tippingEvents.push({
          time: simulated,
          description: c.description,
          catastrophic: c.catastrophic,
        });
      }
    }

    if (simulated % VARIANCE.sampleIntervalSeconds < step) {
      sampleVarianceBuffer(state, simulated);
    }

    simulated += step;
  }

  buildTimeline(state, timeline, simulated, tippingEvents);

  return { timeline, tippingEvents, simulatedSeconds: simulated };
}

function sampleVarianceBuffer(state, _currentTime) {
  if (!state.varianceBuffer) {
    state.varianceBuffer = {};
  }

  for (const [key, value] of Object.entries(state.parameters)) {
    if (!state.varianceBuffer[key]) {
      state.varianceBuffer[key] = [];
    }

    state.varianceBuffer[key].push(value);

    const maxSamples = Math.ceil(VARIANCE.windowSeconds / VARIANCE.sampleIntervalSeconds);
    while (state.varianceBuffer[key].length > maxSamples) {
      state.varianceBuffer[key].shift();
    }
  }
}

function buildTimeline(state, timeline, totalSeconds, tippingEvents) {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);

  timeline.push({
    type: 'summary',
    text: `${hours}h ${minutes}m of geological time elapsed`,
  });

  for (const event of tippingEvents) {
    timeline.push({
      type: event.catastrophic ? 'catastrophic' : 'event',
      text: event.description,
      time: event.time,
    });
  }

  const paramChanges = [];
  for (const [key, value] of Object.entries(state.parameters)) {
    paramChanges.push({ key, value: Math.floor(value) });
  }

  timeline.push({
    type: 'parameters',
    text: 'Current state after simulation',
    parameters: paramChanges,
  });
}

export function showReturnScreen(container, timeline, onDismiss) {
  const screen = document.getElementById('return-screen') || createReturnScreen(container);
  screen.classList.remove('hidden');
  screen.innerHTML = '';

  const title = document.createElement('h2');
  title.textContent = '🌍 While you were away...';
  title.style.cssText = 'font-family:monospace;font-size:18px;margin-bottom:16px;color:#e8e8f0;';
  screen.appendChild(title);

  const timelineDiv = document.createElement('div');
  timelineDiv.className = 'timeline';

  for (const entry of timeline) {
    const el = document.createElement('div');
    el.className = 'timeline-entry';

    if (entry.type === 'catastrophic') {
      el.style.borderColor = '#ff4444';
      el.style.color = '#ff6666';
    } else if (entry.type === 'event') {
      el.style.borderColor = '#ffaa44';
      el.style.color = '#ffcc66';
    }

    el.textContent = entry.text;
    timelineDiv.appendChild(el);
  }

  screen.appendChild(timelineDiv);

  const btn = document.createElement('button');
  btn.className = 'btn-pixel';
  btn.textContent = 'Continue';
  btn.addEventListener('click', () => {
    screen.classList.add('hidden');
    if (onDismiss) onDismiss();
  });
  screen.appendChild(btn);
}

function createReturnScreen(container) {
  const screen = document.createElement('div');
  screen.id = 'return-screen';
  container.appendChild(screen);
  return screen;
}

export function handleOfflineReturn(state, accumulatedSeconds) {
  if (accumulatedSeconds < TIMING.offlineReturnThresholdMs / 1000) {
    offlineCatchUp(state, accumulatedSeconds);
    return;
  }

  const result = offlineCatchUp(state, accumulatedSeconds);

  showReturnScreen(
    document.getElementById('game-container'),
    result.timeline,
  );
}
