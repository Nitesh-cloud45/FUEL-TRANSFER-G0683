export const LEVEL_1 = Object.freeze({
  id: 1,
  name: "Outer Rim Rescue",
  dockingScale: 1,
  receiver: Object.freeze({ x: 0.79, y: 0.49, angle: Math.PI, scale: 0.9 }),
  player: Object.freeze({ x: 0.15, y: 0.8, angle: 0, scale: 1 }),
  obstacles: Object.freeze([
    Object.freeze({ type: "asteroid", x: 0.34, y: 0.5, radius: 25, seed: 11 }),
    Object.freeze({ type: "debris", x: 0.47, y: 0.31, radius: 13, seed: 23 }),
    Object.freeze({ type: "asteroid", x: 0.55, y: 0.3, radius: 21, seed: 37 }),
    Object.freeze({ type: "asteroid", x: 0.54, y: 0.7, radius: 25, seed: 41 }),
    Object.freeze({ type: "debris", x: 0.67, y: 0.27, radius: 15, seed: 53 }),
    Object.freeze({ type: "debris", x: 0.69, y: 0.75, radius: 12, seed: 61 }),
  ]),
});