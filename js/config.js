export const GAME_CONFIG = Object.freeze({
  title: "FUEL TRANSFER G0683",
  version: "1.0.0",
  states: Object.freeze({
    LOADING: "loading",
    MENU: "menu",
    PLAYING: "playing",
    PAUSED: "paused",
    VICTORY: "victory",
    GAME_OVER: "gameOver",
  }),
  canvas: Object.freeze({ maxDevicePixelRatio: 2 }),
  physics: Object.freeze({
    thrustAcceleration: 210,
    reverseAcceleration: 112,
    maxSpeed: 260,
    turnAcceleration: 9.5,
    maxTurnSpeed: 2.8,
    linearDrag: 0.62,
    emergencyBrake: 8.5,
    boundaryMargin: 44,
  }),
  effects: Object.freeze({ exhaustRate: 42, particleLimit: 160 }),
});