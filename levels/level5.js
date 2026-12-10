export const LEVEL_5 = Object.freeze({
  id: 5,
  name: "Final Orbital Crisis",
  dockingScale: 0.2,
  receiver: Object.freeze({ name: "ATLAS-PRIME", x: 0.83, y: 0.49, angle: Math.PI, scale: 0.78 }),
  player: Object.freeze({ x: 0.14, y: 0.5, angle: 0, scale: 1 }),
  rescue: Object.freeze({
    sourceFuel: 125,
    sourceFuelCapacity: 125,
    receiverFuel: 6,
    receiverTargetFuel: 72,
    requiredFuel: 66,
    transferRate: 8,
  }),
  obstacles: Object.freeze([
    Object.freeze({ type: "asteroid", x: 0.3, y: 0.48, radius: 26, seed: 157 }),
    Object.freeze({ type: "debris", x: 0.41, y: 0.28, radius: 14, seed: 163 }),
    Object.freeze({ type: "asteroid", x: 0.51, y: 0.57, radius: 24, seed: 167, motion: Object.freeze({ axis: "x", amplitude: 0.07, speed: 0.65, phase: 0.3 }) }),
    Object.freeze({ type: "debris", x: 0.61, y: 0.31, radius: 15, seed: 173, destructible: true, health: 4 }),
    Object.freeze({ type: "asteroid", x: 0.7, y: 0.6, radius: 22, seed: 179 }),
    Object.freeze({ type: "debris", x: 0.74, y: 0.42, radius: 13, seed: 181, motion: Object.freeze({ axis: "y", amplitude: 0.08, speed: 0.8, phase: 2.4 }) }),
  ]),
});