---
date: 2026-06-21
topic: planetary-autobiography-idle-terraforming
---

# 惑星の自伝 — Idle Terraforming Game Requirements

## Summary

An idle terraforming game where the player IS a planet's geological consciousness. Atmospheric gases serve as both currency and planetary state — spending resources IS terraforming. Sixteen coupled parameters unlock across four geological epochs, creating non-linear feedback loops with tipping points. Players stabilize subsystems to simplify complexity (irreversible), and prestige via mass extinction events that fossilize previous runs into geological strata. Over 50 branching planet types emerge from accumulated geological history. Built as static HTML+JS for GitHub Pages.

---

## Problem Frame

The idle terraforming niche exists but is unsatisfying. TerraGenesis has scientific grounding but shallow idle mechanics. Terraformental has narrative depth but lacks planetary-scale transformation. No existing game combines deep multi-layer prestige systems (Antimatter Dimensions' 200-500 hours of depth), scientifically-grounded coupled parameter dynamics, and the visual satisfaction of watching a planet transform. The "You Are the Planet" identity reframes the genre — instead of managing an external colony, the player experiences terraforming as self-transformation.

---

## Key Decisions

**Atmosphere-as-currency unification.** Atmospheric gases are the game's resources. There is no abstract currency layer. Spending CO2 to trigger volcanism removes CO2 from the atmosphere. This collapses economy and environment into one system, making every transaction a terraforming act.

**Gradual parameter unlocking over permanent full-set.** Players start with 4 parameters in Epoch 1 and reach 16 by Epoch 4. The alternative — exposing all 16 from the start — was rejected because it overwhelms new players and undermines the epoch progression's sense of expanding scope.

**Adaptive timestep simulation over analytical solutions.** Offline progression uses coarse numerical simulation (dt=60s, refined to dt=1s near tipping points) rather than closed-form equations. Non-linear coupling with conditional tipping points makes analytical solutions impractical. The adaptive approach runs 480 iterations for 8 hours offline — fast enough for any browser.

**View evolution from cross-section to planet.** Early epochs show the planet's internal cross-section (core, mantle, crust, atmosphere) because the player operates as an internal consciousness. Later epochs transition to a planet-surface view as the biosphere develops and the external appearance becomes meaningful.

**Simplification is irreversible by default.** When a subsystem is stabilized, its internal parameters are permanently locked. The player trades fine-grained control for reduced complexity. This creates the strategic depth of choosing simplification order — reversibility would remove the stakes.

---

## Requirements

**Core identity and economy**

R1. The player role is the planet's geological consciousness — not a colonizer, corporation, or external agency. All player actions are geological in nature: redirecting magma, modulating magnetic fields, adjusting tectonic activity.

R2. Atmospheric gases (CO2, N2, H2O, O2, CH4) serve simultaneously as spendable resources and planetary state variables. No abstract currency exists. Consuming a gas to power an action removes it from the atmosphere; producing a gas adds it.

R3. Core Energy (CE) is the planet's internal energy reservoir. It regenerates passively over time and is spent on all geological actions (volcanism, magnetic field maintenance, tectonic shifts). CE is the only resource not part of the atmosphere.

**Parameter architecture**

R4. The game tracks 16 parameters organized in four layers, each layer unlocking with its corresponding epoch:
- Layer 1 (Epoch 1, 4 params): Core Energy, CO2, N2, Magnetic Field
- Layer 2 (Epoch 2, +4 = 8): H2O, Surface Temperature, Ocean Coverage, Tectonic Activity
- Layer 3 (Epoch 3, +4 = 12): O2, CH4, Microbial Biomass, Soil Depth
- Layer 4 (Epoch 4, +4 = 16): Plant Coverage, Animal Diversity, Ozone, Civilization Index

R5. Parameters fall into two categories: base parameters (directly manipulable by player actions) and derived parameters (computed from base parameter values each tick). Surface Temperature and Albedo are derived; CO2 and Magnetic Field are base.

R6. Civilization Index (parameter 16) is the only parameter the player cannot directly control. It grows autonomously when Animal Diversity and environmental conditions reach sufficient levels. At high values, civilizations begin modifying other parameters independently.

**Coupling and dynamics**

R7. Parameters are connected via a coupling graph. Each coupling has a direction, sign (positive or negative feedback), and delay. Key couplings:
- CO2 → (+) greenhouse effect → (+) Surface Temperature
- Surface Temperature → (+) ice melt → (-) albedo → (+) Surface Temperature (positive feedback loop)
- Surface Temperature → (+) evaporation → (+) H2O vapor → (+) greenhouse (positive feedback loop)
- Magnetic Field → (+) atmospheric gas retention rate (all gases)
- Plant Coverage → (-) CO2, (+) O2 (negative feedback on greenhouse)

R8. The greenhouse effect uses a logarithmic CO2 response: each doubling of CO2 from a baseline produces a fixed temperature increment. H2O vapor and CH4 contribute additively. This mirrors real climate science and produces intuitive "diminishing returns" behavior.

R9. Temperature changes apply with thermal inertia — Surface Temperature approaches its equilibrium value exponentially with a time constant of approximately 2 hours. This prevents instant catastrophic swings and creates the delayed-consequence experience central to the idle loop.

R10. Tipping points exist at specific parameter thresholds where system behavior changes qualitatively:
- Surface Temperature > 500K: runaway greenhouse (Venus syndrome) — H2O escapes to space irreversibly
- Surface Temperature < 200K: runaway glaciation — ice-albedo feedback locks planet in frozen state
- O2 crosses a high threshold: Great Oxidation Event — mass extinction of anaerobic life, potential prestige trigger
- CH4 and O2 simultaneously high: atmospheric oxidation event — both deplete rapidly

R11. Tipping points are visible to the player as warning indicators when a parameter is within 20% of a threshold. The exact threshold values are discoverable through gameplay and community knowledge.

**Time constants and session design**

R12. The game supports a hybrid session pattern. Time constants are tuned so that:
- Quick check-in (2-5 min): CE has meaningfully accumulated, gas levels have visibly shifted, 1-2 strategic adjustments are possible
- Deep session (30-60 min): navigate a tipping point, execute a simplification, explore a new epoch's mechanics
- Overnight absence (8h): significant geological change has occurred, with an event timeline summarizing what happened

R13. Approximate real-time scales for parameter categories:
- CE regeneration: seconds to minutes (always actionable on check-in)
- Gas levels: 1-2 hours for noticeable change
- Temperature response: 2-4 hours (delayed from gas changes)
- Biological growth: 8-24 hours
- Ecological succession: days
- Civilization development: weeks

**Simplification cascade**

R14. Parameters group into four subsystems eligible for stabilization:
- Water Cycle: H2O, Ocean Coverage, albedo (water component)
- Atmospheric Chemistry: CO2, N2, O2, CH4
- Geological Activity: CE regeneration rate, Tectonic Activity
- Ecosystem: Microbial Biomass, Soil Depth, Plant Coverage, Animal Diversity

R15. A subsystem becomes eligible for stabilization when all its parameters maintain variance below 10% over 4 continuous real hours AND no tipping point threshold is within 20% of any parameter's current value.

R16. Stabilizing a subsystem permanently locks its internal parameters at their current values. A single health meter (0-100%) replaces the locked parameters. The player can monitor health but cannot adjust internal values. Locked gas parameters are no longer available as spendable currency.

R17. The order of subsystem stabilization is the primary branching input for planet-type determination. Water Cycle first vs Atmospheric Chemistry first produce fundamentally different planets.

R18. Before stabilization, the game presents a confirmation showing: current locked values, which resources will become unavailable, and which planet-type paths this closes. The player can cancel.

**Prestige and branching**

R19. Prestige (epoch transition) triggers via one of three paths:
- Catastrophic: a tipping point creates a mass extinction event (forced prestige)
- Achievement: all key parameters reach a habitability threshold (voluntary prestige)
- Manual: player spends a large CE cost to force transition (available after a minimum epoch duration)

R20. On prestige, the current epoch's state converts to the next epoch's starting conditions:
- Gas composition → mineral deposits (CO2 → carbonite building materials, O2 → iron oxides, CH4 → hydrocarbons)
- Biomass → fossil fuel energy (CE regeneration bonus in next epoch)
- Stabilized subsystems → geological layer properties (e.g., stabilized water cycle → aquifer system)
- Player accumulates Geological Memory (meta-currency) based on total parameter changes during the epoch

R21. Geological Memory persists across all prestige cycles and is spent on: starting bonuses, parameter unlock acceleration, epoch-specific upgrades, and cosmetic variations.

R22. Planet type at each epoch transition is determined by a fingerprint of: which subsystems were stabilized (and in what order), key parameter values at prestige time, and which tipping points were crossed. At least 50 distinct planet types exist across all epoch transitions combined.

R23. Each planet type grants unique mechanics or parameter modifiers in the subsequent epoch. Examples: Glacier World gains ice-mining mechanics; Ocean World gains deep-ocean chemistry; Volcanic World has higher CE regeneration but atmospheric instability.

**Simulation engine**

R24. During active play, the simulation ticks at dt=1 second. All parameter updates, coupling calculations, and tipping-point checks execute each tick.

R25. On return from offline, the simulation fast-forwards using adaptive timestep: dt=60 seconds by default, reducing to dt=1 second when any parameter is within 20% of a tipping point. An 8-hour absence requires approximately 480-1000 iterations.

R26. All parameters have hard safety clamps (minimum and maximum values) to prevent simulation divergence from numerical instability during large-timestep offline calculation.

R27. Offline events (tipping point crossings, stabilization eligibility changes, significant parameter milestones) are recorded during fast-forward simulation and presented to the player as a chronological timeline on return.

**UX and visualization**

R28. The main game view evolves with epoch progression:
- Epoch 1-2: planetary cross-section view showing core, mantle, crust, and atmosphere as interactive layers. The player clicks/taps layers to access parameters and actions.
- Epoch 3-4: the view transitions to include a planet-surface visualization alongside or replacing the cross-section. Biomes, oceans, ice caps, and weather become visible on the surface.

R29. Coupling relationships are visually indicated. When a parameter changes, affected parameters show directional indicators (arrows or flow lines) with positive/negative coloring. On hover or tap, a parameter reveals its direct connections.

R30. Tipping point proximity is shown as a warning zone on parameter displays — a visual indicator (color shift, pulsing border) when within 20% of a threshold.

R31. Stabilized subsystems collapse into a single health meter with a distinct visual treatment (e.g., a geological cross-section layer becoming solid/crystallized). The locked parameters are still visible in a read-only detail view.

R32. The offline return screen shows a narrative event timeline before returning to normal play, giving the player time to understand what changed before making decisions.

**Platform and persistence**

R33. The game runs as a static HTML+JavaScript application deployable to GitHub Pages. No server-side computation, no backend API, no build step beyond optional bundling.

R34. Game state persists via localStorage. Save data includes all parameter values, epoch state, prestige history, geological memory balance, stabilization state, and planet-type fingerprint.

R35. The game is playable in desktop and mobile browsers with responsive layout. The cross-section view and planet view adapt to viewport size.

---

## Key Flows

F1. Quick check-in session
- **Trigger:** Player opens the game after 1-4 hours away.
- **Steps:** Offline simulation runs (sub-second). Event timeline displays showing 2-3 changes. Player reviews current state, makes 1-2 adjustments (e.g., increase volcanism, boost magnetic field). Player closes the game.
- **Covers:** R12, R25, R27, R32

F2. Tipping point navigation
- **Trigger:** A parameter approaches within 20% of a tipping point threshold.
- **Steps:** Warning indicators appear (R30). Player decides: push past the tipping point deliberately (engineering a desired phase transition) or pull back by adjusting upstream parameters. If crossed, the cascade plays out over minutes-to-hours with visible feedback. If a catastrophic tipping point triggers prestige, the prestige flow (F4) begins.
- **Covers:** R10, R11, R30

F3. Subsystem stabilization
- **Trigger:** A subsystem's parameters meet the stabilization eligibility criteria (R15).
- **Steps:** The game indicates eligibility. Player reviews the confirmation screen showing locked values, lost currency access, and branching implications (R18). On confirm, the subsystem locks and collapses to a health meter (R16, R31). The planet-type fingerprint updates.
- **Covers:** R14, R15, R16, R17, R18, R31

F4. Prestige (epoch transition)
- **Trigger:** Catastrophic tipping point, achievement threshold, or manual trigger (R19).
- **Steps:** Conversion rules apply — gases become minerals, biomass becomes fossil fuel, stabilized systems become geological layers (R20). Geological Memory is awarded (R21). The game presents a summary of the epoch and the resulting planet type. New epoch begins with expanded parameter set and the converted starting conditions.
- **Covers:** R19, R20, R21, R22, R23

---

## Acceptance Examples

AE1. Atmospheric accounting feedback loop
- **Covers R2, R7.** Player spends 200 Gt CO2 to power a massive volcanic eruption. The eruption produces 50 Gt N2 and 30 Gt H2O. CO2 drops from 600 to 400 Gt, reducing greenhouse effect. Over the next 2 hours, Surface Temperature drops 8K. But the added H2O vapor partially compensates, and the temperature settles 5K lower than before.

AE2. Tipping point cascade
- **Covers R9, R10, R11.** Player has been slowly building CO2 to warm the planet. Surface Temperature reaches 480K (within 20% of the 500K runaway threshold). Warning indicators pulse. Player reduces volcanism but thermal inertia carries temperature to 502K. Runaway greenhouse engages — H2O begins escaping to space. Player must either accept the catastrophe (forced prestige) or spend massive CE to boost magnetic field and slam tectonic activity to zero.

AE3. Simplification order branching
- **Covers R14, R17, R22.** Player A stabilizes Water Cycle first (locking oceans at 40%, moderate humidity). Player B stabilizes Atmospheric Chemistry first (locking CO2 at 800 Gt, high greenhouse). At Epoch 2→3 prestige, Player A's fingerprint reads "Ocean World" (high ocean, moderate atmosphere). Player B's reads "Greenhouse World" (dense atmosphere, less ocean). Ocean World unlocks deep-sea chemistry mechanics in Epoch 3; Greenhouse World unlocks pressure-resistant extremophile organisms.

AE4. Offline return discovery
- **Covers R25, R27, R32.** Player closes the game at 11 PM with Surface Temperature at 310K and slowly rising. Returns at 7 AM. The offline simulation runs 480 iterations in under 100ms. Event timeline: "2 AM — CO2 reached 900 Gt, greenhouse intensified. 4 AM — Ice caps fully melted, albedo dropped to 0.25. 5:30 AM — Surface Temperature crossed 350K, ocean evaporation accelerating." Current state: 372K and climbing. Player intervenes immediately.

---

## Scope Boundaries

**Deferred for later**

- Organism design / gene editor (ideation idea #3) — expansion layer for Epoch 3+, to be brainstormed separately
- Biome negotiation AI (ideation idea #2) — expansion layer for Epoch 3+, requires the base ecosystem parameters to be stable first
- Sound design and music — important for atmosphere but independent of core mechanics
- Achievement system and collectibles — layered on after core loop is proven
- Tutorial / guided onboarding — designed after the core UX is testable

**Outside this product's scope**

- Multiplayer or shared-world features — rejected in ideation due to dev cost and idle-game design tension
- Server-side computation or accounts — GitHub Pages constraint is a deliberate simplicity choice
- Native mobile app — browser-based responsive design covers mobile use cases
- Monetization systems — this is a free, open-source game on GitHub Pages

---

## Dependencies and Assumptions

- GitHub Pages serves static files reliably with no rate limiting for single-player game loads
- localStorage provides sufficient persistence (typically 5-10 MB per origin) for game save data
- Modern browsers (Chrome, Firefox, Safari, Edge) support requestAnimationFrame and the Canvas or SVG rendering needed for planet visualization
- The 16-parameter coupled simulation with adaptive timestep runs within 100ms for 24-hour offline catch-up on mid-range devices

---

## Outstanding Questions

**Resolve before planning**

- How should the Epoch 4 civilization mechanic handle player frustration from control loss? Options: make the civilization phase opt-in, provide counter-tools (geological "immune response"), or frame it as a clear endgame challenge with victory conditions.
- What is the minimum epoch duration before manual prestige becomes available? Too short allows prestige-grinding; too long forces players into stale states.

**Deferred to planning**

- Exact tipping point threshold values and coupling constants — these require playtesting and iterative balancing
- The 50+ planet-type taxonomy — full enumeration belongs in a game design document, not requirements
- Canvas vs SVG vs DOM for the planet visualization — implementation choice based on performance profiling
- Save data schema and migration strategy for future updates
- Specific UI framework choice (vanilla JS, Preact, etc.)

---

## Sources

- [Ideation document](docs/ideation/2026-06-21-idle-terraforming-ideation.md) — origin of the unified "惑星の自伝" concept, market research, and competitor analysis
- Antimatter Dimensions — multi-layer prestige system reference (200-500h depth from 3+ prestige layers introducing new mechanics)
- TerraGenesis — existing idle terraforming reference (science-grounded parameters, shallow idle depth)
- Terraformental — narrative loop mechanic reference (97% positive Steam reviews)
- Universal Paperclips — genre-shift-mid-game reference for the Epoch 4 civilization mechanic
- Real climate science (logarithmic CO2 forcing, ice-albedo feedback, thermal inertia) — basis for coupling equations
