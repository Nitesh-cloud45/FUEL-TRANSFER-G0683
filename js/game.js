import { GameLoop } from "../core/gameLoop.js";
import { InputController } from "../core/input.js";
import { GameState } from "../core/gameState.js";
import { ReceivingShip } from "../entities/receivingShip.js";
import { FuelShip } from "../entities/fuelShip.js";
import { GAME_CONFIG } from "./config.js";
import { ParticleSystem } from "../systems/particles.js";
import { SpaceEnvironment } from "../systems/spaceEnvironment.js";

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
    this.width = 0;
    this.height = 0;
    this.player = new FuelShip({ x: 0, y: 0, scale: 1 });
    this.receiver = new ReceivingShip({ x: 0, y: 0, angle: Math.PI, scale: 0.88 });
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
    this.player.x = this.width * 0.56;
    this.player.y = this.height * 0.68;
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.angle = 0;
    this.player.angularVelocity = 0;
    this.player.enginePower = 0;
    this.receiver.x = this.width * 0.75;
    this.receiver.y = this.height * 0.48;
    this.receiver.vx = 0;
    this.receiver.vy = 0;
    this.receiver.angle = Math.PI;
    this.particles.particles.length = 0;
    this.particles.emissionCarry = 0;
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

  update(delta) {
    if (this.width <= 0 || this.height <= 0) return;
    const current = this.state.current;
    if (current === GAME_CONFIG.states.PLAYING) {
      if (this.input.consumePressed("Escape") || this.input.consumePressed("KeyP")) {
        this.pause();
      } else {
        if (this.input.consumePressed("KeyR")) this.resetFlight();
        this.player.update(delta, this.input, { width: this.width, height: this.height }, this.particles);
      }
    } else {
      this.player.updateAnimation(delta);
      if (current === GAME_CONFIG.states.PAUSED
        && (this.input.consumePressed("Escape") || this.input.consumePressed("KeyP"))) {
        this.resume();
      }
    }

    this.receiver.update(delta);
    this.environment.update(delta);
    this.particles.update(delta);
    this.onUpdate();
  }

  render() {
    if (this.width <= 0 || this.height <= 0) return;
    const parallaxX = (this.player.x / this.width - 0.5) * 18;
    const parallaxY = (this.player.y / this.height - 0.5) * 18;
    this.environment.render(this.context, this.width, this.height, parallaxX, parallaxY);
    this.drawTargetLabel();
    this.particles.render(this.context);
    this.receiver.render(this.context);
    this.player.render(this.context);
  }

  drawTargetLabel() {
    const context = this.context;
    const x = this.receiver.x;
    const y = this.receiver.y - 36;
    context.save();
    context.textAlign = "center";
    context.font = "9px 'DM Mono', Consolas, monospace";
    context.fillStyle = "rgba(201, 218, 243, 0.68)";
    context.fillText("ATLAS-04  /  TARGET", x, y);
    context.strokeStyle = "rgba(132, 204, 235, 0.28)";
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(x, y + 6);
    context.lineTo(x, y + 13);
    context.stroke();
    context.restore();
  }

  destroy() {
    this.loop.stop();
    this.input.destroy();
    window.removeEventListener("resize", this.onResize);
  }
}