# FUEL TRANSFER G0683

A modular HTML5 Canvas orbital rescue game. Pilot the G0683 refuelling ship through static asteroid and debris fields, match the stranded ATLAS-04 receiver's fuel port, connect the line, and keep the rendezvous stable while fuel transfers.

## Run locally

Serve this folder over HTTP (ES modules do not run reliably from `file://`). From the project directory, use the VS Code Live Server extension or run:

```powershell
py -m http.server 8000
```

Open `http://localhost:8000` in a modern browser. No package installation or external game assets are required.

## Project layout

- `js/` — configuration, application entry, and game orchestration
- `core/` — game state, keyboard input, and animation loop
- `systems/` — movement/physics, particle effects, and space environment
- `entities/` — reusable spacecraft renderers
- `ui/` and `css/` — DOM interface and presentation
- `docs/` — controls and development notes

See [docs/controls.md](./docs/controls.md) for the pilot controls and docking procedure. Level 1 is playable; the existing five-level / twenty-phase roadmap remains in [docs/development-plan.md](./docs/development-plan.md).