import { PARAMETERS, VARIANCE } from '../config.js';
import { isNearTippingPoint } from '../simulation/tipping-points.js';
import { clampParameter } from '../simulation/parameters.js';

const SUBSYSTEMS = {
  waterCycle: {
    name: 'Water Cycle',
    parameters: ['h2o', 'oceanCoverage'],
    minEpoch: 2,
  },
  atmosphericChemistry: {
    name: 'Atmospheric Chemistry',
    parameters: ['co2', 'n2', 'o2', 'ch4'],
    minEpoch: 1,
  },
  geologicalActivity: {
    name: 'Geological Activity',
    parameters: ['coreEnergy', 'magneticField', 'tectonicActivity'],
    minEpoch: 1,
  },
  ecosystem: {
    name: 'Ecosystem',
    parameters: ['microbialBiomass', 'soilDepth', 'plantCoverage', 'animalDiversity'],
    minEpoch: 3,
  },
};

export function getSubsystems() {
  return SUBSYSTEMS;
}

export function getActiveSubsystems(epoch) {
  const active = {};
  for (const [id, sub] of Object.entries(SUBSYSTEMS)) {
    if (epoch >= sub.minEpoch) {
      active[id] = sub;
    }
  }
  return active;
}

export function sampleVariance(state) {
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

function computeVariancePercent(samples) {
  if (!samples || samples.length < 10) return Infinity;

  const mean = samples.reduce((a, b) => a + b, 0) / samples.length;
  if (mean === 0) return 0;

  const maxDeviation = samples.reduce((max, v) => Math.max(max, Math.abs(v - mean)), 0);
  return (maxDeviation / Math.abs(mean)) * 100;
}

export function checkSubsystemEligibility(state, subsystemId) {
  const sub = SUBSYSTEMS[subsystemId];
  if (!sub) return { eligible: false, reason: 'Unknown subsystem' };

  if (state.epoch < sub.minEpoch) {
    return { eligible: false, reason: 'Not yet unlocked' };
  }

  if (state.stabilized && state.stabilized[subsystemId]) {
    return { eligible: false, reason: 'Already stabilized' };
  }

  const activeParams = sub.parameters.filter(p => state.parameters[p] !== undefined);
  if (activeParams.length === 0) {
    return { eligible: false, reason: 'No active parameters' };
  }

  for (const param of activeParams) {
    const samples = state.varianceBuffer?.[param];
    const variance = computeVariancePercent(samples);

    if (variance > VARIANCE.thresholdPercent) {
      const def = PARAMETERS[param];
      return {
        eligible: false,
        reason: `${def?.name || param}: variance too high (${variance.toFixed(1)}% > ${VARIANCE.thresholdPercent}%)`,
      };
    }
  }

  if (isNearTippingPoint(state)) {
    return {
      eligible: false,
      reason: 'Too close to a tipping point',
    };
  }

  return { eligible: true, reason: 'Ready to stabilize' };
}

export function stabilizeSubsystem(state, subsystemId) {
  const sub = SUBSYSTEMS[subsystemId];
  if (!sub) return;

  if (!state.stabilized) state.stabilized = {};

  const lockedValues = {};
  for (const param of sub.parameters) {
    if (state.parameters[param] !== undefined) {
      lockedValues[param] = state.parameters[param];
    }
  }

  state.stabilized[subsystemId] = {
    lockedValues,
    health: 100,
    timestamp: Date.now(),
  };

  if (!state.stabilizationOrder) state.stabilizationOrder = [];
  state.stabilizationOrder.push(subsystemId);
}

export function degradeHealth(state, dt) {
  if (!state.stabilized) return;

  for (const [subsystemId, data] of Object.entries(state.stabilized)) {
    const sub = SUBSYSTEMS[subsystemId];
    if (!sub) continue;

    let stress = 0;
    for (const param of sub.parameters) {
      const locked = data.lockedValues[param];
      if (locked === undefined) continue;

      const current = state.parameters[param];
      if (current === undefined) continue;

      const def = PARAMETERS[param];
      if (!def) continue;

      const range = def.max - def.min;
      const deviation = Math.abs(current - locked) / range;
      stress += deviation;
    }

    const degradeRate = stress * 2;
    data.health = Math.max(0, data.health - degradeRate * dt);

    if (data.health <= 0) {
      destabilize(state, subsystemId);
    }
  }
}

function destabilize(state, subsystemId) {
  const sub = SUBSYSTEMS[subsystemId];
  if (!sub) return;

  delete state.stabilized[subsystemId];

  const orderIdx = state.stabilizationOrder?.indexOf(subsystemId);
  if (orderIdx !== undefined && orderIdx >= 0) {
    state.stabilizationOrder.splice(orderIdx, 1);
  }

  state._destabilizationEvent = {
    subsystem: sub.name,
    timestamp: Date.now(),
  };
}

export function getHealthState(health) {
  if (health > 60) return 'green';
  if (health > 20) return 'yellow';
  return 'red';
}

export function isParameterLocked(state, paramKey) {
  if (!state.stabilized) return false;

  for (const data of Object.values(state.stabilized)) {
    if (data.lockedValues && data.lockedValues[paramKey] !== undefined) {
      return true;
    }
  }
  return false;
}

export function getLockedResources(subsystemId) {
  const sub = SUBSYSTEMS[subsystemId];
  if (!sub) return [];

  return sub.parameters
    .filter(p => PARAMETERS[p]?.category === 'base')
    .map(p => ({
      key: p,
      name: PARAMETERS[p].name,
      unit: PARAMETERS[p].unit,
    }));
}

export function getClosedPlanetPaths(state, subsystemId) {
  const currentOrder = state.stabilizationOrder || [];
  const newOrder = [...currentOrder, subsystemId];

  const paths = [];
  if (newOrder[0] === 'ecosystem' && newOrder.length === 1) {
    paths.push('Barren worlds (no early ecosystem lock possible after this)');
  }
  if (newOrder.includes('waterCycle') && newOrder.includes('atmosphericChemistry')) {
    paths.push('Volatile worlds (both atmosphere and water locked)');
  }

  return paths;
}
