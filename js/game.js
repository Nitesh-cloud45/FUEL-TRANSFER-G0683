import { GameLoop } from "../core/gameLoop.js";
import { InputController } from "../core/input.js";
import { GameState } from "../core/gameState.js";
import { resolveObstacleCollisions, resolveShipCollision } from "../core/collision.js";
import { Obstacle } from "../entities/obstacle.js";
import { ReceivingShip } from "../entities/receivingShip.js";
import { FuelShip } from "../entities/fuelShip.js";
import { LEVEL_1 } from "../levels/level1.js";
import { GAME_CONFIG } from "./config.js";
import { DockingSystem } from "../systems/docking.js";
import { FuelTransferSystem } from "../systems/fuelTransfer.js";
import { ParticleSystem } from "../systems/particles.js";
import { calculateRescueScore } from "../systems/scoring.js";
import { SpaceEnvironment } from "../systems/spaceEnvironment.js";
import { measureRescueAlignment } from "../systems/stability.js";

export class Game {
  constructor(canvas, context, onError) {
    this.canvas = canvas;
    this.context = context;
    this.onError = onError;
    this.onUpdate = () => {};
    this.state = new GameState(GAME_CONFIG.states);
    this.input = new InputController();
    this.environment = new SpaceEnvironment();
    this.particles = new ParticleSystem();
    this.level = LEVEL_1;
    this.docking = new DockingSystem();
    this.transfer = new FuelTransferSystem();
    this.obstacles = [];
    this.time = 0;
    this.collisions = 0;
    this.bestStability = 0;
    this.score = 0;
    this.width = 0;
    this.height = 0;
    this.player = new FuelShip({ x: 0, y: 0, scale: this.level.player.scale });
    this.receiver = new ReceivingShip({ x: 0, y: 0, angle: this.level.receiver.angle, scale: this.level.receiver.scale });
    this.loop = new GameLoop({
      update: (delta) => this.update(delta),
      render: () => this.render(),
      onError,
    });
    this.onResize = this.resize.bind(this);
    window.addEventListener("resize", this.onResize);
    this.resize();
  }

  start() {
    this.loop.start();
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const ratio = Math.min(window.devicePixelRatio || 1, GAME_CONFIG.canvas.maxDevicePixelRatio);
    this.width = rect.width;
    this.height = rect.height;
    this.canvas.width = Math.round(rect.width * ratio);
    this.canvas.height = Math.round(rect.height * ratio);
    this.context.setTransform(ratio, 0, 0, ratio, 0, 0);
    this.resetFlight();
  }

  resetFlight() {
    this.player.x = this.width * this.level.player.x;
    this.player.y = this.height * this.level.player.y;
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.angle = this.level.player.angle;
    this.player.angularVelocity = 0;
    this.player.enginePower = 0;
    this.player.reversePower = 0;
    this.player.fuelCapacity = GAME_CONFIG.rescue.sourceFuelCapacity;
    this.player.fuel = GAME_CONFIG.rescue.sourceFuel;
    this.player.hull = GAME_CONFIG.rescue.hull;
    this.player.collisionCooldown = 0;
    this.receiver.x = this.width * this.level.receiver.x;
    this.receiver.y = this.height * this.level.receiver.y;
    this.receiver.vx = 0;
    this.receiver.vy = 0;
    this.receiver.angle = this.level.receiver.angle;
    this.receiver.fuelCapacity = GAME_CONFIG.rescue.receiverFuelCapacity;
    this.receiver.fuel = GAME_CONFIG.rescue.receiverFuel;
    this.receiver.hull = GAME_CONFIG.rescue.hull;
    this.particles.particles.length = 0;
    this.particles.emissionCarry = 0;
    this.docking.reset();
    this.transfer.reset();
    this.time = 0;
    this.collisions = 0;
    this.bestStability = 0;
    this.score = 0;
    const scale = Math.min(this.width, this.height) / 520;
    this.obstacles = this.level.obstacles.map((obstacle) => new Obstacle({
      ...obstacle,
      x: obstacle.x * this.width,
      y: obstacle.y * this.height,
      radius: obstacle.radius * scale,
    }));
  }

