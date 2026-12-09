export const LEVEL_2 = Object.freeze({
  id: 2,
  name: "Twin Beacon Run",
  dockingScale: 0.8,
  player: Object.freeze({ x: 0.13, y: 0.52, angle: 0, scale: 1 }),
  receivers: Object.freeze([
    Object.freeze({ name: "ATLAS-04", x: 0.81, y: 0.34, angle: Math.PI, scale: 0.82 }),
    Object.freeze({ name: "BOREAL-11", x: 0.81, y: 0.6, angle: Math.PI, scale: 0.82 }),
  ]),
  rescue: Object.freeze({
    sourceFuel: 120,
    sourceFuelCapacity: 120,
    receiverFuel: 8,
    receiverTargetFuel: 32,
    requiredFuel: 24,
    transferRate: 8,
  }),
  obstacles: Object.freeze([
    Object.freeze({ type: "asteroid", x: 0.32, y: 0.28, radius: 25, seed: 71 }),
    Object.freeze({ type: "debris", x: 0.33, y: 0.56, radius: 15, seed: 73 }),
    Object.freeze({ type: "asteroid", x: 0.49, y: 0.44, radius: 27, seed: 79, motion: Object.freeze({ axis: "y", amplitude: 0.1, speed: 0.75, phase: 0.4 }) }),
    Object.freeze({ type: "debris", x: 0.59, y: 0.24, radius: 14, seed: 83, motion: Object.freeze({ axis: "x", amplitude: 0.08, speed: 0.9, phase: 1.2 }) }),
    Object.freeze({ type: "asteroid", x: 0.71, y: 0.64, radius: 22, seed: 89 }),
    Object.freeze({ type: "debris", x: 0.7, y: 0.45, radius: 12, seed: 97, motion: Object.freeze({ axis: "y", amplitude: 0.09, speed: 0.62, phase: 2.1 }) }),
  ]),
});