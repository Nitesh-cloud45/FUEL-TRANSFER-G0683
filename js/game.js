import { GameLoop } from "../core/gameLoop.js";
import { InputController } from "../core/input.js";
import { GameState } from "../core/gameState.js";
import { Camera } from "../core/camera.js";
import { resolveObstacleCollisions, resolveShipCollision } from "../core/collision.js";
import { Obstacle } from "../entities/obstacle.js";
import { ReceivingShip } from "../entities/receivingShip.js";
import { FuelShip } from "../entities/fuelShip.js";
import { LEVEL_1 } from "../levels/level1.js";
import { GAME_CONFIG } from "./config.js";
import { DockingSystem, getDockingReadiness } from "../systems/docking.js";
import { FuelTransferSystem } from "../systems/fuelTransfer.js";
import { ParticleSystem } from "../systems/particles.js";
import { calculateRescueScore } from "../systems/scoring.js";
import { SpaceEnvironment } from "../systems/spaceEnvironment.js";
import { constrainToBounds } from "../systems/physics.js";
import { measureRescueAlignment } from "../systems/stability.js";
import { SoundEngine } from "../utils/audio.js";
import { loadSettings } from "../utils/storage.js";

export class Game {
  constructor(canvas, context, onError) {
    this.canvas = canvas;
    this.context = context;
    this.onError = onError;
    this.onUpdate = () => {};
    this.state = new GameState(GAME_CONFIG.states);
    this.input = new InputController();
    this.camera = new Camera();
    this.audio = new SoundEngine();
    this.unsubscribeAudioState = this.state.subscribe((state) => this.audio.setGameState(state));
    this.environment = new SpaceEnvironment();
    this.particles = new ParticleSystem();
    this.level = LEVEL_1;
    this.settings = loadSettings();
    this.audio.updateSettings(this.settings);
    this.onToggleMute = null;
    this.rescueConfig = this.createRescueConfig(this.level);
    this.docking = new DockingSystem(this.rescueConfig);
    this.transfer = new FuelTransferSystem(this.rescueConfig);
    this.obstacles = [];
    this.receivers = [];
    this.receiverIndex = 0;
    this.receiver = null;
    this.completedReceivers = 0;
    this.gameOverReason = "hull";
    this.tutorialMode = false;
    this.tutorialRunId = 0;
    this.tutorialFlags = { rotated: false, thrust: false, brake: false };
    this.time = 0;
    this.collisions = 0;
    this.bestStability = 0;
    this.score = 0;
    this.width = 0;
    this.height = 0;
    this.worldWidth = 0;
    this.worldHeight = 0;
    this.player = new FuelShip({ x: 0, y: 0, scale: this.level.player.scale });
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
    const previousWorldWidth = this.worldWidth || this.width;
    const previousWorldHeight = this.worldHeight || this.height;
    const ratio = Math.min(window.devicePixelRatio || 1, GAME_CONFIG.canvas.maxDevicePixelRatio);
    this.width = rect.width;
    this.height = rect.height;
    this.worldWidth = Math.max(this.width, 640);
    this.worldHeight = Math.max(this.height, 400);
    this.canvas.width = Math.round(rect.width * ratio);
    this.canvas.height = Math.round(rect.height * ratio);
    this.context.setTransform(ratio, 0, 0, ratio, 0, 0);

    const activeRun = this.state.current !== GAME_CONFIG.states.LOADING
      && this.state.current !== GAME_CONFIG.states.MENU;
    if (!activeRun || previousWorldWidth <= 0 || previousWorldHeight <= 0) {
      this.resetFlight();
      return;
    }

    const scaleX = this.worldWidth / previousWorldWidth;
    const scaleY = this.worldHeight / previousWorldHeight;
    const scale = Math.min(this.worldWidth, this.worldHeight) / 520;
    this.player.x *= scaleX;
    this.player.y *= scaleY;
    constrainToBounds(this.player, this.worldWidth, this.worldHeight, GAME_CONFIG.physics.boundaryMargin);
    for (const receiver of this.receivers) {
      receiver.x *= scaleX;
      receiver.y *= scaleY;
      constrainToBounds(receiver, this.worldWidth, this.worldHeight, GAME_CONFIG.physics.boundaryMargin);
    }
    this.obstacles.forEach((obstacle, index) => {
      const source = this.level.obstacles[index];
      obstacle.homeX *= scaleX;
      obstacle.homeY *= scaleY;
      obstacle.x *= scaleX;
      obstacle.y *= scaleY;
      if (source) obstacle.radius = source.radius * scale;
      obstacle.applyMotion({ width: this.worldWidth, height: this.worldHeight });
    });
  }

