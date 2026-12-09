# FUEL TRANSFER G0683

A modular HTML5 Canvas orbital rescue game. Pilot G0683 through static asteroid and debris fields, match stranded ATLAS-04's fuel port, connect the line, and manage supply fuel while holding position for a stable transfer.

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
- `ui/` and `css/` — DOM interface and presentation
- `docs/` — controls and development notes

Hold **F** to transfer fuel after connecting; releasing it pauses the transfer. G0683 starts with 100 fuel units, ATLAS-04 starts at 12/100, and the rescue requires 60 delivered units. Propulsion also consumes supply fuel.

See [docs/controls.md](./docs/controls.md) for the pilot controls and docking procedure. Batch 2's fuel, docking, transfer, stability, and collision systems are integrated into the playable Level 1 rescue. The five-level / twenty-phase roadmap remains in [docs/development-plan.md](./docs/development-plan.md); later campaign levels are not implemented.