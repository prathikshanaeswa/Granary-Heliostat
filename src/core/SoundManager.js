export class SoundManager {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.volume = 0.5;
    this._lastRotateSound = 0;
  }

  _ensureContext() {
    if (!this.ctx && typeof window !== "undefined") {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  }

  setMuted(muted) {
    this.muted = muted;
  }

  setVolume(vol) {
    this.volume = Math.max(0, Math.min(1, vol));
  }

  _tone(freq, duration, type = "sine", gainScale = 0.25, delay = 0) {
    if (this.muted || this.volume <= 0) return;
    this._ensureContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    const peak = this.volume * gainScale;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playStep() {
    this._tone(130, 0.07, "triangle", 0.14);
  }

  playMirrorRotate() {
    const now = performance.now();
    if (now - this._lastRotateSound < 110) return;
    this._lastRotateSound = now;
    this._tone(420, 0.05, "sine", 0.08);
  }

  playCollectorLit() {
    this._tone(587.33, 0.18, "sine", 0.18);
  }

  playAlignment() {
    this._tone(523.25, 0.22, "sine", 0.18, 0);
    this._tone(659.25, 0.26, "sine", 0.18, 0.08);
  }

  playHazard() {
    this._tone(110, 0.25, "sawtooth", 0.2);
  }

  playWin() {
    this._tone(523.25, 0.2, "sine", 0.2, 0);
    this._tone(659.25, 0.2, "sine", 0.2, 0.1);
    this._tone(783.99, 0.35, "sine", 0.22, 0.2);
  }

  playLose() {
    this._tone(246.94, 0.22, "triangle", 0.2, 0);
    this._tone(185.0, 0.35, "triangle", 0.2, 0.16);
  }
}

export const sound = new SoundManager();