  createRescueConfig(level) {
    const rescue = { ...GAME_CONFIG.rescue, ...(level.rescue ?? {}) };
    const dockingScale = level.dockingScale ?? 1;
    return {
      ...rescue,
      maxDockDistance: Math.max(9.5, rescue.maxDockDistance * dockingScale),
      maxConnectedDistance: Math.max(15, rescue.maxConnectedDistance * dockingScale),
      maxDockAngle: Math.max(0.17, rescue.maxDockAngle * (0.4 + 0.6 * dockingScale)),
      maxDockSpeed: Math.max(20, Math.round(rescue.maxDockSpeed * (0.55 + 0.45 * dockingScale))),
      maxConnectedAngle: Math.max(0.28, rescue.maxConnectedAngle * (0.5 + 0.5 * dockingScale)),
      maxConnectedSpeed: Math.max(30, Math.round(rescue.maxConnectedSpeed * (0.6 + 0.4 * dockingScale))),
    };
  }

  selectLevel(level) {
    if (!level || !level.player || !level.obstacles) {
      throw new Error("The selected campaign level is incomplete.");
    }
    this.level = level;
    this.rescueConfig = this.createRescueConfig(level);
    this.docking = new DockingSystem(this.rescueConfig);
    this.transfer = new FuelTransferSystem(this.rescueConfig);
    if (this.width > 0) this.resetFlight();
  }

  updateSettings(settings) {
    const volume = Number(settings.volume);
    this.settings = {
      sensitivity: Math.max(0.5, Math.min(1.5, Number(settings.sensitivity) || 1)),
      reducedMotion: settings.reducedMotion === true,
      volume: Number.isFinite(volume) ? Math.max(0, Math.min(1, volume)) : 0.7,
      muted: settings.muted === true,
      musicEnabled: settings.musicEnabled !== false,
    };
    this.environment.update(0, this.settings.reducedMotion);
    this.audio.updateSettings(this.settings);
  }

  resetFlight() {
    const worldW = this.worldWidth || this.width;
    const worldH = this.worldHeight || this.height;
    const receiverConfigs = this.level.receivers ?? [this.level.receiver];
    this.player.x = worldW * this.level.player.x;
    this.player.y = worldH * this.level.player.y;
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.angle = this.level.player.angle;
    this.player.angularVelocity = 0;
    this.player.enginePower = 0;
    this.player.reversePower = 0;
    this.player.fuelCapacity = this.rescueConfig.sourceFuelCapacity;
    this.player.fuel = this.rescueConfig.sourceFuel;
    this.player.hull = this.rescueConfig.hull;
    this.player.collisionCooldown = 0;
    this.player.impactFlash = 0;
    this.receivers = receiverConfigs.map((config) => {
      const fuelCapacity = config.fuelCapacity ?? this.rescueConfig.receiverFuelCapacity;
      const fuel = config.fuel ?? this.rescueConfig.receiverFuel;
      const requiredFuel = config.requiredFuel ?? this.rescueConfig.requiredFuel;
      const targetFuel = config.targetFuel ?? (
        config.fuel != null || config.requiredFuel != null
          ? Math.min(fuelCapacity, fuel + requiredFuel)
          : this.rescueConfig.receiverTargetFuel
      );
      return new ReceivingShip({
        ...config,
        x: worldW * config.x,
        y: worldH * config.y,
        name: config.name ?? "ATLAS-04",
        portScale: this.level.dockingScale ?? 1,
        fuelCapacity,
        fuel,
        requiredFuel,
        targetFuel,
      });
    });
    this.receiverIndex = 0;
    this.receiver = this.receivers[0] ?? null;
    this.completedReceivers = 0;
    this.gameOverReason = "hull";
    this.camera.reset();
    this.particles.particles.length = 0;
    this.particles.emissionCarry = 0;
    this.docking.reset();
    this.transfer.reset();
    this.time = 0;
    this.collisions = 0;
    this.bestStability = 0;
    this.score = 0;
    this.tutorialFlags = { rotated: false, thrust: false, brake: false };
    const bounds = { width: worldW, height: worldH };
    const scale = Math.min(worldW, worldH) / 520;
    this.obstacles = this.level.obstacles.map((obstacle) => new Obstacle({
      ...obstacle,
      x: obstacle.x * worldW,
      y: obstacle.y * worldH,
      radius: obstacle.radius * scale,
      bounds,
    }));
    this.updateTargetReceiver();
    this.camera.update(1, this.player, this.receiver, this.width, this.height, worldW, worldH);
  }

