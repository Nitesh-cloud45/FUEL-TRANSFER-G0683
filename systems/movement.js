import { GAME_CONFIG } from "../js/config.js";
import { constrainToBounds, integrateVelocity } from "./physics.js";

const approach = (value, target, amount) => {
  if (value < target) return Math.min(value + amount, target);
  return Math.max(value - amount, target);
};

export function updateMovement(ship, input, delta, bounds, sensitivity = 1) {
  const config = GAME_CONFIG.physics;
  const turning = Number(input.isDown("ArrowRight", "KeyD"))
    - Number(input.isDown("ArrowLeft", "KeyA"));
  const thrustRequested = input.isDown("ArrowUp", "KeyW");
  const reverseRequested = input.isDown("ArrowDown", "KeyS");
  const thrusting = thrustRequested && ship.fuel > 0;
  const reversing = reverseRequested && ship.fuel > 0;
  const braking = input.isDown("Space");

  const turnAcceleration = turning === 0
    ? config.turnReleaseAcceleration * sensitivity
    : config.turnAcceleration * sensitivity;
  ship.angularVelocity = approach(
    ship.angularVelocity,
    turning * config.maxTurnSpeed * sensitivity,
    turnAcceleration * delta,
  );
  ship.angle += ship.angularVelocity * delta;

  if (thrusting || reversing) {
    const direction = thrusting ? 1 : -1;
    const acceleration = thrusting ? config.thrustAcceleration : config.reverseAcceleration;
    const fuelRate = thrusting ? config.forwardFuelRate : config.reverseFuelRate;
    const fuelUsed = Math.min(ship.fuel, fuelRate * delta);
    const burnFraction = delta > 0 ? fuelUsed / (fuelRate * delta) : 0;
    ship.fuel = Math.max(0, ship.fuel - fuelUsed);
    ship.vx += Math.cos(ship.angle) * acceleration * direction * delta * burnFraction;
    ship.vy += Math.sin(ship.angle) * acceleration * direction * delta * burnFraction;
  }

  const drag = Math.exp(-(braking ? config.emergencyBrake : config.linearDrag) * delta);
  ship.vx *= drag;
  ship.vy *= drag;
  integrateVelocity(ship, delta, config.maxSpeed);
  constrainToBounds(ship, bounds.width, bounds.height, config.boundaryMargin);

  return { thrusting, reversing };
}