  beginFlight() {
    this.resetFlight();
    this.input.clear();
    this.state.set(GAME_CONFIG.states.PLAYING);
  }

  pause() {
    if (this.state.current !== GAME_CONFIG.states.PLAYING) return;
    this.input.clear();
    this.state.set(GAME_CONFIG.states.PAUSED);
  }

  resume() {
    if (this.state.current !== GAME_CONFIG.states.PAUSED) return;
    this.input.clear();
    this.state.set(GAME_CONFIG.states.PLAYING);
  }

  returnToMenu() {
    this.input.clear();
    this.resetFlight();
    this.state.set(GAME_CONFIG.states.MENU);
  }

  interact() {
    if (this.state.current !== GAME_CONFIG.states.PLAYING) return;
    if (this.docking.status === "connected") {
      const result = this.docking.requestDisconnect(this.player, this.receiver);
      this.docking.showFeedback(result.message);
      return;
    }
    if (this.docking.status === "disconnecting") return;
    this.docking.attemptConnection(this.player, this.receiver);
  }

  update(delta) {
    if (this.width <= 0 || this.height <= 0) return;
    const current = this.state.current;
    if (current === GAME_CONFIG.states.PLAYING) {
      if (this.input.consumePressed("Escape") || this.input.consumePressed("KeyP")) {
        this.pause();
      } else {
        if (this.input.consumePressed("KeyR")) this.resetFlight();
        this.player.update(delta, this.input, { width: this.width, height: this.height }, this.particles);
        this.time += delta;
        const contacts = resolveObstacleCollisions(
          this.player,
          this.obstacles,
          GAME_CONFIG.physics.shipRadius * Math.min(this.width, this.height) / 520,
        );
        this.applyCollisionDamage(this.player, contacts, "Debris");

        const scale = Math.min(this.width, this.height) / 520;
        const receiverContacts = resolveObstacleCollisions(
          this.receiver,
          this.obstacles,
          GAME_CONFIG.physics.receiverRadius * scale,
        );
        this.applyCollisionDamage(this.receiver, receiverContacts, "Receiver debris");

        const shipContact = resolveShipCollision(
          this.player,
          this.receiver,
          GAME_CONFIG.physics.shipRadius * scale,
          GAME_CONFIG.physics.receiverRadius * scale,
        );
        if (shipContact) {
          this.applyCollisionDamage(this.player, [shipContact], "Receiver");
          this.applyCollisionDamage(this.receiver, [shipContact], "Refuelling ship");
          resolveObstacleCollisions(this.player, this.obstacles, GAME_CONFIG.physics.shipRadius * scale);
          resolveObstacleCollisions(this.receiver, this.obstacles, GAME_CONFIG.physics.receiverRadius * scale);
        }

        if (this.input.consumePressed("KeyE")) this.interact();
        const dockingUpdate = this.docking.update(delta, this.player, this.receiver);
        if (dockingUpdate?.stability) {
          this.bestStability = Math.max(this.bestStability, dockingUpdate.stability.overall);
        }
        const stability = dockingUpdate?.stability?.overall ?? 0;
        this.transfer.update(
          delta,
          this.player,
          this.receiver,
          this.docking,
          this.input.isDown("KeyF"),
          stability,
        );
        if (dockingUpdate?.completed && this.state.current === GAME_CONFIG.states.PLAYING) {
          this.score = calculateRescueScore({
            elapsed: this.time,
            hull: this.player.hull,
            collisions: this.collisions,
            stability: this.bestStability,
          });
          this.state.set(GAME_CONFIG.states.VICTORY);
        }
      }
    } else {
      this.player.updateAnimation(delta);
      if (current === GAME_CONFIG.states.PAUSED
        && (this.input.consumePressed("Escape") || this.input.consumePressed("KeyP"))) {
        this.resume();
      }
    }

    this.receiver.update(delta, { width: this.width, height: this.height });
    this.environment.update(delta);
    this.particles.update(delta);
    this.onUpdate(this);
  }