  beginFlight(level = this.level, options = {}) {
    if (level && level.id !== this.level.id) this.selectLevel(level);
    this.resetFlight();
    this.tutorialMode = options.tutorial === true;
    if (this.tutorialMode) this.tutorialRunId += 1;
    this.tutorialStartAngle = this.player.angle;
    this.input.clear();
    this.input.setGameplayActive(true);
    this.state.set(GAME_CONFIG.states.PLAYING);
  }

  beginTraining(level = LEVEL_1) {
    this.selectLevel(level);
    this.beginFlight(level, { tutorial: true });
  }

  pause() {
    if (this.state.current !== GAME_CONFIG.states.PLAYING) return;
    this.input.clear();
    this.input.setGameplayActive(false);
    this.state.set(GAME_CONFIG.states.PAUSED);
  }

  resume() {
    if (this.state.current !== GAME_CONFIG.states.PAUSED) return;
    this.input.clear();
    this.input.setGameplayActive(true);
    this.state.set(GAME_CONFIG.states.PLAYING);
  }

  returnToMenu() {
    this.input.clear();
    this.input.setGameplayActive(false);
    this.tutorialMode = false;
    this.resetFlight();
    this.state.set(GAME_CONFIG.states.MENU);
  }

  updateTargetReceiver() {
    if (this.receivers.length === 0) {
      this.receiver = null;
      this.receiverIndex = 0;
      return;
    }
    if (this.docking.status !== "disconnected" && this.docking.connectedReceiver) {
      this.receiver = this.docking.connectedReceiver;
      this.receiverIndex = Math.max(0, this.receivers.indexOf(this.receiver));
      this.transfer.syncWithReceiver(this.receiver);
      return;
    }
    const candidates = this.receivers.filter((receiver) => !receiver.rescued);
    const pool = candidates.length > 0 ? candidates : this.receivers;
    let best = pool[0];
    let bestDistance = measureRescueAlignment(this.player, best).distance;
    for (let index = 1; index < pool.length; index += 1) {
      const candidate = pool[index];
      const distance = measureRescueAlignment(this.player, candidate).distance;
      if (distance < bestDistance) {
        best = candidate;
        bestDistance = distance;
      }
    }
    if (this.receiver !== best) {
      this.receiver = best;
      this.receiverIndex = this.receivers.indexOf(best);
      this.transfer.clearParticles();
    }
    this.transfer.syncWithReceiver(this.receiver);
  }

  interact() {
    if (this.state.current !== GAME_CONFIG.states.PLAYING) return;
    if (this.docking.status === "connected") {
      const target = this.docking.connectedReceiver ?? this.receiver;
      const result = this.docking.requestDisconnect(this.player, target);
      this.docking.showFeedback(result.message);
      if (result.disconnecting) this.audio.playDisconnect();
      else this.audio.playError();
      return;
    }
    if (this.docking.status === "disconnecting") return;
    this.updateTargetReceiver();
    const nearbyRescued = this.receivers.find((candidate) => (
      candidate.rescued
      && measureRescueAlignment(this.player, candidate).distance <= this.rescueConfig.maxDockDistance
    ));
    if (nearbyRescued && this.receiver && !this.receiver.rescued) {
      this.docking.showFeedback(`${nearbyRescued.name} RESCUED · PROCEED TO ${this.receiver.name}`, 2.4);
      this.audio.playError();
      return;
    }
    const result = this.docking.attemptConnection(this.player, this.receiver);
    if (result.connected) this.audio.playConnect();
    else this.audio.playError();
  }

