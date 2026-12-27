class LabAudioEngine {
  private ctx: AudioContext | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  playTone(freq: number, duration: number, type: OscillatorType, volume: number, muted: boolean) {
    if (muted || volume <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);

    gain.gain.setValueAtTime(volume * 0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  }

  playInteract(volume: number, muted: boolean) {
    this.playTone(520, 0.12, 'sine', volume, muted);
    window.setTimeout(() => this.playTone(780, 0.14, 'triangle', volume, muted), 60);
  }

  playAchievement(volume: number, muted: boolean) {
    this.playTone(440, 0.12, 'sine', volume, muted);
    window.setTimeout(() => this.playTone(554, 0.12, 'sine', volume, muted), 80);
    window.setTimeout(() => this.playTone(659, 0.2, 'triangle', volume, muted), 160);
  }

  playBoost(volume: number, muted: boolean) {
    this.playTone(180, 0.15, 'sawtooth', volume * 0.6, muted);
  }
}

export const labAudio = new LabAudioEngine();