  render() {
    if (this.width <= 0 || this.height <= 0) return;
    const parallaxX = (this.player.x / this.width - 0.5) * 18;
    const parallaxY = (this.player.y / this.height - 0.5) * 18;
    this.environment.render(this.context, this.width, this.height, parallaxX, parallaxY);
    for (const obstacle of this.obstacles) {
      obstacle.render(this.context, obstacle.x, obstacle.y, 1);
    }
    this.renderFuelLine();
    this.drawTargetLabel();
    this.particles.render(this.context);
    const alignment = measureRescueAlignment(this.player, this.receiver);
    this.transfer.render(this.context, alignment.playerConnector, alignment.receiverPort);
    this.receiver.render(this.context);
    this.player.render(this.context);
  }

  renderFuelLine() {
    if (this.docking.status !== "connected" && this.docking.status !== "disconnecting") return;
    const metrics = measureRescueAlignment(this.player, this.receiver);
    const { playerConnector, receiverPort } = metrics;
    const dx = receiverPort.x - playerConnector.x;
    const dy = receiverPort.y - playerConnector.y;
    const distance = Math.hypot(dx, dy);
    const sag = Math.min(15, distance * 0.34);
    const controlX = (playerConnector.x + receiverPort.x) * 0.5 + (distance ? dy / distance * sag : 0);
    const controlY = (playerConnector.y + receiverPort.y) * 0.5 - (distance ? dx / distance * sag : 0);
    const context = this.context;

    context.save();
    context.lineCap = "round";
    context.strokeStyle = "rgba(4, 10, 25, 0.86)";
    context.lineWidth = 7;
    context.beginPath();
    context.moveTo(playerConnector.x, playerConnector.y);
    context.quadraticCurveTo(controlX, controlY, receiverPort.x, receiverPort.y);
    context.stroke();
    context.strokeStyle = this.transfer.active
      ? "#a6ffd4"
      : this.docking.status === "connected" ? "#57d9e8" : "#b4c7d7";
    context.lineWidth = this.transfer.active ? 3 : 2.2;
    context.shadowBlur = this.transfer.active ? 16 : this.docking.status === "connected" ? 11 : 4;
    context.shadowColor = "#6ef6ff";
    context.beginPath();
    context.moveTo(playerConnector.x, playerConnector.y);
    context.quadraticCurveTo(controlX, controlY, receiverPort.x, receiverPort.y);
    context.stroke();
    context.restore();
  }

  drawTargetLabel() {
    const context = this.context;
    const x = this.receiver.x;
    const y = this.receiver.y - 42;
    context.save();
    context.textAlign = "center";
    context.font = "9px 'DM Mono', Consolas, monospace";
    context.fillStyle = "rgba(255, 180, 143, 0.96)";
    context.fillText("ATLAS-04 · CRITICAL FUEL", x, y);
    context.font = "8px 'DM Mono', Consolas, monospace";
    context.fillStyle = "rgba(191, 212, 239, 0.74)";
    context.fillText("REFUELLING PORT", x, this.receiver.y + 32);
    context.strokeStyle = "rgba(132, 204, 235, 0.46)";
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(x, y + 6);
    context.lineTo(x, y + 13);
    context.stroke();
    context.restore();
  }

  applyCollisionDamage(ship, contacts, source) {
    for (const contact of contacts) {
      if (contact.impactSpeed < 82 || ship.collisionCooldown > 0) continue;
      const damage = Math.min(42, Math.round((contact.impactSpeed - 65) * 0.22));
      ship.hull = Math.max(0, ship.hull - damage);
      ship.collisionCooldown = 1;
      this.collisions += 1;
      this.docking.showFeedback(
        `${source} impact · ${ship.name} hull ${Math.ceil(ship.hull)}%`,
      );
      if (ship.hull <= 0) this.state.set(GAME_CONFIG.states.GAME_OVER);
    }
  }

  destroy() {
    this.loop.stop();
    this.input.destroy();
    window.removeEventListener("resize", this.onResize);
  }
}