  update(delta) {
    if (this.width <= 0 || this.height <= 0) return;
    if (this.input.consumePressed("KeyM") && this.onToggleMute) {
      this.onToggleMute();
    }
    const worldW = this.worldWidth || this.width;
    const worldH = this.worldHeight || this.height;
    const bounds = { width: worldW, height: worldH };
    const current = this.state.current;
    if (current === GAME_CONFIG.states.PLAYING) {
      if (this.input.consumePressed("Escape") || this.input.consumePressed("KeyP")) {
        this.pause();
      } else {
        if (this.input.consumePressed("KeyR")) {
          this.resetFlight();
          this.tutorialStartAngle = this.player.angle;
        }
        this.obstacles.forEach((obstacle) => obstacle.update(delta, bounds));
        const previousSpeed = Math.hypot(this.player.vx, this.player.vy);
        this.player.update(
          delta,
          this.input,
          bounds,
          this.particles,
          this.settings.sensitivity,
        );
        this.time += delta;
        if (this.tutorialMode) {
          const angleChange = Math.atan2(
            Math.sin(this.player.angle - this.tutorialStartAngle),
            Math.cos(this.player.angle - this.tutorialStartAngle),
          );
          this.tutorialFlags.rotated ||= Math.abs(angleChange) > 0.18;
          this.tutorialFlags.thrust ||= previousSpeed > 12
            && this.input.isDown("ArrowUp", "KeyW");
          this.tutorialFlags.brake ||= previousSpeed > 8 && this.input.isDown("Space");
        }
        if (this.input.consumePressed("KeyQ")) this.fireFuelJet();
        const scale = Math.min(worldW, worldH) / 520;
        const contacts = resolveObstacleCollisions(
          this.player,
          this.obstacles,
          GAME_CONFIG.physics.shipRadius * scale,
        );
        this.applyCollisionDamage(this.player, contacts, "Debris");

        for (const receiver of this.receivers) {
          receiver.update(delta, bounds);
          const receiverContacts = resolveObstacleCollisions(
            receiver,
            this.obstacles,
            GAME_CONFIG.physics.receiverRadius * scale,
          );
          this.applyCollisionDamage(receiver, receiverContacts, "Receiver debris");

          const shipContact = resolveShipCollision(
            this.player,
            receiver,
            GAME_CONFIG.physics.shipRadius * scale,
            GAME_CONFIG.physics.receiverRadius * scale,
          );
          if (shipContact) {
            this.applyCollisionDamage(this.player, [shipContact], "Receiver");
            this.applyCollisionDamage(receiver, [shipContact], "Refuelling ship");
            resolveObstacleCollisions(this.player, this.obstacles, GAME_CONFIG.physics.shipRadius * scale);
            resolveObstacleCollisions(receiver, this.obstacles, GAME_CONFIG.physics.receiverRadius * scale);
          }
        }
        const receiverRadius = GAME_CONFIG.physics.receiverRadius * scale;
        for (let firstIndex = 0; firstIndex < this.receivers.length; firstIndex += 1) {
          for (let secondIndex = firstIndex + 1; secondIndex < this.receivers.length; secondIndex += 1) {
            const first = this.receivers[firstIndex];
            const second = this.receivers[secondIndex];
            const pairContact = resolveShipCollision(first, second, receiverRadius, receiverRadius);
            if (pairContact) {
              this.applyCollisionDamage(first, [pairContact], second.name);
              this.applyCollisionDamage(second, [pairContact], first.name);
              resolveObstacleCollisions(first, this.obstacles, receiverRadius);
              resolveObstacleCollisions(second, this.obstacles, receiverRadius);
            }
          }
        }
        constrainToBounds(this.player, bounds.width, bounds.height, GAME_CONFIG.physics.boundaryMargin);
        for (const receiver of this.receivers) {
          constrainToBounds(receiver, bounds.width, bounds.height, GAME_CONFIG.physics.boundaryMargin);
        }

        if (this.state.current === GAME_CONFIG.states.PLAYING) {
          this.updateTargetReceiver();
          if (this.input.consumePressed("KeyE")) this.interact();
          const activeReceiver = this.docking.connectedReceiver ?? this.receiver;
          const dockingUpdate = this.docking.update(delta, this.player, activeReceiver);
          if (dockingUpdate?.broke) this.audio.playError();
          if (dockingUpdate?.stability) {
            this.bestStability = Math.max(this.bestStability, dockingUpdate.stability.overall);
          }
          const stability = dockingUpdate?.stability?.overall ?? 0;
          const wasRescued = activeReceiver?.rescued === true;
          const transferCompleted = this.transfer.update(
            delta,
            this.player,
            activeReceiver,
            this.docking,
            this.input.isDown("KeyF"),
            stability,
          );
          if (transferCompleted && !wasRescued) this.audio.playTransferComplete();
          this.completedReceivers = this.receivers.filter((receiver) => receiver.rescued).length;
          if (dockingUpdate?.completed && this.state.current === GAME_CONFIG.states.PLAYING) {
            this.audio.playLevelComplete();
            const allRescued = this.receivers.every((receiver) => (
              receiver.rescued && receiver.transferred >= receiver.requiredFuel - 0.001
            ));
            if (allRescued) {
              this.score = calculateRescueScore({
                elapsed: this.time,
                hull: this.player.hull,
                collisions: this.collisions,
                stability: this.bestStability,
              });
              this.state.set(GAME_CONFIG.states.VICTORY);
              this.audio.playVictory();
            } else {
              this.docking.reset();
              this.transfer.clearParticles();
              this.updateTargetReceiver();
              const rescuedName = dockingUpdate.receiver?.name ?? "SHIP";
              this.docking.showFeedback(`${rescuedName} RESCUED · NEXT: ${this.receiver.name}`, 3);
              this.audio.playDisconnect(0.38);
            }
          } else if (
            this.state.current === GAME_CONFIG.states.PLAYING
            && this.player.fuel <= 0.001
            && this.docking.status !== "disconnecting"
          ) {
            const allRescued = this.receivers.every((receiver) => receiver.rescued);
            const speed = Math.hypot(this.player.vx, this.player.vy);
            if (!allRescued && (this.transfer.state === "empty" || speed < 14)) {
              this.gameOverReason = "fuel";
              this.state.set(GAME_CONFIG.states.GAME_OVER);
              this.audio.playDefeat();
            }
          }
        }
        this.audio.update(delta, {
          thrusting: this.player.enginePower > 0,
          reversing: this.player.reversePower > 0,
          transferring: this.transfer.active,
          maneuvering: this.input.isDown("ArrowLeft", "KeyA", "ArrowRight", "KeyD"),
        });
      }
    } else {
      this.player.updateAnimation(delta);
      if (current === GAME_CONFIG.states.PAUSED
        && (this.input.consumePressed("Escape") || this.input.consumePressed("KeyP"))) {
        this.resume();
      }
    }

    if (current !== GAME_CONFIG.states.PLAYING) {
      for (const receiver of this.receivers) receiver.updateAnimation(delta);
    }
    this.camera.update(delta, this.player, this.receiver, this.width, this.height, worldW, worldH);
    this.environment.update(delta, this.settings.reducedMotion);
    this.particles.update(delta);
    this.onUpdate(this);
  }

