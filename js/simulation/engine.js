import { PARAMETERS } from '../config.js';
import { clampParameter, getActiveParameters } from './parameters.js';
import { applyThermalInertia, applyGasEscape, applyCoreEnergyRegen } from './coupling.js';

const postStepHooks = [];

export function registerPostStepHook(hook) {
  postStepHooks.push(hook);
}

export function stepSimulation(state, dt) {
  const prevValues = {};
  const active = getActiveParameters(state.epoch);
  for (const key of active) {
    prevValues[key] = state.parameters[key];
  }

  applyCoreEnergyRegen(state, dt);
  applyGasEscape(state, dt);
  applyThermalInertia(state, dt);

  for (const key of active) {
    state.parameters[key] = clampParameter(key, state.parameters[key]);
  }

  for (const hook of postStepHooks) {
    hook(state, dt, prevValues);
  }

  let totalDelta = 0;
  for (const key of active) {
    totalDelta += Math.abs(state.parameters[key] - (prevValues[key] || 0));
  }
  state.totalParameterChanges = (state.totalParameterChanges || 0) + totalDelta;
}
