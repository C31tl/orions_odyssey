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
        this.master.gain.value = 0.8;
        const limit = this.ac.createDynamicsCompressor();           // keeps busy moments from crackling
        limit.threshold.value = -10; limit.ratio.value = 6; limit.attack.value = .003; limit.release.value = .2;
        this.master.connect(limit); limit.connect(this.ac.destination);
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
  }
};
