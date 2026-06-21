---
title: "feat: Implement 惑星の自伝 — idle terraforming game"
type: feat
status: active
date: 2026-06-21
origin: docs/brainstorms/2026-06-21-planetary-autobiography-requirements.md
---

# feat: Implement 惑星の自伝 — Idle Terraforming Game

## Summary

Full implementation plan for "惑星の自伝" — a pixel-art idle terraforming game where the player is a planet's geological consciousness. Vanilla JS + Canvas 2D, deployed to GitHub Pages. Phased delivery: Phase 1 delivers Epoch 1 as a playable v1 (4 parameters, cross-section view, offline progression), Phase 2 adds the core loop (prestige + simplification), Phase 3 completes all four epochs with view evolution and civilization endgame.

---

## Problem Frame

The idle terraforming niche lacks depth. Existing titles (TerraGenesis, Terraformental) offer either scientific grounding or narrative loop, but none combines multi-layer prestige systems with coupled parameter dynamics. This game fills that gap with a unique identity — the player IS the planet — and a pixel-art aesthetic that distinguishes it visually from the polished-but-shallow competitors (see origin: `docs/brainstorms/2026-06-21-planetary-autobiography-requirements.md`).

---

## Requirements

**Core identity and economy**

R1. Player is the planet's geological consciousness. All actions are geological (origin R1).
R2. Atmospheric gases are simultaneously currency and planetary state — no abstract currency layer (origin R2).
R3. Core Energy is the sole non-atmospheric resource, regenerating passively (origin R3).

**Parameter architecture**

R4. 16 parameters across 4 layers, unlocking per epoch: Layer 1 (4), Layer 2 (+4=8), Layer 3 (+4=12), Layer 4 (+4=16) (origin R4).
R5. Parameters are base (player-manipulable) or derived (computed each tick) (origin R5).
R6. Civilization Index grows autonomously and is uncontrollable by the player (origin R6). The civilization phase is opt-in; when engaged, the player resists via geological immune response.

**Coupling and dynamics**

R7. Coupling graph with signed, delayed feedback loops (origin R7).
R8. Logarithmic CO2 greenhouse response (origin R8).
R9. Thermal inertia — exponential approach with ~2h time constant (origin R9).
R10. Tipping points at qualitative thresholds with irreversible regime changes (origin R10).
R11. Tipping point proximity warnings within 20% of threshold (origin R11).

**Session design**

R12. Hybrid session pattern: 2-5 min check-ins, 30-60 min deep sessions, 8h+ overnight absence (origin R12).
R13. Time constants: CE in seconds, gases in hours, temperature delayed 2-4h, biology 8-24h (origin R13).

**Simplification cascade**

R14. Four subsystem groups: Water Cycle, Atmospheric Chemistry, Geological Activity, Ecosystem (origin R14).
R15. Stabilization eligibility: <10% variance over 4h, >20% from nearest tipping point (origin R15).
R16. Stabilization locks parameters and replaces them with a health meter (origin R16).
R17. Stabilization order is the primary branching input (origin R17).
R18. Confirmation UI before stabilization showing consequences (origin R18).

**Prestige and branching**

R19. Three prestige triggers: catastrophic, achievement, manual (origin R19).
R20. State conversion on prestige: gases→minerals, biomass→fuel, subsystems→layers (origin R20).
R21. Geological Memory meta-currency persists across all cycles (origin R21).
R22. Planet type fingerprint from stabilization order + values + tipping points crossed. 50+ types (origin R22).
R23. Each planet type grants unique mechanics in the next epoch (origin R23).

**Simulation engine**

R24. Active play: dt=1s ticks (origin R24).
R25. Offline: adaptive timestep dt=60s, refining to dt=1s near tipping points (origin R25).
R26. Hard safety clamps on all parameters (origin R26).
R27. Offline events recorded and shown as chronological timeline (origin R27).

**UX and visualization**

R28. View evolves: cross-section (Epoch 1-2) → planet surface (Epoch 3-4) (origin R28).
R29. Coupling relationships visually indicated with directional arrows and color (origin R29).
R30. Tipping point proximity shown as warning zone (origin R30).
R31. Stabilized subsystems collapse to health meter with crystallized visual (origin R31).
R32. Offline return screen shows narrative event timeline (origin R32).

**Pixel art and animation**

R33. All visuals use a pixel-art / dot-animation aesthetic. Internal canvas at low resolution, scaled up via CSS `image-rendering: pixelated` (planning decision, KTD-2).
R34. Geological animations: volcanic eruptions, magma flow, atmospheric shimmer, ice formation, ocean waves, plant growth — rendered as sprite sheet frame animations at 8-12 FPS (planning decision, KTD-6).

**Platform and persistence**

R35. Static HTML+JS on GitHub Pages. No server, no build step beyond optional bundling (origin R33).
R36. localStorage with versioned JSON saves (origin R34).
R37. Responsive desktop+mobile layout (origin R35).

---

## Key Technical Decisions

KTD-1. **Vanilla Canvas 2D over game frameworks.** Phaser.js (~345KB), PixiJS (~150KB), and Konva.js (~70KB) were evaluated. All carry dead weight for this project — the rendering needs are geometric shapes, sprite animations, and parameter bars, not high-throughput sprite engines. Konva's interactive node model fits the cross-section view well but conflicts with the pixel-art aesthetic (Konva renders smooth vector shapes, not pixelated art). Vanilla Canvas 2D gives full control over pixel-perfect rendering at zero dependency cost.

