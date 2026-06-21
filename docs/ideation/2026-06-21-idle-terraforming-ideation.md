---
date: 2026-06-21
topic: idle-terraforming-mechanics
focus: 面白い放置ゲームの仕組み
mode: elsewhere-software
---

# Ideation: Idle Terraforming — 面白い放置ゲームの仕組み

## Grounding Context

### Topic Context
- Product: Idle/incremental game about terraforming planets. Fresh concept, no code.
- Genre fusion: Idle mechanics (passive income, exponential growth, prestige, offline progression) + Terraforming (environmental transformation, spatial planning, ecosystem building)
- User wants interesting MECHANICS/SYSTEMS, not just features or cosmetics
- Key design tension: idle=passive vs terraforming=intentional spatial planning

### External Context
- Existing idle terraforming games are thin: TerraGenesis (science-grounded but idle-shallow), Terraformental (narrative loop, 97% positive), Idle Terra (grid-based, unpolished)
- MARKET GAP: No game combines deep idle mechanics (multi-layer prestige, 200+ hours) with scientifically-grounded terraforming
- Best idle patterns: prestige layers introducing NEW systems (Antimatter Dimensions), narrative phase-shifting (Universal Paperclips), faction replayability (Realm Grinder), months-long depth (Kittens Game)
- Terraforming mechanics: interdependent parameters (TerraGenesis), card engine-building (Terraforming Mars), ecological succession as progression

## Topic Axes
1. Resource cycles & production loops
2. Planetary transformation & feedback
3. Prestige & meta-progression
4. Player choice & divergence
5. Discovery & surprise

## Ranked Ideas

### 1. Geological Prestige + Branching Planet
**Description:** Previous runs fossilize into geological strata. Mass extinction triggers prestige. Each epoch introduces new mechanics. 50+ branching end-state planets determined by accumulated geological history.
**Axis:** Prestige & meta-progression + Discovery & surprise
**Basis:** `external:` Antimatter Dimensions' stacked prestige layers (200-500h depth) + Earth's geological history (Great Oxidation Event as natural "prestige reset")
**Rationale:** Solves the #1 prestige pain ("reset and do the same thing faster"). Each run literally becomes the next run's terrain.
**Downsides:** High implementation complexity. 50+ branching paths hard to balance.
**Confidence:** 95%
**Complexity:** High
**Status:** Explored — integrated into unified concept "惑星の自伝"

### 2. Biome Negotiation
**Description:** Biomes as autonomous factions competing for territory. Player shapes conditions, not borders. Offline = biomes compete autonomously.
**Axis:** Player choice & divergence
**Basis:** `reasoned:` Ecological succession + Realm Grinder's faction system
**Rationale:** Solves idle-vs-intentional tension. Player makes strategic decisions, ecosystem does spatial planning.
**Downsides:** Biome AI balancing difficult. May feel too indirect.
**Confidence:** 90%
**Complexity:** Medium-High
**Status:** Unexplored — fits as expansion layer for epoch 3+

### 3. Organism Design + Idle Evolution
**Description:** Gene editor for custom organisms. Deployed organisms evolve autonomously while offline. Returning = discovering what evolved.
**Axis:** Discovery & surprise
**Basis:** `external:` Spore's creature editor + synthetic biology's mutation challenge
**Rationale:** Transforms offline time from quantitative (numbers) to qualitative (evolution) change.
**Downsides:** Complex evolution simulation. Unpredictability may frustrate.
**Confidence:** 85%
**Complexity:** High
**Status:** Unexplored — fits as expansion layer for epoch 2+

### 4. Atmospheric Accounting
**Description:** Atmospheric gases ARE the currency. Spending CO2 to build changes the atmosphere. Resource economy = planetary state.
**Axis:** Resource cycles & production loops
**Basis:** `direct:` No existing game unifies resource economy with planetary state
**Rationale:** Collapses economy + environment into one system with emergent feedback loops.
**Downsides:** Balance is delicate. Players may hoard instead of spending.
**Confidence:** 90%
**Complexity:** Medium
**Status:** Explored — integrated into unified concept "惑星の自伝"

