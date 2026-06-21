const PLANET_TYPES = [
  {
    id: 'scorched_world',
    name: 'Scorched World',
    description: 'A planet ravaged by runaway greenhouse',
    match: (fp) => fp.trigger === 'runaway_greenhouse',
    bonus: { co2Resistance: 0.5 },
  },
  {
    id: 'frozen_world',
    name: 'Frozen World',
    description: 'An ice-locked planet preserved in eternal cold',
    match: (fp) => fp.trigger === 'runaway_glaciation',
    bonus: { thermalStability: 0.5 },
  },
  {
    id: 'oxidized_world',
    name: 'Oxidized World',
    description: 'A planet transformed by the Great Oxidation',
    match: (fp) => fp.trigger === 'great_oxidation',
    bonus: { o2Efficiency: 1.5 },
  },
  {
    id: 'geologists_paradise',
    name: "Geologist's Paradise",
    description: 'Heavy geological activity shaped this world',
    match: (fp) => fp.stabilizationOrder[0] === 'geologicalActivity',
    bonus: { ceRegen: 1.2 },
  },
  {
    id: 'water_world',
    name: 'Water World',
    description: 'Oceans dominate this planet',
    match: (fp) => fp.stabilizationOrder[0] === 'waterCycle',
    bonus: { h2oRetention: 1.5 },
  },
  {
    id: 'chemists_dream',
    name: "Chemist's Dream",
    description: 'A complex atmosphere defines this world',
    match: (fp) => fp.stabilizationOrder[0] === 'atmosphericChemistry',
    bonus: { gasRetention: 1.3 },
  },
  {
    id: 'garden_world',
    name: 'Garden World',
    description: 'Life flourishes in perfect balance',
    match: (fp) => fp.stabilizationOrder[0] === 'ecosystem',
    bonus: { biomassGrowth: 1.5 },
  },
  {
    id: 'balanced_world',
    name: 'Balanced World',
    description: 'An even-keeled planet of moderation',
    match: (fp) => fp.stabilizationOrder.length >= 2,
    bonus: { allStability: 1.1 },
  },
  {
    id: 'achievers_world',
    name: "Achiever's World",
    description: 'A planet that reached habitability through careful stewardship',
    match: (fp) => fp.trigger === 'achievement',
    bonus: { allRegen: 1.2 },
  },
  {
    id: 'patient_world',
    name: 'Patient World',
    description: 'A planet shaped by deliberate, unhurried geological will',
    match: (fp) => fp.trigger === 'manual',
    bonus: { memoryMultiplier: 1.5 },
  },
  {
    id: 'primordial_world',
    name: 'Primordial World',
    description: 'A raw, unformed world with untapped potential',
    match: () => true,
    bonus: {},
  },
];

export function computeFingerprint(state) {
  const trigger = state._prestigeTriggerReason || 'unknown';
  const stabilizationOrder = state.stabilizationOrder || [];
  const tippingsCrossed = state.tippingPointsCrossed || [];

  const paramSnapshot = {};
  for (const [key, value] of Object.entries(state.parameters)) {
    paramSnapshot[key] = Math.floor(value);
  }

  return {
    trigger,
    stabilizationOrder: [...stabilizationOrder],
    tippingsCrossed: [...tippingsCrossed],
    paramSnapshot,
    epoch: state.epoch,
  };
}

export function determinePlanetType(fingerprint) {
  for (const type of PLANET_TYPES) {
    if (type.match(fingerprint)) {
      return type;
    }
  }
  return PLANET_TYPES[PLANET_TYPES.length - 1];
}

export function getPlanetTypeById(id) {
  return PLANET_TYPES.find(t => t.id === id);
}

export function getAllPlanetTypes() {
  return PLANET_TYPES;
}

export function convertState(state, planetType) {
  const conversions = {};

  const co2 = state.parameters.co2 || 0;
  const n2 = state.parameters.n2 || 0;
  conversions.minerals = Math.floor((co2 + n2) * 0.1);

  if (state.parameters.microbialBiomass !== undefined) {
    conversions.fuel = Math.floor(state.parameters.microbialBiomass * 0.2);
  }

  const stabilizedCount = Object.keys(state.stabilized || {}).length;
  conversions.geologicalLayers = stabilizedCount;

  return conversions;
}
