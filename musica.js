// Música de Els Panets (23/12/2026). Todo original y hecho con números: no hay archivos de sonido.
// Hay UN tema de la casa (las tres notas de «Els-pa-NETS»: sol, la, DO) y cada país lo toca con sus
// instrumentos, su escala y su ritmo. Así se reconoce siempre y suena al sitio donde estás.
// El juego dice la escena (inicio, tienda, fin, un país…) y la música cambia al acabar el compás.
(() => {
  const SR = 24000; // los instrumentos se calculan a 24 kHz: suena suave y ocupa la mitad
  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

  // ---------- Instrumentos: cada nota se calcula una vez y se guarda ----------
  let semilla = 7;
  const azar = () => { semilla = (semilla * 16807) % 2147483647; return semilla / 2147483647; };
  const ruido = () => azar() * 2 - 1;
  function remate(a, ataque, cola) { // sin chasquidos al empezar ni al acabar, y al mismo volumen
    const n = a.length, i0 = Math.max(1, Math.floor(SR * ataque)), i1 = Math.floor(SR * cola);
    for (let i = 0; i < i0 && i < n; i++) a[i] *= i / i0;
    for (let i = 0; i < i1 && i < n; i++) a[n - 1 - i] *= i / i1;
    let m = 0; for (let i = 0; i < n; i++) m = Math.max(m, Math.abs(a[i]));
    if (m > 0) for (let i = 0; i < n; i++) a[i] /= m;
    return a;
  }
  // cuerda pulsada: un poco de ruido que da vueltas y se va apagando (guitarra, arpa, koto…)
  function cuerda(f, o) {
    const s = o.apaga || 0.5, N = Math.max(3, Math.round(SR / f + s)), n = Math.floor(SR * o.dur), a = new Float32Array(n);
    const b = new Float32Array(N); let z = 0;
    for (let i = 0; i < N; i++) { z += (ruido() - z) * o.brillo; b[i] = z; }
    const p = Math.max(1, Math.round(N * (o.pua || 0.2))), c = new Float32Array(N);
    let med = 0; for (let i = 0; i < N; i++) { c[i] = b[i] - 0.9 * b[(i - p + N) % N]; med += c[i]; }
    for (let i = 0; i < N; i++) c[i] -= med / N;
    const g = Math.pow(10, (-3 * (N / SR)) / o.t60); let k = 0;
    for (let i = 0; i < n; i++) { const k2 = k + 1 === N ? 0 : k + 1, v = c[k]; a[i] = v; c[k] = g * ((1 - s) * v + s * c[k2]); k = k2; }
    if (o.zumbido) { let h = 0; for (let i = 0; i < n; i++) { const w = Math.tanh(a[i] * 9); h += (w - h) * 0.25; a[i] = a[i] * 0.75 + (w - h) * o.zumbido; } }
    if (o.caja) { let y1 = 0, y2 = 0; const w0 = 2 * Math.PI * o.caja / SR, r = 0.985, c1 = 2 * r * Math.cos(w0), c2 = -r * r; for (let i = 0; i < n; i++) { const y = a[i] * 0.004 + c1 * y1 + c2 * y2; y2 = y1; y1 = y; a[i] += y; } }
    if (o.doble) { const q = 1 + o.doble; for (let i = n - 1; i > 0; i--) { const t = i / q, j = Math.floor(t); a[i] = 0.62 * a[i] + 0.5 * (a[j] + (a[Math.min(n - 1, j + 1)] - a[j]) * (t - j)); } }
    return [remate(a, 0.001, 0.05), SR / (N - s)];
  }
  // láminas y campanas: unas pocas ondas que se apagan cada una a su ritmo
  function lamina(f, o) {
    const n = Math.floor(SR * o.dur), a = new Float32Array(n);
    for (const [r, v, d] of o.ondas) { const w = 2 * Math.PI * f * r / SR; if (f * r > SR * 0.45) continue; for (let i = 0; i < n; i++) a[i] += Math.sin(w * i) * v * Math.exp(-i / (SR * d)); }
    if (o.golpe) for (let i = 0; i < SR * 0.012; i++) a[i] += ruido() * o.golpe * (1 - i / (SR * 0.012));
    if (o.vibra) for (let i = 0; i < n; i++) a[i] *= 1 - 0.18 * (1 - Math.cos((2 * Math.PI * o.vibra * i) / SR));
    return [remate(a, 0.002, 0.06), f];
  }
  // sonido mantenido (flauta, acordeón, trompeta, cuerdas): una onda con sus armónicos
  function soplo(f, o) {
    const n = Math.floor(SR * o.dur), a = new Float32Array(n), T = 2048, tb = new Float32Array(T + 1);
    for (let h = 0; h < o.arm.length; h++) if (f * (h + 1) < SR * 0.42) for (let i = 0; i <= T; i++) tb[i] += Math.sin((2 * Math.PI * (h + 1) * i) / T) * o.arm[h];
    for (const de of o.voces || [0]) {
      let ph = azar() * T;
      const inc = (T * f * Math.pow(2, de / 1200)) / SR;
      for (let i = 0; i < n; i++) {
        const t = i / SR, vib = o.vib ? 1 + o.vib * Math.min(1, Math.max(0, (t - 0.18) / 0.3)) * Math.sin(2 * Math.PI * (o.vibF || 5) * t) : 1;
        const desde = o.sube ? 1 - o.sube * Math.exp(-t / 0.035) : 1;
        ph += inc * vib * desde; while (ph >= T) ph -= T;
        const j = Math.floor(ph); a[i] += tb[j] + (tb[j + 1] - tb[j]) * (ph - j);
      }
    }
    if (o.aire) { let z = 0, y = 0; for (let i = 0; i < n; i++) { const r = ruido(); z += (r - z) * 0.35; y += (z - y) * 0.08; a[i] += (z - y) * o.aire * (1 + 2.5 * Math.exp(-i / (SR * 0.05))); } }
    return [remate(a, o.ataque || 0.04, 0.12), f];
  }
  const arm = (n, p, imp) => Array.from({ length: n }, (_, i) => (imp && i % 2 ? imp : 1) / Math.pow(i + 1, p));
  const INS = {
    guitarra: { g: cuerda, dur: 1.5, t60: 2.2, brillo: 0.42, pua: 0.22, caja: 110 },
    cuatro: { g: cuerda, dur: 0.6, t60: 0.75, brillo: 0.55, pua: 0.16, caja: 190 },
    arpa: { g: cuerda, dur: 1.4, t60: 1.8, brillo: 0.6, pua: 0.35, apaga: 0.42 },
    charango: { g: cuerda, dur: 0.8, t60: 0.95, brillo: 0.75, pua: 0.14, doble: 0.003 },
    mandolina: { g: cuerda, dur: 0.7, t60: 0.85, brillo: 0.72, pua: 0.13, doble: 0.0028 },
    buzuki: { g: cuerda, dur: 1.1, t60: 1.3, brillo: 0.7, pua: 0.12, doble: 0.0025 },
    koto: { g: cuerda, dur: 1.6, t60: 1.7, brillo: 0.8, pua: 0.1, apaga: 0.35 },
    guzheng: { g: cuerda, dur: 1.7, t60: 2, brillo: 0.85, pua: 0.13, apaga: 0.33, doble: 0.0016 },
    sitar: { g: cuerda, dur: 1.5, t60: 2, brillo: 0.8, pua: 0.08, apaga: 0.4, zumbido: 0.16 },
    laud: { g: cuerda, dur: 0.9, t60: 1, brillo: 0.4, pua: 0.17, caja: 130, doble: 0.0022 },
    requinto: { g: cuerda, dur: 0.9, t60: 1.2, brillo: 0.62, pua: 0.14, apaga: 0.42 },
    pizz: { g: cuerda, dur: 0.4, t60: 0.35, brillo: 0.3, pua: 0.3 },
    bajo: { g: cuerda, dur: 1, t60: 1.5, brillo: 0.12, pua: 0.3 },
    marimba: { g: lamina, dur: 0.7, golpe: 0.1, ondas: [[1, 1, 0.22], [3.93, 0.26, 0.06], [9.4, 0.07, 0.02]] },
    vibra: { g: lamina, dur: 1.6, vibra: 4.6, ondas: [[1, 1, 0.6], [4, 0.2, 0.2], [10, 0.03, 0.05]] },
    celesta: { g: lamina, dur: 1.2, golpe: 0.03, ondas: [[1, 1, 0.42], [2, 0.12, 0.3], [4.02, 0.28, 0.16], [8.1, 0.06, 0.06]] },
    pan: { g: lamina, dur: 0.9, golpe: 0.05, ondas: [[1, 1, 0.3], [2, 0.55, 0.22], [3, 0.22, 0.13], [4.1, 0.1, 0.08]] },
    piano: { g: lamina, dur: 1.4, golpe: 0.05, ondas: [[1, 1, 0.55], [2.001, 0.5, 0.36], [3.003, 0.24, 0.24], [4.01, 0.12, 0.16], [5.02, 0.06, 0.1]] },
    flauta: { g: soplo, dur: 2.2, arm: [1, 0.32, 0.12, 0.04], vib: 0.006, aire: 0.16, ataque: 0.05 },
    quena: { g: soplo, dur: 2.2, arm: [1, 0.18, 0.2, 0.05, 0.04], vib: 0.009, aire: 0.24, ataque: 0.045, sube: 0.03 },
    bambu: { g: soplo, dur: 2.4, arm: [1, 0.2, 0.1, 0.05], vib: 0.011, vibF: 4.4, aire: 0.34, ataque: 0.07, sube: 0.05 },
    ney: { g: soplo, dur: 2.2, arm: [0.9, 0.45, 0.2, 0.09, 0.04], vib: 0.01, aire: 0.4, ataque: 0.06, sube: 0.035 },
    gaita: { g: soplo, dur: 1.8, arm: [1, 0.3, 0.35, 0.1, 0.12], vib: 0.004, aire: 0.2, ataque: 0.03 },
    clarinete: { g: soplo, dur: 2.2, arm: arm(9, 1.1, 0.12), vib: 0.005, aire: 0.05, ataque: 0.035 },
    trompeta: { g: soplo, dur: 1.8, arm: [0.8, 1, 0.75, 0.5, 0.3, 0.18, 0.1], vib: 0.006, vibF: 5.4, ataque: 0.03, sube: 0.012 },
    violinChino: { g: soplo, dur: 2.4, arm: arm(8, 1.25), vib: 0.013, vibF: 5.2, ataque: 0.07, sube: 0.035 },
    acordeon: { g: soplo, dur: 2, arm: arm(11, 1.05), voces: [-7, 6], ataque: 0.035 },
    cuerdas: { g: soplo, dur: 3.4, arm: arm(7, 1.5), voces: [-8, 0, 7], vib: 0.003, ataque: 0.35 },
    tanpura: { g: cuerda, dur: 2.6, t60: 3.6, brillo: 0.55, pua: 0.07, apaga: 0.45, zumbido: 0.1 },
  };

  // ---------- Percusión ----------
  function golpe(o) {
    const n = Math.floor(SR * o.dur), a = new Float32Array(n);
    let ph = 0, y1 = 0, y2 = 0;
    const q = o.q || 1.2, w = 2 * Math.PI * Math.min(o.banda || 1000, SR * 0.42) / SR, al = Math.sin(w) / (2 * q), a0 = 1 + al, b0 = al / a0, a1 = (-2 * Math.cos(w)) / a0, a2 = (1 - al) / a0;
    let x1 = 0, x2 = 0;
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      let v = 0;
      if (o.f) { const f = o.f2 + (o.f - o.f2) * Math.exp(-t / (o.baja || 0.03)); ph += (2 * Math.PI * f) / SR; v += Math.sin(ph) * Math.exp(-t / o.cae); if (o.arm) v += Math.sin(ph * o.arm) * 0.35 * Math.exp((-t / o.cae) * 2.2); }
      if (o.r) {
        let env = 0;
        for (const t0 of o.trozos || [0]) if (t >= t0) env += Math.exp(-(t - t0) / o.rcae) * (o.lento ? Math.min(1, (t - t0) / o.lento) : 1);
        const x = ruido(), y = b0 * (x - x2) - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y;
        v += y * o.r * env * 3;
      }
      if (o.metal) { let m = 0; for (const r of [1, 1.342, 1.231, 1.653, 1.952, 2.152]) m += Math.sin(2 * Math.PI * o.metal * r * t + r * 7); let env = 0; for (const t0 of o.trozos || [0]) if (t >= t0) env += Math.exp(-(t - t0) / o.mcae); v += (m / 6) * env * (o.mvol || 0.6); }
      a[i] = v;
    }
    return remate(a, 0.0008, Math.min(0.02, o.dur * 0.3));
  }
  const PERC = {
    maracas: { dur: 0.08, r: 1, banda: 6500, q: 0.8, rcae: 0.018 }, shaker: { dur: 0.1, r: 1, banda: 7800, q: 0.9, rcae: 0.026, lento: 0.012 },
    guiro: { dur: 0.17, r: 1, banda: 3600, q: 2, rcae: 0.006, trozos: [0, 0.018, 0.035, 0.051, 0.066, 0.08, 0.093, 0.105] }, guira: { dur: 0.1, r: 1, banda: 5600, q: 1.4, rcae: 0.008, trozos: [0, 0.012, 0.024, 0.036] },
    clave: { dur: 0.1, f: 2350, f2: 2300, cae: 0.02 }, madera: { dur: 0.12, f: 980, f2: 900, cae: 0.028, arm: 1.51 }, templo: { dur: 0.2, f: 640, f2: 600, cae: 0.05, arm: 1.6 },
    conga: { dur: 0.32, f: 360, f2: 318, cae: 0.09, r: 0.25, banda: 1600, rcae: 0.008 }, tumba: { dur: 0.4, f: 235, f2: 202, cae: 0.12, r: 0.2, banda: 900, rcae: 0.01 }, seco: { dur: 0.1, f: 420, f2: 380, cae: 0.02, r: 0.8, banda: 2000, rcae: 0.014 },
    bongo: { dur: 0.18, f: 540, f2: 500, cae: 0.045, r: 0.25, banda: 2400, rcae: 0.006 }, bombo: { dur: 0.32, f: 120, f2: 50, cae: 0.11, baja: 0.025 }, cajon: { dur: 0.26, f: 105, f2: 66, cae: 0.08, r: 0.2, banda: 500, rcae: 0.02 }, cajonS: { dur: 0.16, f: 210, f2: 180, cae: 0.03, r: 0.9, banda: 2600, rcae: 0.035 },
    palma: { dur: 0.13, r: 1, banda: 1500, q: 1.1, rcae: 0.013, trozos: [0, 0.009, 0.02] }, na: { dur: 0.26, f: 470, f2: 455, cae: 0.07, arm: 2.02, r: 0.3, banda: 2200, rcae: 0.006 }, tin: { dur: 0.4, f: 352, f2: 349, cae: 0.13, arm: 2 }, ge: { dur: 0.42, f: 84, f2: 128, cae: 0.13, baja: 0.09 },
    dum: { dur: 0.4, f: 122, f2: 82, cae: 0.13, r: 0.15, banda: 500, rcae: 0.02 }, tek: { dur: 0.12, f: 560, f2: 500, cae: 0.02, r: 0.8, banda: 3200, rcae: 0.018 }, riq: { dur: 0.16, metal: 3300, mcae: 0.035, r: 0.5, banda: 7000, rcae: 0.03 },
    taiko: { dur: 0.7, f: 98, f2: 62, cae: 0.2, baja: 0.04, r: 0.3, banda: 400, rcae: 0.02 }, gong: { dur: 2, metal: 196, mcae: 0.6, mvol: 1 }, platillo: { dur: 0.4, metal: 3000, mcae: 0.09, r: 0.3, banda: 8000, rcae: 0.06 },
    escobilla: { dur: 0.18, r: 1, banda: 4600, q: 0.6, rcae: 0.04, lento: 0.015 }, ride: { dur: 0.45, metal: 3500, mcae: 0.11, r: 0.15, banda: 8000, rcae: 0.03 }, charles: { dur: 0.06, metal: 3900, mcae: 0.014, r: 0.6, banda: 9000, rcae: 0.012 },
    cascabel: { dur: 0.22, metal: 4200, mcae: 0.03, r: 0.25, banda: 9000, rcae: 0.02, trozos: [0, 0.022, 0.05] }, triangulo: { dur: 0.8, metal: 3900, mcae: 0.2 }, castanuela: { dur: 0.09, r: 0.7, banda: 2100, q: 3, rcae: 0.007, trozos: [0, 0.028], f: 1500, f2: 1400, cae: 0.008 },
    tambora: { dur: 0.26, f: 175, f2: 128, cae: 0.07, r: 0.35, banda: 900, rcae: 0.014 },
  };

  const hazNota = (nombre, base) => { const o = INS[nombre]; return o.g(mtof(base), o); };
  // Este mismo archivo hace también de ayudante: calcula los sonidos aparte, sin frenar el juego.
  if (typeof window === "undefined") {
    self.onmessage = (e) => {
      const k = e.data, [a, f] = k[0] === "_" ? [golpe(PERC[k.slice(1)]), 0] : hazNota(k.split("|")[0], Number(k.split("|")[1]));
      self.postMessage({ k, a, f }, [a.buffer]);
    };
    return;
  }

  // ---------- El tema de la casa ----------
  // Cada nota: [paso, grado, cuánto dura]. Los grados son de la escala (8 = la primera, una octava arriba),
  // así el mismo dibujo suena en la escala de cada país. T4 va a cuatro (16 pasos por compás); T3, a tres (12).
  const T4 = {
    A: [[[0, 5, 2], [2, 6, 2], [4, 8, 6], [10, 9, 2], [12, 10, 4]], [[0, 9, 4], [4, 8, 2], [6, 6, 6], [12, 5, 4]], [[0, 5, 2], [2, 6, 2], [4, 8, 6], [10, 10, 2], [12, 12, 4]], [[0, 10, 4], [4, 9, 10]],
      [[0, 5, 2], [2, 6, 2], [4, 8, 6], [10, 9, 2], [12, 10, 4]], [[0, 12, 4], [4, 10, 2], [6, 9, 6], [12, 8, 4]], [[0, 6, 2], [2, 8, 2], [4, 9, 4], [8, 10, 2], [10, 9, 2], [12, 6, 2], [14, 7, 2]], [[0, 8, 12]]],
    B: [[[0, 13, 6], [6, 12, 2], [8, 11, 4], [12, 10, 4]], [[0, 12, 6], [6, 10, 2], [8, 8, 8]], [[0, 11, 6], [6, 10, 2], [8, 9, 4], [12, 8, 4]], [[0, 9, 8], [8, 7, 4], [12, 5, 4]],
      [[0, 13, 6], [6, 12, 2], [8, 11, 4], [12, 12, 4]], [[0, 12, 4], [4, 10, 4], [8, 8, 4], [12, 6, 4]], [[0, 6, 2], [2, 8, 2], [4, 11, 4], [8, 10, 4], [12, 9, 4]], [[0, 8, 12]]],
  };
  const T3 = {
    A: [[[0, 5, 2], [2, 6, 2], [4, 8, 4], [8, 9, 2], [10, 10, 2]], [[0, 9, 4], [4, 8, 2], [6, 6, 4], [10, 5, 2]], [[0, 5, 2], [2, 6, 2], [4, 8, 4], [8, 10, 2], [10, 12, 2]], [[0, 10, 2], [2, 9, 9]],
      [[0, 5, 2], [2, 6, 2], [4, 8, 4], [8, 9, 2], [10, 10, 2]], [[0, 12, 2], [2, 10, 2], [4, 9, 6], [10, 8, 2]], [[0, 6, 2], [2, 8, 2], [4, 9, 2], [6, 10, 2], [8, 6, 2], [10, 7, 2]], [[0, 8, 9]]],
    B: [[[0, 13, 4], [4, 12, 2], [6, 11, 4], [10, 10, 2]], [[0, 12, 4], [4, 10, 2], [6, 8, 6]], [[0, 11, 4], [4, 10, 2], [6, 9, 4], [10, 8, 2]], [[0, 9, 6], [6, 7, 4], [10, 5, 2]],
      [[0, 13, 4], [4, 12, 2], [6, 11, 4], [10, 12, 2]], [[0, 12, 2], [2, 10, 4], [6, 8, 2], [8, 6, 4]], [[0, 6, 2], [2, 8, 2], [4, 11, 4], [8, 10, 2], [10, 9, 2]], [[0, 8, 9]]],
  };
  // acordes de cada parte, por grado; dos en un compás = medio compás cada uno
  const PA = [[1], [6], [4], [5], [1], [2], [4, 5], [1]], PB = [[4], [1], [2], [5], [4], [6], [2, 5], [1]];
  const PUENTE = [[1], [4], [1], [5]];

  // escalas (los siete grados, en semitonos). Las de cinco notas repiten la vecina.
  const MAYOR = [0, 2, 4, 5, 7, 9, 11], MENOR = [0, 2, 3, 5, 7, 8, 11], MIXO = [0, 2, 4, 5, 7, 9, 10], DORICA = [0, 2, 3, 5, 7, 9, 10];
  const HIJAZ = [0, 1, 4, 5, 7, 8, 10], JAPON = [0, 2, 3, 3, 7, 8, 8], CHINA = [0, 2, 4, 4, 7, 9, 9];
  // acordes con quintas al aire para las escalas que no llevan acordes de los nuestros
  const AJ = { 1: [0, 7, 12], 2: [7, 2, 14], 4: [8, 12, 20], 5: [7, 2, 14], 6: [8, 12, 20] };
  const AC = { 1: [0, 7, 12], 2: [2, 9, 14], 4: [9, 4, 12], 5: [7, 2, 14], 6: [9, 4, 12] };
  const AI = { 1: [0, 7, 12], 2: [0, 7, 12], 4: [5, 12, 9], 5: [0, 7, 12], 6: [0, 7, 9] };
  // con la escala andaluza y la árabe, en menor y con la japonesa, el mismo tema pide otros acordes
  const PAF = [[1], [2, 1], [1], [1, 2], [1], [1, 2], [2], [1]], PBF = [[4, 1], [1], [4, 2], [7], [4, 1], [1, 4], [4, 1], [1]];
  const PAM = [[1], [4], [1], [5], [1], [5], [4, 5], [1]], PBM = [[4], [1], [4], [5], [4], [1, 6], [4, 5], [1]];
  const PAJ = [[1], [6], [1], [5], [1], [5], [6], [1]], PBJ = [[6], [1], [1], [5], [6], [1, 6], [6, 5], [1]];

  // ---------- Cómo suena cada sitio ----------
  // t: nota base · e: escala · bpm · c: 4 o 3 · mel/dos: quién lleva el tema (dos = la repetición) · seg: segunda voz
  // ac: acompañamientos (rasgueo, arpegio o colchón) · ba: bajo · pe: percusión. min = desde qué intensidad entra.
  const S = {
    inicio: { t: 60, e: MAYOR, bpm: 92, c: 4, v: 1, mel: ["guitarra", 0, 0.5], dos: ["vibra", 0, 0.42], ac: [["arp", "guitarra", "0.2.3.2.1.2.3.2.", 55, 0.2], ["pad", "cuerdas", "", 55, 0.13]], ba: ["bajo", "R.......5.......", 0.42], pe: [["shaker", "x.o.x.o.x.o.x.o.", 0.05], ["madera", "......x.....x...", 0.05]] },
    navidad: { t: 60, e: MAYOR, bpm: 96, c: 4, v: 1, mel: ["celesta", 0, 0.42], dos: ["flauta", 0, 0.34], ac: [["arp", "vibra", "0...2...3...2...", 60, 0.14], ["pad", "cuerdas", "", 55, 0.17], ["arp", "pizz", "..1...2...1...2.", 60, 0.16]], ba: ["pizz", "R.......5...R...", 0.42], pe: [["cascabel", "x...o...x...o...", 0.13], ["triangulo", "x...............................", 0.05]] },
    tienda: { t: 65, e: MAYOR, bpm: 104, c: 4, v: 1, sw: 0.12, mel: ["vibra", -12, 0.42], dos: ["piano", -12, 0.36], ac: [["ras", "guitarra", "b..b..b...b..b..", 58, 0.15]], ba: ["bajo", "R.....5.R.....5.", 0.42], pe: [["escobilla", "x.o.X.o.x.o.X.o.", 0.07], ["clave", "x..x..x...x..x..", 0.035]] },
    fin: { t: 60, e: MAYOR, bpm: 76, c: 4, v: 1, mel: ["piano", 0, 0.4], dos: ["flauta", 0, 0.3], ac: [["arp", "piano", "0...2...3...2...", 53, 0.17], ["pad", "cuerdas", "", 55, 0.14]], ba: ["bajo", "R.......5.......", 0.36], pe: [] },
    gaviota: { t: 57, e: MENOR, A: PAM, B: PBM, bpm: 112, c: 4, v: 1, mel: ["clarinete", 0, 0.34], dos: ["pizz", 12, 0.5], ac: [["ras", "pizz", "..b...b...b...b.", 60, 0.24], ["pad", "cuerdas", "", 52, 0.12]], ba: ["pizz", "R...5...R...5...", 0.5], pe: [["madera", "..x...x...x...xx", 0.08], ["bombo", "x.......x.......", 0.22, 0.2], ["escobilla", "....x.......x...", 0.09, 0.4]] },
    // --- la vuelta al mundo ---
    ve: { t: 62, e: MAYOR, bpm: 132, c: 3, v: 1, mel: ["arpa", 0, 0.5], dos: ["mandolina", 0, 0.36, "tr"], ac: [["ras", "cuatro", "b.a.x.a.b.x.", 60, 0.17], ["arp", "arpa", "0.2.3.4.3.2.", 57, 0.13, 0.5]], ba: ["bajo", "R.....5.8...", 0.44], pe: [["maracas", "x.oxx.x.oxx.", 0.07], ["tumba", "x.....x.....", 0.1, 0.45]] },
    co: { t: 57, e: MENOR, A: PAM, B: PBM, bpm: 92, c: 4, v: 1, mel: ["gaita", 0, 0.32], dos: ["acordeon", 0, 0.24], ac: [["ras", "acordeon", "....b.......b...", 57, 0.07], ["arp", "marimba", "..2...3...2...3.", 60, 0.16, 0.25]], ba: ["bajo", "R.....5.8.....5.", 0.46], pe: [["guiro", "x...x.x.x...x.x.", 0.06], ["tumba", "x...........x...", 0.16], ["conga", "......x.x.....x.", 0.12, 0.35]] },
    pa: { t: 60, e: MAYOR, bpm: 100, c: 4, v: 1, mel: ["pan", 0, 0.4], dos: ["pan", 12, 0.32], seg: ["pan", -2, 0.18, 0.55], ac: [["ras", "guitarra", "..b..b....b..b..", 58, 0.13], ["arp", "marimba", "0..2..3.2..3..2.", 60, 0.12, 0.3]], ba: ["bajo", "R..5..8...5.R...", 0.44], pe: [["shaker", "x.oxx.oxx.oxx.ox", 0.05], ["conga", "...x..x....x..x.", 0.1, 0.3], ["bombo", "x.......x.......", 0.18, 0.5]] },
    hn: { t: 67, e: MAYOR, bpm: 126, c: 3, v: 1, mel: ["marimba", -12, 0.55, "tr"], dos: ["marimba", 0, 0.48], seg: ["marimba", -2, 0.24], ac: [["arp", "marimba", "0.1.2.0.1.2.", 55, 0.2], ["ras", "guitarra", "..a...a...a.", 57, 0.09, 0.4]], ba: ["marimba", "R.....5...8.", 0.5], pe: [["shaker", "x.o.o.x.o.o.", 0.045], ["tumba", "x.........x.", 0.1, 0.35], ["guiro", "x.....x.....", 0.05, 0.6]] },
    mx: { t: 62, e: MAYOR, bpm: 104, c: 4, v: 1, mel: ["trompeta", 0, 0.2], dos: ["guitarra", 0, 0.5, "tr"], seg: ["trompeta", -2, 0.12, 0.2], ac: [["ras", "guitarra", "..a...a...a...a.", 60, 0.17], ["ras", "cuatro", "..b...bab...b.ba", 62, 0.09, 0.45]], ba: ["bajo", "R.......5.......", 0.52], pe: [["shaker", "..x...x...x...x.", 0.05, 0.3], ["madera", "x.......x.......", 0.05, 0.6]] },
    us: { t: 58, e: MAYOR, bpm: 108, c: 4, v: 1, sw: 0.6, mel: ["clarinete", 0, 0.27], dos: ["piano", 0, 0.42], ac: [["ras", "piano", "....b.....b.....", 58, 0.13]], ba: ["bajo", "R...3...5...6...", 0.5], pe: [["ride", "x...x.x.x...x.x.", 0.04], ["escobilla", "....x.......x...", 0.08], ["bombo", "x.......o.......", 0.12, 0.4]] },
    jp: { t: 62, e: JAPON, ch: AJ, A: PAJ, B: PBJ, bpm: 80, c: 4, v: 1, mel: ["koto", 0, 0.5, "ad"], dos: ["bambu", 0, 0.32], ac: [["arp", "koto", "0.......2...3...", 57, 0.18], ["pad", "cuerdas", "", 57, 0.09]], ba: ["bajo", "R...............", 0.34], pe: [["templo", "........x.....o.", 0.07], ["taiko", "x...............", 0.13, 0.25], ["triangulo", "............x...................", 0.03]] },
    cn: { t: 60, e: CHINA, ch: AC, bpm: 88, c: 4, v: 1, mel: ["guzheng", 0, 0.46, "ad"], dos: ["violinChino", 0, 0.2], ac: [["arp", "guzheng", "0.1.2.3.4.3.2.1.", 60, 0.14], ["pad", "cuerdas", "", 55, 0.08]], ba: ["bajo", "R.......5.......", 0.36], pe: [["templo", "x.....x.x.......", 0.06], ["platillo", "................................................x...............", 0.05], ["bombo", "x.......x.......", 0.14, 0.45]] },
    in: { t: 60, e: MIXO, ch: AI, bpm: 90, c: 4, v: 1, mel: ["sitar", 0, 0.46, "ad"], dos: ["flauta", 0, 0.3], ac: [["dron", "tanpura", "5...8...8...1...", 48, 0.2]], ba: ["bajo", "R...............", 0.3], pe: [["na", "..x.x...x.x.x...", 0.11], ["ge", "x.....x....x....", 0.2], ["tin", "........o.......", 0.09, 0.3], ["riq", "x...o...x...o...", 0.035, 0.55]] },
    eg: { t: 62, e: HIJAZ, A: PAF, B: PBF, bpm: 94, c: 4, v: 1, mel: ["laud", 0, 0.52, "ad"], dos: ["ney", 0, 0.3], ac: [["dron", "laud", "1.....5.1...5...", 50, 0.15]], ba: ["bajo", "R.......R.5.....", 0.38], pe: [["dum", "x.......x.......", 0.22], ["tek", "..x...x.....x...", 0.1], ["riq", "o.x.o.x.o.x.o.x.", 0.04, 0.3]] },
    gr: { t: 62, e: MAYOR, bpm: 98, c: 4, v: 1, mel: ["buzuki", 0, 0.42, "tr"], dos: ["buzuki", 0, 0.38], seg: ["buzuki", -2, 0.22], ac: [["ras", "guitarra", "..a...a...a...a.", 57, 0.16]], ba: ["bajo", "R...5...R...5...", 0.46], pe: [["riq", "..x...x...x...x.", 0.04, 0.3], ["cajon", "x.......x.......", 0.14, 0.45]] },
    it: { t: 67, e: MAYOR, bpm: 116, c: 3, v: 1, mel: ["mandolina", -12, 0.42, "tr"], dos: ["acordeon", -12, 0.2], seg: ["mandolina", -2, 0.16, 0.4], ac: [["ras", "guitarra", "..a.a...a.a.", 57, 0.13], ["pad", "cuerdas", "", 55, 0.08]], ba: ["bajo", "R.....5.....", 0.46], pe: [["riq", "x.o.o.x.o.o.", 0.045, 0.2]] },
    fr: { t: 62, e: MENOR, A: PAM, B: PBM, bpm: 126, c: 3, v: 1, mel: ["acordeon", 0, 0.24], dos: ["clarinete", 0, 0.24], ac: [["ras", "guitarra", "....a...a...", 57, 0.17], ["arp", "piano", "....2...3...", 60, 0.1, 0.4]], ba: ["bajo", "R...........5...........", 0.5], pe: [["escobilla", "....x...x...", 0.06, 0.15], ["triangulo", "x.......................", 0.03, 0.4]] },
    es: { t: 57, e: HIJAZ, A: PAF, B: PBF, bpm: 104, c: 4, v: 1, mel: ["guitarra", 0, 0.52, "ad"], dos: ["guitarra", 12, 0.44], ac: [["ras", "guitarra", "b..xb.a.b..xb.ab", 57, 0.13]], ba: ["bajo", "R.....R.5...R...", 0.44], pe: [["palma", "....x.x.....x.x.", 0.09], ["cajon", "x.......x.x.....", 0.18, 0.2], ["cajonS", "....x.......x..o", 0.08, 0.4]] },
    do: { t: 57, e: MENOR, A: PAM, B: PBM, bpm: 116, c: 4, v: 1, mel: ["requinto", 0, 0.5], dos: ["requinto", 12, 0.4, "tr"], ac: [["arp", "requinto", "0.2.3.2.4.2.3.2.", 60, 0.2]], ba: ["bajo", "R.......5...8...", 0.5], pe: [["guira", "x.oxx.oxx.oxx.ox", 0.045], ["bongo", "x.o.x.o.x.o.X.o.", 0.08], ["tumba", "............x.x.", 0.12, 0.35]] },
    // --- la historia (la ciudad, la playa y Barcelona usan las de Venezuela, el Caribe y España) ---
    montana: { t: 64, e: DORICA, A: PAM, B: PBM, bpm: 112, c: 3, v: 1, mel: ["quena", 0, 0.32], dos: ["charango", 0, 0.42, "tr"], ac: [["ras", "charango", "b...a.b.a...", 64, 0.1], ["pad", "cuerdas", "", 57, 0.1]], ba: ["bajo", "R.......5...", 0.42], pe: [["bombo", "x.......o...", 0.2, 0.15], ["shaker", "..o.o...o.o.", 0.04, 0.4]] },
    pueblo: { t: 64, e: HIJAZ, A: PAF, B: PBF, bpm: 108, c: 3, v: 1, mel: ["guitarra", -12, 0.54, "ad"], dos: ["flauta", 0, 0.28], ac: [["ras", "guitarra", "b...a.a.b.a.", 55, 0.14]], ba: ["bajo", "R.......5...", 0.42], pe: [["castanuela", "x...x.x.x...", 0.07, 0.15], ["palma", "....x...x...", 0.06, 0.45]] },
  };
  // lo que se oye en la carrera: la del país, con un empuje de bombo y palmas por debajo
  const EMPUJE = { 4: [["bombo", "x...x...x...x...", 0.26], ["shaker", "..x...x...x...x.", 0.07], ["palma", "....x.......x...", 0.07]], 3: [["bombo", "x.....x.....", 0.26], ["shaker", "..x.x...x.x.", 0.06], ["palma", "....x...x...", 0.06]] };
  // para que todas suenen igual de fuertes (medido con herramientas/musica.mjs)
  const NIVEL = { inicio: 0.94, navidad: 0.57, tienda: 0.61, fin: 0.67, gaviota: 0.43, ve: 0.88, co: 0.59, pa: 0.65, hn: 0.44, mx: 0.9, us: 0.5, jp: 1.36, cn: 1.26, in: 1.36, eg: 1.07, gr: 1.04, it: 1.04, fr: 0.66, es: 0.95, do: 0.89, montana: 0.61, pueblo: 0.75 };

  // ---------- Notas de cada acorde ----------
  const grado = (st, g) => { const o = Math.floor((g - 1) / 7), i = ((g - 1) % 7 + 7) % 7; return st.t + st.e[i] + 12 * o; };
  function acorde(st, g) {
    if (st.ch) { const c = st.ch[g] || st.ch[1]; return c.map((x) => st.t + x); }
    return [grado(st, g), grado(st, g + 2), grado(st, g + 4)];
  }
  function colocar(ns, centro, n) { // las notas del acorde, juntas y alrededor de una altura
    const cl = [...new Set(ns.map((x) => ((x % 12) + 12) % 12))], out = [];
    let base = centro - 6;
    while (out.length < n) { for (let m = base; m < base + 12 && out.length < n; m++) if (cl.includes(((m % 12) + 12) % 12)) out.push(m); base += 12; }
    return out;
  }
  // el orden de las partes: entrada, tema, tema con otro instrumento, estribillo, tema y un respiro
  const FORMA = [["puente", 2], ["A", 8], ["A2", 8], ["B", 8], ["A", 8], ["puente", 4]];
  const COMPASES = FORMA.reduce((a, f) => a + f[1], 0);

  // ---------- Motor ----------
  function motor(ac, dest, opt) {
    const buf = new Map();
    const mezcla = ac.createGain(), filtro = ac.createBiquadFilter(), comp = ac.createDynamicsCompressor();
    filtro.type = "lowpass"; filtro.frequency.value = 9500; filtro.Q.value = 0.3;
    comp.threshold.value = -16; comp.ratio.value = 3; comp.attack.value = 0.01; comp.release.value = 0.2;
    mezcla.connect(filtro); filtro.connect(comp); comp.connect(dest);
    // un poco de sala, para que no suene seco
    const sala = ac.createGain(); sala.gain.value = 0.9;
    if (!opt.ligero) {
      const cv = ac.createConvolver(), n = Math.floor(ac.sampleRate * 1.3), ir = ac.createBuffer(2, n, ac.sampleRate);
      for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); let z = 0; for (let i = 0; i < n; i++) { const t = i / ac.sampleRate; z += (ruido() - z) * (0.55 * Math.exp(-t * 2.2) + 0.06); d[i] = z * Math.exp(-t / 0.28) * (t < 0.012 ? t / 0.012 : 1); } }
      cv.buffer = ir; sala.connect(cv); cv.connect(filtro);
    }
    let esc = null, prox = null, paso = 0, t0 = 0, fuerza = 0.3, sordina = 1, bus = null, tiras = null, carrera = false, vivo = true;

    // Los sonidos se guardan por nombre: «guitarra|60» o «_maracas». Las notas se calculan cada 3 semitonos y se
    // ajustan al tocarlas. En el juego los hace el ayudante; si una nota aún no está, se calla (nunca frena).
    const guarda = (k, a, f) => { const b = ac.createBuffer(1, a.length, SR); b.copyToChannel(a, 0); buf.set(k, { b, f }); };
    const haz = (k) => { if (k[0] === "_") guarda(k, golpe(PERC[k.slice(1)]), 0); else { const [i, m] = k.split("|"); guarda(k, ...hazNota(i, Number(m))); } };
    let obrero = null;
    const pedidos = new Set();
    if (!opt.fuera && window.Worker) {
      try {
        obrero = new Worker(opt.archivo || "musica.js");
        obrero.onmessage = (e) => { const { k, a, f } = e.data; pedidos.delete(k); if (vivo) guarda(k, a, f); };
        obrero.onerror = () => { obrero = null; for (const k of pedidos) cola.push(k); pedidos.clear(); aMano(); }; // sin ayudante: poco a poco aquí
      } catch (e) { obrero = null; }
    }
    const pieza = (k) => { let r = buf.get(k); if (!r && opt.fuera) { haz(k); r = buf.get(k); } return r; };
    const sonido = (nombre, midi) => pieza(nombre + "|" + Math.round(midi / 3) * 3);
    const tambor = (nombre) => { const r = pieza("_" + nombre); return r && r.b; };
    function tira(pan, eco) { // un canal de la mesa de mezclas para cada instrumento
      const g = ac.createGain(); let u = g;
      if (ac.createStereoPanner && pan) { const p = ac.createStereoPanner(); p.pan.value = pan; g.connect(p); u = p; }
      u.connect(bus);
      if (eco) { const e = ac.createGain(); e.gain.value = eco; u.connect(e); e.connect(bus.eco); }
      return g;
    }
    function nota(canal, nombre, midi, t, dur, vol) {
      if (vol <= 0.002) return;
      const r = sonido(nombre, midi); if (!r) return false;
      const s = ac.createBufferSource(), g = ac.createGain(), o = INS[nombre];
      s.buffer = r.b; s.playbackRate.value = mtof(midi) / r.f;
      const largo = o.g === soplo; // los mantenidos se cortan al acabar la nota; los demás se apagan solos
      let fin = 0;
      g.gain.setValueAtTime(vol, t);
      if (largo) { const f = Math.min(dur, (o.dur - 0.15) / s.playbackRate.value); g.gain.setValueAtTime(vol, t + f * 0.8); g.gain.linearRampToValueAtTime(0.0001, t + f + 0.07); fin = t + f + 0.09; }
      else if (dur < 0.5) { g.gain.setValueAtTime(vol, t + dur); g.gain.linearRampToValueAtTime(vol * 0.35, t + dur + 0.25); }
      s.connect(g); g.connect(canal); s.start(t); if (fin) s.stop(fin);
      return true;
    }
    function toque(canal, nombre, t, vol) {
      const b = vol > 0.002 && tambor(nombre);
      if (!b) return false;
      const s = ac.createBufferSource(), g = ac.createGain();
      s.buffer = b; s.playbackRate.value = 0.985 + azar() * 0.03; g.gain.value = vol;
      s.connect(g); g.connect(canal); s.start(t);
      return true;
    }
    const parte = (c) => { let k = c % COMPASES; for (const [n, l] of FORMA) { if (k < l) return [n, k]; k -= l; } return ["A", 0]; };
    function acordeEn(st, c, p) {
      const [n, k] = parte(c), pr = n === "B" ? st.B || PB : n === "puente" ? PUENTE : st.A || PA, a = pr[k % pr.length];
      return acorde(st, a.length > 1 && p >= (st.c === 3 ? 6 : 8) ? a[1] : a[0]);
    }
    function melodia(st, voz, canal, ev, t, dp, trasp, vol) {
      const [, , , modo] = voz;
      for (const [, g, l] of ev) {
        const m = grado(st, g + trasp) + (voz[1] || 0), d = l * dp;
        if (modo === "tr" && l >= 4 && dp * 2 < 0.4) { const n = Math.floor(l / 1); for (let i = 0; i < n; i++) nota(canal, voz[0], m, t + i * dp, dp, vol * (i % 2 ? 0.45 : 0.62) * (i === 0 ? 1.4 : 1)); } // trémolo
        else {
          if (modo === "ad" && l >= 4) { nota(canal, voz[0], grado(st, g + trasp + 1) + (voz[1] || 0), t, 0.05, vol * 0.45); nota(canal, voz[0], m, t + Math.min(0.07, dp * 0.6), d, vol); } // adorno
          else nota(canal, voz[0], m, t, d * 0.95, vol);
        }
      }
    }
    function tocar(st, ti, p, c, t, dp) {
      const larg = st.c === 3 ? 12 : 16, abs = c * larg + p, [n, k] = parte(c), F = fuerza;
      const vel = (0.94 + azar() * 0.12), pul = p % 4 === 0 ? 1 : 0.86;
      // tema
      if (n !== "puente") {
        const T = st.c === 3 ? T3 : T4, linea = (n === "B" ? T.B : T.A)[k], ev = linea.filter((e) => e[0] === p);
        const voz = n === "A2" ? st.dos : st.mel, esB = n === "B";
        if (ev.length) {
          melodia(st, voz, n === "A2" ? ti.dos : ti.mel, ev, t, dp, 0, voz[2] * vel * (esB ? 0.95 : 1));
          if (st.seg && F >= (st.seg[3] || 0) && n !== "A2") melodia(st, [st.seg[0], st.mel[1] || 0, 0, st.mel[3]], ti.seg, ev, t + 0.008, dp, st.seg[1], st.seg[2] * vel);
        }
      } else if (p % (st.c === 3 ? 12 : 16) === 0 && c % 2 === 0 && c > 1) {
        // en el respiro, solo el saludo de la casa: «Els-pa-NETS»
        [[0, 5], [1, 6], [2, 8]].forEach(([i, g]) => nota(ti.dos, st.dos[0], grado(st, g) + (st.dos[1] || 0), t + i * dp * 2, i === 2 ? 0.7 : 0.2, st.dos[2] * 0.7));
      }
      const ac1 = acordeEn(st, c, p);
      st.ac.forEach((a, i) => {
        const [tipo, ins, pat, centro, vol, min] = a, canal = ti.ac[i];
        if (min && F < min) return;
        if (tipo === "pad") { if (p === 0 || (p === larg / 2 && acordeEn(st, c, 0)[0] !== ac1[0])) colocar(ac1, centro, 3).forEach((m) => nota(canal, ins, m, t, dp * larg * (acordeEn(st, c, 0)[0] !== acordeEn(st, c, larg - 1)[0] ? 0.5 : 1), vol)); return; }
        const ch = pat[abs % pat.length];
        if (ch === "." || ch === undefined) return;
        if (tipo === "arp") { const ns = colocar(ac1, centro, 6); nota(canal, ins, ns[Number(ch) % 6], t, dp * 3, vol * vel * pul); return; }
        if (tipo === "dron") { nota(canal, ins, centro + ((st.t % 12) - (centro % 12)) + (ch === "5" ? 7 : ch === "8" ? 12 : 0), t, dp * 8, vol * vel); return; }
        const ns = colocar(ac1, centro, 4);
        if (ch === "x") { toque(canal, "seco", t, vol * 0.5); return; }
        (ch === "a" ? ns.slice(1).reverse() : ns).forEach((m, j) => nota(canal, ins, m, t + j * 0.011, dp * 2.4, vol * vel * (ch === "a" ? 0.72 : 1)));
      });
      if (st.ba) {
        const ch = st.ba[1][abs % st.ba[1].length];
        if (ch !== ".") {
          const raiz = ac1[0], tercera = ac1[1], quinta = st.ch ? ac1[1] : ac1[2];
          let m = ch === "5" ? quinta : ch === "3" ? tercera : ch === "6" ? raiz + 9 : raiz;
          while (m > 48) m -= 12; while (m < 36) m += 12;
          if (ch === "8") m += 12;
          nota(ti.ba, st.ba[0], m, t, dp * 5, st.ba[2] * vel);
        }
      }
      const pe = carrera ? st.pe.concat(EMPUJE[st.c]) : st.pe;
      pe.forEach((q, i) => {
        if (q[3] && F < q[3] && !carrera) return;
        const ch = q[1][abs % q[1].length];
        if (ch !== ".") toque(ti.pe[Math.min(i, ti.pe.length - 1)], q[0], t, q[2] * 1.7 * vel * (ch === "X" ? 1.35 : ch === "o" ? 0.5 : 1));
      });
    }
    function montar(id) { // prepara la mesa de una escena nueva
      const st = S[id];
      limpia(id);
      bus = ac.createGain(); bus.gain.value = (NIVEL[id] || 1) * 0.9; bus.connect(mezcla);
      bus.eco = ac.createGain(); bus.eco.gain.value = bus.gain.value; bus.eco.connect(sala);
      tiras = { mel: tira(0.08, 0.3), dos: tira(-0.1, 0.34), seg: tira(-0.28, 0.25), ac: st.ac.map((a, i) => tira(i % 2 ? -0.35 : 0.32, 0.2)), ba: tira(0, 0.03), pe: [tira(-0.2, 0.1), tira(0.25, 0.12), tira(0.12, 0.08), tira(-0.1, 0.05), tira(0.2, 0.05), tira(0, 0.05)] };
    }
    function soltar(b, t) { // la escena que se va se apaga suave
      b.gain.setTargetAtTime(0, t, 0.22); b.eco.gain.setTargetAtTime(0, t, 0.3);
      if (!opt.fuera) setTimeout(() => { try { b.disconnect(); b.eco.disconnect(); } catch (e) {} }, 3500);
    }
    const dpaso = (st) => 60 / (st.bpm * (carrera ? 1.12 : 1)) / 4;
    function avanza(hasta) {
      if (!esc && prox && lista(prox)) { esc = prox; prox = null; paso = 0; montar(esc); }
      if (!esc) return;
      while (t0 < hasta) {
        let st = S[esc]; const larg = st.c === 3 ? 12 : 16;
        if (prox && prox !== esc && paso % larg === 0 && lista(prox)) { const viejo = bus; esc = prox; prox = null; paso = 0; montar(esc); soltar(viejo, t0); st = S[esc]; }
        const L = st.c === 3 ? 12 : 16, p = paso % L, c = Math.floor(paso / L), dp = dpaso(st);
        // el balanceo del jazz: la segunda corchea llega un poco tarde
        const sw = st.sw ? (p % 4 === 2 ? st.sw : p % 4 ? st.sw * 0.5 : 0) * dp : 0;
        tocar(st, tiras, p, c, t0 + sw + azar() * 0.005, dp);
        paso++; t0 += dp;
      }
    }
    const memo = {};
    // calcula poco a poco los sonidos de una escena, para que no se note al entrar
    function piezas(id) {
      if (memo[id]) return memo[id];
      const st = S[id], v = new Set(), add = (i, m) => v.add(i + "|" + Math.round(m / 3) * 3);
      if (!st) return [];
      for (const T of [(st.c === 3 ? T3 : T4)]) for (const [par, voces] of [["A", [st.mel, st.dos]], ["B", [st.mel]]]) for (const b of T[par]) for (const [, g] of b) {
        for (const z of voces) { add(z[0], grado(st, g) + (z[1] || 0)); if (z[3] === "ad") add(z[0], grado(st, g + 1) + (z[1] || 0)); }
        if (st.seg) add(st.seg[0], grado(st, g + st.seg[1]) + (st.mel[1] || 0));
      }
      const gs = [1, 2, 4, 5, 6];
      for (const a of st.ac) if (a[0] === "dron") [0, 7, 12].forEach((x) => add(a[1], a[3] + ((st.t % 12) - (a[3] % 12)) + x)); else for (const g of gs) colocar(acorde(st, g), a[3], a[0] === "pad" ? 3 : 6).forEach((m) => add(a[1], m));
      if (st.ba) for (let m = 36; m <= 60; m += 3) add(st.ba[0], m);
      return (memo[id] = [...v].concat(st.pe.concat(EMPUJE[st.c]).map((q) => "_" + q[0])));
    }
    const lista = (id) => opt.fuera || piezas(id).every((k) => buf.has(k));
    // los golpes y notas sueltas que usan los efectos del juego: siempre a mano
    const FIJOS = ["_madera", "_palma"]; for (const [i, a, b] of [["celesta", 60, 96], ["marimba", 48, 84], ["vibra", 54, 84]]) for (let m = a; m <= b; m += 3) FIJOS.push(i + "|" + m);
    const cola = [];
    let calculando = 0, ultimas = [];
    function pide(ks) {
      for (const k of ks) {
        if (buf.has(k) || pedidos.has(k) || cola.includes(k)) continue;
        if (obrero) { pedidos.add(k); obrero.postMessage(k); } else cola.push(k);
      }
      if (cola.length) aMano();
    }
    function aMano() {
      if (opt.fuera) { while (cola.length) haz(cola.shift()); return; }
      if (!calculando) calculando = setInterval(() => { if (!cola.length || !vivo) { clearInterval(calculando); calculando = 0; return; } haz(cola.shift()); }, 40);
    }
    const preparar = (id) => pide(piezas(id));
    // para no llenar la memoria del móvil: solo se guardan los sonidos de las últimas escenas
    function limpia(id) {
      ultimas = [id].concat(ultimas.filter((x) => x !== id)).slice(0, 3);
      if (opt.fuera) return;
      const vale = new Set(FIJOS.concat(...ultimas.map(piezas), prox ? piezas(prox) : []));
      for (const k of buf.keys()) if (!vale.has(k)) buf.delete(k);
    }
    if (!opt.fuera) pide(FIJOS);
    const midiDe = (g) => (S[esc] ? grado(S[esc], g) : 60 + MAYOR[(((g - 1) % 7) + 7) % 7] + 12 * Math.floor((g - 1) / 7));
    return {
      escena(id) { if (!S[id]) return; if (id === esc) { prox = null; return; } if (id === prox) return; preparar(id); prox = id; },
      preparar, avanza, empieza(t) { t0 = t; },
      reloj: () => t0, ir: () => esc, falta: () => cola.length + pedidos.size, memoria: () => { let n = 0; for (const r of buf.values()) n += r.b.length * 4; return Math.round(n / 1e5) / 10; },
      fuerza(x) { fuerza = Math.max(0, Math.min(1, x)); },
      carrera(x) { carrera = !!x; },
      // con una ventana delante o en pausa, la música se oye como desde la habitación de al lado
      sordina(x) { if (x === sordina) return; sordina = x; const t = ac.currentTime; filtro.frequency.setTargetAtTime(x >= 1 ? 9500 : 900, t, 0.12); mezcla.gain.setTargetAtTime(x, t, 0.12); },
      nota: midiDe,
      // tocar unas notas del tema, en el tono y con el instrumento del sitio
      firma(notas, vol) { if (!bus) return; const st = S[esc], t = ac.currentTime + 0.02; for (const [d, g, l] of notas) nota(tiras.dos, st.dos[0], grado(st, g) + (st.dos[1] || 0), t + d, l, st.dos[2] * (vol || 1)); },
      // una nota suelta para los efectos (grado de la escala que suena), directa a donde se diga
      suelta: (ins, g, vol, t, dest) => nota(dest, ins, g == null ? 60 : midiDe(g), t, 2, vol),
      golpe: (n, vol, t, dest) => toque(dest, n, t, vol),
      cierra() { vivo = false; clearInterval(calculando); if (obrero) obrero.terminate(); },
    };
  }

  // ---------- Lo que usa el juego ----------
  let M = null, AC0 = null, reloj = 0, activa = true, pend = null;
  const FIRMAS = {
    saludo: [[0, 5, 0.14], [0.13, 6, 0.14], [0.26, 8, 0.6]],
    pais: [[0, 5, 0.14], [0.12, 6, 0.14], [0.24, 8, 0.2], [0.42, 10, 0.2], [0.54, 12, 0.6]],
    victoria: [[0, 5, 0.14], [0.12, 6, 0.14], [0.24, 8, 0.24], [0.44, 5, 0.14], [0.56, 6, 0.14], [0.68, 8, 0.2], [0.82, 10, 0.2], [0.96, 12, 0.9]],
  };
  function late() {
    if (!M || !AC0 || AC0.state !== "running") return;
    const t = AC0.currentTime;
    if (M.reloj() < t) M.empieza(t + 0.08); // tras una pausa del navegador, seguir desde ahora
    if (activa) M.avanza(t + 0.22);
  }
  window.ElsPanetsMusica = {
    arranca(ac, dest, ligero) { if (M) return; AC0 = ac; M = motor(ac, dest, { ligero }); M.empieza(ac.currentTime + 0.15); if (pend) M.escena(pend); reloj = setInterval(late, 60); },
    escena(id) { pend = id; if (M) M.escena(id); },
    preparar(id) { if (M && S[id]) M.preparar(id); },
    fuerza: (x) => M && M.fuerza(x), sordina: (x) => M && M.sordina(x), carrera: (x) => M && M.carrera(x),
    // encendida o apagada desde Ajustes: apagada no gasta nada
    activa(x) { activa = !!x; },
    firma(k, vol) { if (M && activa && FIRMAS[k]) { M.firma(FIRMAS[k], vol); return true; } return false; },
    // una nota de la escala que está sonando, para que los efectos vayan afinados con la música
    hz: (g) => mtof(M ? M.nota(g) : 60 + MAYOR[(((g - 1) % 7) + 7) % 7] + 12 * Math.floor((g - 1) / 7)),
    // una nota de la escala que suena, con un instrumento, para los efectos del juego. false = aún no está lista
    toca: (ins, g, vol, espera, dest) => !!M && !!M.suelta(ins, g, vol, AC0.currentTime + (espera || 0), dest),
    golpe: (n, vol, espera, dest) => !!M && !!M.golpe(n, vol, AC0.currentTime + (espera || 0), dest),
    escenas: () => Object.keys(S),
    falta: () => (M ? M.falta() : 0), memoria: () => (M ? M.memoria() : 0),
    ahora: () => (M ? M.ir() : null),
    // para revisarla: calcula unos segundos de una escena sin tocarla
    async dibuja(id, segs, o = {}) {
      const ac = new OfflineAudioContext(2, Math.floor(44100 * segs), 44100), m = motor(ac, ac.destination, { fuera: true });
      m.fuerza(o.fuerza == null ? 1 : o.fuerza); m.carrera(o.carrera); m.empieza(0.02); m.escena(id); m.avanza(segs - 0.5);
      return ac.startRendering();
    },
    _S: S, _T: { T3, T4, PA, PB }, _NIVEL: NIVEL, _grado: grado, _acorde: acorde, _parte: FORMA, _INS: INS, _hz: mtof,
  };
})();