  render() {
    if (this.width <= 0 || this.height <= 0) return;
    const worldW = this.worldWidth || this.width;
    const worldH = this.worldHeight || this.height;
    const parallaxX = (this.player.x / worldW - 0.5) * 18;
    const parallaxY = (this.player.y / worldH - 0.5) * 18;
    this.environment.render(this.context, this.width, this.height, parallaxX, parallaxY);

    this.context.save();
    this.context.translate(
      Math.round(-this.camera.x + this.camera.shakeOffsetX),
      Math.round(-this.camera.y + this.camera.shakeOffsetY),
    );
    for (const obstacle of this.obstacles) {
      obstacle.render(this.context, obstacle.x, obstacle.y, 1);
    }
    const lineReceiver = this.docking.connectedReceiver ?? this.receiver;
    if (lineReceiver && !lineReceiver.rescued && this.state.current === GAME_CONFIG.states.PLAYING) {
      this.drawDockingIndicator(lineReceiver);
    }
    this.renderFuelLine(lineReceiver);
    this.particles.render(this.context);
    if (lineReceiver) {
      const alignment = measureRescueAlignment(this.player, lineReceiver);
      this.transfer.render(this.context, alignment.playerConnector, alignment.receiverPort);
    }
    for (let index = 0; index < this.receivers.length; index += 1) {
      const receiver = this.receivers[index];
      receiver.render(this.context);
      this.drawTargetLabel(receiver);
    }
    this.context.globalAlpha = 1;
    this.player.render(this.context);
    this.context.restore();
  }

