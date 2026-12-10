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

## Batch 2 — Phases 5–8

- Added explicit fuel capacities for both ships and time-based fuel consumption for forward and reverse propulsion; fuel cannot fall below zero.
- Added percentage and unit-count fuel gauges, low/medium/high gauge states, and the receiver's remaining delivery requirement.
- Centralized docking readiness feedback for range, alignment, relative speed, and successful connection; safe E disconnection pauses a partial delivery without losing progress.
- Changed fuel flow to require holding F. Release pauses delivery; the HUD reports delivery progress and connection stability, and unstable links pause the transfer.
- Bounded transfer by remaining supply, receiver capacity, and the configured delivery goal; connected hose lighting and animated fuel particles reflect active flow.
- Added receiver drift following impact, ship-to-ship collision response, receiver/obstacle collision handling, and hull-based rescue failure feedback.
- Verified the full Level 1 rescue in Chrome, including partial disconnect/reconnect, actual fuel accounting, and scored mission completion.

## Batch 3 — Phases 9–12

- Added the campaign launch deck, five-mission level selection, saved unlocks/high scores, and next-level progression.
- Added an action-driven tutorial that tracks rotation, thrust/braking, docking readiness, connection, and actual fuel delivery.
- Added persistent turn-sensitivity and reduced-background-motion settings with guarded local storage access.
- Added the Level 2 twin-receiver rescue and smoothly moving asteroid/debris hazards.
- Added progressive docking port scales from 100% to 30% and destructible obstacles for Levels 3–4; four separate Q-key fuel-jet impacts clear each target.
- Documented campaign navigation, persistence, tutorial/settings, and fuel-jet controls.

## Batch 4 & Batch 5 — Final Polish, Balance, and Release (Phases 13–20)

- Fixed Level 2 twin-receiver independent targeting, per-receiver fuel/progress state, smooth moving hazards without frame-1 teleportation, and HUD clearance.
- Fixed player spacecraft spawn visibility behind the bottom-left HUD in Levels 1 and 5 and compacted HUD readouts so central gameplay remains unobstructed across viewport sizes.
- Finalized the five-level campaign (`Orbital Training`, `Dual Rescue`, `Asteroid Run`, `Critical Operations`, `Final Orbital Crisis`) with progressive docking tolerances (`100%`, `80%`, `55%`, `35%`, `20%`), visual docking capture rings, and unobstructed Level 4 twin receivers.
- Responsive collision damage (`impactSpeed >= 42`), relative-velocity hazard impacts, impact sparks, ship flash, camera shake, out-of-fuel defeat detection, and upright 25%-segmented destructible obstacle health bars (`4` hits to shatter).
- Added Web Audio synthesized sound effects, optional ambient space music, persistent master volume/mute settings, and a topbar/keyboard (`M`) mute toggle.
- Verified all 5 levels, docking progression, Q-jet destruction, audio/mute settings, responsive viewports, and zero browser console errors in headless Chrome.