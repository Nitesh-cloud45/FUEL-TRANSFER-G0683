export class SoundEngine {
  constructor() {
    this.context = null;
    this.masterGain = null;
    this.musicGain = null;
    this.musicNodes = [];
    this.engineNodes = [];
    this.engineGain = null;
    this.gameplayActive = false;
    this.volume = 0.7;
    this.muted = false;
    this.musicEnabled = true;
    this.transferCooldown = 0;
    this.maneuverCooldown = 0;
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
    } catch (error) {
      this.context = null;
      console.warn("Web Audio is unavailable; gameplay will continue without sound.", error);
    }
    return this.context;
  }

  unlock() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === "suspended") {
      ctx.resume().then(() => {
        if (this.gameplayActive) this.startAmbient();
      }).catch((error) => {
        console.warn("Audio playback could not be resumed.", error);
      });
    }
    if (ctx.state === "running" && this.gameplayActive) this.startAmbient();
  }

  setGameState(state) {
    this.gameplayActive = state === "playing";
    if (!this.gameplayActive) {
      this.stopEngine();
      this.stopAmbient();
      this.transferCooldown = 0;
      return;
    }
    this.unlock();
  }

  updateSettings({ volume = 0.7, muted = false, musicEnabled = true } = {}) {
    const parsedVolume = Number(volume);
    this.volume = Number.isFinite(parsedVolume) ? Math.max(0, Math.min(1, parsedVolume)) : 0.7;
    this.muted = muted === true;
    this.musicEnabled = musicEnabled !== false;
    this.applySettings();
    if (this.context && this.gameplayActive && this.musicEnabled && !this.muted
      && this.context.state === "running" && this.musicNodes.length === 0) {
      this.startAmbient();
    }
  }

  applySettings() {
    if (!this.context || !this.masterGain || !this.musicGain) return;
    const now = this.context.currentTime;
    const effective = this.muted ? 0 : this.volume;
    this.masterGain.gain.setTargetAtTime(effective, now, 0.03);
    const musicActive = this.gameplayActive && this.musicEnabled && !this.muted;
    this.musicGain.gain.setTargetAtTime(musicActive ? 0.14 : 0, now, 0.08);
    if (!musicActive) this.stopAmbient();
  }

  startAmbient() {
    if (!this.context || this.context.state !== "running" || !this.musicGain
      || !this.gameplayActive || !this.musicEnabled || this.muted || this.musicNodes.length > 0) return;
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
      this.musicNodes.push({ osc, gain });
    }
  }

  stopAmbient() {
    if (!this.context || this.musicNodes.length === 0) return;
    const stopAt = this.context.currentTime + 0.12;
    for (const { osc, gain } of this.musicNodes) {
      gain.gain.cancelScheduledValues(this.context.currentTime);
      gain.gain.setTargetAtTime(0, this.context.currentTime, 0.025);
      osc.stop(stopAt);
    }
    this.musicNodes.length = 0;
  }

  startEngine() {
    if (!this.context || this.context.state !== "running" || this.engineNodes.length > 0) return;
    const filter = this.context.createBiquadFilter();
    this.engineGain = this.context.createGain();
    filter.type = "lowpass";
    filter.frequency.value = 420;
    this.engineGain.gain.value = 0.0001;
    filter.connect(this.engineGain);
    this.engineGain.connect(this.masterGain);
    for (const [type, frequency] of [["sawtooth", 74], ["triangle", 112]]) {
      const osc = this.context.createOscillator();
      osc.type = type;
      osc.frequency.value = frequency;
      osc.connect(filter);
      osc.start();
      this.engineNodes.push(osc);
    }
  }

  stopEngine() {
    if (!this.context || this.engineNodes.length === 0) return;
    const stopAt = this.context.currentTime + 0.12;
    this.engineGain.gain.setTargetAtTime(0.0001, this.context.currentTime, 0.025);
    for (const osc of this.engineNodes) osc.stop(stopAt);
    this.engineNodes.length = 0;
    this.engineGain = null;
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

  update(delta, {
    thrusting = false,
    reversing = false,
    transferring = false,
    maneuvering = false,
  } = {}) {
    if (!this.gameplayActive) return;
    this.transferCooldown = Math.max(0, this.transferCooldown - delta);
    this.maneuverCooldown = Math.max(0, this.maneuverCooldown - delta);
    if (thrusting || reversing) {
      this.startEngine();
      if (this.engineGain) {
        const now = this.context.currentTime;
        const baseFrequency = reversing ? 58 : 78;
        for (const [index, osc] of this.engineNodes.entries()) {
          osc.frequency.setTargetAtTime(baseFrequency + index * 38, now, 0.06);
        }
        this.engineGain.gain.setTargetAtTime(reversing ? 0.045 : 0.065, now, 0.045);
      }
    } else {
      this.stopEngine();
    }
    if (maneuvering && this.maneuverCooldown === 0) {
      this.tone({ freq: 260, endFreq: 190, type: "triangle", duration: 0.07, gain: 0.025 });
      this.maneuverCooldown = 0.24;
    }
    if (transferring && this.transferCooldown === 0) {
      this.tone({ freq: 520, endFreq: 680, type: "sine", duration: 0.07, gain: 0.04 });
      this.transferCooldown = 0.3;
    }
  }

  playConnect() {
    this.tone({ freq: 440, type: "triangle", duration: 0.12, gain: 0.14 });
    this.tone({ freq: 660, type: "triangle", duration: 0.18, gain: 0.16, delay: 0.07 });
  }

  playDisconnect(delay = 0) {
    this.tone({ freq: 520, endFreq: 340, type: "sine", duration: 0.16, gain: 0.12, delay });
  }

  playError() {
    this.tone({ freq: 210, endFreq: 150, type: "sawtooth", duration: 0.14, gain: 0.09 });
  }

  playFuelJet(destroyed = false) {
    this.tone({ freq: 280, endFreq: 110, type: "sawtooth", duration: 0.16, gain: 0.14 });
    if (destroyed) this.playExplosion();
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

  playDamage() {
    this.tone({ freq: 360, endFreq: 175, type: "square", duration: 0.12, gain: 0.08 });
  }

  playExplosion() {
    this.tone({ freq: 180, endFreq: 48, type: "sawtooth", duration: 0.3, gain: 0.16 });
    this.tone({ freq: 540, endFreq: 880, type: "triangle", duration: 0.16, gain: 0.08, delay: 0.08 });
  }

  playTransferComplete() {
    this.tone({ freq: 660, type: "triangle", duration: 0.13, gain: 0.11 });
    this.tone({ freq: 880, type: "sine", duration: 0.2, gain: 0.12, delay: 0.12 });
  }

  playLevelComplete() {
    this.tone({ freq: 523.25, type: "triangle", duration: 0.14, gain: 0.11 });
    this.tone({ freq: 659.25, type: "triangle", duration: 0.2, gain: 0.12, delay: 0.13 });
  }

  playVictory() {
    this.tone({ freq: 440, type: "triangle", duration: 0.16, gain: 0.14, delay: 0.46 });
    this.tone({ freq: 554.37, type: "triangle", duration: 0.16, gain: 0.14, delay: 0.56 });
    this.tone({ freq: 659.25, type: "triangle", duration: 0.24, gain: 0.16, delay: 0.66 });
    this.tone({ freq: 880, type: "sine", duration: 0.36, gain: 0.16, delay: 0.78 });
  }

  playDefeat(delay = 0) {
    this.tone({ freq: 310, endFreq: 210, type: "sawtooth", duration: 0.22, gain: 0.13, delay });
    this.tone({ freq: 210, endFreq: 110, type: "sawtooth", duration: 0.34, gain: 0.14, delay: delay + 0.18 });
  }

  destroy() {
    this.gameplayActive = false;
    for (const { osc } of this.musicNodes) {
      try {
        osc.stop();
      } catch (error) {
        console.warn("Could not stop a background audio oscillator.", error);
      }
    }
    this.musicNodes.length = 0;
    for (const osc of this.engineNodes) {
      try {
        osc.stop();
      } catch (error) {
        console.warn("Could not stop an engine audio oscillator.", error);
      }
    }
    this.engineNodes.length = 0;
    if (this.context) {
      this.context.close().catch(() => {});
      this.context = null;
    }
  }
}
