/* THE THINKERS SHOW — synthesized default sounds (no external files needed).
   Every sound is rendered once in JavaScript into a Float32Array at SR Hz. */
const DSP = (() => {
  const SR = 32000;
  const TAU = Math.PI * 2;
  let seed = 12345;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const nz = () => rnd() * 2 - 1;
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
  const N = { C3: 48, D3: 50, E3: 52, F3: 53, G3: 55, A3: 57, Bb3: 58, B3: 59, C4: 60, D4: 62, E4: 64, F4: 65, G4: 67, A4: 69, Ab3: 56, B4: 71, C5: 72, D5: 74, E5: 76, F5: 77, G5: 79, A5: 81, C6: 84, Eb5: 75, E6: 88, G6: 91, C7: 96 };

  function mk(sec) { return { d: new Float32Array(Math.ceil(sec * SR)), loop: false }; }
  function put(b, i, v) { const n = b.d.length; if (b.loop) b.d[((i % n) + n) % n] += v; else if (i >= 0 && i < n) b.d[i] += v; }

  // RBJ biquad
  function bq(type, f, q) {
    const o = { x1: 0, x2: 0, y1: 0, y2: 0 };
    o.set = (f, q) => {
      f = Math.min(Math.max(f, 20), SR * 0.45);
      const w = TAU * f / SR, c = Math.cos(w), s = Math.sin(w), al = s / (2 * q);
      let b0, b1, b2; const a0 = 1 + al;
      if (type === 'lp') { b0 = (1 - c) / 2; b1 = 1 - c; b2 = (1 - c) / 2; }
      else if (type === 'hp') { b0 = (1 + c) / 2; b1 = -(1 + c); b2 = (1 + c) / 2; }
      else { b0 = al; b1 = 0; b2 = -al; } // band-pass (0 dB peak)
      o.b0 = b0 / a0; o.b1 = b1 / a0; o.b2 = b2 / a0; o.a1 = -2 * c / a0; o.a2 = (1 - al) / a0;
    };
    o.run = x => { const y = o.b0 * x + o.b1 * o.x1 + o.b2 * o.x2 - o.a1 * o.y1 - o.a2 * o.y2; o.x2 = o.x1; o.x1 = x; o.y2 = o.y1; o.y1 = y; return y; };
    o.set(f, q); return o;
  }

  function wave(type, ph) {
    const p = ph - Math.floor(ph);
    if (type === 'sine') return Math.sin(TAU * p);
    if (type === 'saw') return 2 * p - 1;
    if (type === 'square') return p < 0.5 ? 1 : -1;
    return 1 - 4 * Math.abs(p - 0.5); // triangle
  }

  // generic note: oscillators + ADSR + optional sweeping low-pass + vibrato + glide
  function note(b, o) {
    const { t, d, f, f1 = f, type = 'sine', g = 0.3, a = 0.01, dec = 0, sus = 1, r = 0.08, vib = 0, vibf = 5.5, vibDelay = 0,
      lp = 0, lp0 = lp, lpq = 0.9, lpT = 0.08, detune = 0, harm = null, voices = 1 } = o;
    const len = Math.floor((d + r) * SR), i0 = Math.floor(t * SR);
    const filt = lp ? bq('lp', lp0, lpq) : null;
    const phs = new Array(voices).fill(0).map(() => rnd());
    for (let i = 0; i < len; i++) {
      const tt = i / SR;
      let e;
      if (tt < a) e = tt / a; else if (tt < a + dec) e = 1 - (1 - sus) * (tt - a) / dec; else e = sus;
      if (tt > d) e *= Math.max(0, 1 - (tt - d) / r);
      const fr = (f + (f1 - f) * Math.min(1, tt / Math.max(d, 1e-3))) * (1 + (tt > vibDelay ? vib * Math.sin(TAU * vibf * tt) : 0));
      let s = 0;
      for (let v = 0; v < voices; v++) {
        const dt = voices > 1 ? (v / (voices - 1) - 0.5) * 2 * detune : 0;
        phs[v] += fr * (1 + dt) / SR;
        if (harm) { for (let h = 0; h < harm.length; h++) s += harm[h] * Math.sin(TAU * phs[v] * (h + 1)); }
        else s += wave(type, phs[v]);
      }
      s /= voices;
      if (filt) { if ((i & 31) === 0) filt.set(lp0 + (lp - lp0) * Math.min(1, tt / lpT), lpq); s = filt.run(s); }
      put(b, i0 + i, s * e * g);
    }
  }

  function noiseHit(b, { t, d = 0.2, g = 0.3, type = 'hp', f = 6000, q = 0.7, a = 0.001, curve = 1, f1 = f }) {
    const len = Math.floor(d * SR), i0 = Math.floor(t * SR), fl = bq(type, f, q);
    for (let i = 0; i < len; i++) {
      const tt = i / len;
      if (f1 !== f && (i & 31) === 0) fl.set(f + (f1 - f) * tt, q);
      const e = (i / SR < a ? i / SR / a : 1) * Math.pow(1 - tt, curve);
      put(b, i0 + i, fl.run(nz()) * e * g);
    }
  }
  const kick = (b, t, g = 0.9) => note(b, { t, d: 0.25, f: 110, f1: 40, type: 'sine', g, a: 0.002, r: 0.12 });
  const timp = (b, t, f = 65, g = 0.7) => { note(b, { t, d: 0.9, f: f * 1.3, f1: f, g, a: 0.003, dec: 0.9, sus: 0, r: 0.2 }); noiseHit(b, { t, d: 0.08, g: 0.15, type: 'lp', f: 400 }); };
  const crash = (b, t, d = 1.8, g = 0.35) => noiseHit(b, { t, d, g, type: 'hp', f: 4500, q: 0.6, curve: 2.2 });
  const hat = (b, t, g = 0.12) => noiseHit(b, { t, d: 0.05, g, type: 'hp', f: 8000, curve: 3 });
  const snare = (b, t, g = 0.4) => { noiseHit(b, { t, d: 0.12, g, type: 'bp', f: 2500, q: 0.8, curve: 2 }); note(b, { t, d: 0.05, f: 200, f1: 160, g: g * 0.5, a: 0.001, r: 0.04 }); };
  const brass = (b, t, d, m, g = 0.22) => note(b, { t, d, f: mtof(m), type: 'saw', voices: 3, detune: 0.004, g, a: 0.03, dec: 0.15, sus: 0.75, r: 0.12, lp: 3200, lp0: 500, lpT: 0.09, lpq: 1.2, vib: 0.004, vibDelay: 0.25 });
  const ep = (b, t, d, m, g = 0.16) => note(b, { t, d, f: mtof(m), harm: [1, 0.25, 0.08, 0.04], g, a: 0.004, dec: 1.2, sus: 0.35, r: 0.25, vib: 0.002, vibf: 4 });
  const bell = (b, t, m, g = 0.22, d = 1.6) => { const f = mtof(m); [[1, 1], [2.76, 0.4], [5.4, 0.2], [8.9, 0.08]].forEach(([k, a]) => note(b, { t, d: d / k, f: f * k, g: g * a, a: 0.002, dec: d / k, sus: 0, r: 0.1 })); };

  function pluck(b, t, m, g = 0.5, decay = 0.996, d = 2.5) {
    const f = mtof(m), P = Math.max(2, Math.round(SR / f)), dl = new Float32Array(P);
    for (let i = 0; i < P; i++) dl[i] = nz();
    const len = Math.floor(d * SR), i0 = Math.floor(t * SR); let k = 0, prev = 0;
    for (let i = 0; i < len; i++) {
      const cur = dl[k]; const nx = decay * 0.5 * (cur + prev); prev = cur; dl[k] = nx; k = (k + 1) % P;
      put(b, i0 + i, cur * g * Math.min(1, (len - i) / (0.05 * SR)));
    }
  }

  // Formant "voice" (for crowd ooh / laugh)
  function voice(b, { t, d, f0, f0end = f0, formants, g = 0.08, breath = 0.3, gate = null, jitter = 0.01 }) {
    const len = Math.floor(d * SR), i0 = Math.floor(t * SR);
    const fl = formants.map(([f, q]) => bq('bp', f, q)); let ph = rnd();
    for (let i = 0; i < len; i++) {
      const tt = i / SR, u = tt / d;
      let f = f0 + (f0end - f0) * u; f *= 1 + jitter * Math.sin(TAU * 4.3 * tt + f0) + 0.006 * nz();
      ph += f / SR; const src = (wave('saw', ph) * (1 - breath) + nz() * breath);
      let s = 0; for (let k = 0; k < fl.length; k++) s += fl[k].run(src) * formants[k][2];
      let e = Math.min(1, tt / 0.06) * Math.min(1, (d - tt) / 0.25);
      if (gate) e *= gate(tt);
      put(b, i0 + i, s * e * g);
    }
  }

  // Simple Schroeder reverb (mono)
  function reverb(b, wet = 0.2, size = 1) {
    const x = b.d, n = x.length, out = new Float32Array(n);
    const combs = [1557, 1617, 1491, 1422].map(l => ({ buf: new Float32Array(Math.round(l * size * SR / 44100)), i: 0 }));
    const aps = [225, 556].map(l => ({ buf: new Float32Array(Math.round(l * SR / 44100)), i: 0 }));
    for (let i = 0; i < n; i++) {
      let s = 0; const inp = x[i];
      for (const c of combs) { const y = c.buf[c.i]; c.buf[c.i] = inp + y * 0.8; c.i = (c.i + 1) % c.buf.length; s += y; }
      s *= 0.25;
      for (const a of aps) { const y = a.buf[a.i]; const v = s + y * 0.5; a.buf[a.i] = v; a.i = (a.i + 1) % a.buf.length; s = y - v * 0.5; }
      out[i] = x[i] * (1 - wet * 0.5) + s * wet;
    }
    b.d = out; return b;
  }
  function fin(b, peak = 0.9, tailFade = 0.05) {
    let m = 0; for (const v of b.d) m = Math.max(m, Math.abs(v));
    const k = m > 0 ? peak / m : 1; for (let i = 0; i < b.d.length; i++) b.d[i] *= k;
    if (!b.loop) { const f = Math.floor(tailFade * SR); for (let i = 0; i < f; i++) b.d[b.d.length - 1 - i] *= i / f; }
    return b.d;
  }

  // ---------- the sounds ----------
  function fanfare(variant) {
    const b = mk(variant === 'outro' ? 9 : 7.2); const q = 60 / 132;
    for (let i = 0; i < 8; i++) { kick(b, i * q, 0.6); hat(b, i * q + q / 2); }
    const mel = [[0, N.G4, 0.2], [0.5, N.C5, 0.2], [1, N.E5, 0.2], [1.5, N.G5, 0.9], [3, N.F5, 0.2], [3.5, N.E5, 0.2], [4, N.D5, 0.2], [4.5, N.G5, 0.9]];
    mel.forEach(([bt, m, d]) => { brass(b, bt * q, d, m, 0.25); brass(b, bt * q, d, m - 12, 0.12); });
    timp(b, 0); timp(b, 3 * q, 73);
    const end = 6 * q;
    [N.C4, N.E4, N.G4, N.C5, N.E5].forEach(m => brass(b, end, variant === 'outro' ? 1.4 : 2.4, m, 0.15));
    timp(b, end, 65, 0.9); kick(b, end); crash(b, end, 2.5, 0.4);
    if (variant === 'outro') {
      const e2 = end + 2.2;
      [N.F4, N.A4, N.C5, N.F5].forEach(m => brass(b, e2 - 0.6, 0.5, m, 0.12));
      [N.C4, N.G4, N.C5, N.E5, N.G5, N.C6].forEach(m => brass(b, e2, 2.6, m, 0.13));
      timp(b, e2, 65, 1); crash(b, e2, 3, 0.45);
    }
    return fin(reverb(b, 0.25));
  }

  function bed() { // 8 s seamless lounge loop, 120 bpm
    const b = mk(8); b.loop = true; const q = 0.5;
    const chords = [[N.C4, N.E4, N.G4, N.B4, N.C3], [N.A3, N.C4, N.E4, N.G4, N.A3 - 12], [N.D4, N.F4, N.A4, N.C5, N.D3], [N.G3, N.B3, N.D4, N.F4, N.G3 - 12]];
    chords.forEach((c, k) => {
      const t0 = k * 2;
      [0, 1.5, 2.5].forEach(o => c.slice(0, 4).forEach(m => ep(b, t0 + o * q * (o === 1.5 ? 1 : 1), o === 0 ? 0.9 : 0.4, m, 0.07)));
      note(b, { t: t0, d: 0.9, f: mtof(c[4]), type: 'triangle', g: 0.35, a: 0.01, dec: 0.5, sus: 0.6, r: 0.1 });
      note(b, { t: t0 + 1.25, d: 0.4, f: mtof(c[4] + 7), type: 'triangle', g: 0.25, a: 0.01, r: 0.1 });
      for (let i = 0; i < 4; i++) hat(b, t0 + i * q + q * 0.66, 0.05);
      for (let i = 0; i < 4; i += 2) noiseHit(b, { t: t0 + (i + 1) * q, d: 0.15, g: 0.06, type: 'bp', f: 2000, q: 0.6, curve: 2 });
    });
    return fin(b, 0.8);
  }

  function suspense() { // 4 s seamless tension loop
    const b = mk(4); b.loop = true; const e = 0.25;
    for (let i = 0; i < 16; i++) note(b, { t: i * e, d: 0.14, f: 55, type: 'saw', g: 0.5, a: 0.005, r: 0.05, lp: 260, lp0: 600, lpT: 0.1 });
    for (let i = 0; i < 8; i++) noiseHit(b, { t: i * 0.5, d: 0.03, g: i % 2 ? 0.3 : 0.45, type: 'bp', f: i % 2 ? 2500 : 3400, q: 4, curve: 4 });
    note(b, { t: 0, d: 4, f: 880, g: 0.035, a: 0.5, r: 0.5, vib: 0.01, vibf: 6 });
    note(b, { t: 0, d: 4, f: 932.3, g: 0.03, a: 0.5, r: 0.5, vib: 0.01, vibf: 5 });
    kick(b, 0, 0.5); kick(b, 2, 0.5);
    return fin(b, 0.8);
  }

  function plato() { // lyre + drone, D dorian
    const b = mk(6.5);
    note(b, { t: 0, d: 5.2, f: mtof(N.D3), g: 0.12, a: 0.6, r: 1, harm: [1, 0.3, 0.15] });
    [N.D4, N.A4, N.D5, N.F5, N.E5, N.D5, N.A4, N.C5].forEach((m, i) => pluck(b, 0.15 + i * 0.27, m, 0.5));
    [N.D4, N.A4, N.D5, N.F5, N.A5].forEach((m, i) => pluck(b, 2.6 + i * 0.04, m, 0.45, 0.9975, 3.6));
    [N.C5, N.D5].forEach((m, i) => pluck(b, 4.1 + i * 0.25, m, 0.35, 0.997, 2.2));
    timp(b, 2.6, 73, 0.5);
    return fin(reverb(b, 0.4, 1.3));
  }

  function einstein() { // quirky swing + theremin "eureka"
    const b = mk(6);
    const sw = [0, 0.4, 0.6, 1, 1.4, 1.6, 2, 2.4];
    [N.C3, N.E3, N.G3, N.A3, N.Bb3, N.A3, N.G3, N.E3].forEach((m, i) => note(b, { t: i * 0.3, d: 0.25, f: mtof(m), type: 'triangle', g: 0.4, a: 0.005, r: 0.06 }));
    sw.forEach(t => { hat(b, t * 1.2, 0.08); });
    [[0.3, [N.E4, N.G4, N.Bb3 + 12, N.D5]], [1.2, [N.E4, N.G4, N.Bb3 + 12, N.D5]], [1.8, [N.F4, N.A4, N.C5, N.Eb5]]].forEach(([t, c]) => c.forEach(m => ep(b, t, 0.3, m, 0.1)));
    note(b, { t: 2.5, d: 1.6, f: mtof(N.G4), f1: mtof(N.C6), g: 0.25, a: 0.08, r: 0.2, vib: 0.02, vibf: 6.5, harm: [1, 0.1] });
    note(b, { t: 4.1, d: 0.8, f: mtof(N.C6), f1: mtof(N.C5), g: 0.22, a: 0.01, r: 0.3, vib: 0.06, vibf: 14, harm: [1, 0.2] });
    [N.C4, N.E4, N.G4, N.Bb3 + 12, N.D5].forEach(m => ep(b, 4.1, 1.2, m, 0.09));
    kick(b, 4.1, 0.5); noiseHit(b, { t: 4.1, d: 1.2, g: 0.15, type: 'hp', f: 6000, curve: 2 });
    return fin(reverb(b, 0.2));
  }

  function whooshInto(b, t, d = 0.7, g = 0.5) { noiseHit(b, { t, d, g, type: 'bp', f: 300, f1: 5000, q: 1.5, a: d * 0.8, curve: 0.3 }); }
  function roundSting() {
    const b = mk(2.6); whooshInto(b, 0, 0.6, 0.6);
    kick(b, 0.6); timp(b, 0.6, 65); crash(b, 0.6, 1.8, 0.35);
    [N.C4, N.G4, N.C5, N.E5].forEach(m => brass(b, 0.6, 0.6, m, 0.15));
    return fin(reverb(b, 0.2));
  }
  function whoosh() { const b = mk(1); whooshInto(b, 0, 0.75, 0.7); return fin(b); }
  function buzzer() {
    const b = mk(1.1);
    note(b, { t: 0, d: 0.9, f: 110, type: 'square', g: 0.3, a: 0.005, r: 0.08, lp: 1800, lp0: 1800 });
    note(b, { t: 0, d: 0.9, f: 117, type: 'saw', g: 0.25, a: 0.005, r: 0.08, lp: 1500, lp0: 1500 });
    return fin(b);
  }
  function drumroll() {
    const b = mk(4.6); const T = 2.8;
    for (let t = 0; t < T; t += 1 / 26) { const k = 0.15 + 0.85 * Math.pow(t / T, 1.6); snare(b, t + 0.004 * nz(), 0.35 * k); }
    kick(b, T); timp(b, T, 65, 1); crash(b, T, 1.8, 0.45); snare(b, T, 0.6);
    return fin(reverb(b, 0.15));
  }
  function truth() {
    const b = mk(2.8);
    [N.C6, N.E6, N.G6, N.C7].forEach((m, i) => bell(b, i * 0.11, m, 0.3, 1.8));
    [N.C5, N.E5, N.G5].forEach(m => ep(b, 0.45, 1.2, m, 0.08));
    for (let i = 0; i < 14; i++) bell(b, 0.4 + rnd() * 1.2, N.C7 + [0, 4, 7, 12][i % 4], 0.05, 0.5);
    return fin(reverb(b, 0.3));
  }
  function lie() { // sad trombone: wah wah wah waaah
    const b = mk(3.4);
    const ns = [[0, N.Bb3, 0.45], [0.55, N.A3, 0.45], [1.1, N.Ab3, 0.45], [1.65, N.G3, 1.4]];
    ns.forEach(([t, m, d], i) => note(b, { t, d, f: mtof(m), type: 'saw', voices: 2, detune: 0.003, g: 0.35, a: 0.04, r: 0.12, lp: 1400, lp0: 250, lpT: 0.22, lpq: 3, vib: i === 3 ? 0.03 : 0.005, vibf: 5.5, vibDelay: i === 3 ? 0.35 : 0 }));
    return fin(reverb(b, 0.15));
  }
  function applause(dur = 5) {
    const b = mk(dur);
    for (let t = 0; t < dur; t += 1 / 400) {
      const dens = Math.min(1, t / 0.5) * Math.min(1, Math.max(0, (dur - t) / 2));
      if (rnd() < dens * 0.22) noiseHit(b, { t: t + rnd() / 400, d: 0.015 + rnd() * 0.02, g: 0.25 + rnd() * 0.3, type: 'bp', f: 900 + rnd() * 1800, q: 1.2 + rnd(), curve: 3 });
    }
    for (let t = 0; t < dur; t += 0.25) noiseHit(b, { t, d: 0.5, g: 0.02 * Math.min(1, Math.max(0, (dur - t) / 2)), type: 'bp', f: 1500, q: 0.4, a: 0.2, curve: 1 });
    return fin(reverb(b, 0.25, 1.2));
  }
  const AH = [[800, 6, 1], [1150, 8, 0.6], [2800, 10, 0.25]];
  const OO = [[320, 6, 1], [800, 8, 0.45], [2300, 10, 0.12]];
  function laugh() {
    const b = mk(4.5);
    for (let v = 0; v < 11; v++) {
      const st = rnd() * 0.5, d = 2.2 + rnd() * 1.6, rate = 4.5 + rnd() * 2, f0 = (v % 3 ? 210 : 130) + rnd() * 120;
      voice(b, { t: st, d, f0, f0end: f0 * 0.8, formants: AH, g: 0.05, breath: 0.45, jitter: 0.03,
        gate: tt => { const p = (tt * rate) % 1; return p < 0.45 ? Math.sin(Math.PI * p / 0.45) : 0; } });
    }
    return fin(reverb(b, 0.35, 1.3));
  }
  function ooh() {
    const b = mk(3);
    for (let v = 0; v < 12; v++) {
      const f0 = (v % 2 ? 140 : 230) + rnd() * 60, st = rnd() * 0.15;
      voice(b, { t: st, d: 2.4, f0, f0end: f0 * 1.25, formants: OO, g: 0.06, breath: 0.25, jitter: 0.02,
        gate: tt => 0.6 + 0.4 * Math.sin(Math.PI * Math.min(1, tt / 2.2)) });
    }
    return fin(reverb(b, 0.35, 1.3));
  }
  function winner() {
    const b = mk(6.5);
    [N.C4, N.E4, N.G4, N.C5, N.E5, N.G5].forEach((m, i) => brass(b, i * 0.12, 0.25, m, 0.2));
    for (let t = 0; t < 0.8; t += 1 / 22) timp(b, t, 65, 0.25);
    [N.C4, N.G4, N.C5, N.E5, N.G5, N.C6].forEach(m => brass(b, 0.85, 2.8, m, 0.13));
    kick(b, 0.85); crash(b, 0.85, 3, 0.45); timp(b, 0.85, 65, 1);
    for (let i = 0; i < 18; i++) bell(b, 1 + rnd() * 2.5, N.C6 + [0, 4, 7, 12][i % 4], 0.05, 0.6);
    const ap = applause(5.5); for (let i = 0; i < ap.length && i + SR < b.d.length; i++) b.d[i + SR] += ap[i] * 0.35;
    return fin(reverb(b, 0.25));
  }

  function chest() { // original "treasure box" cue: tension rise, lid creak, sparkling reveal
    const b = mk(6.2), T = 2.4;
    for (let v = 0; v < 4; v++) note(b, { t: 0, d: T, f: mtof(N.A3 + [0, 7, 12, 16][v]), f1: mtof(N.E4 + [0, 7, 12, 16][v]), type: 'saw', voices: 2, detune: 0.004, g: 0.07, a: 1.6, r: 0.05, lp: 2600, lp0: 500, lpT: T, vib: 0.03, vibf: 11 });
    for (let t = 0; t < T; t += 1 / 22) snare(b, t, 0.05 + 0.3 * Math.pow(t / T, 2));
    note(b, { t: 0.3, d: T - 0.3, f: mtof(N.E5), f1: mtof(N.E6), g: 0.05, a: 1.5, r: 0.05, vib: 0.01, vibf: 7 });
    // lid creak
    note(b, { t: T + 0.05, d: 0.5, f: 70, f1: 140, type: 'saw', g: 0.25, a: 0.02, r: 0.08, lp: 900, lp0: 900, lpq: 6, vib: 0.08, vibf: 23 });
    noiseHit(b, { t: T + 0.05, d: 0.5, g: 0.12, type: 'bp', f: 700, f1: 1400, q: 5, curve: 0.5 });
    const R = T + 0.75;
    [N.C5, N.G5, N.C6, N.G6, N.E6 + 12].forEach((m, i) => bell(b, R + i * 0.075, m, 0.26, 1.6));
    [N.C4, N.G4, N.D5, N.E5, N.B4 + 12].forEach(m => brass(b, R + 0.35, 2.2, m, 0.1));
    [N.C4, N.G4, N.D5, N.E5].forEach(m => ep(b, R + 0.35, 2, m, 0.08));
    timp(b, R + 0.35, 65, 0.6); crash(b, R + 0.35, 2.4, 0.25);
    for (let i = 0; i < 24; i++) bell(b, R + 0.4 + rnd() * 2, N.C6 + [0, 7, 12, 16, 19][i % 5], 0.045, 0.6);
    return fin(reverb(b, 0.35, 1.3));
  }

  function tick() { const b = mk(0.35); noiseHit(b, { t: 0, d: 0.05, g: 0.7, type: 'bp', f: 2800, q: 5, curve: 4 }); note(b, { t: 0, d: 0.06, f: 1600, f1: 1200, g: 0.25, a: 0.001, r: 0.05 }); return fin(b); }
  const RECIPES = { intro: () => fanfare('intro'), outro: () => fanfare('outro'), bed, suspense, plato, einstein, round: roundSting, whoosh, timeup: buzzer, drumroll, truth, lie, applause: () => applause(5), laugh, ooh, winner, chest, tick };
  return { SR, render: id => (RECIPES[id] ? RECIPES[id]() : null), has: id => !!RECIPES[id] };
})();
