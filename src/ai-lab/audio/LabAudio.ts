const SOUNDTRACK_URL = '/audio/nexus.mp3';
const DUCK_MULTIPLIER = 0.32;
const FADE_IN_SECONDS = 2.0;

class LabAudioEngine {
  private ctx: AudioContext | null = null;
  private audioEl: HTMLAudioElement | null = null;
  private mediaSource: MediaElementAudioSourceNode | null = null;
  private musicGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private freqBuffer: Uint8Array<ArrayBuffer> | null = null;
  private playing = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private ensureMusicGraph(): {
    ctx: AudioContext;
    audio: HTMLAudioElement;
    gain: GainNode;
    analyser: AnalyserNode;
  } | null {
    const ctx = this.ensureContext();
    if (!ctx || typeof Audio === 'undefined') return null;

    if (!this.audioEl) {
      const audio = new Audio(SOUNDTRACK_URL);
      audio.loop = true;
      audio.preload = 'metadata';
      audio.crossOrigin = 'anonymous';
      this.audioEl = audio;
    }

    if (!this.musicGain) {
      this.musicGain = ctx.createGain();
      this.musicGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    }

    if (!this.analyser) {
      this.analyser = ctx.createAnalyser();
      this.analyser.fftSize = 64;
      this.analyser.smoothingTimeConstant = 0.78;
      this.freqBuffer = new Uint8Array(new ArrayBuffer(this.analyser.frequencyBinCount));
    }

    if (!this.mediaSource) {
      this.mediaSource = ctx.createMediaElementSource(this.audioEl);
      this.mediaSource.connect(this.musicGain);
      this.musicGain.connect(this.analyser);
      this.analyser.connect(ctx.destination);
    }

    return {
      ctx,
      audio: this.audioEl,
      gain: this.musicGain,
      analyser: this.analyser,
    };
  }

  private computeTargetGain(musicVolume: number, ducked: boolean): number {
    const clamped = Math.max(0, Math.min(1, musicVolume));
    const effective = ducked ? clamped * DUCK_MULTIPLIER : clamped;
    return Math.max(0.0001, effective);
  }

  startMusic(musicVolume: number, ducked = false) {
    const graph = this.ensureMusicGraph();
    if (!graph) return;
    const { ctx, audio, gain } = graph;
    const target = this.computeTargetGain(musicVolume, ducked);

    if (!this.playing || audio.paused) {
      gain.gain.cancelScheduledValues(ctx.currentTime);
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(target, ctx.currentTime + FADE_IN_SECONDS);

      const playPromise = audio.play();
      if (playPromise) {
        playPromise
          .then(() => {
            this.playing = true;
          })
          .catch(() => {
            // Autoplay blocked until explicit user gesture; keep playing = false cleanly
            this.playing = false;
          });
      } else {
        this.playing = true;
      }
    } else {
      this.setMusicVolume(musicVolume, ducked);
    }
  }

  setMusicVolume(musicVolume: number, ducked = false) {
    if (!this.ctx || !this.musicGain) return;
    const target = this.computeTargetGain(musicVolume, ducked);
    const now = this.ctx.currentTime;
    this.musicGain.gain.cancelScheduledValues(now);
    this.musicGain.gain.setValueAtTime(Math.max(0.0001, this.musicGain.gain.value), now);
    this.musicGain.gain.linearRampToValueAtTime(target, now + 0.45);
  }

  pauseMusic() {
    if (!this.audioEl) return;
    this.playing = false;
    if (this.ctx && this.musicGain) {
      const now = this.ctx.currentTime;
      this.musicGain.gain.cancelScheduledValues(now);
      this.musicGain.gain.setValueAtTime(0.0001, now);
    }
    this.audioEl.pause();
  }

  stopMusic() {
    this.pauseMusic();
    if (this.audioEl) {
      this.audioEl.currentTime = 0;
    }
  }

  isMusicPlaying(): boolean {
    return this.playing && Boolean(this.audioEl && !this.audioEl.paused);
  }

  getFrequencyBands(bandCount = 5): number[] {
    if (!this.analyser || !this.freqBuffer || !this.isMusicPlaying()) {
      return Array.from({ length: bandCount }, () => 0);
    }
    this.analyser.getByteFrequencyData(this.freqBuffer);
    const totalBins = this.freqBuffer.length;
    const usableBins = Math.max(bandCount, Math.floor(totalBins * 0.75));
    const step = Math.max(1, Math.floor(usableBins / bandCount));
    const bands: number[] = [];
    for (let i = 0; i < bandCount; i++) {
      let sum = 0;
      const start = i * step;
      const end = Math.min(usableBins, start + step);
      for (let j = start; j < end; j++) {
        sum += this.freqBuffer[j];
      }
      const avg = sum / Math.max(1, end - start);
      bands.push(Math.min(1, avg / 210));
    }
    return bands;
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
