// La comida típica de cada país de la vuelta al mundo (05/12/2026).
// En vez de empanadillas, en cada país se come lo suyo: arepas en Venezuela, tacos en México,
// sushi en Japón, pizza en Italia... Vale lo mismo que una empanadilla y se coge igual.
// Cada comida se dibuja una sola vez en un lienzo pequeño y en la partida solo se copia.
// Nada se mueve ni parpadea.
(function () {
  "use strict";
  const TAU = Math.PI * 2, OL = "#4a2a12";
  const BW = 60, BH = 52; // caja de cada dibujo, con el centro en medio
  let c = null; // contexto en el que se está pintando

  // ---------- ayudas de dibujo ----------
  const ink = (w) => { c.strokeStyle = OL; c.lineWidth = w || 1.8; c.stroke(); };
  const fill = (col, w) => { c.fillStyle = col; c.fill(); if (w !== 0) ink(w); };
  function vg(y0, y1, cols) { const g = c.createLinearGradient(0, y0, 0, y1); cols.forEach((k, i) => g.addColorStop(i / (cols.length - 1), k)); return g; }
  function rg(x, y, r, cols) { const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r); cols.forEach((k, i) => g.addColorStop(i / (cols.length - 1), k)); return g; }
  function dot(x, y, r, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
  function oval(x, y, rx, ry, col, rot) { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, TAU); c.fill(); }
  function rr(x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath(); c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  function line(col, w, ...p) {
    c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
    c.stroke();
  }
  const shine = (x, y, rx, ry, rot) => oval(x, y, rx, ry, "rgba(255,255,255,0.45)", rot);
  // un círculo un poco irregular (siempre igual)
  function blob(x, y, r, seed) {
    c.beginPath();
    for (let i = 0; i <= 16; i++) {
      const a = (i / 16) * TAU, k = r * (1 + 0.07 * Math.sin(a * 3 + seed) + 0.04 * Math.sin(a * 5 + seed * 2));
      if (i) c.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k); else c.moveTo(x + Math.cos(a) * k, y + Math.sin(a) * k);
    }
    c.closePath();
  }

  // ---------- las comidas, en el orden de la vuelta ----------
  const DEFS = [
    // 0 Venezuela: arepa abierta con reina pepiada (pollo con aguacate)
    { name: "Arepa", paint() {
      rr(-18, 1, 36, 10, 5); fill(vg(1, 11, ["#f2c66c", "#c98a2e"]));
      oval(0, 1.5, 18.5, 5, "#9fcb63"); ink(1.4);
      for (const [x, y] of [[-11, 0], [-4, 2.5], [5, 0.5], [12, 2]]) oval(x, y, 2.6, 1.6, "#fff7e6");
      for (const [x, y] of [[-7, 1], [9, 2.6], [1, 3]]) dot(x, y, 1.1, "#5f8f2e");
      c.beginPath(); c.ellipse(0, -1, 18, 10, 0, Math.PI, TAU); c.closePath(); fill(vg(-11, -1, ["#f8d892", "#e3a64a"]));
      for (const [x, y, r] of [[-9, -5, 1.6], [-2, -8, 1.3], [7, -5, 1.7], [12, -3, 1.1], [-13, -2.5, 1.1]]) dot(x, y, r, "rgba(140,80,20,0.55)");
      shine(-5, -6, 6, 2.2, -0.15);
    } },
    // 1 Colombia: buñuelos dorados
    { name: "Buñuelo", paint() {
      blob(11, 6, 10, 2); fill(rg(11, 6, 10, ["#ffe199", "#eaa53c", "#b86d1d"]));
      blob(-3, 0, 14.5, 5); fill(rg(-3, 0, 14.5, ["#ffe7a8", "#eaa53c", "#b86d1d"]));
      c.strokeStyle = "rgba(150,80,20,0.45)"; c.lineWidth = 1.2;
      for (const [x, y, a] of [[-10, 4, 0.4], [3, 7, -0.3], [4, -6, 0.9], [14, 9, 0.2]]) { c.beginPath(); c.arc(x, y, 3, a, a + 1.6); c.stroke(); }
      shine(-8, -6, 5, 3, -0.5);
    } },
    // 2 Panamá: patacones (plátano verde aplastado y frito)
    { name: "Patacón", paint() {
      for (const [x, y, r, s] of [[-6, -4, 13, 1], [6, 4, 13.5, 4]]) {
        blob(x, y, r, s); fill(rg(x, y, r, ["#fbe58a", "#f0c64a", "#d39a2e"]));
        c.strokeStyle = "rgba(160,100,20,0.5)"; c.lineWidth = 1.1;
        for (let i = 0; i < 5; i++) { const a = i * 1.26 + s; c.beginPath(); c.moveTo(x + Math.cos(a) * 3, y + Math.sin(a) * 3); c.lineTo(x + Math.cos(a) * (r - 3), y + Math.sin(a) * (r - 3)); c.stroke(); }
        for (const [dx, dy] of [[-4, -3], [3, -5], [5, 2], [-2, 5], [-6, 1]]) dot(x + dx, y + dy, 0.8, "#ffffff");
      }
    } },
    // 3 Honduras: nacatamal envuelto en hoja de plátano y atado
    { name: "Nacatamal", paint() {
      rr(-19, -11, 38, 24, 4); fill(vg(-11, 13, ["#6dba52", "#2f7d32"]));
      c.strokeStyle = "rgba(210,255,190,0.35)"; c.lineWidth = 1;
      for (let x = -15; x <= 15; x += 6) { c.beginPath(); c.moveTo(x, -10); c.lineTo(x + 3, 12); c.stroke(); }
      c.beginPath(); c.moveTo(-19, -9); c.lineTo(19, -9); c.lineTo(12, -2); c.lineTo(-12, -2); c.closePath(); fill("#4a9a3e", 1.4);
      for (const p of [[0, -11, 0, 13], [-19, 2, 19, 2]]) { line(OL, 3.6, ...p); line("#efe0b0", 2, ...p); }
      oval(-3.5, 1, 3.5, 2.2, "#efe0b0", -0.4); ink(1.1); oval(3.5, 1, 3.5, 2.2, "#efe0b0", 0.4); ink(1.1);
      dot(0, 2, 1.6, "#d9c58f");
    } },
    // 4 México: taco con carne, lechuga, tomate y queso
    { name: "Taco", paint() {
      // la otra mitad de la tortilla, por detrás
      c.beginPath(); c.moveTo(-19, -5); c.lineTo(17, -17); c.quadraticCurveTo(25, 4, 2, 12); c.quadraticCurveTo(-16, 10, -19, -5); c.closePath(); fill(vg(-17, 10, ["#f9d36a", "#d8962a"]));
      for (const [x, y] of [[-12, -5], [-5, -7], [3, -6], [10, -7], [15, -4]]) { oval(x, y, 4.5, 3.5, "#8a4b26"); }
      c.strokeStyle = "#5aa83a"; c.lineWidth = 3; c.lineJoin = "round"; c.beginPath(); c.moveTo(-18, -4);
      for (let x = -15; x <= 18; x += 3) c.lineTo(x, x % 2 ? -10 : -6);
      c.stroke();
      for (const [x, y] of [[-9, -10], [0, -11], [8, -10], [14, -8]]) { rr(x - 1.8, y - 1.8, 3.6, 3.6, 0.8); fill("#e63946", 0.9); }
      c.strokeStyle = "#ffd23f"; c.lineWidth = 1.4;
      for (const [x, y] of [[-13, -9], [-3, -12], [5, -12], [12, -11]]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 3, y + 2.5); c.stroke(); }
      c.beginPath(); c.moveTo(-20, -4); c.ellipse(0, -4, 20, 16, 0, Math.PI, 0, true); c.closePath(); fill(vg(-4, 12, ["#ffd65a", "#e7a32c"]));
      for (const [x, y] of [[-12, 2], [-4, 7], [6, 4], [12, 0], [1, 1]]) dot(x, y, 1.2, "rgba(150,90,20,0.5)");
      shine(-9, 0, 5, 2, 0.4);
    } },
    // 5 Estados Unidos: hamburguesa
    { name: "Hamburguesa", paint() {
      rr(-17, 8, 34, 7, 3); fill(vg(8, 15, ["#eaa955", "#c9802e"]));
      rr(-18, 2, 36, 7, 3.5); fill("#6b3a1e");
      for (const x of [-11, -3, 5, 12]) dot(x, 5.5, 1, "#4a2412");
      c.beginPath(); c.moveTo(-18, 1); c.lineTo(18, 1); c.lineTo(16, 4); c.lineTo(7, 4); c.lineTo(4, 8.5); c.lineTo(1, 4); c.lineTo(-14, 4); c.closePath(); fill("#ffcf3a", 1.2);
      rr(-15, -2.5, 30, 3.5, 1.7); fill("#e63946", 1.2);
      c.strokeStyle = "#5fb043"; c.lineWidth = 3; c.beginPath(); c.moveTo(-18, -2);
      for (let x = -15; x <= 18; x += 3) c.lineTo(x, x % 2 ? -1 : -3.5);
      c.stroke();
      c.beginPath(); c.ellipse(0, -3, 18, 12, 0, Math.PI, TAU); c.closePath(); fill(vg(-15, -3, ["#f7cb78", "#d98b2f"]));
      for (const [x, y, a] of [[-9, -8, 0.3], [-3, -11, -0.2], [4, -9, 0.4], [10, -7, -0.3], [0, -6, 0.1], [-13, -5, 0.6]]) oval(x, y, 1.6, 0.9, "#fff6dc", a);
      shine(-6, -10, 5, 2, -0.2);
    } },
    // 6 Japón: sushi (nigiri de salmón con su tira de alga)
    { name: "Sushi", paint() {
      rr(-17, -1, 34, 13, 6); fill("#fbfbf4");
      for (const [x, y, a] of [[-11, 4, 0.3], [-5, 8, -0.4], [2, 5, 0.2], [8, 8, 0.6], [12, 3, -0.2]]) oval(x, y, 2, 1, "#e6e6da", a);
      c.beginPath(); c.moveTo(-19, 1); c.quadraticCurveTo(-18, -9, -6, -9); c.lineTo(12, -10); c.quadraticCurveTo(21, -8, 19, 2); c.quadraticCurveTo(0, -2, -19, 1); c.closePath();
      fill(vg(-10, 2, ["#ff9a6c", "#f26b3a"]));
      c.save(); c.clip(); c.strokeStyle = "rgba(255,240,230,0.85)"; c.lineWidth = 1.5;
      for (let x = -16; x <= 20; x += 6) { c.beginPath(); c.moveTo(x, -10); c.quadraticCurveTo(x + 3, -4, x - 1, 2); c.stroke(); }
      c.restore();
      rr(-3, -10, 6, 22, 1); fill("#1f2f24", 1.4);
    } },
    // 7 China: bao (bollo al vapor)
    { name: "Bao", paint() {
      c.beginPath(); c.moveTo(-17, 10); c.bezierCurveTo(-20, -6, -8, -15, 0, -14); c.bezierCurveTo(8, -15, 20, -6, 17, 10); c.quadraticCurveTo(0, 14, -17, 10); c.closePath();
      fill(rg(0, -2, 20, ["#ffffff", "#f6efdf", "#dccdb0"]));
      c.strokeStyle = "rgba(160,140,110,0.6)"; c.lineWidth = 1.2;
      for (const [x, y] of [[-10, -3], [-5, 0], [0, 1], [5, 0], [10, -3]]) { c.beginPath(); c.moveTo(0, -12); c.quadraticCurveTo(x * 0.4, -7, x, y); c.stroke(); }
      oval(0, -12.5, 3, 2.2, "#f7efdf"); ink(1.2);
      shine(-8, -4, 4, 2.5, -0.6);
    } },
    // 8 India: samosa
    { name: "Samosa", paint() {
      c.lineJoin = "round";
      c.beginPath(); c.moveTo(0, -16); c.lineTo(19, 12); c.lineTo(-19, 12); c.closePath(); fill(vg(-16, 12, ["#f6cc72", "#d48a2c"]), 2);
      line("rgba(140,80,20,0.45)", 1.4, 0, -14, -5, 11);
      c.strokeStyle = "rgba(140,80,20,0.55)"; c.lineWidth = 1.1;
      for (let x = -16; x <= 16; x += 4) { c.beginPath(); c.arc(x, 12, 2, Math.PI, TAU); c.stroke(); }
      for (const [x, y] of [[4, -2], [-6, 4], [8, 6], [-1, 6], [2, -8]]) dot(x, y, 1, "rgba(255,240,190,0.8)");
      shine(-4, -3, 2, 5, 0.5);
    } },
    // 9 Egipto: falafel (ta'meya), uno entero y otro partido, verde por dentro
    { name: "Falafel", paint() {
      blob(-6, -3, 12.5, 3); fill(rg(-6, -3, 12.5, ["#c4843f", "#8a4b1e", "#5e2f12"]));
      for (const [x, y] of [[-11, -6], [-4, -9], [-1, -2], [-9, 2], [-14, -1]]) dot(x, y, 1.1, "#5a2c10");
      for (const [x, y, a] of [[-7, -7, 0.4], [-2, -6, -0.3], [-12, -3, 0.8]]) oval(x, y, 1.3, 0.7, "#f3e2b8", a);
      blob(7, 5, 11.5, 6); fill(rg(7, 5, 11.5, ["#b8773a", "#8a4b1e", "#5e2f12"]));
      oval(7, 5, 8.5, 8.2, "#7cb342"); ink(1.1);
      for (const [x, y] of [[4, 2], [9, 3], [6, 8], [10, 7], [3, 6]]) dot(x, y, 1, "#a5d66b");
      for (const [x, y] of [[7, 1], [5, 5], [11, 5], [8, 9]]) dot(x, y, 0.8, "#4f7d2a");
    } },
    // 10 Grecia: gyros en pan de pita con patatas, tomate, cebolla y tzatziki
    { name: "Gyros", paint() {
      oval(0, -3, 15, 9, "#f3d39a"); ink(1.6);
      for (const [x, a] of [[-6, -0.35], [-1, 0.05], [5, 0.3]]) { c.save(); c.translate(x, -6); c.rotate(a); rr(-1.6, -12, 3.2, 12, 1); fill("#ffd23f", 1.1); c.restore(); }
      oval(-5, -5, 6.5, 3.8, "#8b4a22"); oval(5, -6, 6, 3.6, "#7a3f1c");
      for (const [x, y] of [[-9, -7], [2, -4], [9, -5]]) dot(x, y, 2, "#e63946");
      c.strokeStyle = "#a04a9a"; c.lineWidth = 1.3; c.beginPath(); c.arc(-1, -7, 3, 0.2, 2.6); c.stroke();
      oval(1, -9, 4.5, 2.4, "#ffffff"); ink(0.9);
      c.beginPath(); c.moveTo(-15, -3); c.quadraticCurveTo(0, 6, 15, -3); c.lineTo(11, 4); c.lineTo(-11, 4); c.closePath(); fill("#f0cc8c", 1.6);
      c.beginPath(); c.moveTo(-11, 2); c.lineTo(11, 2); c.lineTo(5, 18); c.lineTo(-5, 18); c.closePath(); fill("#f7f7f2", 1.6);
      c.save(); c.clip(); c.fillStyle = "#2f5fa8"; c.fillRect(-12, 8, 24, 3);
      c.fillStyle = "#f7f7f2"; for (let x = -10; x < 11; x += 4) c.fillRect(x, 9, 1.4, 1); c.restore();
    } },
    // 11 Italia: porción de pizza margarita
    { name: "Pizza", paint() {
      c.lineJoin = "round";
      c.beginPath(); c.moveTo(-17, -9); c.lineTo(17, -9); c.lineTo(0, 17); c.closePath(); fill("#d9382c");
      c.beginPath(); c.moveTo(-14, -7); c.lineTo(14, -7); c.lineTo(0, 13); c.closePath(); c.fillStyle = "#f6d97a"; c.fill();
      for (const [x, y] of [[-6, -3], [5, -2], [0, 6]]) { dot(x, y, 3.2, "#e0453a"); dot(x - 0.8, y - 0.8, 1, "rgba(255,255,255,0.5)"); }
      for (const [x, y, a] of [[1, -4, 0.6], [-4, 3, -0.5], [6, 4, 1.2]]) { oval(x, y, 3, 1.6, "#3f9a3a", a); }
      rr(-19, -15, 38, 7.5, 3.7); fill(vg(-15, -7, ["#f0b866", "#c9802e"]));
      for (const x of [-11, -3, 5, 12]) dot(x, -11.5, 0.9, "rgba(120,60,10,0.6)");
    } },
    // 12 Francia: cruasán
    { name: "Cruasán", paint() {
      const seg = [[-18, 8, 4.5, 3.6, 1.1], [-14, 4, 6, 5, 0.9], [-8, -1, 7.5, 7, 0.5], [8, -1, 7.5, 7, -0.5], [14, 4, 6, 5, -0.9], [18, 8, 4.5, 3.6, -1.1], [0, -3, 9, 8.5, 0]];
      for (const [x, y, rx, ry, a] of seg) {
        c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, TAU);
        fill(rg(x, y, Math.max(rx, ry), ["#fbdc95", "#eba84a", "#c47a24"]), 1.5);
      }
      shine(-3, -6, 4, 2, -0.2);
      line("rgba(140,80,20,0.4)", 1, -5, 1, 0, 3.5, 5, 1);
    } },
    // 13 España: paella en su paellera
    { name: "Paella", paint() {
      for (const x of [-25, 19]) { rr(x, 1, 6, 4.5, 2); fill("#3b3b40", 1.2); }
      oval(0, 3, 20, 11, "#3b3b40"); ink(1.8);
      oval(0, 2, 17, 8.5, "#f2c230");
      for (const [x, y] of [[-10, 2], [-4, 6], [3, 0], [9, 5], [12, 0], [-13, -1], [6, 8]]) dot(x, y, 0.9, "#e08a14");
      c.strokeStyle = "#d62828"; c.lineWidth = 2; c.lineCap = "round";
      for (const p of [[-12, 4, -6, 1], [5, 7, 11, 4], [-2, -3, 4, -4]]) { c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[2], p[3]); c.stroke(); }
      for (const [x, y] of [[-8, 6], [0, 3], [8, 0], [-14, 1], [13, 7]]) dot(x, y, 1.6, "#5fa83a");
      for (const [x, y, a] of [[-6, -2, 0.3], [6, 3, -0.4]]) {
        c.save(); c.translate(x, y); c.rotate(a);
        c.strokeStyle = OL; c.lineWidth = 4.6; c.beginPath(); c.arc(0, 0, 3.6, 0.3, 3.4); c.stroke();
        c.strokeStyle = "#ff8a6b"; c.lineWidth = 3; c.stroke();
        c.fillStyle = "#e5583c"; c.beginPath(); c.moveTo(3.6, 1.2); c.lineTo(6.5, -0.5); c.lineTo(6, 3); c.closePath(); c.fill();
        c.restore();
      }
      c.beginPath(); c.moveTo(10, -6); c.arc(12, -3, 5, Math.PI * 1.1, Math.PI * 2.1); c.closePath(); fill("#ffe45c", 1.3);
      line("#fffbe0", 1, 8, -3.5, 16.5, -3.3);
    } },
    // 14 República Dominicana: mangú con cebolla roja
    { name: "Mangú", paint() {
      oval(0, 8, 21, 7, "#ffffff"); ink(1.6);
      oval(0, 8, 16, 4.6, "#e8eef2");
      c.beginPath(); c.moveTo(-15, 8); c.bezierCurveTo(-15, -6, -6, -11, 0, -11); c.bezierCurveTo(6, -11, 15, -6, 15, 8); c.quadraticCurveTo(0, 11, -15, 8); c.closePath();
      fill(rg(0, -2, 16, ["#f6eaaa", "#e3d27c", "#c7b45a"]));
      c.strokeStyle = "rgba(150,130,50,0.4)"; c.lineWidth = 1;
      for (const [x, y] of [[-8, 2], [5, 4], [-2, -4]]) { c.beginPath(); c.arc(x, y, 3, 0.2, 2.2); c.stroke(); }
      for (const [x, y, a] of [[-6, -6, 0.3], [3, -8, -0.2], [7, -3, 0.5], [-1, -2, -0.4]]) {
        c.beginPath(); c.ellipse(x, y, 4.2, 2.1, a, 0, TAU); c.strokeStyle = "#7a1f55"; c.lineWidth = 2.6; c.stroke();
        c.strokeStyle = "#c2468e"; c.lineWidth = 1.4; c.stroke();
      }
      shine(-7, -3, 3, 1.6, -0.5);
    } },
  ];

  // ---------- lienzos guardados ----------
  const cache = new Map();
  function sprite(i, q) {
    const key = i * 100 + q * 4;
    let cv = cache.get(key);
    if (cv) return cv;
    if (cache.size > 40) cache.clear();
    cv = document.createElement("canvas");
    cv.width = Math.ceil(BW * q); cv.height = Math.ceil(BH * q);
    const k = cv.getContext("2d"), keep = c;
    k.scale(q, q); k.translate(BW / 2, BH / 2); k.lineJoin = "round"; k.lineCap = "round";
    c = k;
    try { DEFS[i].paint(); } finally { c = keep; }
    cache.set(key, cv);
    return cv;
  }
  const idx = (i) => ((i % DEFS.length) + DEFS.length) % DEFS.length;

  // x, y: centro; rot: el ladeo de siempre (fijo por columna); size: tamaño; glow: el halo de la comida
  function draw(ctx, i, x, y, rot, size, glow) {
    const s = size || 1, m = ctx.getTransform(), k = Math.hypot(m.a, m.b) || 1;
    ctx.save();
    ctx.translate(x, y);
    if (glow) {
      const h = ctx.createRadialGradient(0, 2, 6, 0, 2, 34);
      h.addColorStop(0, "rgba(255,240,180,0.55)"); h.addColorStop(1, "rgba(255,240,180,0)");
      ctx.fillStyle = h; ctx.beginPath(); ctx.arc(0, 2, 34, 0, TAU); ctx.fill();
    }
    ctx.rotate(Math.sin((rot || 0) * 0.5) * 0.15);
    const q = Math.max(1.5, Math.min(6, Math.round(k * s * 2) / 2));
    ctx.drawImage(sprite(idx(i), q), (-BW / 2) * s, (-BH / 2) * s, BW * s, BH * s);
    ctx.restore();
  }

  window.ElsPanetsComidas = { draw, count: DEFS.length, name: (i) => DEFS[idx(i)].name };
})();