KTD-2. **Low-resolution internal canvas scaled via CSS.** Render at a small native resolution (e.g., 480×270) and scale the `<canvas>` element to fill the viewport with `image-rendering: pixelated`. Combined with `ctx.imageSmoothingEnabled = false`, this produces crisp pixel art at any display size. The rendering resolution is a tunable constant.

KTD-3. **Dual-loop architecture.** Separate fixed-timestep simulation (1 tick/sec via accumulator pattern inside `requestAnimationFrame`) from variable-rate rendering. The accumulator checks the panic threshold (~300s = 5 minutes) BEFORE entering the per-tick loop — if exceeded, route to the offline catch-up path immediately. This prevents frame-budget explosion on return from backgrounded tabs.

KTD-4. **Simulation engine fully decoupled from rendering.** The parameter coupling math runs in pure JS with no DOM or Canvas dependency. This enables: unit testing of simulation logic without a browser, reuse of the same `stepSimulation()` for both real-time ticks and offline catch-up, and future Web Worker offloading if needed.

KTD-5. **ES modules for code organization, no bundler.** Modern browsers support `<script type="module">` and `import`/`export` natively. This eliminates build tooling while keeping the codebase modular. A bundler can be added later for production optimization without changing the source.

KTD-6. **Sprite sheets for dot animations.** Geological animations (volcano, magma, shimmer) use small sprite sheets (4-8 frames of 16×16 or 32×32). A shared `SpriteAnimation` class handles frame timing at 8-12 FPS. Parameter-driven effects (coupling arrows, warning pulses, health meters) are rendered procedurally since they reflect dynamic values.

KTD-7. **Save versioning with sequential migration chain.** Each save carries a version number. On load, migrations run sequentially (v1→v2→v3→…) to transform old saves to the current schema. New parameters added in later epochs default to `0` or `null` via nullish coalescing. Only base parameters are saved; derived values are recomputed on load.

KTD-8. **Minimum epoch duration: 24 real hours before manual prestige.** Prevents prestige grinding while ensuring players experience enough of each epoch's mechanics. Stored as a tunable constant. (Resolves origin pre-planning question: minimum epoch duration before manual prestige.)

KTD-9. **Civilization opt-in + geological immune response.** Origin listed three options for Epoch 4 frustration handling: opt-in only, counter-tools only, or endgame framing only. The combined approach was chosen: civilization is opt-in (player can decline and reach a serene end state), and when accepted, the player resists via geological actions (earthquakes, eruptions, magnetic disruption). This preserves player agency while creating the intended endgame tension. The opt-out path's victory condition is achieving a fully stabilized, self-sustaining biosphere.

KTD-10. **Hybrid canvas + HTML rendering.** Game visuals (cross-section, planet view, sprites, geological effects) render on the pixel-art canvas at low resolution. Interactive UI controls (parameter bars, buttons, sliders, confirmation dialogs, return screen) use HTML/CSS overlays positioned above the canvas. HTML UI elements use pixel-art CSS styling (bitmap web font, hard-edged borders, limited color palette) to maintain aesthetic consistency. This avoids reimplementing text layout, focus management, keyboard navigation, and touch gesture handling in canvas, while preserving the pixel-art visual identity.

---

## High-Level Technical Design

### Architecture

```mermaid
flowchart TB
    subgraph GameLoop["Game Loop (main.js)"]
        RAF[requestAnimationFrame] --> ACC[Accumulator]
        ACC -->|dt=1s ticks| SIM
        ACC -->|interpolation factor| REN
    end

    subgraph SIM["Simulation Engine (simulation/)"]
        PARAMS[Parameters] --> COUPLING[Coupling Graph]
        COUPLING --> TIPPING[Tipping Points]
        TIPPING --> PARAMS
    end

    subgraph REN["Rendering (rendering/)"]
        CANVAS[Low-res Canvas] --> CROSS[Cross-section View]
        CANVAS --> PLANET[Planet View]
        CANVAS --> UI[Parameter UI]
        SPRITES[Sprite System] --> CROSS
        SPRITES --> PLANET
    end

    subgraph SYS["Game Systems (systems/)"]
        SIMP[Simplification] -->|post-step hook| PARAMS
        PREST[Prestige] -->|post-step check| PARAMS
        BRANCH[Branching] --> PREST
        CIV[Civilization] -->|post-step hook| PARAMS
    end

    subgraph PERSIST["Persistence (persistence/)"]
        SAVE[Save/Load] --> LS[(localStorage)]
        OFFLINE[Offline Catch-up] --> SIM
        EVENTS[Event Recorder] --> SAVE
    end

    SIM --> REN
    SIM --> PERSIST
    SYS --> SIM
```

**Game systems integration:** The game loop orchestrates a sequence each tick: (1) `stepSimulation(state, dt)` runs coupling and clamping, (2) post-step hooks run game systems that must participate in both real-time and offline simulation (health meter degradation, civilization autonomous actions), (3) post-step checks detect prestige triggers and stabilization eligibility. This sequence applies identically in real-time ticks and offline catch-up iterations. Prestige trigger UI (summary screens) and stabilization confirmation are online-only — deferred until after the offline loop completes.

### Dual-Loop Timing

