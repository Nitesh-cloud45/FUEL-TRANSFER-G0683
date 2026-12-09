# Changelog

## Batch 1 — Phases 1–4

- Added the responsive Canvas application shell, ES module entry point, central configuration, explicit game states, and a delta-time animation loop.
- Added a layered deep-space scene with animated stars, colourful nebulae, planets, a moon, asteroids, and parallax.
- Added reusable canvas-drawn fuel and receiving spacecraft, engine glows, and exhaust particles.
- Added smooth directional thrust, reverse, rotation, drag, emergency braking, keyboard focus cleanup, and screen bounds.
- Added the launch screen, flight HUD, pause/resume flow, responsive styling, and local-run documentation.

## Orbital rescue gameplay correction

- Reframed the playable scene as a Level 1 orbital rescue: G0683 approaches stranded ATLAS-04 with critically low fuel and a marked refuelling port.
- Added static asteroid/debris obstacles with physical blocking and impact-based hull damage.
- Added measurable connector range, facing alignment, relative-speed, connection-state, transfer-stability, and line-break checks; connection never snaps or teleports the ships.
- Added a visible fuel hose and moving transfer particles, source/receiver fuel readouts, safe disconnection on delivery, rescue scoring, and a five-level/twenty-phase roadmap.