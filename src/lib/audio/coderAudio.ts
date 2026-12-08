"use client";

type SoundListener = (state: {
  enabled: boolean;
  activityLevel: number;
  activeSection: string;
}) => void;

class CoderAudioEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private enabled = false;
  private activityLevel = 0;
  private activeSection = "HERO";
  private lastHoverAt = 0;
  private lastScrollKeyAt = 0;
  private lastSectionAt = 0;
  private keyIndex = 0;
  private decayTimer: number | null = null;
  private listeners = new Set<SoundListener>();

  subscribe(listener: SoundListener): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => {
      this.listeners.delete(listener);
    };
  }

  getSnapshot() {
    return {
      enabled: this.enabled,
      activityLevel: this.activityLevel,
      activeSection: this.activeSection,
    };
  }

  private notify() {
    const snap = this.getSnapshot();
    this.listeners.forEach((fn) => fn(snap));
  }

  private bumpActivity(level = 1) {
    this.activityLevel = Math.min(1, Math.max(this.activityLevel, level));
    this.notify();
    if (this.decayTimer !== null) {
      window.clearTimeout(this.decayTimer);
    }
    this.decayTimer = window.setTimeout(() => {
      this.activityLevel = 0;
      this.notify();
    }, 180);
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as Window & { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    if (!this.noiseBuffer && this.ctx) {
      const length = Math.floor(this.ctx.sampleRate * 0.06);
      const buf = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
      const channel = buf.getChannelData(0);
      for (let i = 0; i < length; i++) {
        channel[i] = (Math.random() * 2 - 1) * Math.exp(-i / (length * 0.22));
      }
      this.noiseBuffer = buf;
    }
    return this.ctx;
  }

  toggle(): boolean {
    this.enabled = !this.enabled;
    if (this.enabled) {
      this.ensureContext();
      this.playCassetteClack(true);
      window.setTimeout(() => this.playEnterClack(), 90);
    } else {
      this.playCassetteClack(false);
    }
    this.notify();
    return this.enabled;
  }

  setPaused(paused: boolean) {
    if (!this.enabled || !this.ctx) return;
    if (paused && this.ctx.state === "running") {
      this.ctx.suspend().catch(() => {});
    } else if (!paused && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  }

  setActiveSection(label: string) {
    if (this.activeSection === label) return;
    this.activeSection = label;
    this.notify();
    if (this.enabled) {
      this.playEnterClack();
    }
  }

  /** Mechanical cassette deck switch latch clunk */
  playCassetteClack(engaging: boolean) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(engaging ? 220 : 300, now);
    osc.frequency.exponentialRampToValueAtTime(engaging ? 90 : 120, now + 0.045);

    gain.gain.setValueAtTime(0.13, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.06);

    if (this.noiseBuffer) {
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = engaging ? 1900 : 1300;
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.09, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);
      noise.connect(bp);
      bp.connect(nGain);
      nGain.connect(ctx.destination);
      noise.start(now);
    }

    this.bumpActivity(1);
  }

  /** Crisp lubed tactile mechanical switch keystroke (click + keycap thock) */
  playKeystroke(pitchScale = 1, volume = 1) {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const jitter = 0.92 + Math.random() * 0.16;

    // 1. Tactile stem click transient
    if (this.noiseBuffer) {
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 3100 * jitter * pitchScale;
      bp.Q.value = 2.6;

      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.075 * volume, now);
      nGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.022);

      noise.connect(bp);
      bp.connect(nGain);
      nGain.connect(ctx.destination);
      noise.start(now);
    }

    // 2. Deep PBT keycap bottom-out thock
    const thock = ctx.createOscillator();
    const tGain = ctx.createGain();
    thock.type = "sine";
    thock.frequency.setValueAtTime(240 * jitter * pitchScale, now);
    thock.frequency.exponentialRampToValueAtTime(92, now + 0.028);

    tGain.gain.setValueAtTime(0.08 * volume, now);
    tGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.032);

    thock.connect(tGain);
    tGain.connect(ctx.destination);
    thock.start(now);
    thock.stop(now + 0.036);

    this.bumpActivity(0.85);
  }

  /** Scroll-driven rhythmic coding typing sound (spacebar cadence every 6th key) */
  playScrollKeystroke(speedFactor = 1) {
    if (!this.enabled) return;
    const nowMs = performance.now();
    if (nowMs - this.lastScrollKeyAt < 52) return;
    this.lastScrollKeyAt = nowMs;

    this.keyIndex = (this.keyIndex + 1) % 6;
    const isSpacebar = this.keyIndex === 0;
    const pitch = isSpacebar ? 0.78 : 0.94 + this.keyIndex * 0.035;
    const vol = Math.min(0.95, 0.48 + speedFactor * 0.32);

    this.playKeystroke(pitch, vol);
  }

  /** Distinct mechanical Enter/Return key double-thock on section lock */
  playEnterClack() {
    if (!this.enabled) return;
    const nowMs = performance.now();
    if (nowMs - this.lastSectionAt < 280) return;
    this.lastSectionAt = nowMs;

    this.playKeystroke(0.72, 1.05);
    window.setTimeout(() => {
      if (this.enabled) this.playKeystroke(1.18, 0.55);
    }, 38);
    this.bumpActivity(1);
  }

  /** Ultra-subtle switch tick on UI hover */
  playHoverTick() {
    if (!this.enabled) return;
    const nowMs = performance.now();
    if (nowMs - this.lastHoverAt < 60) return;
    this.lastHoverAt = nowMs;

    this.playKeystroke(1.32, 0.38);
  }
}

export const coderAudio = new CoderAudioEngine();