```mermaid
sequenceDiagram
    participant RAF as requestAnimationFrame
    participant ACC as Accumulator
    participant SIM as Simulation
    participant REN as Renderer

    loop Every frame (~16ms)
        RAF->>ACC: currentTime
        ACC->>ACC: accumulator += delta

        alt accumulator > 300000ms (panic)
            ACC->>SIM: offlineCatchUp(accumulator)
            Note over SIM: Adaptive dt=60s/1s
            ACC->>ACC: accumulator = 0
        else accumulator >= 1000ms (normal)
            loop While accumulator >= 1000ms
                ACC->>SIM: stepSimulation(dt=1s)
                SIM->>SIM: Update parameters
                SIM->>SIM: Check coupling
                SIM->>SIM: Check tipping points
                ACC->>ACC: accumulator -= 1000ms
            end
        end

        ACC->>REN: render(interpolation)
        REN->>REN: Draw cross-section
        REN->>REN: Draw HTML UI sync
        REN->>REN: Animate sprites
    end
```

### Parameter Coupling Graph (Epoch 1-2)

```mermaid
flowchart LR
    CE[Core Energy] -->|spend| VOLC[Volcanism]
    CE -->|maintain| MAG[Magnetic Field]

    VOLC -->|produce| CO2
    VOLC -->|produce| N2
    VOLC -->|produce| H2O

    MAG -->|protect| RETAIN[Gas Retention]
    RETAIN --> CO2
    RETAIN --> N2
    RETAIN --> H2O

    CO2 -->|greenhouse +| TEMP[Surface Temp]
    H2O -->|vapor greenhouse +| TEMP
    TEMP -->|melt ice -| ALB[Albedo]
    ALB -->|reflect -| TEMP

    TEMP -->|evaporate +| H2O
    TEMP -->|threshold| OCEAN[Ocean Coverage]
    H2O --> OCEAN

    style TEMP fill:#f96,stroke:#333
    style CO2 fill:#9cf,stroke:#333
    style CE fill:#fc9,stroke:#333
```

---

## Output Structure

```
idle-terraforming/
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── main.js
│   ├── config.js
│   ├── simulation/
│   │   ├── engine.js
│   │   ├── parameters.js
│   │   ├── coupling.js
│   │   ├── tipping-points.js
│   │   └── offline.js
│   ├── systems/
│   │   ├── simplification.js
│   │   ├── prestige.js
│   │   ├── branching.js
│   │   └── civilization.js
│   ├── rendering/
│   │   ├── canvas.js
│   │   ├── sprites.js
│   │   ├── cross-section.js
│   │   ├── planet-view.js
│   │   └── ui.js
│   └── persistence/
│       ├── save.js
│       └── events.js
├── assets/
│   └── sprites/
└── docs/
    ├── ideation/
    ├── brainstorms/
    └── plans/
```

---

## Implementation Units

### Phase 1: Epoch 1 Playable (v1)

Phase 1 delivers a complete core loop: 4 parameters, cross-section view, offline progression, AND a minimal prestige trigger (catastrophic tipping point → epoch reset with geological memory bonus and summary screen). Players have a goal from the start — avoid or engineer a mass extinction. Full conversion/branching/simplification mechanics are added in Phase 2.

### U1. Project scaffold and game loop

**Goal:** Establish the project structure, HTML entry point, CSS reset, pixel-art canvas setup, and the dual-loop game architecture.

**Requirements:** R35, R33

**Dependencies:** None

**Files:**
- `index.html` (create)
- `css/style.css` (create)
- `js/main.js` (create)
- `js/config.js` (create)
- `js/rendering/canvas.js` (create)

**Approach:** Single `index.html` loads ES modules via `<script type="module">`. `canvas.js` creates a low-resolution canvas (480×270), sets `imageSmoothingEnabled = false`, and handles CSS scaling with `image-rendering: pixelated`. `main.js` implements the dual-loop: `requestAnimationFrame` outer loop with a fixed-timestep accumulator (1000ms per simulation tick). On each frame, the accumulator checks the panic threshold (300s) FIRST — if exceeded, route to `offlineCatchUp()` from U8's `offline.js` (the same code path used on save-load). Only when below the panic threshold does the per-tick `while` loop run. `config.js` holds all tunable constants (canvas resolution, tick rate, panic threshold, parameter ranges).

**Patterns to follow:** MDN game anatomy pattern for the accumulator loop. CSS `image-rendering: pixelated` + `crisp-edges` fallback for Firefox.

**Test scenarios:**
- Canvas renders at internal resolution and scales to fill viewport without blurring
- Game loop fires simulation ticks at 1/sec rate during active play
- When tab is backgrounded for >5 minutes and restored, panic handler fires instead of tick-by-tick catchup
- Canvas maintains pixel-art crispness at various viewport sizes (mobile, desktop, ultrawide)

**Verification:** Open `index.html` in browser. Canvas fills the viewport with pixelated scaling. Console logs confirm tick rate at ~1/sec. Background the tab for 6 minutes, restore — console shows offline catch-up invoked, not 360 individual ticks.

---

### U2. Sprite animation system

**Goal:** Provide a reusable sprite sheet loader and frame animator for pixel-art geological animations.

**Requirements:** R34

**Dependencies:** U1

**Files:**
- `js/rendering/sprites.js` (create)
- `assets/sprites/` (create directory, placeholder sprites)

**Approach:** `SpriteAnimation` class takes an image, frame dimensions, frame count, and FPS (default 8). `update(deltaMs)` advances the frame counter; `draw(ctx, x, y, scale)` clips the correct frame from the sprite sheet. A module-level `Map` in `sprites.js` provides named access to loaded animations — no separate manager class until multiple independent rendering modules need shared sprite access. Placeholder sprites (colored rectangles in a strip) enable development before final art exists.

**Patterns to follow:** Standard Canvas 2D `drawImage` sprite clipping pattern. 8-12 FPS frame rate for pixel art aesthetic.

