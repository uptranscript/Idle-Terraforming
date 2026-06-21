import { GREENHOUSE, THERMAL, GAS_ESCAPE, PARAMETERS } from '../config.js';

export function computeEquilibriumTemp(state) {
  const co2Ratio = Math.max(state.parameters.co2, 1) / GREENHOUSE.co2Baseline;
  const co2Forcing = GREENHOUSE.co2Sensitivity * Math.log2(co2Ratio);

  let h2oForcing = 0;
  if (state.parameters.h2o !== undefined && state.epoch >= 2) {
    h2oForcing = GREENHOUSE.h2oFactor * (state.parameters.h2o / 1000);
  }

  let ch4Forcing = 0;
  if (state.parameters.ch4 !== undefined && state.epoch >= 3) {
    ch4Forcing = GREENHOUSE.ch4Factor * (state.parameters.ch4 / 1000);
  }

  return GREENHOUSE.baseTemp + co2Forcing + h2oForcing + ch4Forcing;
}

export function applyThermalInertia(state, dt) {
  const equilibrium = computeEquilibriumTemp(state);
  const current = state.parameters.surfaceTemp;
  const tau = THERMAL.timeConstantSeconds;

  const alpha = 1 - Math.exp(-dt / tau);
  state.parameters.surfaceTemp = current + alpha * (equilibrium - current);
}

export function applyGasEscape(state, dt) {
  const magneticProtection = state.parameters.magneticField / 100;
  const escapeMultiplier = GAS_ESCAPE.baseRate * (1 - magneticProtection * GAS_ESCAPE.magneticProtectionFactor / GAS_ESCAPE.baseRate);
  const effectiveRate = Math.max(0, GAS_ESCAPE.baseRate * (1 - magneticProtection));

  const gases = ['co2', 'n2'];
  if (state.epoch >= 2) gases.push('h2o');
  if (state.epoch >= 3) gases.push('o2', 'ch4');

  for (const gas of gases) {
    if (state.parameters[gas] !== undefined) {
      state.parameters[gas] *= (1 - effectiveRate * dt);
    }
  }
}

export function applyCoreEnergyRegen(state, dt) {
  const regenRate = PARAMETERS.coreEnergy.regenRate || 25;
  const memoryBonus = (state.geologicalMemory || 0) * 0.1;
  const regen = (regenRate + memoryBonus) * dt;
  const drain = (state.parameters.magneticField / 100) * 1.0 * dt;
  state.parameters.coreEnergy += regen - drain;
}
