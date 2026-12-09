import { GAME_CONFIG } from "../js/config.js";
import { measureRescueAlignment, measureTransferStability } from "./stability.js";

export class DockingSystem {
  constructor() {
    this.status = "disconnected";
    this.feedback = "Approach the marked fuel port";
    this.feedbackTimer = 0;
    this.disconnectTimer = 0;
  }

  reset() {
    this.status = "disconnected";
    this.feedback = "Approach the marked fuel port";
    this.feedbackTimer = 0;
    this.disconnectTimer = 0;
  }

  attemptConnection(player, receiver) {
    if (this.status !== "disconnected") {
      return this.fail("Connector is already engaged");
    }

    const metrics = measureRescueAlignment(player, receiver);
    const limits = GAME_CONFIG.rescue;
    if (metrics.distance > limits.maxDockDistance) {
      return this.fail(`Too far: ${Math.round(metrics.distance)} m · close to the port`);
    }
    if (metrics.alignment > limits.maxDockAngle) {
      return this.fail(`Misaligned: ${Math.round(metrics.alignment * 57.3)}° · face the receiver port`);
    }
    if (metrics.relativeSpeed > limits.maxDockSpeed) {
      return this.fail(`Approach too fast: ${Math.round(metrics.relativeSpeed)} m/s · brake first`);
    }

    this.status = "connected";
    this.feedback = "Fuel line connected · transfer stable";
    this.feedbackTimer = 0;
    return { connected: true, metrics, message: this.feedback };
  }

  requestDisconnect(transferComplete) {
    if (this.status !== "connected") {
      return this.fail("No fuel line is connected");
    }
    if (!transferComplete) {
      return this.fail("Transfer is incomplete · keep the ships connected");
    }
    this.finishTransfer();
    return { connected: false, disconnecting: true, message: "Required fuel delivered · disconnecting" };
  }

  finishTransfer() {
    if (this.status !== "connected") return;
    this.status = "disconnecting";
    this.feedback = "Required fuel delivered · disconnecting";
    this.disconnectTimer = 0.65;
  }

  update(delta, player, receiver) {
    this.feedbackTimer = Math.max(0, this.feedbackTimer - delta);
    if (this.status === "connected") {
      const metrics = measureRescueAlignment(player, receiver);
      const limits = GAME_CONFIG.rescue;
      if (metrics.distance > limits.maxConnectedDistance
        || metrics.alignment > limits.maxConnectedAngle
        || metrics.relativeSpeed > limits.maxConnectedSpeed) {
        this.status = "disconnected";
        this.feedback = "Fuel line released · maintain alignment and low speed";
        this.feedbackTimer = 2.5;
        return { broke: true, metrics, message: this.feedback };
      }
      return { metrics, stability: measureTransferStability(metrics, limits) };
    }

    if (this.status === "disconnecting") {
      this.disconnectTimer = Math.max(0, this.disconnectTimer - delta);
      if (this.disconnectTimer === 0) {
        this.status = "disconnected";
        return { completed: true, message: "Receiver rescued · mission complete" };
      }
    }
    return null;
  }

  fail(message) {
    this.feedback = message;
    this.feedbackTimer = 2.2;
    return { connected: false, message };
  }

  showFeedback(message, duration = 2) {
    this.feedback = message;
    this.feedbackTimer = duration;
  }
}