**Test scenarios:**
- Sprite animation cycles through frames at the configured FPS
- Sprite renders at the correct position and scale on the low-res canvas
- Loading a missing sprite image degrades gracefully (no crash, placeholder renders)
- Multiple independent animations run simultaneously without frame sync issues

**Verification:** Render a test sprite animation on canvas. Confirm frames cycle at 8 FPS. Visually verify pixel-perfect rendering at scaled resolution.

---

### U3. Parameter system and simulation engine

**Goal:** Implement the 16-parameter data model, the coupling graph, and the core simulation tick for Epoch 1 (4 active parameters).

**Requirements:** R4, R5, R7, R8, R9, R24, R26

**Dependencies:** U1

**Files:**
- `js/simulation/parameters.js` (create)
- `js/simulation/coupling.js` (create)
- `js/simulation/engine.js` (create)
- `js/config.js` (modify — add parameter constants)

**Approach:** `parameters.js` defines all 16 parameters with name, unit, range (min/max clamps per R26), initial value, layer (1-4), and category (base/derived). Only Layer 1 params are active in Epoch 1; others exist in the data model but are inert. `coupling.js` implements the coupling graph as a set of functions: `computeGreenhouse(state)` (logarithmic CO2 per R8), `computeEquilibriumTemp(state)`, `applyThermalInertia(state, dt)` (exponential approach per R9), `computeGasEscape(state, dt)` (magnetic field dependent). `engine.js` exposes `stepSimulation(state, dt)` which runs all coupling calculations and clamps results.

**Test scenarios:**
- Increasing CO2 raises equilibrium temperature logarithmically (doubling CO2 produces constant temp increment)
- Temperature approaches equilibrium exponentially (63% of delta in ~2h of simulated time)
- Magnetic field at 0% causes rapid atmospheric gas loss; at 100% gases are fully retained
- All parameters stay within their defined min/max clamps after any simulation step
- Simulation with dt=1s and dt=60s produces similar results over the same total simulated time (numerical stability check)
- CE regeneration accumulates over time; geological actions drain CE

**Verification:** Run 1000 simulation ticks programmatically. Plot parameter trajectories. Verify CO2→temperature coupling follows logarithmic curve. Verify temperature inertia delay. Confirm no parameter exceeds clamp bounds.

---

### U4. Tipping point system

**Goal:** Detect proximity to tipping point thresholds, trigger warnings, and execute irreversible regime changes when crossed.

**Requirements:** R10, R11, R30

**Dependencies:** U3

**Files:**
- `js/simulation/tipping-points.js` (create)
- `js/config.js` (modify — add threshold constants)

**Approach:** Each tipping point is defined as `{ parameter, threshold, direction ('above'|'below'), effect }`. `checkProximity(state)` returns a list of warnings when any parameter is within 20% of a threshold. `checkCrossings(prevState, newState)` detects threshold crossings between ticks and returns triggered events. Effects are functions that modify state irreversibly (e.g., runaway greenhouse sets a flag that accelerates H2O escape). Tipping point data is declarative in `config.js` so thresholds are tunable.

**Test scenarios:**
- Warning fires when temperature reaches 400K (within 20% of 500K threshold)
- No warning when temperature is at 350K (outside 20% range)
- Crossing 500K triggers runaway greenhouse effect flag
- Crossing below 200K triggers runaway glaciation flag
- Multiple tipping points can be approached simultaneously
- A tipping point that was already triggered does not re-trigger

**Verification:** Simulate a temperature ramp from 300K to 520K. Verify warning appears at 400K, runaway triggers at 500K. Verify the runaway effect modifies subsequent simulation behavior.

---

### U5. Cross-section view renderer

**Goal:** Render the planet's internal cross-section as interactive pixel-art layers with geological dot animations.

**Requirements:** R28, R33, R34

**Dependencies:** U1, U2, U3

**Files:**
- `js/rendering/cross-section.js` (create)
- `assets/sprites/core.png` (create — placeholder)
- `assets/sprites/mantle.png` (create — placeholder)
- `assets/sprites/crust.png` (create — placeholder)
- `assets/sprites/atmosphere.png` (create — placeholder)

**Approach:** The cross-section is rendered as horizontal bands: core (bottom), mantle, crust, atmosphere (top), space. Each band's height and color reflect parameter values (core brightness = CE level, atmosphere thickness = total gas mass, atmosphere color tint = gas composition). Sprite animations overlay each layer: magma flow in mantle (when tectonic activity > 0), volcanic eruption particles at crust-atmosphere boundary, atmospheric shimmer. A `hitTest(x, y)` function maps click coordinates to the layer that was clicked, enabling layer-based interaction. Colors derive from parameter values — no hardcoded palettes.

**Test scenarios:**
- Cross-section renders with visible distinct layers (core, mantle, crust, atmosphere)
- Atmosphere band thickness changes when gas amounts change
- Core brightness reflects CE level
- Volcanic eruption animation plays when tectonic activity is active
- Clicking on a layer returns the correct layer identifier
- Cross-section adapts to canvas dimensions on resize

**Verification:** Run the game with varying parameter values. Verify visual correspondence: high CO2 = thick atmosphere, high CE = bright core, active tectonics = visible eruption particles.

---

### U6. Parameter UI and player interaction

**Goal:** Display parameter values, coupling indicators, and tipping point warnings. Enable player actions (adjust volcanism, toggle magnetic field intensity).

**Requirements:** R1, R2, R3, R11, R29, R30

