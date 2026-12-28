/**
 * Portfolio sound: the "Better Day" track by penguinmusic (No Copyright Music)
 * as the looping soundtrack, plus original SFX cues synthesised live in the
 * browser with the Web Audio API.
 */
type SfxName = "click" | "hover" | "whoosh" | "transition" | "breakpoint" | "skills" | "copy" | "open";

const MUSIC_URL = "/clone/audio/better-day.mp3";
const MUSIC_VOLUME = 0.55;
const MASTER_VOLUME = 0.62;

class AudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private started = false;
  private enabled = true;
  private track: HTMLAudioElement | null = null;
  private fadeRaf = 0;

  get isStarted() {
    return this.started;
  }

  private ensureContext(): AudioContext | null {
    if (this.ctx) return this.ctx;
    if (typeof window === "undefined") return null;
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    try {
      const ctx = new Ctor();
      this.ctx = ctx;
      const master = ctx.createGain();
      master.gain.value = this.enabled ? MASTER_VOLUME : 0;
      master.connect(ctx.destination);
      this.master = master;

      const sfxBus = ctx.createGain();
      sfxBus.gain.value = 0.82;
      sfxBus.connect(master);
      this.sfxBus = sfxBus;
      return ctx;
    } catch {
      return null;
    }
  }

  /** Create the looping soundtrack element once, attached (hidden) for inspectability. */
  private startMusic() {
    if (this.track || typeof window === "undefined") return;
    const audio = new Audio();
    audio.src = MUSIC_URL;
    audio.loop = true;
    audio.preload = "auto";
    audio.volume = 0;
    audio.hidden = true;
    audio.setAttribute("aria-hidden", "true");
    audio.setAttribute("data-clone-music", "better-day");
    audio.id = "clone-music";
    document.body.appendChild(audio);
    this.track = audio;
    if (this.enabled) {
      void audio.play().catch(() => undefined);
      this.fadeTrack(MUSIC_VOLUME, 1500);
    }
  }

  /** Smoothly ramp the soundtrack volume; pauses at zero to save battery. */
  private fadeTrack(target: number, ms: number) {
    const audio = this.track;
    if (!audio) return;
    if (this.fadeRaf) cancelAnimationFrame(this.fadeRaf);
    this.fadeRaf = 0;
    const from = audio.volume;
    const start = performance.now();
    const step = (now: number) => {
      const k = ms <= 0 ? 1 : Math.min(1, (now - start) / ms);
      const eased = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      audio.volume = Math.max(0, Math.min(1, from + (target - from) * eased));
      if (k < 1) {
        this.fadeRaf = requestAnimationFrame(step);
      } else {
        this.fadeRaf = 0;
        if (target === 0) audio.pause();
      }
    };
    this.fadeRaf = requestAnimationFrame(step);
  }

  async start() {
    const ctx = this.ensureContext();
    if (!this.started) {
      this.started = true;
      // Called synchronously inside the user gesture so autoplay is allowed.
      this.startMusic();
    } else if (this.enabled && this.track?.paused) {
      void this.track.play().catch(() => undefined);
      this.fadeTrack(MUSIC_VOLUME, 600);
    }
    if (!ctx) return;
    try {
      if (ctx.state === "suspended") await ctx.resume();
    } catch {
      /* browser blocked audio - stay silent */
    }
    if (this.master) {
      this.master.gain.setTargetAtTime(this.enabled ? MASTER_VOLUME : 0, ctx.currentTime, 0.35);
    }
  }

  setEnabled(on: boolean) {
    this.enabled = on;
    if (this.started && this.track) {
      if (on) {
        if (this.track.paused) void this.track.play().catch(() => undefined);
        this.fadeTrack(MUSIC_VOLUME, 700);
      } else {
        this.fadeTrack(0, 320);
      }
    }
    const ctx = this.ctx;
    if (!ctx || !this.master) return;
    if (ctx.state === "suspended") void ctx.resume().catch(() => undefined);
    this.master.gain.cancelScheduledValues(ctx.currentTime);
    this.master.gain.setTargetAtTime(on ? MASTER_VOLUME : 0.0001, ctx.currentTime, on ? 0.25 : 0.12);
  }

  dispose() {
    if (this.fadeRaf) cancelAnimationFrame(this.fadeRaf);
    this.fadeRaf = 0;
    const audio = this.track;
    if (audio) {
      audio.pause();
      audio.remove();
      this.track = null;
    }
  }

  private makeNoiseBuffer(ctx: AudioContext, seconds = 1.2) {
    const buffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < data.length; i += 1) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.2;
    }
    return buffer;
  }

  sfx(name: SfxName) {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxBus) return;
    if (ctx.state === "suspended") void ctx.resume().catch(() => undefined);
    const now = ctx.currentTime;
    const bus = this.sfxBus;

    const tone = (
      type: OscillatorType,
      f0: number,
      f1: number,
      duration: number,
      volume: number,
      delay = 0
    ) => {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(f0, now + delay);
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, f1), now + delay + duration);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now + delay);
      gain.gain.exponentialRampToValueAtTime(volume, now + delay + Math.min(0.025, duration * 0.25));
      gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + duration);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(now + delay);
      osc.stop(now + delay + duration + 0.05);
    };

    const noiseBurst = (f0: number, f1: number, duration: number, volume: number, q = 1.1) => {
      const source = ctx.createBufferSource();
      source.buffer = this.makeNoiseBuffer(ctx);
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(f0, now);
      filter.frequency.exponentialRampToValueAtTime(f1, now + duration);
      filter.Q.value = q;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(volume, now + duration * 0.25);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      source.connect(filter);
      filter.connect(gain);
      gain.connect(bus);
      source.start(now);
      source.stop(now + duration + 0.05);
    };

    switch (name) {
      case "click":
        tone("triangle", 540, 880, 0.13, 0.16);
        tone("sine", 1320, 1760, 0.09, 0.06, 0.02);
        break;
      case "hover":
        tone("sine", 880, 1040, 0.07, 0.035);
        break;
      case "whoosh":
        noiseBurst(260, 1500, 0.85, 0.2, 0.8);
        tone("sine", 180, 90, 0.6, 0.09);
        break;
      case "transition":
        noiseBurst(600, 180, 1.1, 0.13, 0.7);
        tone("sine", 293.66, 440, 0.9, 0.1);
        tone("sine", 440, 659.25, 1.1, 0.06, 0.12);
        break;
      case "breakpoint":
        tone("sine", 880, 880, 1.6, 0.08);
        tone("sine", 1318.5, 1318.5, 1.9, 0.045, 0.08);
        tone("sine", 1760, 1760, 1.3, 0.025, 0.16);
        break;
      case "skills":
        // Soft plucked arpeggio when flipping between skill / AI / agent tabs.
        [
          [587.33, 0.07],
          [739.99, 0.07],
          [880, 0.06],
          [1174.66, 0.06],
          [1479.98, 0.045]
        ].forEach(([freq, vol], i) => {
          tone("triangle", freq, freq * 1.002, 0.36, vol, i * 0.065);
          tone("sine", freq * 2, freq * 2, 0.22, vol * 0.35, i * 0.065);
        });
        break;
      case "copy":
        tone("sine", 659.25, 659.25, 0.2, 0.09);
        tone("sine", 987.77, 987.77, 0.32, 0.08, 0.1);
        break;
      case "open":
        noiseBurst(500, 2200, 0.32, 0.1, 1);
        tone("triangle", 440, 660, 0.18, 0.08);
        break;
    }
  }
}

export const audioEngine = new AudioEngine();
export type { SfxName };
