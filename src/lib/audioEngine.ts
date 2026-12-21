type TrackId = 'rain' | 'forest' | 'cafe' | 'meadow';

interface TrackNode {
  gain: GainNode;
  cleanup: () => void;
}

class OfflineAudioEngine {
  private ctx: AudioContext | null = null;
  private tracks: Partial<Record<TrackId, TrackNode>> = {};

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private createNoiseBuffer(ctx: AudioContext, type: 'pink' | 'brown' | 'white'): AudioBuffer {
    const bufferSize = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    if (type === 'white') {
      for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    } else if (type === 'brown') {
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = data[i];
        data[i] *= 3.5;
      }
    } else {
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.969 * b2 + white * 0.153852;
        b3 = 0.8665 * b3 + white * 0.3104856;
        b4 = 0.55 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.016898;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.08;
        b6 = white * 0.115926;
      }
    }
    return buffer;
  }

  private buildTrack(ctx: AudioContext, id: TrackId): TrackNode {
    const masterGain = ctx.createGain();
    masterGain.gain.value = 0;
    masterGain.connect(ctx.destination);

    const src = ctx.createBufferSource();
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    const timers: number[] = [];

    if (id === 'rain') {
      src.buffer = this.createNoiseBuffer(ctx, 'pink');
      filter.type = 'bandpass';
      filter.frequency.value = 1100;
      filter.Q.value = 0.55;
      src.connect(filter);
      filter.connect(masterGain);
    } else if (id === 'forest') {
      src.buffer = this.createNoiseBuffer(ctx, 'brown');
      filter.type = 'lowpass';
      filter.frequency.value = 480;
      src.connect(filter);
      filter.connect(masterGain);

      // Gentle occasional birdsong chirp
      const chirp = () => {
        if (!this.ctx || masterGain.gain.value < 0.02) return;
        const osc = this.ctx.createOscillator();
        const cg = this.ctx.createGain();
        const now = this.ctx.currentTime;
        osc.type = 'sine';
        const base = 1800 + Math.random() * 900;
        osc.frequency.setValueAtTime(base, now);
        osc.frequency.exponentialRampToValueAtTime(base * 1.28, now + 0.09);
        osc.frequency.exponentialRampToValueAtTime(base * 0.95, now + 0.18);
        cg.gain.setValueAtTime(0.0001, now);
        cg.gain.linearRampToValueAtTime(0.025 * masterGain.gain.value, now + 0.04);
        cg.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
        osc.connect(cg);
        cg.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.24);
      };
      timers.push(window.setInterval(() => {
        if (Math.random() > 0.45) chirp();
      }, 4200));
    } else if (id === 'cafe') {
      src.buffer = this.createNoiseBuffer(ctx, 'brown');
      filter.type = 'bandpass';
      filter.frequency.value = 340;
      filter.Q.value = 0.9;
      src.connect(filter);
      filter.connect(masterGain);
    } else {
      src.buffer = this.createNoiseBuffer(ctx, 'pink');
      filter.type = 'highpass';
      filter.frequency.value = 1600;
      src.connect(filter);
      const lowShelf = ctx.createBiquadFilter();
      lowShelf.type = 'lowpass';
      lowShelf.frequency.value = 4200;
      filter.connect(lowShelf);
      lowShelf.connect(masterGain);
    }

    src.start();
    return {
      gain: masterGain,
      cleanup: () => {
        timers.forEach((t) => clearInterval(t));
        try {
          src.stop();
          src.disconnect();
        } catch {
          // ignore
        }
        masterGain.disconnect();
      },
    };
  }

  public setVolume(id: TrackId, volume: number): void {
    const clamped = Math.max(0, Math.min(1, volume));
    if (clamped === 0) {
      const existing = this.tracks[id];
      if (existing) {
        existing.cleanup();
        delete this.tracks[id];
      }
      return;
    }
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (!this.tracks[id]) {
      this.tracks[id] = this.buildTrack(ctx, id);
    }
    this.tracks[id]!.gain.gain.setTargetAtTime(clamped * 0.45, ctx.currentTime, 0.15);
  }

  public dispose(): void {
    for (const id of Object.keys(this.tracks) as TrackId[]) {
      this.tracks[id]?.cleanup();
      delete this.tracks[id];
    }
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }

  public playChime(type: 'plant' | 'complete' | 'wither' | 'warn'): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const freqs =
      type === 'complete'
        ? [523.25, 659.25, 783.99, 1046.5]
        : type === 'plant'
          ? [392.0, 523.25]
          : type === 'warn'
            ? [440, 349.23]
            : [293.66, 220.0];

    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type === 'wither' || type === 'warn' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.1);
      gain.gain.setValueAtTime(0.0001, now + idx * 0.1);
      gain.gain.linearRampToValueAtTime(0.12, now + idx * 0.1 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.1 + 0.65);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.1);
      osc.stop(now + idx * 0.1 + 0.7);
    });
  }
}

export const audioEngine = new OfflineAudioEngine();
