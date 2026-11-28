// Procedural Web Audio API Fantasy Sound Engine
// Never autoplays prior to explicit user interaction.

class MagicalSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private bgAudio: HTMLAudioElement | null = null;
  private bgPrimed = false;
  private noiseBuffer: AudioBuffer | null = null;
  private enabled = false;
  private listeners: Set<(enabled: boolean) => void> = new Set();

  public isEnabled(): boolean {
    return this.enabled;
  }

  public subscribe(fn: (enabled: boolean) => void): () => void {
    this.listeners.add(fn);
    fn(this.enabled);
    return () => this.listeners.delete(fn);
  }

  private notify() {
    this.listeners.forEach((fn) => fn(this.enabled));
  }

  private ensureBgAudio(): HTMLAudioElement | null {
    if (typeof window === 'undefined') return null;
    if (!this.bgAudio) {
      const audio = new Audio('/audio/background-music.mp3');
      audio.loop = true;
      audio.preload = 'auto';
      audio.volume = 0.72;
      audio.addEventListener('play', () => {
        if (!audio.muted && !this.enabled) {
          this.enabled = true;
          this.notify();
        }
      });
      audio.addEventListener('pause', () => {
        if (!audio.muted && this.enabled) {
          this.enabled = false;
          this.notify();
        }
      });
      this.bgAudio = audio;
    }
    return this.bgAudio;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.72;
      this.masterGain.connect(this.ctx.destination);
      this.noiseBuffer = this.createNoiseBuffer(this.ctx);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private createNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.96300 * b1 + white * 0.2965164;
      b2 = 0.57000 * b2 + white * 1.0526913;
      data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.14;
    }
    return buffer;
  }

  // Unlock the background audio element synchronously inside the intro tap gesture (for iOS/Safari)
  public primeBackgroundMusic() {
    const audio = this.ensureBgAudio();
    if (!audio || this.bgPrimed || this.enabled) return;
    this.bgPrimed = true;
    audio.muted = true;
    audio
      .play()
      .then(() => {
        if (!this.enabled) {
          audio.pause();
          audio.currentTime = 0;
        }
        audio.muted = false;
      })
      .catch(() => {
        audio.muted = false;
        this.bgPrimed = false;
      });
  }

  public startBackgroundMusic() {
    this.enable(false, true);
  }

  public playMusic() {
    this.enable(false, false);
  }

  public pauseMusic() {
    this.disable();
  }

  public enable(playWarmChime = false, restart = false) {
    this.ensureContext();
    const audio = this.ensureBgAudio();
    this.enabled = true;
    if (audio) {
      audio.muted = false;
      if (restart) {
        audio.currentTime = 0;
      }
      audio.play().catch(() => {
        // Autoplay blocked by browser policy; keep button in paused state for one-tap start
        this.enabled = false;
        this.notify();
      });
    }
    if (playWarmChime) {
      this.playChimes();
    }
    this.notify();
  }

  public disable() {
    this.enabled = false;
    if (this.bgAudio) {
      this.bgAudio.pause();
    }
    this.notify();
  }

  public toggle(): boolean {
    if (this.enabled) {
      this.disable();
    } else {
      this.enable(false, false);
    }
    return this.enabled;
  }

  // Keep audio muted unless toggled on via music button or started after intro video
  public activateFromInteraction() {
    if (this.enabled) {
      this.ensureContext();
    }
  }

  // 1. Expecto Patronum Wand Spell Burst
  public playWandSpell() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    // Shimmering rising arpeggio
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98, 2093.0];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.075);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.02, now + i * 0.075 + 1.4);

      gain.gain.setValueAtTime(0.0001, now + i * 0.075);
      gain.gain.exponentialRampToValueAtTime(0.14, now + i * 0.075 + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.075 + 1.9);

      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(now + i * 0.075);
      osc.stop(now + i * 0.075 + 2.0);
    });

    // Ethereal Patronus wind burst
    if (this.noiseBuffer) {
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.value = 2.5;
      filter.frequency.setValueAtTime(320, now);
      filter.frequency.exponentialRampToValueAtTime(2400, now + 0.65);
      filter.frequency.exponentialRampToValueAtTime(600, now + 2.2);

      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.001, now);
      nGain.gain.exponentialRampToValueAtTime(0.45, now + 0.35);
      nGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);

      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(this.masterGain);
      noise.start(now);
      noise.stop(now + 2.5);
    }
  }

  // 2. Magical Transition Whoosh
  public playWhoosh() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.noiseBuffer) return;
    const now = ctx.currentTime;

    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 1.6;
    filter.frequency.setValueAtTime(240, now);
    filter.frequency.exponentialRampToValueAtTime(1400, now + 0.35);
    filter.frequency.exponentialRampToValueAtTime(200, now + 0.9);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.32, now + 0.25);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.95);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(now);
    noise.stop(now + 1.0);
  }

  // 3. Owl Hooting ("Hoo... Hoo-Hooo")
  public playOwlHoot() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    const hoots = [
      { start: 0, dur: 0.32, f1: 420, f2: 365 },
      { start: 0.45, dur: 0.18, f1: 440, f2: 410 },
      { start: 0.68, dur: 0.45, f1: 430, f2: 340 },
    ];

    hoots.forEach((h) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(h.f1, now + h.start);
      osc.frequency.exponentialRampToValueAtTime(h.f2, now + h.start + h.dur);

      gain.gain.setValueAtTime(0.0001, now + h.start);
      gain.gain.exponentialRampToValueAtTime(0.18, now + h.start + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + h.start + h.dur);

      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(now + h.start);
      osc.stop(now + h.start + h.dur + 0.05);
    });
  }

  // 4. Owl Wing Flap
  public playWingFlap() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.noiseBuffer) return;
    const now = ctx.currentTime;

    [0, 0.28, 0.56].forEach((offset) => {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer!;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(480, now + offset);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.24, now + offset + 0.07);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.22);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain!);
      src.start(now + offset);
      src.stop(now + offset + 0.24);
    });
  }

  // 5. Broomstick Flying By
  public playBroomFly() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.noiseBuffer) return;
    const now = ctx.currentTime;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 3.2;
    filter.frequency.setValueAtTime(180, now);
    filter.frequency.exponentialRampToValueAtTime(1600, now + 0.45);
    filter.frequency.exponentialRampToValueAtTime(220, now + 1.15);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.28, now + 0.42);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start(now);
    src.stop(now + 1.25);

    this.playChimes();
  }

  // 6. Magical Celesta Chimes
  public playChimes() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    const notes = [880, 1046.5, 1318.51, 1567.98];
    notes.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = f;

      gain.gain.setValueAtTime(0.0001, now + idx * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.09, now + idx * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.08 + 0.9);

      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.95);
    });
  }

  // 7. Parchment Unfolding
  public playParchmentUnfold() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.noiseBuffer) return;
    const now = ctx.currentTime;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 1800;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.16, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start(now);
    src.stop(now + 0.5);
  }

  // 8. Wax Seal Press
  public playWaxSeal() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.22);

    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.3);

    setTimeout(() => this.playChimes(), 180);
  }

  // 9. Subtle Quill Writing Scratch
  public playQuillScratch() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.noiseBuffer) return;
    const now = ctx.currentTime;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 3200;
    filter.Q.value = 4;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.06, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start(now);
    src.stop(now + 0.09);
  }

  // 10. Interactive Ghost Horror Sting (~1.55s, plays directly on user click)
  public playGhostHorror() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    // Sub-bass dread impact
    const subOsc = ctx.createOscillator();
    const subGain = ctx.createGain();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(96, now);
    subOsc.frequency.exponentialRampToValueAtTime(28, now + 0.95);
    subGain.gain.setValueAtTime(0.001, now);
    subGain.gain.exponentialRampToValueAtTime(0.42, now + 0.05);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);
    subOsc.connect(subGain);
    subGain.connect(this.masterGain);
    subOsc.start(now);
    subOsc.stop(now + 1.25);

    // Dissonant spectral wail
    const wailFilter = ctx.createBiquadFilter();
    wailFilter.type = 'lowpass';
    wailFilter.frequency.setValueAtTime(980, now);
    wailFilter.frequency.exponentialRampToValueAtTime(340, now + 1.5);
    wailFilter.connect(this.masterGain);

    [
      { f1: 185, f2: 124 },
      { f1: 261.63, f2: 174.61 },
    ].forEach((pair, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i === 0 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(pair.f1, now);
      osc.frequency.exponentialRampToValueAtTime(pair.f2, now + 1.45);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.09, now + 0.14);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.5);
      osc.connect(gain);
      gain.connect(wailFilter);
      osc.start(now);
      osc.stop(now + 1.55);
    });

    // Chilling Dementor-like icy breath sweep
    if (this.noiseBuffer) {
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.value = 3.2;
      bp.frequency.setValueAtTime(420, now);
      bp.frequency.exponentialRampToValueAtTime(2300, now + 0.42);
      bp.frequency.exponentialRampToValueAtTime(340, now + 1.5);

      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.001, now);
      nGain.gain.exponentialRampToValueAtTime(0.36, now + 0.18);
      nGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.52);

      noise.connect(bp);
      bp.connect(nGain);
      nGain.connect(this.masterGain);
      noise.start(now);
      noise.stop(now + 1.55);
    }
  }

  // 11. Sorting Hat Spoken "Thank You" (plays directly on RSVP send)
  public speakThankYou() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      const synth = window.speechSynthesis;
      synth.cancel();

      const utterance = new SpeechSynthesisUtterance('Thank you');
      utterance.lang = 'en-GB';
      utterance.pitch = 0.78;
      utterance.rate = 0.88;
      utterance.volume = 0.95;

      const voices = synth.getVoices();
      if (voices.length > 0) {
        const preferred =
          voices.find(
            (v) =>
              v.lang.toLowerCase().startsWith('en-gb') &&
              /daniel|arthur|oliver|george|male|ryan|google uk english male/i.test(v.name)
          ) ??
          voices.find((v) => v.lang.toLowerCase().startsWith('en-gb')) ??
          voices.find((v) => v.lang.toLowerCase().startsWith('en'));
        if (preferred) {
          utterance.voice = preferred;
        }
      }

      synth.speak(utterance);
    } catch {
      // Ignore if SpeechSynthesis is blocked or unavailable
    }
  }
}

export const soundEngine = new MagicalSoundEngine();
