/* ============================================================
   Procedural medieval music — nothing is pre-recorded.
   Lute = Karplus–Strong plucked string, recorder = sine + vibrato + breath,
   bourdon drone = filtered saws, pads for the misty north.
   ============================================================ */
(function () {
  const M = {};
  let ctx = null, master, musicBus, sfxBus, reverb, revSend, droneGain, padGain, ambGain;
  let started = false, muted = false, zone = 'old', resting = false;
  const pluckCache = {};
  let nextBarTime = 0, barIndex = 0, timer = null;
  let phrases = {};

  const ZONES = {
    old: {   // D dorian, warm, a little dance-like (6/8)
      root: 62, scale: [0, 2, 3, 5, 7, 9, 10], bpm: 88, beats: 6,
      prog: [[0, 3, 7], [5, 9, 12], [0, 3, 7], [-2, 2, 5], [0, 3, 7], [5, 9, 12], [3, 7, 10], [-2, 2, 5]],
      drone: [38, 45], lute: 1, flute: .9, pad: 0, density: .7
    },
    fields: { // F lydian, bright and open
      root: 65, scale: [0, 2, 4, 6, 7, 9, 11], bpm: 96, beats: 6,
      prog: [[0, 4, 7], [2, 6, 9], [0, 4, 7], [-5, -1, 2], [0, 4, 7], [2, 6, 9], [-3, 0, 4], [-5, -1, 2]],
      drone: [41, 48], lute: 1, flute: 1, pad: .25, density: .85
    },
    north: { // A aeolian, sparse, misty
      root: 57, scale: [0, 2, 3, 5, 7, 8, 10], bpm: 64, beats: 6,
      prog: [[0, 3, 7], [-4, 0, 3], [-2, 2, 5], [-5, -2, 2], [0, 3, 7], [-4, 0, 3], [3, 7, 10], [-5, -1, 2]],
      drone: [33, 40], lute: .55, flute: .5, pad: 1, density: .35
    }
  };

  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);

  function makeReverb(seconds, decay) {
    const len = ctx.sampleRate * seconds;
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    const c = ctx.createConvolver();
    c.buffer = buf;
    return c;
  }

  // Karplus–Strong plucked string, rendered once per pitch
  function pluckBuffer(midi) {
    if (pluckCache[midi]) return pluckCache[midi];
    const sr = ctx.sampleRate, f = mtof(midi);
    const N = Math.round(sr / f), len = Math.floor(sr * 2.2);
    const buf = ctx.createBuffer(1, len, sr), d = buf.getChannelData(0);
    const line = new Float32Array(N);
    for (let i = 0; i < N; i++) line[i] = (Math.random() * 2 - 1) * (0.6 + 0.4 * Math.sin(i / N * Math.PI));
    let p = 0, prev = 0;
    const damp = 0.996 - Math.max(0, (midi - 60)) * 0.0004;
    for (let i = 0; i < len; i++) {
      const cur = line[p];
      const nxt = line[(p + 1) % N];
      const v = damp * 0.5 * (cur + nxt);
      line[p] = v;
      d[i] = cur * 0.9 + prev * 0.1;
      prev = cur;
      p = (p + 1) % N;
    }
    pluckCache[midi] = buf;
    return buf;
  }

  function lute(midi, t, vol) {
    const s = ctx.createBufferSource();
    s.buffer = pluckBuffer(midi);
    const g = ctx.createGain();
    g.gain.value = vol;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 2600;
    s.connect(lp); lp.connect(g); g.connect(musicBus); g.connect(revSend);
    s.start(t);
    s.stop(t + 2.2);
  }

  function flute(midi, t, dur, vol) {
    const o = ctx.createOscillator(), o2 = ctx.createOscillator();
    o.type = 'sine'; o2.type = 'triangle';
    o.frequency.value = mtof(midi); o2.frequency.value = mtof(midi) * 2;
    const vib = ctx.createOscillator(), vg = ctx.createGain();
    vib.frequency.value = 5.2; vg.gain.value = mtof(midi) * 0.006;
    vib.connect(vg); vg.connect(o.frequency); vg.connect(o2.frequency);
    const g = ctx.createGain(), g2 = ctx.createGain();
    g2.gain.value = 0.08;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.07);
    g.gain.setValueAtTime(vol * 0.85, t + Math.max(0.08, dur - 0.12));
    g.gain.linearRampToValueAtTime(0, t + dur + 0.08);
    o.connect(g); o2.connect(g2); g2.connect(g);
    g.connect(musicBus); g.connect(revSend);
    // breath
    const n = noiseSrc(dur + 0.1);
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = mtof(midi) * 2; bp.Q.value = 2;
    const ng = ctx.createGain(); ng.gain.setValueAtTime(vol * 0.12, t); ng.gain.linearRampToValueAtTime(0, t + dur);
    n.connect(bp); bp.connect(ng); ng.connect(musicBus);
    [o, o2, vib].forEach(x => { x.start(t); x.stop(t + dur + 0.1); });
    n.start(t); n.stop(t + dur + 0.1);
  }

  let noiseBuf = null;
  function noiseSrc() {
    if (!noiseBuf) {
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const s = ctx.createBufferSource();
    s.buffer = noiseBuf; s.loop = true;
    return s;
  }

  // continuous layers: drone & pad & ambience
  let droneOsc = [], padOsc = [];
  function buildLayers() {
    droneGain = ctx.createGain(); droneGain.gain.value = 0;
    const dlp = ctx.createBiquadFilter(); dlp.type = 'lowpass'; dlp.frequency.value = 520; dlp.Q.value = 0.7;
    droneGain.connect(dlp); dlp.connect(musicBus); dlp.connect(revSend);
    for (let i = 0; i < 4; i++) {
      const o = ctx.createOscillator(); o.type = 'sawtooth';
      o.detune.value = (i % 2 ? 6 : -6);
      const g = ctx.createGain(); g.gain.value = 0.035;
      o.connect(g); g.connect(droneGain); o.start();
      droneOsc.push(o);
    }
    padGain = ctx.createGain(); padGain.gain.value = 0;
    const plp = ctx.createBiquadFilter(); plp.type = 'lowpass'; plp.frequency.value = 900;
    padGain.connect(plp); plp.connect(musicBus); plp.connect(revSend);
    for (let i = 0; i < 6; i++) {
      const o = ctx.createOscillator(); o.type = 'triangle';
      o.detune.value = (i - 2.5) * 5;
      const g = ctx.createGain(); g.gain.value = 0.03;
      o.connect(g); g.connect(padGain); o.start();
      padOsc.push(o);
    }
    // wind for the north
    ambGain = ctx.createGain(); ambGain.gain.value = 0;
    const w = noiseSrc(); const wf = ctx.createBiquadFilter(); wf.type = 'bandpass'; wf.frequency.value = 500; wf.Q.value = 0.6;
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.08; const lg = ctx.createGain(); lg.gain.value = 300;
    lfo.connect(lg); lg.connect(wf.frequency); lfo.start();
    w.connect(wf); wf.connect(ambGain); ambGain.connect(master); w.start();
  }

  function setLayerPitches(t) {
    const Z = ZONES[zone];
    droneOsc.forEach((o, i) => o.frequency.setTargetAtTime(mtof(Z.drone[i % 2]), t, 0.5));
  }

  function setPadChord(chord, t) {
    const Z = ZONES[zone];
    padOsc.forEach((o, i) => o.frequency.setTargetAtTime(mtof(Z.root - 12 + chord[i % 3] + (i >= 3 ? 12 : 0)), t, 0.6));
  }

  // ------------------------------------------------ melody generator
  function rand(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

  function makePhrases(z) {
    const Z = ZONES[z];
    const r = rand(z.length * 7919 + 13);
    const out = [];
    for (let k = 0; k < 4; k++) {
      const notes = [];
      let deg = Math.floor(r() * 3) + 2;
      for (let bar = 0; bar < 2; bar++) {
        let beat = 0;
        while (beat < Z.beats) {
          const durs = Z.beats === 6 ? [1, 2, 1, 3, 1, 2] : [1, 2];
          let d = durs[Math.floor(r() * durs.length)];
          if (beat + d > Z.beats) d = Z.beats - beat;
          const rest = r() < (1 - Z.density) * 0.6;
          deg += [-2, -1, -1, 0, 1, 1, 2, 3, -3][Math.floor(r() * 9)];
          deg = Math.max(0, Math.min(11, deg));
          notes.push({ bar, beat, d, deg: rest ? null : deg });
          beat += d;
        }
      }
      out.push(notes);
    }
    return out;
  }

  function degToMidi(Z, deg) {
    const oct = Math.floor(deg / 7);
    return Z.root + Z.scale[deg % 7] + 12 * oct;
  }

  function scheduleBar(t) {
    const Z = ZONES[zone];
    const spb = 60 / Z.bpm / 2;          // eighth-note grid
    const barDur = spb * Z.beats;
    const chord = Z.prog[barIndex % Z.prog.length];
    setPadChord(chord, t);
    // lute arpeggio: root, fifth, third... 6/8 pattern
    const pat = resting ? [0, null, 1, null, 2, null] : [0, 2, 1, 2, 0, 1];
    pat.forEach((idx, i) => {
      if (idx === null) return;
      if (zone === 'north' && i % 2 === 1 && !resting) return;
      const m = Z.root - 12 + chord[idx] + (i === 0 ? 0 : 12) - (i === 0 ? 12 : 0);
      lute(m, t + i * spb + Math.random() * 0.012, (i === 0 ? 0.32 : 0.2) * Z.lute * (resting ? .8 : 1));
    });
    // melody — AABA over 8 bars, phrase = 2 bars
    if (!resting) {
      const section = Math.floor(barIndex / 2) % 4;
      const ph = phrases[zone][[0, 0, 1, 0][section] + (Math.floor(barIndex / 8) % 2) * 2];
      const half = barIndex % 2;
      ph.filter(n => n.bar === half && n.deg !== null).forEach(n => {
        let midi = degToMidi(Z, n.deg);
        // pull strong beats toward chord tones
        if (n.beat === 0 || n.beat === 3) {
          const tones = chord.map(c => Z.root + c + 12).concat(chord.map(c => Z.root + c + 24));
          midi = tones.reduce((a, b) => Math.abs(b - midi) < Math.abs(a - midi) ? b : a);
        }
        const useLute = (barIndex % 16) >= 12 || Z.flute < .6 && Math.random() < .5;
        if (useLute) lute(midi, t + n.beat * spb, 0.22);
        else flute(midi, t + n.beat * spb, n.d * spb * 0.95, 0.11 * Z.flute);
      });
    }
    // birds in daylight zones
    if (zone !== 'north' && Math.random() < 0.35 && !resting) bird(t + Math.random() * barDur);
    barIndex++;
    return barDur;
  }

  function bird(t) {
    const o = ctx.createOscillator(); o.type = 'sine';
    const g = ctx.createGain(); g.gain.value = 0;
    const base = 2400 + Math.random() * 1600;
    const n = 2 + Math.floor(Math.random() * 3);
    for (let i = 0; i < n; i++) {
      const tt = t + i * 0.11;
      o.frequency.setValueAtTime(base, tt);
      o.frequency.exponentialRampToValueAtTime(base * (1.3 + Math.random() * .4), tt + 0.06);
      g.gain.setValueAtTime(0, tt); g.gain.linearRampToValueAtTime(0.025, tt + 0.01); g.gain.linearRampToValueAtTime(0, tt + 0.08);
    }
    o.connect(g); g.connect(master); o.start(t); o.stop(t + n * 0.12 + .1);
  }

  function tick() {
    if (!ctx) return;
    while (nextBarTime < ctx.currentTime + 0.35) {
      nextBarTime += scheduleBar(nextBarTime);
    }
  }

  function applyZoneMix(t) {
    const Z = ZONES[zone];
    droneGain.gain.setTargetAtTime(resting ? 0 : (zone === 'north' ? 0.0 : 0.55), t, 1.2);
    padGain.gain.setTargetAtTime(resting ? 0.5 : Z.pad, t, 1.5);
    ambGain.gain.setTargetAtTime(zone === 'north' ? 0.05 : 0.0, t, 2);
    revSend.gain.setTargetAtTime(zone === 'north' || resting ? 0.75 : 0.35, t, 1);
    setLayerPitches(t);
  }

  M.start = function () {
    if (started) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    const comp = ctx.createDynamicsCompressor();
    master.connect(comp); comp.connect(ctx.destination);
    musicBus = ctx.createGain(); musicBus.gain.value = 0.9; musicBus.connect(master);
    sfxBus = ctx.createGain(); sfxBus.gain.value = 0.6; sfxBus.connect(master);
    reverb = makeReverb(3.2, 2.6);
    revSend = ctx.createGain(); revSend.gain.value = 0.35;
    revSend.connect(reverb); reverb.connect(master);
    try { muted = localStorage.getItem('hz_muted') === '1'; } catch (e) { }
    master.gain.value = 0;
    master.gain.setTargetAtTime(muted ? 0 : 0.8, ctx.currentTime, 1.5);
    buildLayers();
    Object.keys(ZONES).forEach(z => phrases[z] = makePhrases(z));
    nextBarTime = ctx.currentTime + 0.2;
    applyZoneMix(ctx.currentTime);
    timer = setInterval(tick, 60);
    started = true;
    document.addEventListener('visibilitychange', () => {
      if (!ctx) return;
      if (document.hidden) ctx.suspend(); else ctx.resume();
    });
  };

  M.setZone = function (z) {
    if (z === zone || !ZONES[z]) return;
    zone = z;
    barIndex = 0;
    if (ctx) applyZoneMix(ctx.currentTime);
  };

  M.setResting = function (on) {
    resting = on;
    if (ctx) applyZoneMix(ctx.currentTime);
  };

  M.toggleMute = function () {
    muted = !muted;
    try { localStorage.setItem('hz_muted', muted ? '1' : '0'); } catch (e) { }
    if (ctx) master.gain.setTargetAtTime(muted ? 0 : 0.8, ctx.currentTime, 0.2);
    return muted;
  };
  M.isMuted = () => muted;

  // ---------------------------------------------- sound effects
  M.blip = function (pitch) {
    if (!ctx || muted) return;
    const t = ctx.currentTime;
    const o = ctx.createOscillator(); o.type = 'square';
    o.frequency.value = pitch * (0.96 + Math.random() * 0.08);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.025, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1800;
    o.connect(lp); lp.connect(g); g.connect(sfxBus); o.start(t); o.stop(t + 0.06);
  };

  M.chime = function (up = true) {
    if (!ctx || muted) return;
    const t = ctx.currentTime;
    const Z = ZONES[zone];
    [0, 4, 7, 12].forEach((s, i) => {
      const m = Z.root + 12 + (up ? s : 12 - s);
      const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = mtof(m);
      const g = ctx.createGain(); const tt = t + i * 0.06;
      g.gain.setValueAtTime(0, tt); g.gain.linearRampToValueAtTime(0.05, tt + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, tt + 0.6);
      o.connect(g); g.connect(sfxBus); g.connect(revSend); o.start(tt); o.stop(tt + 0.7);
    });
  };

  M.rattle = function () {
    if (!ctx || muted) return;
    const t = ctx.currentTime;
    for (let i = 0; i < 5; i++) {
      const s = noiseSrc(); const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2600 + i * 300; bp.Q.value = 8;
      const g = ctx.createGain(); const tt = t + i * 0.07;
      g.gain.setValueAtTime(0.0, tt); g.gain.linearRampToValueAtTime(0.12, tt + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, tt + 0.08);
      s.connect(bp); bp.connect(g); g.connect(sfxBus); s.start(tt); s.stop(tt + 0.1);
    }
  };

  M.step = function () {
    if (!ctx || muted) return;
    const t = ctx.currentTime;
    const s = noiseSrc(); const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = zone === 'old' ? 900 : 500;
    const g = ctx.createGain(); g.gain.setValueAtTime(0.03, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
    s.connect(lp); lp.connect(g); g.connect(sfxBus); s.start(t); s.stop(t + 0.08);
  };

  window.Music = M;
})();