### 5. You Are the Planet
**Description:** Player IS the planet's geological consciousness. Controls tectonics, magma, magnetic field. Late-game: colonists arrive and terraform against your will.
**Axis:** Player choice & divergence
**Basis:** `reasoned:` Perspective inversion restructures all mechanics + Universal Paperclips genre shift
**Rationale:** Not just flavor — structurally changes what player controls and when. Power curve inverts.
**Downsides:** Late-game control loss may frustrate. "Planet consciousness" concept may be hard to communicate.
**Confidence:** 80%
**Complexity:** High
**Status:** Explored — integrated into unified concept "惑星の自伝"

### 6. Simplification Cascade
**Description:** Starts maximally complex. Stabilizing a system automates it permanently. End-game is serene. Order of simplification = irreversible strategic choice.
**Axis:** Resource cycles & production loops
**Basis:** `reasoned:` Inverts idle complexity ramp. Mirrors ecological succession.
**Rationale:** Replaces decision fatigue with satisfaction of systems becoming self-sustaining.
**Downsides:** Initial complexity may overwhelm newcomers. "Less game = reward" is counterintuitive.
**Confidence:** 80%
**Complexity:** Medium
**Status:** Explored — integrated into unified concept as progression mechanic

### 7. Coupled Parameters & Tipping Points
**Description:** Interdependent parameters with delayed cascading effects. Non-linear tipping points. Planet's physics become the idle engine.
**Axis:** Planetary transformation & feedback
**Basis:** `direct:` Real climate science (albedo feedback, ice-albedo feedback). `external:` TerraGenesis's shallow implementation.
**Rationale:** Makes the planet itself the compounding engine. Idle fantasy made literal.
**Downsides:** Non-linear dynamics hard to visualize. Runaway effects may destroy hours of progress.
**Confidence:** 85%
**Complexity:** Medium-High
**Status:** Explored — integrated into unified concept as challenge mechanic

## Unified Concept: 惑星の自伝 (Autobiography of a Planet)

Ideas #1, #4, #5, #6, #7 integrated into a single coherent design:
- #5 = Identity (you are the planet)
- #4 = Economy (your atmosphere is your currency)
- #7 = Challenge (coupled parameters create chaos)
- #6 = Progression (stabilize systems to simplify)
- #1 = Replay (geological prestige + branching end-states)

Ideas #2 and #3 fit as expansion layers for later epochs.

## Rejection Summary

| # | Idea | Reason Rejected |
|---|------|-----------------|
| 1 | Geological Heartbeat | Punishes casual players who can't time logins |
| 2 | Entropy Engine / Backwards Terraforming | Anti-idle: losing progress offline |
| 3 | Prestige Through Catastrophe | Absorbed into Geological Prestige |
| 4 | Fossil Record | Duplicates Geological Prestige |
| 5 | Atmospheric Compiler | Too niche (programming gameplay) |
| 6 | Gravity Well Economics | Too complex for idle context |
| 7 | Planet Terraforms Back | Core loop frustration risk |
| 8 | Fitness Landscape Navigation | Too abstract as mechanic |
| 9 | Symbiotic Multiplayer | Dev cost too high for indie |
| 10 | Keystone Unlocks | Standard unlock tree in bio skin |
| 11 | Subsurface Infrastructure | Better as brainstorm variant |
| 12 | Symbiotic Locking | Too niche |
| 13 | Harmonic Resonance Cycles | Login timing constraint |
| 14 | Invasive Species Propagation | Duplicates Biome Negotiation |
| 15 | Companion Planting Matrix | Part of broader organism system |
| 16 | Tragedy of Atmospheric Commons | Duplicates Atmospheric Accounting |
| 17 | Fog of Atmosphere | Hiding progress from idle players risky |
| 18 | Thousand-Planet Triage | Scope overrun (different game) |
| 19 | Five-Second Terraforming | Pacing philosophy, not standalone mechanic |
| 20 | Physical Terraforming Journal | Accessibility concern |
| 21 | Civilization Symbiosis | Duplicates Biome Negotiation at higher level |
| 22 | Catalytic Resource Networks | Standard multiplier system |
| 23 | Atmospheric Alchemy | Incremental over Atmospheric Accounting |
| 24 | Tidal Lock / Orbital Mirrors | Weak as standalone |
