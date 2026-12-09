export const LEVEL_5 = Object.freeze({
  id: 5,
  name: "Homeward Signal",
  dockingScale: 0.3,
  receiver: Object.freeze({ name: "ATLAS-PRIME", x: 0.84, y: 0.49, angle: Math.PI, scale: 0.78 }),
  player: Object.freeze({ x: 0.12, y: 0.78, angle: 0, scale: 1 }),
  rescue: Object.freeze({
    sourceFuel: 115,
    sourceFuelCapacity: 115,
    receiverFuel: 6,
    receiverTargetFuel: 72,
    requiredFuel: 66,
    transferRate: 7,
  }),
  obstacles: Object.freeze([
    Object.freeze({ type: "asteroid", x: 0.3, y: 0.5, radius: 27, seed: 157 }),
    Object.freeze({ type: "debris", x: 0.42, y: 0.25, radius: 14, seed: 163 }),
    Object.freeze({ type: "asteroid", x: 0.52, y: 0.72, radius: 25, seed: 167, motion: Object.freeze({ axis: "x", amplitude: 0.08, speed: 0.65, phase: 0.3 }) }),
    Object.freeze({ type: "debris", x: 0.62, y: 0.31, radius: 15, seed: 173 }),
    Object.freeze({ type: "asteroid", x: 0.68, y: 0.64, radius: 23, seed: 179 }),
    Object.freeze({ type: "debris", x: 0.75, y: 0.42, radius: 13, seed: 181, motion: Object.freeze({ axis: "y", amplitude: 0.07, speed: 0.8, phase: 2.4 }) }),
  ]),
});