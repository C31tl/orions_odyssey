/* ---------------------------------------------------------------------
   02  AUDIO  -  every sound is synthesized with the Web Audio API
   --------------------------------------------------------------------- */
const Sound = {
  ac: null,
  master: null,
  musicGain: null,
  sfxGain: null,
  track: null,
  step: 0,
  nextTime: 0,
  noiseBuf: null,
  unlock() {
    try {
      if (!this.ac) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        this.ac = new AC();
        this.master = this.ac.createGain();
        this.master.gain.value = 0.5;
        this.master.connect(this.ac.destination);
        this.musicGain = this.ac.createGain();
        this.sfxGain = this.ac.createGain();
        this.musicGain.connect(this.master);
        this.sfxGain.connect(this.master);
        this.noiseBuf = this.ac.createBuffer(1, this.ac.sampleRate, this.ac.sampleRate);
        const data = this.noiseBuf.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
        this.applyVolume();
      }
      if (this.ac.state === 'suspended') this.ac.resume();
    } catch (e) {
      this.ac = null;
    }
  },
  applyVolume() {
    if (!this.ac) return;
    this.musicGain.gain.value = Save.settings.music / 10 * 0.45;
    this.sfxGain.gain.value = Save.settings.sfx / 10;
  },
  tone(freq, dur, type, vol, slide, when, dest) {
    const ac = this.ac;
    const t0 = when || ac.currentTime;
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = type || 'square';
    o.frequency.setValueAtTime(freq, t0);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
    o.connect(g);
    g.connect(dest || this.sfxGain);
    o.start(t0);
    o.stop(t0 + dur + 0.02);
  },
  noise(dur, vol, freq, when, dest) {
    const ac = this.ac;
    const t0 = when || ac.currentTime;
    const s = ac.createBufferSource();
    s.buffer = this.noiseBuf;
    const f = ac.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = freq;
    const g = ac.createGain();
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
    s.connect(f);
    f.connect(g);
    g.connect(dest || this.sfxGain);
    s.start(t0);
    s.stop(t0 + dur + 0.02);
  },
  play(name) {
    if (!this.ac || this.ac.state !== 'running') return;
    const t = this.ac.currentTime;
    switch (name) {
      case 'jump': this.tone(260, 0.16, 'square', 0.12, 330); break;
      case 'flap': this.noise(0.14, 0.18, 1400); this.tone(420, 0.1, 'triangle', 0.1, 200); break;
      case 'stomp': this.tone(320, 0.18, 'square', 0.18, -220); this.noise(0.12, 0.2, 900); break;
      case 'coin': this.tone(988, 0.07, 'square', 0.1); this.tone(1319, 0.18, 'square', 0.1, 0, t + 0.07); break;
      case 'star': [659, 831, 988, 1319].forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.16, 0, t + i * 0.08)); break;
      case 'heart': [523, 659, 784].forEach((f, i) => this.tone(f, 0.18, 'triangle', 0.16, 0, t + i * 0.07)); break;
      case 'hurt': this.tone(300, 0.3, 'sawtooth', 0.16, -220); break;
      case 'possess': [330, 415, 523, 659, 831].forEach((f, i) => this.tone(f, 0.25, 'triangle', 0.15, 120, t + i * 0.06)); break;
      case 'release': [659, 523, 392].forEach((f, i) => this.tone(f, 0.16, 'triangle', 0.12, 0, t + i * 0.06)); break;
      case 'shoot': this.tone(720, 0.12, 'square', 0.1, -420); break;
      case 'punch': this.noise(0.18, 0.3, 700); this.tone(140, 0.16, 'square', 0.16, -90); break;
      case 'slash': this.noise(0.20, 0.22, 2600); this.tone(520, 0.16, 'sawtooth', 0.10, -390); this.tone(180, 0.10, 'triangle', 0.08, -80, t + 0.035); break;
      case 'thump': this.noise(0.22, 0.32, 480); this.tone(95, 0.22, 'sine', 0.20, -45); break;
      case 'whoosh': this.noise(0.28, 0.19, 3200); this.tone(260, 0.22, 'triangle', 0.09, 460); break;
      case 'magic': [440, 660, 880].forEach((f, i) => this.tone(f, 0.22, 'sine', 0.09, 240, t + i * 0.045)); break;
      case 'dash': this.noise(0.35, 0.25, 2400); this.tone(200, 0.3, 'sawtooth', 0.08, 500); break;
      case 'roar': this.noise(0.6, 0.35, 500); this.tone(120, 0.55, 'sawtooth', 0.2, -60); break;
      case 'break': this.noise(0.3, 0.35, 1500); break;
      case 'splash': this.noise(0.28, 0.2, 1900); break;
      case 'spring': this.tone(200, 0.28, 'triangle', 0.18, 700); break;
      case 'switch': this.tone(440, 0.1, 'square', 0.12); this.tone(880, 0.2, 'square', 0.12, 0, t + 0.1); break;
      case 'portal': [262, 330, 392, 523, 659, 784].forEach((f, i) => this.tone(f, 0.3, 'sine', 0.14, 80, t + i * 0.07)); break;
      case 'bosshit': this.tone(200, 0.25, 'sawtooth', 0.2, -120); this.noise(0.2, 0.25, 1200); break;
      case 'slam': this.noise(0.45, 0.4, 420); this.tone(90, 0.4, 'square', 0.2, -50); break;
      case 'warn': this.tone(600, 0.16, 'square', 0.1); this.tone(600, 0.16, 'square', 0.1, 0, t + 0.24); break;
      case 'win': [523, 659, 784, 1047, 784, 1047].forEach((f, i) => this.tone(f, 0.28, 'square', 0.13, 0, t + i * 0.13)); break;
      case 'lose': [392, 349, 311, 262, 196].forEach((f, i) => this.tone(f, 0.38, 'triangle', 0.18, 0, t + i * 0.2)); break;
      case 'click': this.tone(660, 0.08, 'square', 0.08, 220); break;
      case 'tick': this.tone(520, 0.04, 'square', 0.05); break;
      case 'deny': this.tone(160, 0.2, 'square', 0.1, -50); break;
      case 'buy': [784, 988, 1175, 1568].forEach((f, i) => this.tone(f, 0.14, 'square', 0.1, 0, t + i * 0.06)); break;
      case 'power': this.tone(330, 0.5, 'triangle', 0.16, 660); break;
      case 'logo': [196, 262, 330, 392, 523].forEach((f, i) => this.tone(f, 0.9, 'triangle', 0.12, 0, t + i * 0.16)); break;
    }
  },

  /* ----- music: a small four-voice step sequencer ----- */
  songs: {
    title: { bpm: 96, root: 57, scale: [0, 2, 3, 5, 7, 8, 10], prog: [0, 5, 3, 4], mel: [0, -1, 2, 4, 7, -1, 4, 2, 3, -1, 5, 7, 4, -1, 2, -1], wave: 'triangle' },
    grass: { bpm: 122, root: 60, scale: [0, 2, 4, 5, 7, 9, 11], prog: [0, 3, 4, 0], mel: [0, 2, 4, -1, 7, 4, 2, -1, 4, 5, 7, -1, 9, 7, 4, 2], wave: 'square' },
    savanna: { bpm: 116, root: 55, scale: [0, 2, 4, 7, 9], prog: [0, 2, 3, 1], mel: [0, -1, 3, 4, 3, -1, 2, 0, 1, -1, 4, 5, 4, 3, 2, -1], wave: 'square' },
    forest: { bpm: 104, root: 52, scale: [0, 2, 3, 5, 7, 9, 10], prog: [0, 3, 6, 4], mel: [4, -1, 2, -1, 0, 2, 3, -1, 5, -1, 4, 2, 3, 2, 0, -1], wave: 'triangle' },
    ice: { bpm: 92, root: 64, scale: [0, 2, 4, 6, 7, 9, 11], prog: [0, 1, 4, 3], mel: [7, -1, -1, 4, 6, -1, 2, -1, 4, -1, 7, 9, 7, -1, 4, -1], wave: 'sine' },
    desert: { bpm: 110, root: 50, scale: [0, 1, 4, 5, 7, 8, 11], prog: [0, 1, 3, 0], mel: [0, 1, 2, 4, 2, 1, 0, -1, 4, 5, 6, 7, 6, 4, 2, -1], wave: 'square' },
    boss: { bpm: 148, root: 45, scale: [0, 2, 3, 5, 7, 8, 11], prog: [0, 5, 3, 4], mel: [0, 0, 7, 0, 6, 0, 5, 4, 0, 0, 7, 0, 8, 7, 6, 4], wave: 'sawtooth' },
    umbra: { bpm: 160, root: 41, scale: [0, 1, 3, 5, 6, 8, 10], prog: [0, 1, 5, 4], mel: [7, 6, 7, 3, 7, 6, 8, 6, 7, 6, 7, 3, 10, 8, 7, 6], wave: 'sawtooth' },
    ending: { bpm: 88, root: 60, scale: [0, 2, 4, 5, 7, 9, 11], prog: [0, 4, 5, 3], mel: [4, -1, 5, 7, 9, -1, 7, -1, 5, -1, 4, 2, 4, -1, -1, -1], wave: 'triangle' }
  },
  music(name) {
    if (this.track === name) return;
    this.track = name;
    this.step = 0;
    this.nextTime = 0;
  },
  note(song, degree, octave) {
    const n = song.scale.length;
    const o = Math.floor(degree / n);
    const semi = song.scale[((degree % n) + n) % n] + 12 * (o + octave);
    return 440 * Math.pow(2, (song.root + semi - 69) / 12);
  },
  tickMusic() {
    if (!this.ac || this.ac.state !== 'running' || !this.track) return;
    const song = this.songs[this.track];
    if (!song) return;
    const now = this.ac.currentTime;
    if (this.nextTime < now) this.nextTime = now + 0.05;
    const dur = 60 / song.bpm / 2;
    while (this.nextTime < now + 0.15) {
      const s = this.step;
      const bar = Math.floor(s / 16) % 4;
      const chord = song.prog[bar];
      const i = s % 16;
      const m = song.mel[i];
      const out = this.musicGain;
      if (m >= 0) this.tone(this.note(song, m + chord, 0), dur * 1.6, song.wave, 0.07, 0, this.nextTime, out);
      if (i % 4 === 0) this.tone(this.note(song, chord, -2), dur * 3.2, 'triangle', 0.16, 0, this.nextTime, out);
      if (i % 2 === 0) this.tone(this.note(song, chord + [0, 2, 4, 2][(i / 2) % 4], -1), dur * 0.9, 'sine', 0.07, 0, this.nextTime, out);
      if (i % 4 === 2) this.noise(0.06, 0.05, 6000, this.nextTime, out);
      this.step++;
      this.nextTime += dur;
    }
  }
};
