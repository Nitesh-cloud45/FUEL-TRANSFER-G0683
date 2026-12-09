import { GAME_CONFIG } from "../js/config.js";
import { constrainToBounds, integrateVelocity } from "./physics.js";

const approach = (value, target, amount) => {
  if (value < target) return Math.min(value + amount, target);
  return Math.max(value - amount, target);
};

export function updateMovement(ship, input, delta, bounds) {
  const config = GAME_CONFIG.physics;
  const turning = Number(input.isDown("ArrowRight", "KeyD"))
    - Number(input.isDown("ArrowLeft", "KeyA"));
  const thrusting = input.isDown("ArrowUp", "KeyW");
  const reversing = input.isDown("ArrowDown", "KeyS");
  const braking = input.isDown("Space");

  const turnAcceleration = turning === 0
    ? config.turnReleaseAcceleration
    : config.turnAcceleration;
  ship.angularVelocity = approach(ship.angularVelocity, turning * config.maxTurnSpeed, turnAcceleration * delta);
  ship.angle += ship.angularVelocity * delta;

  if (thrusting || reversing) {
    const direction = thrusting ? 1 : -1;
    const acceleration = thrusting ? config.thrustAcceleration : config.reverseAcceleration;
    ship.vx += Math.cos(ship.angle) * acceleration * direction * delta;
    ship.vy += Math.sin(ship.angle) * acceleration * direction * delta;
  }

  const drag = Math.exp(-(braking ? config.emergencyBrake : config.linearDrag) * delta);
  ship.vx *= drag;
  ship.vy *= drag;
  integrateVelocity(ship, delta, config.maxSpeed);
  constrainToBounds(ship, bounds.width, bounds.height, config.boundaryMargin);

  return { thrusting, reversing };
}