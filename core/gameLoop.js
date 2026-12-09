export class GameLoop {
  constructor({ update, render, onError }) {
    this.update = update;
    this.render = render;
    this.onError = onError;
    this.running = false;
    this.frameId = 0;
    this.previousTime = null;
    this.frame = this.frame.bind(this);
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.previousTime = null;
    this.frameId = requestAnimationFrame(this.frame);
  }

  frame(timestamp) {
    if (!this.running) return;
    const delta = this.previousTime === null
      ? 0
      : Math.min((timestamp - this.previousTime) / 1000, 0.05);
    this.previousTime = timestamp;

    try {
      this.update(delta);
      this.render(delta);
      this.frameId = requestAnimationFrame(this.frame);
    } catch (error) {
      this.stop();
      this.onError(error);
    }
  }

  stop() {
    if (!this.running) return;
    this.running = false;
    cancelAnimationFrame(this.frameId);
  }
}