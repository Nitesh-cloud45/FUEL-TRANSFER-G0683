# FUEL TRANSFER G0683

A modular HTML5 Canvas flight game foundation. This first playable build includes the deep-space scene, two original canvas-drawn spacecraft, a launch/pause interface, and frame-rate-independent pilot controls. Fuel transfer, docking, and campaign progression are intentionally not part of this phase.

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

See [docs/controls.md](./docs/controls.md) for the pilot controls.