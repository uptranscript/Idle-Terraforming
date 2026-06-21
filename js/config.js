export const CANVAS = {
  width: 480,
  height: 270,
};

export const TIMING = {
  tickMs: 1000,
  panicThresholdMs: 300_000,
  autoSaveIntervalMs: 30_000,
  offlineReturnThresholdMs: 60_000,
};

export const OFFLINE = {
  defaultDt: 60,
  refinedDt: 1,
  tippingProximityRatio: 0.2,
};

export const PARAMETER_LAYERS = {
  1: { epoch: 1, names: ['coreEnergy', 'co2', 'n2', 'magneticField'] },
  2: { epoch: 2, names: ['h2o', 'surfaceTemp', 'oceanCoverage', 'tectonicActivity'] },
  3: { epoch: 3, names: ['o2', 'ch4', 'microbialBiomass', 'soilDepth'] },
  4: { epoch: 4, names: ['plantCoverage', 'animalDiversity', 'ozone', 'civilizationIndex'] },
};

export const PARAMETERS = {
  coreEnergy: {
    name: 'Core Energy',
    unit: 'TJ',
    min: 0, max: 10000, initial: 500,
    layer: 1, category: 'base',
    regenRate: 25,
  },
  co2: {
    name: 'CO₂',
    unit: 'Gt',
    min: 0, max: 5000, initial: 100,
    layer: 1, category: 'base',
  },
  n2: {
    name: 'N₂',
    unit: 'Gt',
    min: 0, max: 5000, initial: 200,
    layer: 1, category: 'base',
  },
  magneticField: {
    name: 'Magnetic Field',
    unit: '%',
    min: 0, max: 100, initial: 50,
    layer: 1, category: 'base',
    ceDrainRate: 0.5,
  },
  h2o: {
    name: 'H₂O',
    unit: 'Gt',
    min: 0, max: 5000, initial: 0,
    layer: 2, category: 'base',
  },
  surfaceTemp: {
    name: 'Surface Temp',
    unit: 'K',
    min: 50, max: 1000, initial: 250,
    layer: 2, category: 'derived',
  },
  oceanCoverage: {
    name: 'Ocean Coverage',
    unit: '%',
    min: 0, max: 100, initial: 0,
    layer: 2, category: 'derived',
  },
  tectonicActivity: {
    name: 'Tectonic Activity',
    unit: '%',
    min: 0, max: 100, initial: 30,
    layer: 2, category: 'base',
  },
  o2: {
    name: 'O₂',
    unit: 'Gt',
    min: 0, max: 3000, initial: 0,
    layer: 3, category: 'base',
  },
  ch4: {
    name: 'CH₄',
    unit: 'Gt',
    min: 0, max: 500, initial: 0,
    layer: 3, category: 'base',
  },
  microbialBiomass: {
    name: 'Microbial Biomass',
    unit: 'Gt',
    min: 0, max: 1000, initial: 0,
    layer: 3, category: 'base',
  },
  soilDepth: {
    name: 'Soil Depth',
    unit: 'm',
    min: 0, max: 100, initial: 0,
    layer: 3, category: 'derived',
  },
  plantCoverage: {
    name: 'Plant Coverage',
    unit: '%',
    min: 0, max: 100, initial: 0,
    layer: 4, category: 'base',
  },
  animalDiversity: {
    name: 'Animal Diversity',
    unit: 'index',
    min: 0, max: 1000, initial: 0,
    layer: 4, category: 'derived',
  },
  ozone: {
    name: 'Ozone',
    unit: '%',
    min: 0, max: 100, initial: 0,
    layer: 4, category: 'derived',
  },
  civilizationIndex: {
    name: 'Civilization',
    unit: 'index',
    min: 0, max: 1000, initial: 0,
    layer: 4, category: 'derived',
  },
};

export const GREENHOUSE = {
  co2Baseline: 280,
  co2Sensitivity: 3.7,
  h2oFactor: 0.5,
  ch4Factor: 25,
  baseTemp: 220,
};

export const THERMAL = {
  timeConstantSeconds: 600,
};

export const GAS_ESCAPE = {
  baseRate: 0.0001,
  magneticProtectionFactor: 0.01,
};

export const VOLCANISM = {
  ceCost: 15,
  co2Production: 60,
  n2Production: 20,
  h2oProduction: 10,
};

export const GAS_VENT = {
  ceCost: 5,
  co2Production: 15,
  cooldownMs: 0,
};

export const MAGNETIC_PULSE = {
  ceCost: 30,
  fieldBoost: 8,
  duration: 60,
};

export const PRESTIGE = {
  minEpochDurationMs: 24 * 60 * 60 * 1000,
  geologicalMemoryMultiplier: 0.001,
  ceRegenBonusPerMemory: 0.1,
};

export const TIPPING_POINTS = [
  {
    id: 'runaway_greenhouse',
    parameter: 'surfaceTemp',
    threshold: 500,
    direction: 'above',
    description: 'Runaway Greenhouse — atmosphere burns away',
    catastrophic: true,
  },
  {
    id: 'runaway_glaciation',
    parameter: 'surfaceTemp',
    threshold: 200,
    direction: 'below',
    description: 'Runaway Glaciation — planet freezes solid',
    catastrophic: true,
  },
  {
    id: 'great_oxidation',
    parameter: 'o2',
    threshold: 500,
    direction: 'above',
    description: 'Great Oxidation Event — mass extinction of anaerobic life',
    catastrophic: true,
  },
  {
    id: 'atmospheric_oxidation',
    parameter: 'ch4',
    threshold: 100,
    direction: 'above',
    description: 'Atmospheric Oxidation — CH₄ and O₂ react violently',
    catastrophic: false,
    condition: (state) => state.o2 > 200,
  },
];

export const VARIANCE = {
  windowSeconds: 4 * 3600,
  sampleIntervalSeconds: 60,
  thresholdPercent: 10,
  tippingProximityPercent: 20,
};
