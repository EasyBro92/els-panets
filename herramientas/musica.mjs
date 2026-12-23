// Revisa la música sin tener que escucharla entera (23/12/2026): calcula cada escena y mide
// volumen, picos, brillo, notas que chocan con el acorde y afinación de los instrumentos.
// node herramientas/musica.mjs                → tabla con todas
// node herramientas/musica.mjs --wav jp es    → además guarda esas en herramientas/personas/salida/*.wav
import { createRequire } from "module";
import fs from "fs";
import { fileURLToPath } from "url";
const require = createRequire("C:/Users/Isidro/Documents/apps isidro/Apps de claude/roadtrip-euskadi-2026/package.json");
const { chromium } = require("playwright");
const dir = fileURLToPath(new URL("./", import.meta.url)), src = fs.readFileSync(dir + "../musica.js", "utf8");
const wavs = process.argv.includes("--wav") ? process.argv.slice(process.argv.indexOf("--wav") + 1) : [];
const SEGS = Number(process.env.SEGS) || 26;
const b = await chromium.launch({ channel: "msedge", headless: true }), page = await b.newPage();
page.on("pageerror", (e) => console.log("ERROR", e.message));
page.on("console", (m) => console.log("·", m.text()));
await page.goto("about:blank"); await page.addScriptTag({ content: src });
// choques: notas largas o en tiempo fuerte que quedan a un semitono de una nota del acorde
const choques = await page.evaluate(() => {
  const M = window.ElsPanetsMusica, out = {};
  for (const [id, st] of Object.entries(M._S)) {
    const T = st.c === 3 ? M._T.T3 : M._T.T4, L = st.c === 3 ? 12 : 16, r = [];
    for (const [par, pr] of [["A", st.A || M._T.PA], ["B", st.B || M._T.PB]]) T[par].forEach((bar, k) => {
      for (const [p, g, l] of bar) {
        const a = pr[k % pr.length], ch = M._acorde(st, a.length > 1 && p >= L / 2 ? a[1] : a[0]), m = M._grado(st, g);
        const cl = ch.map((x) => (((m - x) % 12) + 12) % 12), dentro = cl.includes(0);
        const roce = cl.some((x) => x === 1 || x === 11);
        if (!dentro && roce && l >= 4) r.push(par + (k + 1) + ":g" + g + "(" + l + ")");
      }
    });
    out[id] = r;
  }
  return out;
});
const niveles = await page.evaluate(() => window.ElsPanetsMusica._NIVEL);
const solo = (process.env.SOLO || '').split(',').filter(Boolean);
const fila = [];
for (const id of await page.evaluate(() => window.ElsPanetsMusica.escenas())) {
  if (solo.length && !solo.includes(id)) continue;
  const r = await page.evaluate(async ([id, segs, wav]) => {
    const t0 = performance.now(), buf = await window.ElsPanetsMusica.dibuja(id, segs), ms = performance.now() - t0;
    const l = buf.getChannelData(0), d = buf.getChannelData(1), n = l.length;
    // volumen parecido al oído: se quitan los graves muy bajos (paso alto sencillo) antes de medir
    let pico = 0, sum = 0, y = 0, xp = 0, dif = 0, tot = 0; const trozos = []; let tr = 0;
    for (let i = 0; i < n; i++) {
      const x = (l[i] + d[i]) / 2; pico = Math.max(pico, Math.abs(l[i]), Math.abs(d[i]));
      y = 0.985 * (y + x - xp); dif += (x - xp) * (x - xp); tot += x * x; xp = x; tr += y * y;
      if (i % 22050 === 22049) { trozos.push(tr / 22050); tr = 0; }
    }
    trozos.sort((a, b) => b - a); const top = trozos.slice(0, Math.floor(trozos.length * 0.6)); // lo que suena, sin los silencios
    const rms = Math.sqrt(top.reduce((a, b) => a + b, 0) / top.length);
    const brillo = (Math.sqrt(dif / tot) * 44100) / (2 * Math.PI);
    let w = null;
    if (wav) { const o = new Int16Array(n * 2); for (let i = 0; i < n; i++) { o[2 * i] = Math.max(-1, Math.min(1, l[i] * 0.9 / pico)) * 32767; o[2 * i + 1] = Math.max(-1, Math.min(1, d[i] * 0.9 / pico)) * 32767; } let s = ""; const u = new Uint8Array(o.buffer); for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); w = btoa(s); }
    return { rms, pico, brillo, ms, w };
  }, [id, SEGS, wavs.includes(id) || wavs.includes("todas")]);
  if (r.w) { const pcm = Buffer.from(r.w, "base64"), h = Buffer.alloc(44); h.write("RIFF", 0); h.writeUInt32LE(36 + pcm.length, 4); h.write("WAVEfmt ", 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(44100, 24); h.writeUInt32LE(176400, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write("data", 36); h.writeUInt32LE(pcm.length, 40); fs.mkdirSync(dir + "personas/salida", { recursive: true }); fs.writeFileSync(dir + "personas/salida/" + id + ".wav", Buffer.concat([h, pcm])); }
  fila.push({ id, rms: r.rms, ajuste: +(0.075 / r.rms).toFixed(2), dB: +(20 * Math.log10(r.rms)).toFixed(1), pico: +r.pico.toFixed(2), brillo: Math.round(r.brillo), ms: Math.round(r.ms), choques: choques[id].join(" ") });
}
console.table(fila.map(({ rms, ...x }) => x));
// afinación: cada instrumento, tres notas, contra la frecuencia que toca
const afina = await page.evaluate(() => {
  const M = window.ElsPanetsMusica, out = [];
  for (const [n, o] of Object.entries(M._INS)) {
    let peor = 0;
    for (const m of n === "bajo" || n === "tanpura" ? [36, 45, 48] : [55, 62, 72]) {
      const [a, f0] = o.g(M._hz(m), o), i0 = 5000, L = 6000; let best = 0, bl = 0; const T = 24000 / f0;
      const cor = (l) => { let c = 0, e1 = 0, e2 = 0; for (let i = 0; i < L; i++) { const x = a[i0 + i] || 0, y = a[i0 + i + l] || 0; c += x * y; e1 += x * x; e2 += y * y; } return c / Math.sqrt(e1 * e2 + 1e-12); };
      const k = Math.max(1, Math.round(900 / T)), c0 = Math.round(T * k), R = Math.ceil(T * 0.4); // varios ciclos a la vez, para afinar más
      for (let l = c0 - R; l <= c0 + R; l++) { const c = cor(l); if (c > best) { best = c; bl = l; } }
      const y0 = cor(bl - 1), y2 = cor(bl + 1), d = (y0 - y2) / (2 * (y0 - 2 * best + y2) || 1), cents = 1200 * Math.log2((T * k) / (bl + d));
      if (Math.abs(cents) > Math.abs(peor)) peor = cents;
    }
    out.push(n + " " + peor.toFixed(1));
  }
  return out;
});
console.log("afinación (centésimas de semitono, la peor de tres notas): " + afina.join(" · "));
if (process.argv.includes("--niveles")) console.log("NIVEL = " + JSON.stringify(Object.fromEntries(fila.map((f) => [f.id, +((niveles[f.id] || 1) * f.ajuste).toFixed(2)]))));
await b.close();