**Dependencies:** U3, U4, U5

**Files:**
- `js/rendering/ui.js` (create)

**Approach:** Parameter bars and controls use HTML/CSS overlays positioned above the canvas (KTD-10). Each bar shows: current value, min/max range, and rate of change (arrow indicator), styled with pixel-art CSS (bitmap web font, hard-edged borders). Tipping point warning zones render as colored regions on the bar with a pulsing border at <5% proximity (R30). Player actions: "Volcanism +" button (spends CE, increments CO2 production) near the crust, "Magnetic Field" slider near the core — both as HTML controls with pixel-art styling. Coupling arrows render on canvas: ephemeral arrows appear when a parameter changes, and persistent arrows appear on hover/long-press of a parameter bar (R29 inspect mode), colored green for positive and red for negative feedback. Desktop: click and hover. Mobile: tap to activate, long-press to inspect couplings. Only the currently selected layer's parameters are shown; layer selection via cross-section click.

**Test scenarios:**
- Parameter bars update in real-time as simulation runs
- Clicking "Volcanism +" consumes CE and increases CO2 production rate
- Magnetic field slider adjusts field strength and shows CE drain rate
- Warning zone appears on temperature bar when within 20% of tipping point
- Coupling arrows briefly appear when a parameter changes, showing affected parameters
- Hovering/long-pressing a parameter bar shows persistent coupling arrows until focus moves
- UI elements remain correctly positioned after canvas resize
- Tab/keyboard navigation cycles through parameter controls

**Verification:** Play for 5 minutes adjusting controls. Verify parameter bars respond, actions consume CE, and coupling arrows flash on parameter changes. Resize the browser window — verify UI remains functional.

---

### U7. Save/load system

**Goal:** Persist game state to localStorage with versioned saves, auto-save, and export/import.

**Requirements:** R36

**Dependencies:** U3

**Files:**
- `js/persistence/save.js` (create)

**Approach:** `createSaveData(state)` extracts base parameters (not derived), epoch, stabilization state, geological memory, prestige history, variance tracking buffer (sampled at 1-minute intervals for save size efficiency — 240 samples per parameter for 4 hours), and a timestamp. `save()` serializes to JSON and writes to localStorage key `idle-terraform-save`. `load()` reads, parses, and runs the migration chain (version 1→2→3→…). New parameters default via `??` to their initial values. Auto-save fires every 30 seconds via `setInterval`. `beforeunload` event triggers a final save. `exportSave()` returns base64-encoded JSON for clipboard; `importSave(str)` decodes and validates. Save corruption renders an HTML error panel ("Save data could not be loaded. Starting a new game.") with an export-backup button. Future-version saves show a warning panel with Continue and Start Fresh options.

**Test scenarios:**
- Save writes to localStorage and load restores identical base parameter values
- Derived parameters (temperature, albedo) are recomputed on load, not stored
- Variance tracking buffer persists across save/load cycles
- Loading a save from a future version shows a warning panel with Continue/Start Fresh options
- Loading corrupted JSON shows error panel and allows fresh start
- Auto-save fires approximately every 30 seconds
- Export produces a base64 string that import can round-trip
- Missing fields in old saves (from before new parameters existed) default correctly

**Verification:** Play for 2 minutes. Close and reopen the page. Verify all parameter values match. Modify a parameter, export, clear localStorage, import — verify state restores.

---

### U8. Offline progression and return screen

**Goal:** Calculate what happened while the player was away using adaptive-timestep simulation, and present the results as a narrative timeline.

**Requirements:** R25, R27, R32

**Dependencies:** U3, U4, U7

**Files:**
- `js/simulation/offline.js` (create)
- `js/persistence/events.js` (create)

**Approach:** `simulateOffline(state, elapsedSeconds)` runs a loop with adaptive `dt`: 60s by default, 1s when any parameter is within 20% of a tipping point (reusing the proximity check from U4). During the loop, parameter values are sampled at 1-minute simulated intervals and appended to the variance tracking buffer (U9 dependency), so offline time counts toward stabilization eligibility. Game systems that must run during absence (health meter degradation for stabilized subsystems, civilization autonomous actions in Epoch 4) are invoked as post-step hooks within the simulation loop. An event recorder captures significant moments: tipping point crossings, parameter milestones (doubling, halving), stabilization eligibility changes. The function returns `{ state, events }`. Both the panic handler in `main.js` (tab backgrounded >5 min) and the save-load path call the same `simulateOffline()` function. On game load or panic recovery, if elapsed time > 60s, the return screen renders as an HTML overlay: a scrollable timeline with events and timestamps, dismissed via a "Continue" button at the bottom. Swipe-to-dismiss is not used to avoid conflict with parameter slider gestures (U15).

**Test scenarios:**
- 8-hour offline period completes simulation in under 100ms
- Events are recorded at correct timestamps relative to the offline period
- Adaptive timestep refines near tipping points (dt drops from 60s to 1s)
- Variance tracking buffer is populated during offline simulation at 1-minute intervals
- Return screen displays events in chronological order with relative timestamps
- "Continue" button dismisses the return screen and transitions to normal gameplay
- Very short offline periods (<60s) skip the return screen and apply directly
- Panic handler (tab background >5 min) produces the same return screen as save-load recovery

**Verification:** Play, set CO2 on a rising trajectory, close the tab. Wait 5 minutes. Reopen — verify return screen shows CO2 increase and any consequent temperature changes. Verify state is consistent with what the simulation would have produced.

---

### U8b. Minimal prestige trigger (Phase 1 core loop)

