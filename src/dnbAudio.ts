// Lightweight Web Audio API Drum & Bass synthesizer (~172 BPM two-step breakbeat)
export class DnBSynth {
  private ctx: AudioContext | null = null;
  private timer: number | null = null;
  private step = 0;

  start() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new AudioCtx();
    this.step = 0;

    // 172 BPM -> 16th note = 60 / 172 / 4 ≈ 87ms
    const stepMs = 87;
    this.timer = window.setInterval(() => {
      this.triggerStep(this.step % 16);
      this.step++;
    }, stepMs);
  }

  stop() {
    if (this.timer !== null) {
      clearInterval(this.timer);
      this.timer = null;
    }
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }

  private triggerStep(s: number) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    // Two-step DnB Kick: 0, 10 (and ghost at 6 sometimes)
    if (s === 0 || s === 10) {
      this.playKick(now);
    }

    // Snappy DnB Snare: 4, 12
    if (s === 4 || s === 12) {
      this.playSnare(now);
    }

    // Crisp 16th-note Hi-Hats
    if (s % 2 === 0 || s === 7 || s === 15) {
      this.playHat(now, s % 2 === 0 ? 0.08 : 0.04);
    }

    // Rolling Sub-Bassline
    if (s === 0 || s === 3 || s === 8 || s === 11) {
      const notes = [55, 55, 65.41, 49]; // A1, A1, C2, G1
      const freq = notes[Math.floor(s / 3) % notes.length];
      this.playSub(now, freq);
    }
  }

  private playKick(t: number) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, t);
    osc.frequency.exponentialRampToValueAtTime(42, t + 0.09);

    gain.gain.setValueAtTime(0.65, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.17);
  }

  private playSnare(t: number) {
    if (!this.ctx) return;
    const bufferSize = this.ctx.sampleRate * 0.12;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(900, t);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.35, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    noise.start(t);
  }

  private playHat(t: number, vol: number) {
    if (!this.ctx) return;
    const bufferSize = this.ctx.sampleRate * 0.03;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(6500, t);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.03);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    noise.start(t);
  }

  private playSub(t: number, freq: number) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, t);

    gain.gain.setValueAtTime(0.28, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.23);
  }
}