  drawDockingIndicator(receiver) {
    const metrics = measureRescueAlignment(this.player, receiver);
    const readiness = getDockingReadiness(metrics, this.rescueConfig);
    const { receiverPort } = metrics;
    const radius = this.rescueConfig.maxDockDistance;
    const connected = this.docking.status === "connected" && this.docking.connectedReceiver === receiver;
    const nearZone = metrics.distance <= radius * 2.5;
    const context = this.context;

    context.save();
    context.translate(receiverPort.x, receiverPort.y);
    context.strokeStyle = connected || readiness.ready
      ? "rgba(102, 245, 201, 0.85)"
      : nearZone
        ? "rgba(255, 195, 118, 0.72)"
        : "rgba(110, 232, 255, 0.44)";
    context.lineWidth = connected || readiness.ready ? 2 : 1.3;
    if (!connected && !readiness.ready) context.setLineDash([4, 4]);
    context.beginPath();
    context.arc(0, 0, radius, 0, Math.PI * 2);
    context.stroke();
    context.setLineDash([]);

    const approachAngle = receiver.angle;
    context.rotate(approachAngle);
    context.fillStyle = readiness.ready || connected
      ? "rgba(102, 245, 201, 0.9)"
      : "rgba(118, 232, 255, 0.65)";
    context.beginPath();
    context.moveTo(radius + 6, 0);
    context.lineTo(radius + 1, -4);
    context.lineTo(radius + 1, 4);
    context.closePath();
    context.fill();
    context.restore();
  }