**Goal:** Give Phase 1 a win/loss condition by triggering epoch reset when a catastrophic tipping point is crossed.

**Requirements:** R19 (catastrophic path only), R21 (geological memory)

**Dependencies:** U3, U4, U7

**Files:**
- `js/systems/prestige.js` (create — minimal version)

**Approach:** When a tipping point crossing triggers a catastrophic event (e.g., runaway greenhouse at 500K), `prestige.js` calculates geological memory (sum of absolute parameter changes during the epoch) and triggers an epoch reset. A simple HTML overlay summary screen shows: what happened ("Runaway Greenhouse — your atmosphere burned away"), geological memory earned, and a "Begin Again" button. On reset, parameters return to initial values with a geological memory CE regeneration bonus. Full conversion rules (gas→minerals), branching (planet type fingerprinting), and manual/achievement prestige are deferred to U10 in Phase 2.

**Test scenarios:**
- Catastrophic tipping point triggers prestige summary screen
- Geological memory is calculated and persisted
- Summary screen shows event description and memory earned
- "Begin Again" resets parameters to initial values with CE bonus
- Non-catastrophic parameter states do not trigger prestige

**Verification:** Push temperature past 500K deliberately. Verify runaway greenhouse triggers, summary screen appears, and reset produces a new game with geological memory bonus applied.

---

### Phase 2: Core Loop Complete

### U9. Simplification cascade

**Goal:** Detect subsystem stabilization eligibility, let the player lock subsystems irreversibly, and replace locked parameters with health meters.

**Requirements:** R14, R15, R16, R17, R18, R31

**Dependencies:** U3, U6

**Files:**
- `js/systems/simplification.js` (create)
- `js/rendering/ui.js` (modify — add stabilization UI)

**Approach:** Track rolling variance for each subsystem over a 4-hour window (stored as a circular buffer of 1-minute samples, persisted in save data via U7). Offline simulation (U8) feeds samples into the buffer during catch-up, so offline time counts toward the 4-hour window. When all parameters in a subsystem stay within 10% variance AND no tipping point is within 20%, the subsystem becomes eligible — the stabilize button becomes active with a reason label. Before eligibility, the button is greyed with text explaining which condition is unmet. Confirmation renders as a full-screen HTML overlay (pausing simulation) with three sections: (1) parameter value snapshot grid showing locked values, (2) "resources lost" list with icons for each currency that becomes unavailable, (3) "planet paths closed" summary showing which planet types this forecloses. Confirm and Cancel buttons are spatially separated to prevent accidental confirmation. On confirm, parameters are frozen at current values and replaced by a health meter (0-100%). Health meter states: green (>60%), yellow (20-60%, pulsing border), red (<20%, flashing — emergency CE action available to temporarily buffer the subsystem). At 0% health, the subsystem destabilizes with narrative consequence (potential prestige trigger). The stabilization order is recorded for planet-type fingerprinting. Visual: stabilized layers in the cross-section appear crystallized/solidified.

**Test scenarios:**
- Subsystem becomes eligible after 4h of stable parameters
- Eligibility revokes if variance exceeds 10% during the window
- Confirmation screen accurately lists locked values and lost resources
- After stabilization, locked parameters no longer respond to player actions
- Health meter degrades when external parameters change significantly
- Stabilization order is correctly recorded in game state
- Stabilized layer renders with distinct crystallized visual treatment

**Verification:** Stabilize Epoch 1's "Geological Activity" subsystem. Verify CE regen and tectonic activity are locked, corresponding controls are disabled, and health meter appears. Modify external conditions — verify health meter responds.

---

### U10. Prestige system

**Goal:** Implement epoch transitions triggered by catastrophe, achievement, or manual action, with state conversion rules.

**Requirements:** R19, R20, R21, R22, R23

**Dependencies:** U3, U4, U9

**Files:**
- `js/systems/prestige.js` (create)
- `js/systems/branching.js` (create)

**Approach:** `prestige.js` handles triggers: catastrophic (tipping point flags from U4), achievement (all key params in habitable range), manual (CE cost, available after 24h real-time per KTD-8). `convertState(state)` transforms the current epoch's values: gas→minerals, biomass→fuel, stabilized subsystems→geological layers. Geological Memory earned = sum of absolute parameter changes during the epoch. `branching.js` computes the planet-type fingerprint from: stabilization order, parameter values at prestige, tipping points crossed. A lookup table (JSON config, extensible) maps fingerprint ranges to planet types and their unique mechanics/bonuses for the next epoch. The prestige summary screen renders as a full-screen HTML overlay showing: planet type name and classification, conversion details (before→after values), geological memory awarded (with running total), and a "Begin Epoch N" button.

**Test scenarios:**
- Catastrophic prestige triggers immediately when a tipping point flag activates
- Achievement prestige triggers when all habitability thresholds are met
- Manual prestige is unavailable before 24h epoch duration; available after
- Gas-to-mineral conversion produces correct mineral types and quantities
- Geological Memory calculation reflects cumulative parameter changes
- Planet type fingerprint produces different types for different play patterns
- Prestige summary screen displays planet type, conversion details, and geological memory
- Next epoch starts with converted conditions and unlocked parameters

**Verification:** Play through an Epoch 1 scenario to a tipping point. Verify forced prestige, conversion, and planet type assignment. Verify prestige summary screen displays correctly. Start Epoch 2 with new parameters. Verify geological memory balance and mineral deposits.

---

### Phase 3: Full Content and Polish

