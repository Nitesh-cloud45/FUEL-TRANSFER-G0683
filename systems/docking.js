import { GAME_CONFIG } from "../js/config.js";
import { measureRescueAlignment, measureTransferStability } from "./stability.js";

export function getDockingReadiness(metrics, limits = GAME_CONFIG.rescue) {
  if (metrics.distance > limits.maxDockDistance) {
    return { ready: false, message: "TOO FAR" };
  }
  if (metrics.alignment > limits.maxDockAngle) {
    return { ready: false, message: "ALIGN CONNECTOR" };
  }
  if (metrics.relativeSpeed > limits.maxDockSpeed) {
    return { ready: false, message: "REDUCE SPEED" };
  }
  return { ready: true, message: "READY TO CONNECT" };
}

export class DockingSystem {
  constructor(limits = GAME_CONFIG.rescue) {
    this.limits = limits;
    this.status = "disconnected";
    this.connectedReceiver = null;
    this.feedback = "Approach the marked fuel port";
    this.feedbackTimer = 0;
    this.disconnectTimer = 0;
    this.deliveryComplete = false;
  }

  reset() {
    this.status = "disconnected";
    this.connectedReceiver = null;
    this.feedback = "Approach the marked fuel port";
    this.feedbackTimer = 0;
    this.disconnectTimer = 0;
    this.deliveryComplete = false;
  }

  attemptConnection(player, receiver) {
    if (this.status !== "disconnected") {
      return this.fail("Connector is already engaged");
    }
    if (!receiver) {
      return this.fail("No target receiver available");
    }
    if (receiver.rescued) {
      return this.fail(`${receiver.name} ALREADY RESCUED`);
    }

    const metrics = measureRescueAlignment(player, receiver);
    const limits = this.limits;
    const readiness = getDockingReadiness(metrics, limits);
    if (!readiness.ready) {
      return this.fail(readiness.message);
    }

    this.status = "connected";
    this.connectedReceiver = receiver;
    this.feedback = `CONNECTION ESTABLISHED · ${receiver.name}`;
    this.feedbackTimer = 0;
    return { connected: true, metrics, message: this.feedback };
  }

  requestDisconnect(player, receiver) {
    if (this.status !== "connected") {
      return this.fail("No fuel line is connected");
    }

    const target = this.connectedReceiver ?? receiver;
    const metrics = measureRescueAlignment(player, target);
    const stability = measureTransferStability(metrics, this.limits);
    if (stability.overall < this.limits.safeDisconnectStability) {
      return this.fail("CONNECTION STRESSED · STABILIZE BEFORE DISCONNECT");
    }

    this.beginDisconnection(false, "SAFE DISCONNECT · TRANSFER PAUSED");
    return { connected: false, disconnecting: true, message: this.feedback };
  }

  finishTransfer() {
    if (this.status !== "connected") return;
    this.beginDisconnection(true, "FUEL DELIVERED · SAFE RELEASE");
  }

  beginDisconnection(deliveryComplete, message) {
    this.status = "disconnecting";
    this.deliveryComplete = deliveryComplete;
    this.feedback = message;
    this.disconnectTimer = 0.65;
    this.feedbackTimer = 0;
  }

  update(delta, player, receiver) {
    this.feedbackTimer = Math.max(0, this.feedbackTimer - delta);
    if (this.status === "connected") {
      const target = this.connectedReceiver ?? receiver;
      if (!target || (receiver && target !== receiver)) {
        this.status = "disconnected";
        this.connectedReceiver = null;
        this.feedback = "Fuel line released · target changed";
        this.feedbackTimer = 2.2;
        return { broke: true, message: this.feedback };
      }
      const metrics = measureRescueAlignment(player, target);
      const limits = this.limits;
      if (metrics.distance > limits.maxConnectedDistance
        || metrics.alignment > limits.maxConnectedAngle
        || metrics.relativeSpeed > limits.maxConnectedSpeed) {
        this.status = "disconnected";
        this.connectedReceiver = null;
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
        const completed = this.deliveryComplete;
        const disconnectedReceiver = this.connectedReceiver;
        this.deliveryComplete = false;
        this.connectedReceiver = null;
        return { completed, disconnected: true, receiver: disconnectedReceiver };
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