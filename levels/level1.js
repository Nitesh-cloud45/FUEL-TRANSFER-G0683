export const LEVEL_1 = Object.freeze({
  id: 1,
  name: "Orbital Training",
  dockingScale: 1,
  receiver: Object.freeze({ name: "ATLAS-04", x: 0.79, y: 0.49, angle: Math.PI, scale: 0.9 }),
  player: Object.freeze({ x: 0.16, y: 0.5, angle: 0, scale: 1 }),
  obstacles: Object.freeze([
    Object.freeze({ type: "asteroid", x: 0.34, y: 0.48, radius: 24, seed: 11 }),
    Object.freeze({ type: "debris", x: 0.47, y: 0.3, radius: 13, seed: 23 }),
    Object.freeze({ type: "asteroid", x: 0.55, y: 0.29, radius: 20, seed: 37 }),
    Object.freeze({ type: "asteroid", x: 0.54, y: 0.57, radius: 22, seed: 41 }),
    Object.freeze({ type: "debris", x: 0.67, y: 0.27, radius: 14, seed: 53 }),
    Object.freeze({ type: "debris", x: 0.69, y: 0.61, radius: 12, seed: 61 }),
  ]),
});