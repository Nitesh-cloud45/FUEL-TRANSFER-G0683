# FUEL TRANSFER G0683

A modular HTML5 Canvas orbital rescue game. Pilot **G0683** through asteroid and debris fields, line up with stranded spacecraft docking ports, connect the fuel line, and transfer fuel while holding position and stability.

## Features

- **Five-level campaign** with progressive docking connector precision (`100%` down to `20%`), distinct layouts, moving hazards, twin-receiver rescues, and destructible debris:
  1. **Orbital Training** (`100%` port tolerance) — single stranded ship, static hazards, generous starter docking zone.
  2. **Dual Rescue** (`80%` port tolerance) — two stranded receivers (`ATLAS-04`, `BOREAL-11`) rescued in any order, plus moving hazards.
  3. **Asteroid Run** (`55%` port tolerance) — cracked obstacles cleared by four distinct `Q`-key fuel-jet impacts (25% health per hit).
  4. **Critical Operations** (`35%` port tolerance) — twin-receiver mission (`BOREAL-11`, `KESTREL-09`) combining moving hazards and destructible debris.
  5. **Final Orbital Crisis** (`20%` port tolerance) — expert-precision rescue of `ATLAS-PRIME` requiring `66 u` delivered fuel.
- **Physics & rescue systems** — momentum-based propulsion with fuel consumption, relative-velocity obstacle collisions, hull damage with cooldown, impact sparks, camera shake, and out-of-fuel / hull-depletion defeat states.
- **Guided tutorial & persistent settings** — action-tracked Level 1 training, campaign unlock & high-score persistence in `localStorage`, turn sensitivity, reduced background motion, and Web Audio sound effects + optional ambient space music with volume & mute (`M`) controls.

## Run locally

In VS Code, press **F5** and choose **Launch Chrome against localhost**. The launch profile starts the local Python HTTP server on port `8080` before opening the game.

Alternatively, serve this folder over HTTP (ES modules do not run reliably from `file://`). From the project directory, run:

```powershell
python -m http.server 8000
```

Then open `http://localhost:8000` in Chrome or another modern browser. No package installation or external assets are required.

## Controls

| Input | Action |
| --- | --- |
| `W` / `Arrow Up` | Forward thrust |
| `S` / `Arrow Down` | Reverse thrust |
| `A` / `D` or `Left` / `Right` | Rotate spacecraft |
| `Space` | Emergency brake |
| `E` | Connect / safely disconnect fuel line |
| Hold `F` | Transfer fuel while connected and stable |
| `Q` | Fire exhaust fuel jet at cracked debris (25% health per hit) |
| `M` | Mute / unmute audio |
| `P` / `Escape` | Pause / resume |
| `R` | Restart current mission |

See [docs/controls.md](./docs/controls.md) for detailed docking and fuel-transfer rules and [docs/changelog.md](./docs/changelog.md) for the release history.
