import { PARAMETERS, PARAMETER_LAYERS } from '../config.js';

export function initializeParameters(state) {
  state.parameters = {};
  for (const [key, def] of Object.entries(PARAMETERS)) {
    state.parameters[key] = def.initial;
  }
  state.epoch = state.epoch || 1;
}

export function getActiveParameters(epoch) {
  const active = [];
  for (let layer = 1; layer <= epoch; layer++) {
    const layerDef = PARAMETER_LAYERS[layer];
    if (layerDef) {
      active.push(...layerDef.names);
    }
  }
  return active;
}

export function getParameterDef(key) {
  return PARAMETERS[key];
}

export function clampParameter(key, value) {
  const def = PARAMETERS[key];
  if (!def) return value;
  return Math.max(def.min, Math.min(def.max, value));
}

export function getLayerForParameter(key) {
  const def = PARAMETERS[key];
  return def ? def.layer : null;
}

export function getParametersByLayer(layer) {
  const layerDef = PARAMETER_LAYERS[layer];
  return layerDef ? layerDef.names : [];
}
