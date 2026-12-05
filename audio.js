/* =========================================================
   audio.js — процедурный звук
   V6 мотор, шины, радио, краш, гимны, пит-стоп, Safety Car
   Всё через Web Audio API, без внешних файлов
   ========================================================= */

const Audio = {
  ctx: null,
  enabled: true,
  _started: false,
  _masterGain: null,
  _anthemNodes: [],
  _engine: null,
  _engineGain: null,
  _tyre: null,
  _tyreGain: null,
  _scActive: false,
  _scOsc: null,

  /* ---------- Инициализация ---------- */
  init() {
    if (this._started) return;
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this._masterGain = this.ctx.createGain();
      this._masterGain.gain.value = 0.9;
      this._masterGain.connect(this.ctx.destination);

      /* --- V6 мотор: 2 осциллятора + фильтр --- */
      const eng1 = this.ctx.createOscillator(); eng1.type = 'sawtooth'; eng1.frequency.value = 80;
      const eng2 = this.ctx.createOscillator(); eng2.type = 'square';   eng2.frequency.value = 160;
      const engFilter = this.ctx.createBiquadFilter();
      engFilter.type = 'lowpass'; engFilter.frequency.value = 800; engFilter.Q.value = 2;
      const engGain = this.ctx.createGain(); engGain.gain.value = 0;
      eng1.connect(engFilter); eng2.connect(engFilter);
      engFilter.connect(engGain); engGain.connect(this._masterGain);
      eng1.start(); eng2.start();
      this._engine = { osc1: eng1, osc2: eng2, filter: engFilter };
      this._engineGain = engGain;

      /* --- Шины: белый шум через bandpass --- */
      const bufferSize = 2 * this.ctx.sampleRate;
      const buf = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
      const noise = this.ctx.createBufferSource(); noise.buffer = buf; noise.loop = true;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass'; bp.frequency.value = 3000; bp.Q.value = 1.5;
      const tGain = this.ctx.createGain(); tGain.gain.value = 0;
      noise.connect(bp); bp.connect(tGain); tGain.connect(this._masterGain); noise.start();
      this._tyre = { noise, filter: bp }; this._tyreGain = tGain;

      this._started = true;
    } catch (e) {
      console.warn('Audio init failed', e);
      this.enabled = false;
    }
  },

  resume() {
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  },

  /* ---------- Обновление мотора и шин ---------- */
  update(speedRatio, throttle, tyreSlip, isPlayerCar) {
    if (!this.enabled || !this._started) return;
    const now = this.ctx.currentTime;
    const baseFreq = 70 + speedRatio * 220;
    this._engine.osc1.frequency.setTargetAtTime(baseFreq, now, 0.05);
    this._engine.osc2.frequency.setTargetAtTime(baseFreq * 2, now, 0.05);
    this._engine.filter.frequency.setTargetAtTime(
      600 + speedRatio * 1400 + throttle * 400, now, 0.05
    );
    this._engineGain.gain.setTargetAtTime(
      isPlayerCar ? 0.04 + throttle * 0.03 : 0.01, now, 0.05
    );
    this._tyreGain.gain.setTargetAtTime(
      tyreSlip > 0.3 ? (tyreSlip - 0.3) * 0.15 : 0, now, 0.02
    );
    this._tyre.filter.frequency.setTargetAtTime(
      2500 + tyreSlip * 2000, now, 0.02
    );
  },

  /* ---------- Радио-бип инженера ---------- */
  radioBeep() {
    if (!this.enabled || !this._started) return;
    const now = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'sine'; o.frequency.value = 1000;
    g.gain.setValueAtTime(0.15, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    o.connect(g); g.connect(this._masterGain);
    o.start(now); o.stop(now + 0.16);
    // Второй бип через 0.2 сек
    setTimeout(() => {
      if (!this._started) return;
      const now2 = this.ctx.currentTime;
      const o2 = this.ctx.createOscillator();
      const g2 = this.ctx.createGain();
      o2.type = 'sine'; o2.frequency.value = 1300;
      g2.gain.setValueAtTime(0.12, now2);
      g2.gain.exponentialRampToValueAtTime(0.001, now2 + 0.12);
      o2.connect(g2); g2.connect(this._masterGain);
      o2.start(now2); o2.stop(now2 + 0.13);
    }, 200);
  },

  /* ---------- Удар / краш ---------- */
  crash() {
    if (!this.enabled || !this._started) return;
    const now = this.ctx.currentTime;
    // Низкий бум
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'square';
    o.frequency.setValueAtTime(120, now);
    o.frequency.exponentialRampToValueAtTime(35, now + 0.5);
    g.gain.setValueAtTime(0.25, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
    o.connect(g); g.connect(this._masterGain);
    o.start(now); o.stop(now + 0.6);

    // Шумовой хруст
    const bufSize = this.ctx.sampleRate * 0.4;
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / bufSize);
    const src = this.ctx.createBufferSource(); src.buffer = buf;
    const bf = this.ctx.createBiquadFilter(); bf.type = 'lowpass'; bf.frequency.value = 1500;
    const bg = this.ctx.createGain(); bg.gain.setValueAtTime(0.3, now);
    bg.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
    src.connect(bf); bf.connect(bg); bg.connect(this._masterGain);
    src.start(now);
  },

  /* ---------- Пит-стоп: гайковёрт ---------- */
  pitStop() {
    if (!this.enabled || !this._started) return;
    const now = this.ctx.currentTime;
    // Быстрая пульсация (гайковёрт)
    for (let i = 0; i < 6; i++) {
      const t = now + i * 0.12;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'square'; o.frequency.value = 200 + (i % 2) * 80;
      g.gain.setValueAtTime(0.08, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
      o.connect(g); g.connect(this._masterGain);
      o.start(t); o.stop(t + 0.1);
    }
  },

  /* ---------- Safety Car: сирена ---------- */
  safetyCarOn() {
    if (!this.enabled || !this._started || this._scActive) return;
    this._scActive = true;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'sine';
    o.frequency.value = 600;
    // Модуляция "у-у-у"
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.frequency.value = 2.5;
    lfoGain.gain.value = 300;
    lfo.connect(lfoGain); lfoGain.connect(o.frequency);
    g.gain.value = 0.06;
    o.connect(g); g.connect(this._masterGain);
    o.start(); lfo.start();
    this._scOsc = { o, lfo };
  },
  safetyCarOff() {
    if (!this._scActive || !this._scOsc) return;
    try { this._scOsc.o.stop(); this._scOsc.lfo.stop(); } catch (e) {}
    this._scActive = false;
    this._scOsc = null;
  },

  /* ---------- Фанфары победы ---------- */
  victoryFanfare() {
    if (!this.enabled || !this._started) return;
    const now = this.ctx.currentTime;
    const notes = [
      { f: 523.25, t: 0.0,  d: 0.18 }, // C5
      { f: 659.25, t: 0.2,  d: 0.18 }, // E5
      { f: 783.99, t: 0.4,  d: 0.18 }, // G5
      { f: 1046.5, t: 0.6,  d: 0.5  }  // C6
    ];
    for (const n of notes) {
      const o = this.ctx.createOscillator();
      const o2 = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'triangle'; o2.type = 'sine';
      o.frequency.value = n.f; o2.frequency.value = n.f * 2;
      const start = now + n.t;
      g.gain.setValueAtTime(0.0001, start);
      g.gain.exponentialRampToValueAtTime(0.2, start + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, start + n.d);
      o.connect(g); o2.connect(g); g.connect(this._masterGain);
      o.start(start); o2.start(start);
      o.stop(start + n.d); o2.stop(start + n.d);
    }
  },

  /* =========================================================
     ГИМНЫ СТРАН (без mp3)
     Формат: [MIDI-нота, длительность в долях]
     ========================================================= */
  _anthemLibrary: {
    /* Россия — Патриотическая песня (фрагмент) */
    ru: [[62,0.5],[64,0.5],[65,0.5],[67,1],[65,0.5],[64,0.5],[62,0.5],[60,1],
         [62,0.5],[64,0.5],[65,0.5],[64,1.5]],
    /* Великобритания — God Save the King */
    gb: [[67,0.5],[67,0.5],[67,0.5],[69,0.5],[71,1],[67,0.5],[71,0.5],[74,1.5],
         [72,0.5],[71,0.5],[69,0.5],[67,1.5]],
    /* Италия — Fratelli d'Italia */
    it: [[64,0.5],[64,0.5],[67,0.5],[67,0.5],[69,0.5],[71,0.5],[72,1.5],
         [71,0.5],[69,0.5],[67,1.5],[64,1]],
    /* Нидерланды — Wilhelmus */
    nl: [[67,0.5],[67,0.5],[69,0.5],[71,0.5],[72,1],[71,0.5],[69,0.5],[67,1.5],
         [64,0.5],[65,0.5],[67,0.5],[69,1.5]],
    /* Германия — Deutschlandlied */
    de: [[62,0.5],[62,0.5],[65,0.5],[65,0.5],[67,0.5],[69,0.5],[70,1.5],
         [69,0.5],[67,0.5],[65,1.5],[62,1]],
    /* Испания — Marcha Real */
    es: [[62,0.5],[62,0.5],[62,0.5],[65,0.5],[69,0.5],[69,0.5],[67,0.5],[65,0.5],
         [62,1.5],[60,1]],
    /* Франция — La Marseillaise */
    fr: [[67,0.5],[67,0.5],[67,0.5],[69,0.5],[71,0.5],[67,0.5],[69,1],[71,1.5],
         [72,0.5],[71,0.5],[69,0.5],[67,1.5]],
    /* Монако — Hymne Monégasque */
    mc: [[60,0.5],[62,0.5],[64,0.5],[65,0.5],[67,0.5],[69,0.5],[71,1],[72,1.5],
         [71,0.5],[69,0.5],[67,1]],
    /* Бразилия — Hino Nacional */
    br: [[62,0.5],[64,0.5],[65,0.5],[67,0.5],[69,0.5],[67,0.5],[65,0.5],[62,1.5],
         [64,0.5],[65,0.5],[67,0.5],[69,1.5]],
    /* США — The Star-Spangled Banner */
    us: [[60,0.5],[64,0.5],[67,1],[64,0.5],[67,0.5],[72,1.5],
         [71,0.5],[69,0.5],[67,0.5],[64,1.5]]
  },

  /* Универсальный торжественный фанфар для остальных стран */
  _anthemUniversal: [
    [60,0.5],[64,0.5],[67,0.5],[72,1],
    [67,0.5],[72,1.5],
    [76,0.5],[74,0.5],[72,1.5]
  ],

  _midiToFreq(m) { return 440 * Math.pow(2, (m - 69) / 12); },

  /* ---------- Проиграть гимн страны ---------- */
  playAnthem(countryCode) {
    if (!this.enabled) return;
    if (!this._started) this.init();
    if (!this.ctx) return;
    this.stopAnthem();

    const seq = this._anthemLibrary[countryCode] || this._anthemUniversal;
    const bpm = 96;
    const beat = 60 / bpm;
    let t = this.ctx.currentTime + 0.15;

    for (const [note, dur] of seq) {
      if (note != null) {
        // Мягкий тембр: triangle + sine (октава выше)
        const osc1 = this.ctx.createOscillator(); osc1.type = 'triangle';
        const osc2 = this.ctx.createOscillator(); osc2.type = 'sine';
        const f = this._midiToFreq(note);
        osc1.frequency.value = f;
        osc2.frequency.value = f * 2;

        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.16, t + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur * beat * 0.95);

        osc1.connect(g); osc2.connect(g);
        g.connect(this._masterGain);
        osc1.start(t); osc2.start(t);
        osc1.stop(t + dur * beat);
        osc2.stop(t + dur * beat);

        this._anthemNodes.push(osc1, osc2);
      }
      t += dur * beat;
    }
  },

  stopAnthem() {
    for (const n of this._anthemNodes) {
      try { n.stop(); } catch (e) {}
    }
    this._anthemNodes = [];
  },

  /* ---------- Управление ---------- */
  setEnabled(v) {
    this.enabled = v;
    if (this._masterGain) {
      this._masterGain.gain.setTargetAtTime(v ? 0.9 : 0, this.ctx.currentTime, 0.1);
    }
    if (!v) {
      this.stopAnthem();
      this.safetyCarOff();
    }
  },

  setVolume(v) {
    if (this._masterGain) {
      this._masterGain.gain.setTargetAtTime(clamp(v, 0, 1), this.ctx.currentTime, 0.05);
    }
  }
};

/* Автозапуск AudioContext по первому клику/клавише */
document.addEventListener('click', () => Audio.init(), { once: true });
document.addEventListener('keydown', () => Audio.init(), { once: true });