  renderFuelLine(receiver = this.receiver) {
    if (!receiver || (this.docking.status !== "connected" && this.docking.status !== "disconnecting")) return;
    const metrics = measureRescueAlignment(this.player, receiver);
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

  drawTargetLabel(receiver) {
    const context = this.context;
    const x = receiver.x;
    const y = receiver.y - 42;
    const isTarget = this.receivers.length > 1 && receiver === this.receiver && !receiver.rescued;
    const isConnected = this.docking.status === "connected" && this.docking.connectedReceiver === receiver;
    const progressPct = receiver.requiredFuel > 0
      ? Math.min(100, Math.round((receiver.transferred / receiver.requiredFuel) * 100))
      : 0;
    context.save();
    context.textAlign = "center";
    context.font = "9px 'DM Mono', Consolas, monospace";
    let statusText = "CRITICAL FUEL";
    let statusColor = "rgba(255, 180, 143, 0.96)";
    if (receiver.rescued) {
      statusText = "RESCUED";
      statusColor = "rgba(117, 239, 202, 0.96)";
    } else if (isConnected) {
      statusText = `CONNECTED · ${progressPct}%`;
      statusColor = "rgba(110, 246, 255, 0.98)";
    } else if (receiver.transferred > 0) {
      statusText = `PARTIAL · ${progressPct}%`;
      statusColor = "rgba(255, 211, 128, 0.96)";
    }
    context.fillStyle = statusColor;
    context.fillText(`${receiver.name} · ${statusText}`, x, y);
    context.font = "8px 'DM Mono', Consolas, monospace";
    context.fillStyle = isTarget ? "rgba(126, 240, 255, 0.92)" : "rgba(191, 212, 239, 0.74)";
    context.fillText(isTarget ? "TARGET PORT" : "REFUELLING PORT", x, receiver.y + 32);
    context.strokeStyle = isTarget ? "rgba(126, 240, 255, 0.78)" : "rgba(132, 204, 235, 0.46)";
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(x, y + 6);
    context.lineTo(x, y + 13);
    context.stroke();
    context.restore();
  }

  fireFuelJet() {
    const { fuelJetCost, fuelJetRange, fuelJetCone } = GAME_CONFIG.physics;
    if (this.player.fuel < fuelJetCost) {
      this.docking.showFeedback("FUEL JET UNAVAILABLE · SUPPLY LOW");
      this.audio.playError();
      return;
    }
    const exhaustAngle = this.player.angle + Math.PI;
    let target = null;
    let targetDistance = Infinity;
    let aheadTarget = false;
    for (const obstacle of this.obstacles) {
      if (!obstacle.destructible || obstacle.destroyed) continue;
      const dx = obstacle.x - this.player.x;
      const dy = obstacle.y - this.player.y;
      const distance = Math.hypot(dx, dy);
      const bearing = Math.atan2(dy, dx);
      const rearDiff = Math.abs(Math.atan2(
        Math.sin(bearing - exhaustAngle),
        Math.cos(bearing - exhaustAngle),
      ));
      const frontDiff = Math.abs(Math.atan2(
        Math.sin(bearing - this.player.angle),
        Math.cos(bearing - this.player.angle),
      ));
      if (distance <= fuelJetRange + obstacle.radius && frontDiff <= fuelJetCone) {
        aheadTarget = true;
      }
      if (distance > fuelJetRange + obstacle.radius
        || distance < obstacle.radius + GAME_CONFIG.physics.shipRadius * 0.7
        || rearDiff > fuelJetCone
        || distance >= targetDistance) continue;
      target = obstacle;
      targetDistance = distance;
    }
    if (!target) {
      this.particles.emitFuelJet(this.player);
      this.audio.playFuelJet(false);
      this.docking.showFeedback(
        aheadTarget ? "TURN AROUND · AIM EXHAUST AT CRACKED DEBRIS" : "AIM EXHAUST AT CRACKED DEBRIS",
      );
      return;
    }
    this.player.fuel = Math.max(0, this.player.fuel - fuelJetCost);
    const destroyed = target.takeFuelJetImpact();
    this.particles.emitFuelJet(this.player, target);
    const angleToTarget = Math.atan2(target.y - this.player.y, target.x - this.player.x);
    this.particles.emitImpactSparks(target.x, target.y, -Math.cos(angleToTarget), -Math.sin(angleToTarget), 10, 188);
    if (destroyed) {
      this.particles.emitExplosion(target.x, target.y, 32);
      this.camera.triggerShake(4.5, 0.16);
    }
    this.audio.playFuelJet(destroyed);
    const remainingPct = Math.round((target.health / target.maxHealth) * 100);
    this.docking.showFeedback(
      destroyed ? "DEBRIS SHATTERED · ROUTE CLEARED" : `FUEL JET IMPACT · ${remainingPct}% INTEGRITY`,
    );
  }

  applyCollisionDamage(ship, contacts, source) {
    const threshold = GAME_CONFIG.physics.collisionDamageThreshold ?? 42;
    for (const contact of contacts) {
      if (contact.impactSpeed >= 18) {
        const sx = contact.contactX ?? ship.x;
        const sy = contact.contactY ?? ship.y;
        this.particles.emitImpactSparks(sx, sy, contact.normalX ?? 0, contact.normalY ?? -1, 8, 28);
      }
      if (contact.impactSpeed < threshold || ship.collisionCooldown > 0) continue;
      const damage = Math.min(28, Math.max(5, Math.round((contact.impactSpeed - 34) * 0.22)));
      ship.hull = Math.max(0, ship.hull - damage);
      ship.collisionCooldown = 1;
      ship.impactFlash = 0.25;
      this.collisions += 1;
      this.camera.triggerShake(6, 0.2);
      this.particles.emitImpactSparks(
        contact.contactX ?? ship.x,
        contact.contactY ?? ship.y,
        contact.normalX ?? 0,
        contact.normalY ?? -1,
        14,
        18,
      );
      this.audio.playCollision(contact.impactSpeed >= 90);
      this.audio.playDamage();
      this.docking.showFeedback(
        `${source} impact · ${ship.name} hull ${Math.ceil(ship.hull)}%`,
      );
      if (ship.hull <= 0) {
        this.gameOverReason = "hull";
        this.state.set(GAME_CONFIG.states.GAME_OVER);
        this.audio.playExplosion();
        this.audio.playDefeat(0.3);
      }
    }
  }

  destroy() {
    this.loop.stop();
    this.input.destroy();
    this.unsubscribeAudioState();
    this.audio.destroy();
    window.removeEventListener("resize", this.onResize);
  }
}