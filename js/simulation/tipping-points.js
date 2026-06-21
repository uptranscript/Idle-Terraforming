import { TIPPING_POINTS, VARIANCE } from '../config.js';

export function checkProximity(state) {
  const warnings = [];

  for (const tp of TIPPING_POINTS) {
    if (state.tippingPointsCrossed && state.tippingPointsCrossed.includes(tp.id)) {
      continue;
    }

    if (tp.condition && !tp.condition(state.parameters)) {
      continue;
    }

    const value = state.parameters[tp.parameter];
    if (value === undefined) continue;

    const threshold = tp.threshold;
    const proximityBand = Math.abs(threshold) * VARIANCE.tippingProximityPercent / 100;

    let proximity;
    if (tp.direction === 'above') {
      proximity = threshold - value;
    } else {
      proximity = value - threshold;
    }

    if (proximity > 0 && proximity <= proximityBand) {
      warnings.push({
        ...tp,
        currentValue: value,
        distance: proximity,
        ratio: proximity / proximityBand,
      });
    }
  }

  return warnings;
}

export function checkCrossings(prevState, newState) {
  const crossings = [];

  for (const tp of TIPPING_POINTS) {
    if (newState.tippingPointsCrossed && newState.tippingPointsCrossed.includes(tp.id)) {
      continue;
    }

    if (tp.condition && !tp.condition(newState.parameters)) {
      continue;
    }

    const prevValue = prevState[tp.parameter];
    const newValue = newState.parameters[tp.parameter];
    if (prevValue === undefined || newValue === undefined) continue;

    let crossed = false;
    if (tp.direction === 'above') {
      crossed = prevValue < tp.threshold && newValue >= tp.threshold;
    } else {
      crossed = prevValue > tp.threshold && newValue <= tp.threshold;
    }

    if (crossed) {
      crossings.push({
        ...tp,
        previousValue: prevValue,
        newValue: newValue,
      });
    }
  }

  return crossings;
}

export function applyTippingPointEffects(state, crossings) {
  if (!state.tippingPointsCrossed) {
    state.tippingPointsCrossed = [];
  }

  for (const crossing of crossings) {
    state.tippingPointsCrossed.push(crossing.id);

    switch (crossing.id) {
      case 'runaway_greenhouse':
        state._runawayGreenhouse = true;
        break;
      case 'runaway_glaciation':
        state._runawayGlaciation = true;
        break;
      case 'great_oxidation':
        if (state.parameters.microbialBiomass !== undefined) {
          state.parameters.microbialBiomass *= 0.1;
        }
        break;
      case 'atmospheric_oxidation':
        state.parameters.ch4 *= 0.5;
        if (state.parameters.o2 !== undefined) {
          state.parameters.o2 *= 0.8;
        }
        break;
    }
  }
}

export function isNearTippingPoint(state) {
  return checkProximity(state).length > 0;
}