### U11. Epoch 2 parameters and coupling

**Goal:** Add H2O, Surface Temperature (as fully interactive), Ocean Coverage, and Tectonic Activity with their coupling relationships.

**Requirements:** R4 (Layer 2), R7

**Dependencies:** U3, U10

**Files:**
- `js/simulation/parameters.js` (modify — activate Layer 2)
- `js/simulation/coupling.js` (modify — add water cycle coupling)
- `js/rendering/cross-section.js` (modify — water/ocean visuals)
- `assets/sprites/ocean.png` (create)
- `assets/sprites/ice.png` (create)

**Approach:** Activate Layer 2 parameters when Epoch 2 begins. Add coupling: H2O distribution across vapor/liquid/ice based on temperature, ocean coverage derived from liquid H2O + surface area, albedo calculation incorporating ice and ocean ratios, water cycle feedback loop (evaporation→vapor→greenhouse→temperature→evaporation). Cross-section view adds: blue ocean band, white ice caps at low temperatures, water vapor shimmer in atmosphere.

**Test scenarios:**
- H2O distributes correctly across phases based on temperature (all ice below 200K, all vapor above 373K)
- Ocean coverage increases as liquid water accumulates
- Ice-albedo feedback loop: cooling→more ice→higher albedo→more cooling
- Water cycle feedback visible: warming→evaporation→greenhouse→more warming
- Cross-section renders ocean and ice layers with appropriate sprite animations
- Epoch 2 coupling interacts correctly with existing Epoch 1 parameters

**Verification:** Start Epoch 2 with moderate conditions. Introduce H2O via volcanism. Observe ocean formation, albedo changes, and temperature feedback. Push to freezing — verify ice-albedo runaway.

---

### U12. Epoch 3 parameters and biosphere

**Goal:** Add O2, CH4, Microbial Biomass, and Soil Depth with biosphere coupling.

**Requirements:** R4 (Layer 3), R7, R10 (Great Oxidation)

**Dependencies:** U11

**Files:**
- `js/simulation/parameters.js` (modify — activate Layer 3)
- `js/simulation/coupling.js` (modify — add biosphere coupling)
- `js/rendering/cross-section.js` (modify — microbe/soil visuals)
- `assets/sprites/microbes.png` (create)

**Approach:** Layer 3 activates in Epoch 3. Microbial biomass grows as a function of temperature, water, and nutrients. Microbe types determine gas exchange: methanogens produce CH4, cyanobacteria produce O2 and consume CO2. CH4 has 25× greenhouse potency per unit vs CO2. O2 and CH4 react when both are high (atmospheric oxidation). Soil accumulates from rock weathering + dead microbes. Great Oxidation Event tipping point: when O2 exceeds threshold, anaerobic life mass-dies, potentially triggering prestige.

**Test scenarios:**
- Microbial growth responds to temperature, water, and nutrient conditions
- Cyanobacteria produce O2 and consume CO2 at expected rates
- CH4 greenhouse effect is 25× stronger per unit than CO2
- O2 + CH4 simultaneously high triggers mutual depletion
- Great Oxidation Event fires at O2 threshold, kills anaerobic biomass
- Soil depth increases with microbial activity and water erosion

**Verification:** Seed Epoch 3 with initial microbes. Observe O2 buildup. Push O2 past the oxidation threshold — verify mass extinction event and potential prestige trigger.

---

### U13. Epoch 4 parameters, civilization, and endgame

**Goal:** Add Plant Coverage, Animal Diversity, Ozone, and Civilization Index. Implement opt-in civilization mechanic with geological immune response.

**Requirements:** R4 (Layer 4), R6, R23

**Dependencies:** U12

**Files:**
- `js/simulation/parameters.js` (modify — activate Layer 4)
- `js/simulation/coupling.js` (modify — add ecosystem coupling)
- `js/systems/civilization.js` (create)
- `js/rendering/cross-section.js` (modify — vegetation/life visuals)
- `assets/sprites/plants.png` (create)
- `assets/sprites/civilization.png` (create)

**Approach:** Layer 4 activates in Epoch 4. Plants grow based on soil+water+CO2+temperature, consuming CO2 and producing O2 — the largest carbon sink. Ozone derives from O2, shielding surface from UV. Animal diversity is an index reflecting ecosystem stability. When conditions are met, the game offers the opt-in choice: "Allow intelligent life to emerge?" If accepted, Civilization Index grows autonomously. At high levels, civilizations modify parameters independently (deforestation, fossil fuel burning, geoengineering). The player resists via geological immune response: earthquakes, volcanic eruptions, magnetic field fluctuations that disrupt civilization without destroying the biosphere. This is the endgame — a tug-of-war between planet and civilization.

**Test scenarios:**
- Plant coverage grows with favorable conditions and acts as CO2 sink
- Ozone layer forms proportionally to O2 levels
- Animal diversity increases with ecosystem stability over time
- Civilization prompt appears only when conditions are met and player has not opted out
- Opted-out: game continues without civilization, planet reaches a serene end state
- Opted-in: civilization grows and begins modifying parameters autonomously
- Geological immune response actions affect civilization index without crashing the biosphere
- Civilization endgame creates a meaningful tension between player and civilization actions

**Verification:** Reach Epoch 4 conditions. Accept civilization. Observe autonomous parameter modifications. Use geological actions to resist. Verify the tug-of-war creates interesting gameplay.

---

### U14. View evolution — planet surface

**Goal:** Transition the main view from cross-section to planet surface visualization in Epoch 3-4.

**Requirements:** R28

