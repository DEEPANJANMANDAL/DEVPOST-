// Procedural Web Audio API Noir Suspense Score
// Zero external audio assets required; respects browser gesture rules cleanly.

type Listener = (playing: boolean) => void;

class NoirSuspenseAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private droneOsc1: OscillatorNode | null = null;
  private droneOsc2: OscillatorNode | null = null;
  private tickInterval: number | null = null;
  private chordInterval: number | null = null;
  private playing = false;
  private listeners = new Set<Listener>();
  private chordStep = 0;

  private notify() {
    this.listeners.forEach((cb) => cb(this.playing));
  }

  subscribe(cb: Listener): () => void {
    this.listeners.add(cb);
    cb(this.playing);
    return () => {
      this.listeners.delete(cb);
    };
  }

  isPlaying(): boolean {
    return this.playing;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    return this.ctx;
  }

  private playSoftNote(freq: number, durationSec: number, gainPeak: number) {
    if (!this.ctx || !this.masterGain || !this.playing) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(620, now);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(gainPeak, now + 0.18);
    env.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(filter);
    filter.connect(env);
    env.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + durationSec + 0.05);
  }

  private playClockTick() {
    if (!this.ctx || !this.masterGain || !this.playing) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.03);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(750, now);
    filter.Q.setValueAtTime(3.2, now);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.045, now + 0.004);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);

    osc.connect(filter);
    filter.connect(env);
    env.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.07);
  }

  async start(): Promise<boolean> {
    try {
      const ctx = this.ensureContext();
      if (!ctx) return false;
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      if (this.playing) return true;

      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, ctx.currentTime);
      master.gain.linearRampToValueAtTime(0.28, ctx.currentTime + 1.2);
      master.connect(ctx.destination);
      this.masterGain = master;

      // Low D minor noir drone (D2 = 73.42Hz, A2 = 110Hz)
      const droneFilter = ctx.createBiquadFilter();
      droneFilter.type = 'lowpass';
      droneFilter.frequency.setValueAtTime(190, ctx.currentTime);

      const droneGain = ctx.createGain();
      droneGain.gain.setValueAtTime(0.16, ctx.currentTime);

      const osc1 = ctx.createOscillator();
      osc1.type = 'sawtooth';
      osc1.frequency.setValueAtTime(73.42, ctx.currentTime);

      const osc2 = ctx.createOscillator();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(110.0, ctx.currentTime);
      osc2.detune.setValueAtTime(-6, ctx.currentTime);

      osc1.connect(droneFilter);
      osc2.connect(droneFilter);
      droneFilter.connect(droneGain);
      droneGain.connect(master);

      osc1.start();
      osc2.start();
      this.droneOsc1 = osc1;
      this.droneOsc2 = osc2;

      this.playing = true;
      this.notify();

      // Sparse noir piano motifs (Dm - Bbmaj7 - Gm6 - A7sus4)
      const motifs = [
        [293.66, 349.23, 440.0],   // D4, F4, A4
        [233.08, 293.66, 440.0],   // Bb3, D4, A4
        [196.0, 293.66, 329.63],   // G3, D4, E4
        [220.0, 277.18, 329.63],   // A3, C#4, E4
      ];

      this.playSoftNote(motifs[0][0], 3.2, 0.09);
      this.chordInterval = window.setInterval(() => {
        if (!this.playing) return;
        const triad = motifs[this.chordStep % motifs.length];
        this.chordStep += 1;
        triad.forEach((freq, idx) => {
          window.setTimeout(() => {
            if (this.playing) {
              this.playSoftNote(freq, 3.0, 0.065);
            }
          }, idx * 420);
        });
      }, 4200);

      // Gentle stopped-clock ticking pulse
      this.tickInterval = window.setInterval(() => {
        if (this.playing) {
          this.playClockTick();
        }
      }, 1000);

      return true;
    } catch {
      this.playing = false;
      this.notify();
      return false;
    }
  }

  stop() {
    if (!this.playing) return;
    this.playing = false;

    if (this.tickInterval !== null) {
      window.clearInterval(this.tickInterval);
      this.tickInterval = null;
    }
    if (this.chordInterval !== null) {
      window.clearInterval(this.chordInterval);
      this.chordInterval = null;
    }

    try {
      if (this.ctx && this.masterGain) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
        this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.35);
      }
      const o1 = this.droneOsc1;
      const o2 = this.droneOsc2;
      window.setTimeout(() => {
        try {
          o1?.stop();
          o2?.stop();
        } catch {
          // Ignore already stopped
        }
      }, 400);
    } catch {
      // Ignore cleanup edge cases
    }

    this.droneOsc1 = null;
    this.droneOsc2 = null;
    this.notify();
  }

  async toggle(): Promise<boolean> {
    if (this.playing) {
      this.stop();
      return false;
    }
    return this.start();
  }
}

export const noirAudio = new NoirSuspenseAudioEngine();
