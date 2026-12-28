/**
 * Original ambient soundtrack + SFX synthesised in the browser with Web Audio.
 * No audio files, no third-party samples, no licensing baggage.
 */
type SfxName = "click" | "hover" | "whoosh" | "transition" | "breakpoint" | "copy" | "open";

class AudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private started = false;
  private enabled = true;
  private chordTimer: number | null = null;
  private bellTimer: number | null = null;
  private chordIndex = 0;
  private padVoices: { osc: OscillatorNode; gain: GainNode; detune: OscillatorNode }[] = [];
  private noise: AudioBufferSourceNode | null = null;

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
      master.gain.value = this.enabled ? 0.62 : 0;
      master.connect(ctx.destination);
      this.master = master;

      const musicBus = ctx.createGain();
      musicBus.gain.value = 0;
      musicBus.connect(master);
      this.musicBus = musicBus;

      const sfxBus = ctx.createGain();
      sfxBus.gain.value = 0.9;
      sfxBus.connect(master);
      this.sfxBus = sfxBus;

      // Lush feedback delay for the pad and bells (no external impulse response).
      const delay = ctx.createDelay(1.5);
      delay.delayTime.value = 0.46;
      const feedback = ctx.createGain();
      feedback.gain.value = 0.3;
      const tone = ctx.createBiquadFilter();
      tone.type = "lowpass";
      tone.frequency.value = 1900;
      delay.connect(tone);
      tone.connect(feedback);
      feedback.connect(delay);
      delay.connect(musicBus);
      this.delaySend = ctx.createGain();
      this.delaySend.gain.value = 0.34;
      this.delaySend.connect(delay);
      return ctx;
    } catch {
      return null;
    }
  }

  private delaySend: GainNode | null = null;

  private makeNoiseBuffer(ctx: AudioContext, seconds = 4) {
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

  private startAmbient(ctx: AudioContext) {
    if (!this.musicBus || !this.delaySend) return;
    // Four warm detuned voices forming a slow-moving chord pad.
    const chords: number[][] = [
      [73.42, 110, 146.83, 185, 220, 329.63], // D major add9
      [61.74, 92.5, 146.83, 185, 220, 277.18], // B minor 7
      [82.41, 123.47, 164.81, 196, 246.94, 329.63], // E minor 7 / add9
      [65.41, 98, 130.81, 164.81, 196, 293.66] // C major 9
    ];

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 820;
    filter.Q.value = 0.6;
    filter.connect(this.musicBus);

    chords[0].forEach((freq, index) => {
      const osc = ctx.createOscillator();
      osc.type = index < 2 ? "sine" : "triangle";
      osc.frequency.value = freq;
      const gain = ctx.createGain();
      gain.gain.value = 0;
      const shimmer = ctx.createOscillator();
      shimmer.type = "sine";
      shimmer.frequency.value = freq * 2.003;
      const shimmerGain = ctx.createGain();
      shimmerGain.gain.value = 0.12;
      osc.connect(gain);
      shimmer.connect(shimmerGain);
      shimmerGain.connect(gain);
      gain.connect(filter);
      if (index >= 3) gain.connect(this.delaySend!);
      osc.start();
      shimmer.start();
      // slow swell in
      gain.gain.setTargetAtTime(index < 2 ? 0.16 : 0.07, ctx.currentTime + 0.1 + index * 0.35, 1.6);
      this.padVoices.push({ osc, gain, detune: shimmer });
    });

    // Soft air / wind bed from filtered noise.
    const noise = ctx.createBufferSource();
    noise.buffer = this.makeNoiseBuffer(ctx);
    noise.loop = true;
    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = "bandpass";
    noiseFilter.frequency.value = 540;
    noiseFilter.Q.value = 0.5;
    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.06;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.07;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.025;
    lfo.connect(lfoGain);
    lfoGain.connect(noiseGain.gain);
    lfo.start();
    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(this.musicBus);
    noise.start();
    this.noise = noise;

    this.musicBus.gain.setValueAtTime(0.0001, ctx.currentTime);
    this.musicBus.gain.exponentialRampToValueAtTime(0.9, ctx.currentTime + 2.8);

    const chordClock = () => {
      this.chordIndex = (this.chordIndex + 1) % chords.length;
      const chord = chords[this.chordIndex];
      const now = ctx.currentTime;
      this.padVoices.forEach((voice, i) => {
        const target = chord[i] ?? chord[chord.length - 1];
        voice.osc.frequency.setTargetAtTime(target, now, 1.1);
        voice.detune.frequency.setTargetAtTime(target * 2.003, now, 1.1);
      });
    };
    this.chordTimer = window.setInterval(chordClock, 8400);

    // Gentle high bell chimes that drift in and out.
    const notes = [587.33, 659.25, 739.99, 880, 987.77, 1174.66, 1318.51];
    const chime = () => {
      if (!this.enabled) return;
      const ctxNow = ctx.currentTime;
      const freq = notes[Math.floor(Math.random() * notes.length)];
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = freq;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, ctxNow);
      gain.gain.exponentialRampToValueAtTime(0.045, ctxNow + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctxNow + 3.4);
      osc.connect(gain);
      gain.connect(this.musicBus!);
      gain.connect(this.delaySend!);
      osc.start(ctxNow);
      osc.stop(ctxNow + 3.6);
      window.setTimeout(() => {
        try {
          gain.disconnect();
          osc.disconnect();
        } catch {
          /* noop */
        }
      }, 4000);
    };
    this.bellTimer = window.setInterval(() => {
      if (Math.random() > 0.35) chime();
    }, 5200);
  }

  async start() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      if (ctx.state === "suspended") await ctx.resume();
    } catch {
      /* browser blocked audio — stay silent */
    }
    if (!this.started) {
      this.started = true;
      this.startAmbient(ctx);
    }
    if (this.master) {
      this.master.gain.setTargetAtTime(this.enabled ? 0.62 : 0, ctx.currentTime, 0.35);
    }
  }

  setEnabled(on: boolean) {
    this.enabled = on;
    const ctx = this.ctx;
    if (!ctx || !this.master) return;
    if (ctx.state === "suspended") void ctx.resume().catch(() => undefined);
    this.master.gain.cancelScheduledValues(ctx.currentTime);
    this.master.gain.setTargetAtTime(on ? 0.62 : 0.0001, ctx.currentTime, on ? 0.25 : 0.12);
  }

  dispose() {
    if (this.chordTimer) window.clearInterval(this.chordTimer);
    if (this.bellTimer) window.clearInterval(this.bellTimer);
    this.chordTimer = null;
    this.bellTimer = null;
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
      source.buffer = this.makeNoiseBuffer(ctx, 1.2);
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