**Dependencies:** U12, U5

**Files:**
- `js/rendering/planet-view.js` (create)
- `assets/sprites/biomes.png` (create)
- `assets/sprites/clouds.png` (create)

**Approach:** In Epoch 3, the planet-surface view becomes available via a toggle button (HTML, pixel-art styled icon) rendered in the top-right corner of the game area. The introduction uses a dithered pixel dissolve transition (pixel-appropriate, not CSS opacity fade). In Epoch 4, the planet view becomes the default (toggle still available). The planet renders as a pixel-art circle with surface features: ocean (blue), ice caps (white), vegetation (green), desert (tan), clouds (white, animated). Surface appearance derives directly from parameter values. Toggle state persists across sessions (saved in localStorage). Biome distribution on the surface reflects the planet type and parameter state.

**Test scenarios:**
- Planet surface renders as a pixel-art circle with parameter-driven coloring
- Ocean areas correspond to ocean coverage percentage
- Ice caps appear at low temperatures and reflect albedo
- Vegetation coverage matches plant coverage parameter
- View toggle between cross-section and planet works smoothly
- Cloud animation runs independently of parameter updates

**Verification:** In Epoch 3+, toggle between views. Modify parameters and verify the planet surface updates accordingly. Compare visual state between cross-section and planet view for consistency.

---

### U15. Responsive layout and mobile support

**Goal:** Adapt the pixel-art canvas and UI to various viewport sizes, including mobile touch interaction.

**Requirements:** R37

**Dependencies:** U5, U6

**Files:**
- `css/style.css` (modify)
- `js/rendering/canvas.js` (modify — resize handling)
- `js/rendering/ui.js` (modify — touch events)

**Approach:** Canvas scales to fill viewport while maintaining aspect ratio and pixel-art crispness. On narrow viewports (mobile portrait), the cross-section view stacks above the parameter panel instead of side-by-side. Touch events map to the same hit-test system as mouse clicks. Long-press for tooltips/details. Parameter adjustment uses tap (increment) and swipe (slider). `resize` event recalculates layout and redraws.

**Test scenarios:**
- Canvas maintains aspect ratio on resize without stretching
- Pixel art remains crisp at all viewport sizes (no sub-pixel blurring)
- Mobile portrait layout stacks cross-section above parameter panel
- Touch tap correctly triggers the same actions as mouse click
- Swipe gesture adjusts slider-type controls
- Long-press shows parameter details/tooltip
- Orientation change (portrait↔landscape) re-renders correctly

**Verification:** Test in browser dev tools at various viewport sizes (iPhone SE, iPad, desktop). Verify layout adaptation, touch interaction, and visual crispness at each size.

---

## Scope Boundaries

### Deferred to follow-up work

- Organism design / gene editor (brainstorm deferred to expansion)
- Biome negotiation AI (brainstorm deferred to expansion)
- Sound design and music
- Achievement system and collectibles
- Tutorial / guided onboarding
- Full 50+ planet type taxonomy with unique mechanics (requires playtesting to enumerate)
- Exact coupling constant balancing (requires iterative playtesting)

### Outside this product's identity

- Multiplayer or shared-world features
- Server-side computation or accounts
- Native mobile app
- Monetization systems

---

## Risks and Dependencies

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| Coupled parameter simulation diverges with dt=60s timestep | Medium | High | Hard clamps on all parameters (R26). Integration test comparing dt=1s vs dt=60s results over same period. Reduce offline dt if divergence exceeds threshold |
| Pixel art asset creation bottleneck (no artist) | High | Medium | Start with colored-rectangle placeholders. The rendering architecture supports sprite swap without code changes. Community pixel art tools (Piskel, Aseprite) for programmer art |
| Simplification cascade feels punishing (irreversible lock) | Medium | Medium | Confirmation UI with full impact disclosure (R18). Playtesting will determine if de-stabilization (at high CE cost) should be added |
| 50+ planet types require extensive content design | High | Low | Phase 3 ships with 8-12 types covering the main branches. Remaining types are content additions, not architecture changes |
| localStorage save corruption on browser update | Low | High | Save versioning with migration chain. Export/import as backup mechanism. Periodic auto-backup to a second localStorage key |

---

## Open Questions

- Exact internal canvas resolution (480×270 is a starting point — may adjust after testing pixel density and UI space for 4-16 parameter bars on target devices)
- Whether to add a bundler (esbuild, single command) for production builds — 15+ ES module files may cause waterfall loading on mobile networks via GitHub Pages
- Optimal auto-save frequency (30s proposed, may adjust based on localStorage write performance on low-end devices)
- Keyboard accessibility scope: full keyboard navigation (Tab/Enter/Arrow) for v1, or defer to post-v1 accessibility pass

---

## Sources and Research

- [Origin requirements document](docs/brainstorms/2026-06-21-planetary-autobiography-requirements.md) — full game design specification
- [Origin ideation document](docs/ideation/2026-06-21-idle-terraforming-ideation.md) — market research and competitor analysis
- MDN: Anatomy of a Video Game — game loop architecture patterns
- MDN: Crisp Pixel Art Look — `imageSmoothingEnabled` + CSS `image-rendering` techniques
- HipHopHuman idle game loop guide — fixed-timestep accumulator with panic threshold
- Konva.js, Phaser.js, PixiJS, LittleJS, litecanvas evaluated and rejected (see KTD-1)
- Piskel (free, browser-based sprite editor) — recommended for placeholder pixel art creation
- CivIdle performance optimization — reference for idle game rendering optimization patterns
