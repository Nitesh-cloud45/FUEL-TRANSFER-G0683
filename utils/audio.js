export class SoundEngine {
  constructor() {
    this.context = null;
    this.masterGain = null;
    this.musicGain = null;
    this.musicNodes = [];
    this.volume = 0.7;
    this.muted = false;
    this.musicEnabled = true;
    this.transferCooldown = 0;
    this.thrustCooldown = 0;
  }

  ensureContext() {
    if (this.context) return this.context;
    const AudioCtx = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AudioCtx) return null;
    try {
      this.context = new AudioCtx();
      this.masterGain = this.context.createGain();
      this.musicGain = this.context.createGain();
      this.musicGain.connect(this.masterGain);
      this.masterGain.connect(this.context.destination);
      this.applySettings();
    } catch {
      this.context = null;
    }
    return this.context;
  }

  unlock() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    if (this.musicEnabled && !this.muted && this.musicNodes.length === 0) {
      this.startAmbient();
    }
  }

  updateSettings({ volume = 0.7, muted = false, musicEnabled = true } = {}) {
    this.volume = Math.max(0, Math.min(1, Number(volume) || 0));
    this.muted = muted === true;
    this.musicEnabled = musicEnabled !== false;
    this.applySettings();
    if (this.context && this.musicEnabled && !this.muted && this.musicNodes.length === 0) {
      this.startAmbient();
    }
  }

  applySettings() {
    if (!this.context || !this.masterGain || !this.musicGain) return;
    const now = this.context.currentTime;
    const effective = this.muted ? 0 : this.volume;
    this.masterGain.gain.setTargetAtTime(effective, now, 0.03);
    this.musicGain.gain.setTargetAtTime(this.musicEnabled && !this.muted ? 0.14 : 0, now, 0.08);
  }

  startAmbient() {
    if (!this.context || !this.musicGain || this.musicNodes.length > 0) return;
    const freqs = [110, 164.81, 220];
    for (const freq of freqs) {
      const osc = this.context.createOscillator();
      const filter = this.context.createBiquadFilter();
      const gain = this.context.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      filter.type = "lowpass";
      filter.frequency.value = 340;
      gain.gain.value = freq === 110 ? 0.28 : 0.14;
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.musicGain);
      osc.start();
      this.musicNodes.push(osc);
    }
  }

  tone({ freq = 440, endFreq = freq, type = "sine", duration = 0.14, gain = 0.15, delay = 0 } = {}) {
    if (this.muted || this.volume <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== "running") return;
    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), start + duration);
    }
    amp.gain.setValueAtTime(0.0001, start);
    amp.gain.exponentialRampToValueAtTime(gain, start + 0.015);
    amp.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(amp);
    amp.connect(this.masterGain);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  update(delta, { thrusting = false, transferring = false } = {}) {
    this.transferCooldown = Math.max(0, this.transferCooldown - delta);
    this.thrustCooldown = Math.max(0, this.thrustCooldown - delta);
    if (thrusting && this.thrustCooldown === 0) {
      this.tone({ freq: 92, endFreq: 72, type: "triangle", duration: 0.09, gain: 0.045 });
      this.thrustCooldown = 0.08;
    }
    if (transferring && this.transferCooldown === 0) {
      this.tone({ freq: 520, endFreq: 680, type: "sine", duration: 0.07, gain: 0.05 });
      this.transferCooldown = 0.16;
    }
  }

  playConnect() {
    this.tone({ freq: 440, type: "triangle", duration: 0.12, gain: 0.14 });
    this.tone({ freq: 660, type: "triangle", duration: 0.18, gain: 0.16, delay: 0.07 });
  }

  playDisconnect() {
    this.tone({ freq: 520, endFreq: 340, type: "sine", duration: 0.16, gain: 0.12 });
  }

  playError() {
    this.tone({ freq: 210, endFreq: 150, type: "sawtooth", duration: 0.14, gain: 0.09 });
  }

  playFuelJet(destroyed = false) {
    this.tone({ freq: 280, endFreq: 110, type: "sawtooth", duration: 0.16, gain: 0.14 });
    if (destroyed) {
      this.tone({ freq: 180, endFreq: 55, type: "square", duration: 0.26, gain: 0.16, delay: 0.05 });
      this.tone({ freq: 540, endFreq: 880, type: "triangle", duration: 0.18, gain: 0.12, delay: 0.09 });
    }
  }

  playCollision(heavy = true) {
    this.tone({
      freq: heavy ? 135 : 175,
      endFreq: heavy ? 42 : 95,
      type: heavy ? "sawtooth" : "triangle",
      duration: heavy ? 0.22 : 0.1,
      gain: heavy ? 0.18 : 0.07,
    });
  }

  playVictory() {
    this.tone({ freq: 440, type: "triangle", duration: 0.16, gain: 0.14, delay: 0 });
    this.tone({ freq: 554.37, type: "triangle", duration: 0.16, gain: 0.14, delay: 0.1 });
    this.tone({ freq: 659.25, type: "triangle", duration: 0.24, gain: 0.16, delay: 0.2 });
    this.tone({ freq: 880, type: "sine", duration: 0.36, gain: 0.16, delay: 0.32 });
  }

  playDefeat() {
    this.tone({ freq: 310, endFreq: 210, type: "sawtooth", duration: 0.22, gain: 0.13, delay: 0 });
    this.tone({ freq: 210, endFreq: 110, type: "sawtooth", duration: 0.34, gain: 0.14, delay: 0.18 });
  }

  destroy() {
    for (const osc of this.musicNodes) {
      try {
        osc.stop();
      } catch {
        // Ignore already stopped oscillators.
      }
    }
    this.musicNodes.length = 0;
    if (this.context) {
      this.context.close().catch(() => {});
      this.context = null;
    }
  }
}
