# FUEL TRANSFER G0683

A modular HTML5 Canvas orbital rescue game. Pilot G0683 through static asteroid and debris fields, match stranded ATLAS-04's fuel port, connect the line, and manage supply fuel while holding position for a stable transfer.

The five-mission campaign has persistent level unlocks and records, a guided interactive rescue tutorial, and adjustable turn sensitivity and reduced-motion settings. Levels 2 and 4 require rescuing two ships; later routes introduce moving hazards and destructible debris.

## Run locally

Serve this folder over HTTP (ES modules do not run reliably from `file://`). From the project directory, use the VS Code Live Server extension or run:

```powershell
py -m http.server 8080
```

Open `http://localhost:8080` in a modern browser. No package installation or external game assets are required.

## Project layout

- `js/` — configuration, application entry, and game orchestration
- `core/` — game state, keyboard input, and animation loop
- `systems/` — movement/physics, particle effects, and space environment
- `entities/` — reusable spacecraft renderers
- `levels/` — five campaign layouts and unlock manager
- `ui/` and `css/` — DOM interface and presentation
- `utils/` — safe local progress and settings storage
- `docs/` — controls and development notes

Hold **F** to transfer fuel after connecting; releasing it pauses the transfer. G0683 starts with 100 fuel units, ATLAS-04 starts at 12/100, and the rescue requires 60 delivered units. Propulsion also consumes supply fuel.

See [docs/controls.md](./docs/controls.md) for the pilot controls and docking procedure. Batches 1–3 establish the playable rescue campaign and progression; the five-level / twenty-phase roadmap is in [docs/development-plan.md](./docs/development-plan.md).