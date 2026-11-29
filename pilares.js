// Los pilares de la vuelta al mundo (29/11/2026): cada país tiene los suyos, con su forma y sus adornos.
// Ocupan justo lo mismo que las columnas de siempre (fuste de 66 y capitel de 78 × 22), así que se
// choca igual en todos los países. Solo algún remate pequeño (una cupulita, la punta de un tejado,
// las hojas de la palmera) asoma unos píxeles fuera, y ese no choca.
// Arriba cuelga el mismo pilar del revés. Nada se mueve.
// Cada pilar se dibuja una sola vez en lienzos pequeños (capitel, un trozo de fuste que se repite,
// el adorno de debajo de la bandera y la base) y en la partida solo se copian: va ligero en móviles flojos.
(function () {
  "use strict";
  const W = 66, O = 6, CW = W + 2 * O, CH = 22, FH = 12;
  const MX = 7, MT = 15, MB = 2; // margen del lienzo del capitel, para los remates
  const BH = 16; // alto de la base
  const TAU = Math.PI * 2;
  let S = 3; // puntos del lienzo guardado por cada unidad del juego
  let c = null; // contexto en el que se está pintando

  // ---------- ayudas de dibujo ----------
  function R(x, y, w, h, col) { c.fillStyle = col; c.fillRect(x, y, w, h); }
  function dot(x, y, r, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
  function oval(x, y, rx, ry, col, rot) { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, TAU); c.fill(); }
  function ln(col, w, ...p) {
    c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
    c.stroke();
  }
  function poly(col, ...p) {
    c.fillStyle = col; c.beginPath(); c.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
    c.closePath(); c.fill();
  }
  // degradado de izquierda a derecha (da el volumen del pilar)
  function hg(x, w, cols) {
    const g = c.createLinearGradient(x, 0, x + w, 0);
    cols.forEach((k, i) => g.addColorStop(i / (cols.length - 1), k));
    return g;
  }
  function rrPath(x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath(); c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  // caja rellena con borde (r: esquinas redondeadas)
  function box(x, y, w, h, fill, ink, lw, r) {
    if (r) rrPath(x, y, w, h, r); else { c.beginPath(); c.rect(x, y, w, h); }
    c.fillStyle = fill; c.fill();
    if (ink) { c.strokeStyle = ink; c.lineWidth = lw || 1.5; c.stroke(); }
  }
  function shaft(P, cols) { c.fillStyle = hg(0, W, cols); c.fillRect(0, 0, W, P); }
  function sides(P, ink) { ln(ink, 2, 1, -2, 1, P + 2); ln(ink, 2, W - 1, -2, W - 1, P + 2); }
  // sombra de pilar redondo, por encima del dibujo
  function round(P, k) { c.fillStyle = hg(0, W, [`rgba(0,0,0,${0.2 * k})`, "rgba(255,255,255,0.12)", "rgba(0,0,0,0)", `rgba(0,0,0,${0.26 * k})`]); c.fillRect(0, 0, W, P); }
  // azar fijo: el mismo dibujo cada vez
  function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

  const STONE = (a, b, m, d) => [d, b, m, a];

  // ---------- los quince pilares ----------
  // tile(P): un trozo de fuste de alto P que se repite (x de 0 a 66).
  // cap(): el capitel en su caja (x de 0 a 78, y de 0 en el hueco a 22 en el fuste).
  // neck: adorno bajo la bandera; base(): el pie, encima del suelo (y de 0 a 16).
  const DEFS = [
    // VENEZUELA · Caracas: columna colonial encalada con un araguaney en flor y el capitel tricolor
    { P: 96,
      tile(P) {
        shaft(P, ["#c9bfa8", "#fffaf0", "#f1e9d8", "#bdb299"]);
        const vx = (y) => 33 + 17 * Math.sin((y / P) * TAU);
        c.strokeStyle = "#4f8a3a"; c.lineWidth = 2.2; c.beginPath();
        for (let y = -4; y <= P + 4; y += 2) { if (y === -4) c.moveTo(vx(y), y); else c.lineTo(vx(y), y); }
        c.stroke();
        for (const [t, s] of [[0.1, 1], [0.4, -1], [0.6, 1], [0.9, -1]]) oval(vx(t * P) + s * 6, t * P, 5, 2.3, "#5f9e45", s * 0.5);
        for (const t of [0.25, 0.75]) {
          const y = t * P, x = vx(y);
          for (const [dx, dy] of [[0, 0], [-5, 4], [4, 5]]) {
            for (let k = 0; k < 5; k++) { const a = (k / 5) * TAU; dot(x + dx + Math.cos(a) * 2.2, y + dy + Math.sin(a) * 2.2, 1.9, "#f7c21b"); }
            dot(x + dx, y + dy, 1.1, "#c47f0a");
          }
        }
        sides(P, "#8a7a5e");
      },
      cap() {
        box(0, 0, 78, 7, hg(0, 78, ["#c8961f", "#ffe08a", "#f2c14e", "#b8861a"]), "#6a4a12", 1.5, 2);
        c.beginPath(); c.moveTo(1, 7); c.lineTo(77, 7); c.quadraticCurveTo(76, 15, 70, 15); c.lineTo(8, 15); c.quadraticCurveTo(2, 15, 1, 7); c.closePath();
        c.fillStyle = hg(0, 78, ["#143a7a", "#3f72c8", "#1d4fa3", "#123270"]); c.fill(); c.strokeStyle = "#0e2450"; c.lineWidth = 1.5; c.stroke();
        for (let i = 0; i < 8; i++) { const a = Math.PI * (0.12 + (0.76 * i) / 7); dot(39 - Math.cos(a) * 24, 13.4 - Math.sin(a) * 4.6, 1.2, "#ffffff"); }
        box(4, 15, 70, 7, hg(0, 70, ["#a01a12", "#ec4a3a", "#d52b1e", "#8f160e"]), "#5a0e08", 1.5, 1);
      },
      base() { box(5, 0, 68, 5, "#d8cdb6", "#7a6a52", 1.2, 1); box(1, 4, 76, 12, hg(0, 76, STONE("#a89c84", "#ece4d2", "#d2c7b0", "#988c74")), "#6a5c46", 1.4, 2); } },

    // COLOMBIA · Cartagena: pared pintada de amarillo, ventana de madera, buganvilla y balcón de madera
    { P: 110,
      tile(P) {
        shaft(P, ["#d39616", "#f9cd55", "#f0b63a", "#c88a10"]);
        box(16, 18, 34, 46, "#f6f1e2", "#8a6a3a", 1.4, 2);
        box(19, 21, 28, 40, "#2f8f6a");
        for (let y = 24; y < 60; y += 4) ln("#1f6a4c", 1, 19.5, y, 46.5, y);
        ln("#f6f1e2", 1.6, 33, 21, 33, 61);
        box(13, 63, 40, 4, "#efe4c8", "#8a6a3a", 1);
        const flor = (pts) => pts.forEach(([x, y], i) => {
          if (i % 3 === 2) oval(x + 2, y + 3, 3.2, 1.6, "#3f8a3a", 0.6);
          dot(x, y, 2.6, ["#e0388a", "#f25aa8", "#c92a78"][i % 3]);
        });
        flor([[16, 18], [21, 14], [12, 23], [27, 16], [9, 29], [31, 13], [14, 33], [24, 20]]);
        flor([[52, 86], [57, 80], [48, 93], [55, 96], [60, 89], [46, 84]]);
        sides(P, "#9a6a12");
      },
      cap() {
        R(2, 4, 74, 12, "#4a2a14");
        for (let x = 4; x < 75; x += 6) { box(x, 4, 3, 12, "#8a5a2e"); oval(x + 1.5, 10, 2.3, 2.6, "#9e6c3c"); }
        box(0, 15, 78, 7, hg(0, 78, ["#5a3519", "#a8743f", "#8a5a2e", "#4a2a12"]), "#3b2414", 1.5, 1);
        box(0, 0, 78, 5, hg(0, 78, ["#5a3519", "#b8844f", "#8a5a2e", "#4a2a12"]), "#3b2414", 1.5, 1.5);
      },
      base() { box(1, 2, 76, 14, hg(0, 76, STONE("#a89470", "#e2d2aa", "#c9b98f", "#968260")), "#6a5a3a", 1.4, 1); ln("rgba(90,70,40,0.4)", 1, 2, 9, 76, 9); } },

    // PANAMÁ · Ciudad de Panamá: rascacielos de cristal que se retuerce como el «tornillo»
    { P: 88,
      tile(P) {
        shaft(P, ["#1c4360", "#8cc0e0", "#4f8ab2", "#183a54"]);
        for (let y = 0; y < P; y += 8) ln("rgba(255,255,255,0.22)", 1, 2, y + 0.5, 64, y + 0.5);
        for (let k = -2; k <= 2; k++) {
          const y0 = k * 44;
          ln("rgba(240,248,255,0.85)", 3, 0, y0, W, y0 + 44);
          ln("rgba(15,40,60,0.45)", 2, 0, y0 + 7, W, y0 + 51);
        }
        sides(P, "#132e42");
      },
      cap() {
        box(0, 14, 78, 8, "#d5dbe0", "#5a6670", 1.4);
        box(4, 4, 70, 10, hg(4, 70, ["#1c4360", "#8cc0e0", "#4f8ab2", "#183a54"]), "#132e42", 1.4);
        for (let x = 11; x < 74; x += 7) ln("rgba(230,240,250,0.7)", 1, x, 4.5, x, 13.5);
        box(1, 0, 76, 4, "#c0c8cf", "#5a6670", 1.2);
        ln("#5a6670", 1.5, 39, 0, 39, -10); dot(39, -11, 1.8, "#e33b2e");
      },
      base() { box(0, 0, 78, 16, "#cfd5da", "#5a6670", 1.4); box(14, 5, 50, 11, "#2e5f86", "#132e42", 1); ln("#8cc0e0", 1, 39, 5, 39, 16); ln("#8cc0e0", 1, 26, 5, 26, 16); ln("#8cc0e0", 1, 52, 5, 52, 16); } },

    // HONDURAS · Copán: estela maya de piedra, con los números mayas de puntos y rayas y caras talladas
    { P: 128,
      tile(P) {
        shaft(P, ["#66725f", "#b4bda8", "#9ba68f", "#5d6956"]);
        ln("#56624f", 1.2, 5, -2, 5, P + 2); ln("#56624f", 1.2, 61, -2, 61, P + 2);
        const nums = [8, 13, -1, 10, 6, -1, 19, 4];
        for (let r = 0; r < 4; r++) for (let j = 0; j < 2; j++) {
          const bx = 8 + j * 26, by = 3 + r * 32, n = nums[r * 2 + j];
          box(bx, by, 24, 28, "#8e9a84", "#4f5b48", 1.3, 5);
          if (n < 0) { // cara de perfil, como en las estelas
            oval(bx + 12, by + 13, 7, 8, "#a3ae96"); c.strokeStyle = "#4f5b48"; c.lineWidth = 1.2; c.stroke();
            oval(bx + 9, by + 11, 2, 1.4, "#3f4a39"); oval(bx + 15, by + 11, 2, 1.4, "#3f4a39");
            ln("#3f4a39", 1.2, bx + 9, by + 18, bx + 15, by + 18); ln("#4f5b48", 1, bx + 4, by + 5, bx + 20, by + 5);
          } else {
            const bars = Math.floor(n / 5), dots = n % 5;
            for (let b = 0; b < bars; b++) box(bx + 4, by + 22 - b * 5.5, 16, 3.6, "#4f5b48", null, 0, 1.6);
            for (let d = 0; d < dots; d++) dot(bx + 12 + (d - (dots - 1) / 2) * 4.6, by + 22 - bars * 5.5 - 1.5, 1.6, "#4f5b48");
          }
        }
        round(P, 0.6);
        sides(P, "#3f4a39");
      },
      cap() {
        const st = hg(0, 78, ["#66725f", "#c2cab6", "#a3ae96", "#5d6956"]);
        box(0, 14, 78, 8, st, "#3f4a39", 1.4, 1);
        box(2, 7, 74, 8, st, "#3f4a39", 1.4, 1);
        box(5, 0, 68, 8, st, "#3f4a39", 1.4, 1.5);
        for (let x = 9; x < 70; x += 7) dot(x, 4, 1.3, "#4f5b48");
        for (let x = 6; x < 74; x += 8) box(x, 9, 4, 4, "#8e9a84", "#4f5b48", 0.8);
        for (let x = 4; x < 76; x += 6) ln("#4f5b48", 1, x, 16, x + 3, 20);
        R(5, 1, 68, 1.4, "rgba(170,60,40,0.35)");
      },
      base() { box(0, 2, 78, 14, hg(0, 78, ["#66725f", "#b4bda8", "#9ba68f", "#5d6956"]), "#3f4a39", 1.4, 5); for (let x = 10; x < 72; x += 12) { dot(x, 9, 2.4, "#8e9a84"); c.strokeStyle = "#4f5b48"; c.lineWidth = 0.8; c.stroke(); } } },

    // MÉXICO: azulejo de Talavera azul y blanco, y el capitel con los colores de un sarape
    { P: 44,
      tile(P) {
        R(0, 0, W, P, "#f7f3e8");
        for (let r = 0; r < 2; r++) for (let j = 0; j < 3; j++) {
          const x0 = j * 22, y0 = r * 22, cx = x0 + 11, cy = y0 + 11;
          for (let k = 0; k < 4; k++) { const a = (k / 4) * TAU; oval(cx + Math.cos(a) * 4.4, cy + Math.sin(a) * 4.4, 4, 2.4, "#1f4fa3", a); }
          dot(cx, cy, 2.2, "#f2b705");
          for (const [px, py] of [[x0, y0], [x0 + 22, y0], [x0, y0 + 22], [x0 + 22, y0 + 22]]) { dot(px, py, 5.4, "#1f4fa3"); dot(px, py, 2, "#f2b705"); }
          c.strokeStyle = "rgba(150,140,120,0.5)"; c.lineWidth = 0.8; c.strokeRect(x0 + 0.4, y0 + 0.4, 21.2, 21.2);
        }
        round(P, 0.8);
        sides(P, "#1f3d73");
      },
      cap() {
        const cols = ["#e8457a", "#f07a3a", "#ffc83a", "#3fb58a", "#2f8fd0", "#9a5ac8", "#e8457a"];
        c.save(); rrPath(0, 2, 78, 20, 3); c.clip();
        for (let i = 0; i < 7; i++) R(0, 2 + i * 2.86, 78, 2.9, cols[i]);
        for (let i = 1; i < 7; i += 2) R(0, 2 + i * 2.86, 78, 0.7, "rgba(255,255,255,0.8)");
        c.restore();
        rrPath(0, 2, 78, 20, 3); c.strokeStyle = "#5a2a3a"; c.lineWidth = 1.5; c.stroke();
        box(9, -1, 60, 4, "#3fb58a", "#1f5a44", 1.2, 1);
      },
      base() { box(0, 8, 78, 8, hg(0, 78, STONE("#9a8e78", "#dcd1ba", "#bfb29a", "#8a7e68")), "#5a5040", 1.3); box(6, 2, 66, 7, hg(0, 66, STONE("#a89c86", "#e6dcc6", "#cfc3aa", "#988c76")), "#5a5040", 1.3); } },

    // ESTADOS UNIDOS · San Francisco: la torre naranja del Golden Gate, con remate art déco
    { P: 72,
      tile(P) {
        shaft(P, ["#7a1b13", "#d6533f", "#c0362c", "#741a12"]);
        for (const px of [8, 38]) { box(px, 12, 20, 56, "#9a2a21"); ln("rgba(255,170,140,0.5)", 1, px + 1, 12, px + 1, 68); ln("rgba(60,10,5,0.5)", 1, px + 19, 12, px + 19, 68); }
        box(0, 0, W, 9, "#cf4a39", "#5a140e", 1.2);
        for (let x = 4; x < W; x += 6) dot(x, 4.5, 0.9, "#7a1b13");
        sides(P, "#5a140e");
      },
      cap() {
        const o = hg(0, 78, ["#7a1b13", "#e0634c", "#c0362c", "#741a12"]);
        box(0, 12, 78, 10, o, "#5a140e", 1.4);
        for (let x = 6; x < 76; x += 6) ln("rgba(90,20,14,0.55)", 1, x, 13, x, 21);
        box(4, 5, 70, 8, o, "#5a140e", 1.4);
        box(10, 0, 58, 6, o, "#5a140e", 1.4);
        for (const [x, y, w] of [[0.8, 12.6, 76.4], [4.8, 5.6, 68.4], [10.8, 0.6, 56.4]]) R(x, y, w, 0.9, "#f2d8b0");
      },
      base() { box(0, 0, 78, 16, hg(0, 78, STONE("#8f887c", "#d6d0c4", "#b9b2a6", "#7f786c")), "#5a544a", 1.4); for (const y of [5, 10]) ln("rgba(80,74,64,0.4)", 1, 1, y, 77, y); } },

    // JAPÓN: pilar bermellón de un torii, con la cuerda sagrada y sus papeles en zigzag
    { P: 120,
      tile(P) {
        shaft(P, ["#8f2412", "#f2704a", "#e04a2a", "#86210f"]);
        for (const fx of [14, 30, 47]) ln("rgba(120,20,10,0.22)", 1, fx, 0, fx + 1.5, P);
        box(0, 0, W, 5, hg(0, W, ["#7a5a16", "#f2d27a", "#c8a040", "#6a4a10"]), "#5a4010", 1);
        for (let x = 5; x < W; x += 8) dot(x, 2.5, 0.8, "#5a4010");
        sides(P, "#5a1408");
      },
      neck: { h: 24, paint() {
        box(-2, 0, W + 4, 8, "#d8c48a", "#8a7440", 1, 4);
        for (let x = 2; x < W; x += 6) ln("#a8925a", 1.2, x, 0.5, x + 5, 7.5);
        for (const x of [18, 48]) for (let k = 0; k < 4; k++) box(x - 3 + (k % 2) * 3, 8 + k * 3.8, 6, 3.6, "#ffffff", "#c8c8c8", 0.6);
      } },
      cap() {
        box(0, 11, 78, 11, hg(0, 78, ["#8f2412", "#f2704a", "#e04a2a", "#86210f"]), "#5a1408", 1.4);
        R(32, 11, 14, 11, "#2a2220");
        c.beginPath(); c.moveTo(-6, -6); c.quadraticCurveTo(10, 2, 39, 2); c.quadraticCurveTo(68, 2, 84, -6);
        c.lineTo(82, 3); c.quadraticCurveTo(66, 11, 39, 11); c.quadraticCurveTo(12, 11, -4, 3); c.closePath();
        c.fillStyle = "#2a2220"; c.fill(); c.strokeStyle = "#000000"; c.lineWidth = 1.2; c.stroke();
        ln("rgba(255,255,255,0.18)", 1, 2, 2.5, 39, 4, 76, 2.5);
      },
      base() { box(2, 2, 74, 14, hg(0, 74, ["#141012", "#4a4244", "#2a2224", "#141012"]), "#000000", 1.2, 3); } },

    // CHINA: columna de laca roja con un dragón dorado enroscado, ménsulas pintadas y tejas amarillas
    { P: 100,
      tile(P) {
        shaft(P, ["#5f0e0a", "#d23a30", "#b8221e", "#5a0d09"]);
        const dx = (y) => 33 + 19 * Math.sin((y / P) * TAU);
        c.lineCap = "round";
        for (const [col, w] of [["#7a5410", 11], ["#e8b83a", 8]]) {
          c.strokeStyle = col; c.lineWidth = w; c.beginPath();
          for (let y = -8; y <= P + 8; y += 2) { if (y === -8) c.moveTo(dx(y), y); else c.lineTo(dx(y), y); }
          c.stroke();
        }
        c.lineCap = "butt";
        c.strokeStyle = "#a87a1e"; c.lineWidth = 0.9;
        for (let y = -6; y < P + 6; y += 5) { c.beginPath(); c.arc(dx(y), y, 2.4, 0.2, Math.PI - 0.2); c.stroke(); }
        round(P, 0.5);
        sides(P, "#4a0a06");
      },
      neck: { h: 10, paint() {
        box(0, 0, W, 10, "#2f9a8f", "#16423d", 1);
        for (let x = 6; x < W; x += 12) { poly("#e8b83a", x, 1.5, x + 4, 5, x, 8.5, x - 4, 5); dot(x + 6, 5, 1.3, "#2f5f9e"); }
      } },
      cap() {
        R(1, 9, 76, 13, "#1d3f6a");
        for (let i = 0; i < 6; i++) box(2.5 + i * 12.4, 11, 10.4, 9, i % 2 ? "#2f9a8f" : "#2f5f9e", "#e8b83a", 1, 2);
        c.beginPath(); c.moveTo(-5, -4); c.quadraticCurveTo(6, 2, 16, 2); c.lineTo(62, 2); c.quadraticCurveTo(72, 2, 83, -4);
        c.lineTo(80, 9); c.lineTo(-2, 9); c.closePath();
        c.fillStyle = hg(0, 78, ["#a87808", "#ffd54a", "#e8b020", "#9a6c06"]); c.fill(); c.strokeStyle = "#6a4a08"; c.lineWidth = 1.2; c.stroke();
        for (let x = 4; x < 76; x += 6) { dot(x, 8, 2.1, "#c8920a"); c.strokeStyle = "#6a4a08"; c.lineWidth = 0.7; c.stroke(); }
      },
      base() { box(0, 3, 78, 13, hg(0, 78, STONE("#bdb8ac", "#fbf9f2", "#ece8de", "#aea99c")), "#8f8a7e", 1.2, 3); for (let x = 6; x < 76; x += 9) { oval(x, 4, 4, 3, "#f6f3ea"); c.strokeStyle = "#a8a296"; c.lineWidth = 0.8; c.stroke(); } } },

    // INDIA · Agra: mármol blanco del Taj Mahal con flores de piedra incrustadas y una cupulita
    { P: 90,
      tile(P) {
        shaft(P, ["#c9c3b8", "#fdfcf8", "#eeebe4", "#c2bcb0"]);
        ln("rgba(150,140,125,0.45)", 1, 21, -2, 21, P + 2); ln("rgba(150,140,125,0.45)", 1, 45, -2, 45, P + 2);
        ln("#3f7a4a", 1.2, 33, -2, 33, P + 2);
        for (const y of [18, 63]) {
          oval(29, y + 9, 4, 1.6, "#3f8a4a", -0.6); oval(37, y + 9, 4, 1.6, "#3f8a4a", 0.6);
          oval(29.6, y + 1, 2.2, 4.4, "#c2263a", -0.4); oval(36.4, y + 1, 2.2, 4.4, "#c2263a", 0.4); oval(33, y, 2.8, 5, "#d8344a");
          dot(33, y + 3, 1, "#f2c14e");
        }
        for (const x of [5, 49]) {
          c.strokeStyle = "#b8b0a0"; c.lineWidth = 0.8; c.strokeRect(x, 5, 12, 80);
          for (let k = 0; k < 4; k++) { const a = (k / 4) * TAU; dot(x + 6 + Math.cos(a) * 2.6, 45 + Math.sin(a) * 2.6, 1.5, "#2a4fa0"); }
          dot(x + 6, 45, 1.2, "#c2263a");
        }
        sides(P, "#9a9284");
      },
      cap() {
        const m = hg(0, 78, ["#c2bcb0", "#fdfcf8", "#eeebe4", "#b8b2a6"]);
        box(0, 12, 78, 10, m, "#8f877a", 1.2, 2);
        c.strokeStyle = "#b8b0a0"; c.lineWidth = 0.9;
        for (let x = 4; x < 76; x += 8) { c.beginPath(); c.ellipse(x + 3, 22, 3.6, 8, 0, Math.PI, TAU); c.stroke(); }
        box(3, 3, 72, 9, m, "#8f877a", 1.2);
        for (let i = 0; i < 5; i++) { const x = 8 + i * 13; c.fillStyle = "#a8a090"; c.beginPath(); c.moveTo(x, 12); c.lineTo(x, 8); c.arc(x + 4, 8, 4, Math.PI, 0); c.lineTo(x + 8, 12); c.closePath(); c.fill(); }
        c.beginPath(); c.moveTo(26, 3); c.bezierCurveTo(22, -3, 33, -5, 39, -9); c.bezierCurveTo(45, -5, 56, -3, 52, 3); c.closePath();
        c.fillStyle = m; c.fill(); c.strokeStyle = "#8f877a"; c.lineWidth = 1.2; c.stroke();
        ln("#c8a040", 1.6, 39, -9, 39, -13); dot(39, -13.5, 1.5, "#e8c060");
      },
      base() { box(0, 2, 78, 14, hg(0, 78, ["#7a3020", "#c8664a", "#b5523a", "#6e2a1a"]), "#5a2014", 1.2, 2); c.strokeStyle = "#f2e8dc"; c.lineWidth = 1; c.strokeRect(4, 5.5, 70, 7.5); for (let x = 14; x < 70; x += 16) dot(x, 9.2, 1.4, "#f2e8dc"); } },

    // EGIPTO: columna de piedra arenisca con jeroglíficos y el capitel de papiro pintado
    { P: 120,
      tile(P) {
        shaft(P, ["#9c7844", "#f0d8a8", "#d9b77a", "#94703e"]);
        R(0, 0, W, 2.5, "#2f5fa8"); R(0, 2.5, W, 2.5, "#e8c060"); R(0, 5, W, 2.5, "#b8322a"); R(0, 7.5, W, 2.5, "#3f8a5a");
        c.strokeStyle = "#7a5a2a"; c.lineWidth = 1; c.strokeRect(9, 14, 22, 102); c.strokeRect(35, 14, 22, 102);
        const ink = "#4a2e14", blue = "#2f5fa8";
        const G = {
          ankh(x, y) { c.strokeStyle = ink; c.lineWidth = 1.6; c.beginPath(); c.ellipse(x, y - 5, 3, 4, 0, 0, TAU); c.stroke(); ln(ink, 1.6, x - 5, y, x + 5, y); ln(ink, 1.6, x, y - 1, x, y + 9); },
          eye(x, y) { c.strokeStyle = ink; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x - 7, y); c.quadraticCurveTo(x, y - 6, x + 7, y); c.quadraticCurveTo(x, y + 4, x - 7, y); c.stroke(); dot(x, y - 0.5, 2, blue); ln(ink, 1.4, x - 1, y + 3, x - 3, y + 8); },
          bird(x, y) { oval(x, y, 5, 3, ink, -0.2); dot(x + 5, y - 3.5, 2, ink); poly(ink, x + 6.5, y - 4, x + 9.5, y - 3, x + 6.5, y - 2.5); poly(ink, x - 4, y, x - 9, y + 3, x - 4, y + 2.6); ln(ink, 1, x - 1, y + 2.5, x - 1, y + 7); ln(ink, 1, x + 2, y + 2.5, x + 2, y + 7); },
          water(x, y) { for (let k = 0; k < 3; k++) { c.strokeStyle = blue; c.lineWidth = 1.2; c.beginPath(); for (let i = 0; i <= 8; i++) { const px = x - 8 + i * 2, py = y - 4 + k * 4 + (i % 2 ? -1.4 : 1.4); if (i) c.lineTo(px, py); else c.moveTo(px, py); } c.stroke(); } },
          reed(x, y) { oval(x, y, 2, 7, ink, 0.15); ln(ink, 1, x + 1, y + 6, x + 3, y + 9); },
          sun(x, y) { dot(x, y, 4.2, "#b8322a"); c.strokeStyle = ink; c.lineWidth = 1; c.stroke(); ln(ink, 1.2, x - 6, y + 6, x + 6, y + 6); },
        };
        [["ankh", 26], ["bird", 50], ["water", 74], ["reed", 98]].forEach(([k, y]) => G[k](20, y));
        [["eye", 26], ["sun", 50], ["reed", 74], ["ankh", 98]].forEach(([k, y]) => G[k](46, y));
        sides(P, "#6a4a20");
      },
      cap() {
        const s = hg(0, 78, ["#9c7844", "#f0d8a8", "#d9b77a", "#94703e"]);
        box(9, 0, 60, 5, s, "#6a4a20", 1.2);
        c.beginPath(); c.moveTo(0, 5); c.lineTo(78, 5); c.quadraticCurveTo(74, 14, 72, 22); c.lineTo(6, 22); c.quadraticCurveTo(4, 14, 0, 5); c.closePath();
        c.fillStyle = s; c.fill(); c.strokeStyle = "#6a4a20"; c.lineWidth = 1.4; c.stroke();
        for (let i = 0; i < 8; i++) { const x = 6 + i * 9.4; oval(x, 12, 3.6, 6.2, i % 2 ? "#3f8a5a" : "#2f5fa8"); c.strokeStyle = "#e8c060"; c.lineWidth = 0.9; c.stroke(); }
        for (const y of [19, 20.6]) ln("#7a5a2a", 0.9, 6, y, 72, y);
      },
      base() { box(0, 4, 78, 12, hg(0, 78, ["#9c7844", "#ecd3a0", "#d9b77a", "#94703e"]), "#6a4a20", 1.2, 6); } },

    // GRECIA: columna jónica de mármol con estrías, la greca azul y sus volutas
    { P: 40,
      tile(P) {
        shaft(P, ["#bfb9ac", "#fdfcf8", "#ebe7de", "#b8b2a4"]);
        for (let i = 0; i < 7; i++) { const fx = 8.5 + i * 8.2; ln("rgba(140,130,115,0.55)", 2, fx, -2, fx, P + 2); ln("rgba(255,255,255,0.9)", 1, fx + 1.6, -2, fx + 1.6, P + 2); }
        sides(P, "#8f877a");
      },
      neck: { h: 12, paint() {
        box(0, 0, W, 12, "#2a5fa8", "#1a3f78", 1);
        c.strokeStyle = "#ffffff"; c.lineWidth = 1.4; c.beginPath(); c.moveTo(0, 10); c.lineTo(W, 10);
        for (let u = 2; u < W - 8; u += 12) { c.moveTo(u, 10); c.lineTo(u, 2.5); c.lineTo(u + 9, 2.5); c.lineTo(u + 9, 7.5); c.lineTo(u + 4.5, 7.5); c.lineTo(u + 4.5, 5); }
        c.stroke();
      } },
      cap() {
        const m = hg(0, 78, ["#b8b2a4", "#fdfcf8", "#ebe7de", "#aea898"]), ink = "#7a7264";
        box(0, 0, 78, 4, m, ink, 1.2);
        box(4, 4, 70, 8, m, ink, 1.2);
        box(14, 12, 50, 10, m, ink, 1.2);
        for (let x = 18; x < 62; x += 8) { oval(x, 17, 2.8, 3.6, "#e4dfd4"); c.strokeStyle = ink; c.lineWidth = 0.8; c.stroke(); ln(ink, 0.8, x + 4, 13, x + 4, 21); }
        for (const [cx, s] of [[7.5, 1], [70.5, -1]]) {
          dot(cx, 11, 7.5, "#f4f1ea"); c.strokeStyle = ink; c.lineWidth = 1.2; c.stroke();
          c.beginPath();
          for (let a = 0; a <= TAU * 2.1; a += 0.15) { const r = 6.2 * (1 - a / (TAU * 2.4)), px = cx + s * Math.cos(a) * r, py = 11 - Math.sin(a) * r; if (a) c.lineTo(px, py); else c.moveTo(px, py); }
          c.stroke(); dot(cx, 11, 1.2, ink);
        }
      },
      base() { const m = hg(0, 78, ["#b8b2a4", "#fdfcf8", "#ebe7de", "#aea898"]); box(2, 0, 74, 6, m, "#7a7264", 1.2, 3); box(0, 7, 78, 9, m, "#7a7264", 1.2, 4); } },

    // ITALIA · Pisa: mármol blanco con las galerías de arcos de la torre
    { P: 60,
      tile(P) {
        shaft(P, ["#cfc9ba", "#fbf9f2", "#efebe0", "#c6c0b0"]);
        box(-1, 0, W + 2, 6, "#f4f1e8", "#9a9384", 1);
        for (let x = 2; x < W; x += 4) R(x, 6, 2, 2.4, "#c9c3b4");
        for (let i = 0; i < 3; i++) {
          const ox = 5 + i * 20;
          c.beginPath(); c.moveTo(ox, 52); c.lineTo(ox, 22); c.arc(ox + 8, 22, 8, Math.PI, 0); c.lineTo(ox + 16, 52); c.closePath();
          c.fillStyle = hg(ox, 16, ["#7a756a", "#a8a296", "#8a857a"]); c.fill(); c.strokeStyle = "#9a9384"; c.lineWidth = 1; c.stroke();
          if (i < 2) { R(ox + 17, 20, 2.6, 32, "#fbf9f2"); R(ox + 16.4, 19, 3.8, 2, "#d9d4c6"); }
        }
        R(0, 53, W, 3, "#e4dfd2"); R(0, 56, W, 1, "rgba(140,140,140,0.35)");
        round(P, 0.5);
        sides(P, "#9a9384");
      },
      cap() {
        const m = hg(0, 78, ["#c6c0b0", "#fbf9f2", "#efebe0", "#bcb6a6"]), ink = "#8a8374";
        box(0, 12, 78, 10, m, ink, 1.2);
        for (let x = 2; x < 77; x += 4) R(x, 13, 2, 2.4, "#c9c3b4");
        box(4, 3, 70, 9, m, ink, 1.2);
        for (let i = 0; i < 6; i++) { const x = 7 + i * 11.2; c.fillStyle = "#8a857a"; c.beginPath(); c.moveTo(x, 12); c.lineTo(x, 7.5); c.arc(x + 3.5, 7.5, 3.5, Math.PI, 0); c.lineTo(x + 7, 12); c.closePath(); c.fill(); }
        box(2, 0, 74, 3.5, m, ink, 1);
      },
      base() { const m = hg(0, 78, ["#c6c0b0", "#fbf9f2", "#efebe0", "#bcb6a6"]); box(3, 0, 72, 7, m, "#8a8374", 1.2); box(0, 6, 78, 10, m, "#8a8374", 1.2); } },

    // FRANCIA · París: hierro de la torre Eiffel, con su celosía, remaches y barandilla
    { P: 44,
      tile(P) {
        R(0, 0, W, P, "#2e231b");
        ln("#5a4634", 1.2, 33, 5, 33, P);
        for (const [a, b] of [[8, 58], [58, 8]]) { ln("#7a5e44", 4, a, 5, b, P); ln("#a8866a", 1.2, a, 5, b, P); }
        for (const x of [0, 58]) box(x, 0, 8, P, hg(x, 8, ["#4a3626", "#a8866a", "#7a5e44", "#4a3626"]));
        box(0, 0, W, 5, "#8a6c50", "#2e231b", 1);
        for (let y = 9; y < P; y += 6) { dot(4, y, 0.9, "#3a2a1c"); dot(62, y, 0.9, "#3a2a1c"); }
        sides(P, "#1e1610");
      },
      cap() {
        R(0, 12, 78, 10, "#7a5e44");
        c.fillStyle = "#2e231b";
        for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(15 + i * 24, 22, 9, Math.PI, 0); c.closePath(); c.fill(); }
        c.strokeStyle = "#1e1610"; c.lineWidth = 1.2; c.strokeRect(0.5, 12, 77, 10);
        R(0, 3, 78, 9, "#3a2c20");
        for (let x = 2; x < 77; x += 4) R(x, 4, 1.4, 8, "#a8866a");
        R(0, 3, 78, 2, "#8a6c50"); R(0, 10.5, 78, 1.5, "#8a6c50");
        box(-1, 0, 80, 3.2, "#8a6c50", "#1e1610", 1);
      },
      base() { box(0, 0, 78, 16, hg(0, 78, STONE("#958a76", "#d6ccb8", "#b8ad98", "#857a66")), "#6a6050", 1.2, 2); c.fillStyle = "#5a5040"; c.beginPath(); c.arc(39, 16, 9, Math.PI, 0); c.closePath(); c.fill(); } },

    // ESPAÑA · Barcelona: trencadís de Gaudí y un remate blanco como los del parque Güell
    { P: 72,
      tile(P) {
        R(0, 0, W, P, "#e9e1cf");
        const r = rng(9173), cols = ["#e63946", "#f4a261", "#e9c46a", "#2a9d8f", "#3d6fb6", "#ffffff", "#8ab17d", "#e76f51", "#6d597a", "#f1faee"];
        for (let y = 0; y < P; y += 18) for (let x = (y / 18) % 2 ? -9 : 0; x < W; x += 18) {
          c.fillStyle = cols[Math.floor(r() * cols.length)];
          const p = 3; c.beginPath();
          c.moveTo(x + p + r() * 3, y + p + r() * 3); c.lineTo(x + 18 - p - r() * 3, y + p + r() * 4);
          c.lineTo(x + 18 - p - r() * 2, y + 18 - p - r() * 3); c.lineTo(x + p + r() * 4, y + 18 - p - r() * 2);
          c.closePath(); c.fill();
        }
        round(P, 0.8);
        sides(P, "#3b2414");
      },
      cap() {
        const shape = () => { c.beginPath(); c.moveTo(0, 22); c.lineTo(0, 10); c.quadraticCurveTo(0, 2, 10, 2); c.quadraticCurveTo(19, -1, 29, 2); c.quadraticCurveTo(39, 5, 49, 2); c.quadraticCurveTo(59, -1, 68, 2); c.quadraticCurveTo(78, 2, 78, 10); c.lineTo(78, 22); c.closePath(); };
        c.save(); shape(); c.clip();
        R(-2, -2, 82, 26, "#dcd6c8");
        const r = rng(311);
        for (let y = -2; y < 24; y += 6) for (let x = -2; x < 80; x += 7) { poly(["#ffffff", "#f4f1ea", "#e8eef4", "#f8f4ec"][Math.floor(r() * 4)], x + r(), y + r(), x + 6 - r(), y + r(), x + 6 - r(), y + 5 - r(), x + r(), y + 5 - r()); }
        for (const [x, y, k] of [[12, 9, 0], [28, 14, 1], [44, 9, 0], [60, 14, 1], [70, 7, 0], [20, 18, 1], [52, 18, 0]]) dot(x, y, 2.2, k ? "#d9463a" : "#2f6fb5");
        c.restore();
        shape(); c.strokeStyle = "#3b2414"; c.lineWidth = 1.5; c.stroke();
        box(37.5, -9, 3, 10, "#f4f1ea", "#3b2414", 1); box(34.5, -6.5, 9, 3, "#f4f1ea", "#3b2414", 1);
        dot(39, -5, 1, "#2f6fb5");
      },
      base() { c.beginPath(); c.moveTo(0, 16); c.lineTo(0, 6); c.quadraticCurveTo(13, 0, 26, 6); c.quadraticCurveTo(39, 12, 52, 6); c.quadraticCurveTo(65, 0, 78, 6); c.lineTo(78, 16); c.closePath(); c.fillStyle = hg(0, 78, ["#b8ab8c", "#ece2c8", "#d9cdb0", "#a89c7e"]); c.fill(); c.strokeStyle = "#6a5c40"; c.lineWidth = 1.3; c.stroke(); } },

    // REPÚBLICA DOMINICANA: tronco de palmera caribeña con sus anillos, las hojas y tres cocos
    { P: 16,
      tile(P) {
        shaft(P, ["#5e3a1e", "#c48a52", "#a8743f", "#56341a"]);
        c.strokeStyle = "rgba(60,35,15,0.5)"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(1, 10); c.quadraticCurveTo(33, 15, 65, 10); c.stroke();
        c.strokeStyle = "rgba(255,220,170,0.25)"; c.lineWidth = 1; c.beginPath(); c.moveTo(1, 4); c.quadraticCurveTo(33, 8, 65, 4); c.stroke();
        sides(P, "#3b2414");
      },
      cap() {
        const leaf = (x, y, len, rot) => {
          c.save(); c.translate(x, y); c.rotate(rot);
          oval(len / 2, 0, len / 2, 4.2, "#4f9a3a"); c.strokeStyle = "#2f5e1c"; c.lineWidth = 1; c.stroke();
          ln("#7cc25a", 1, 2, 0, len - 2, 0);
          for (let k = 5; k < len - 3; k += 4) { ln("#2f5e1c", 0.8, k, 0, k + 2, -3.6); ln("#2f5e1c", 0.8, k, 0, k + 2, 3.6); }
          c.restore();
        };
        leaf(30, 9, 36, Math.PI + 0.12); leaf(48, 9, 36, -0.12);
        leaf(32, 7, 26, Math.PI + 0.55); leaf(46, 7, 26, -0.55); leaf(39, 6, 18, -Math.PI / 2);
        box(0, 6, 78, 16, "#4f9a3a", "#2f5e1c", 1.5, 8);
        for (let x = 8; x < 74; x += 10) ln("#7cc25a", 1.6, x, 9, x - 5, 19);
        for (const [x, y] of [[32, 15], [46, 15], [39, 18]]) { dot(x, y, 5.2, "#6b4321"); c.strokeStyle = "#3b2414"; c.lineWidth = 1.2; c.stroke(); dot(x - 1.6, y - 1.8, 1.3, "rgba(255,230,190,0.5)"); }
      },
      base() { c.fillStyle = "#e9cf8f"; c.beginPath(); c.ellipse(39, 16, 44, 9, 0, Math.PI, TAU); c.closePath(); c.fill(); c.strokeStyle = "#c9a96a"; c.lineWidth = 1; c.stroke(); dot(20, 13, 1.4, "#f4e4c0"); dot(58, 12, 1.2, "#f4e4c0"); } },
  ];

  // ---------- los lienzos guardados ----------
  function mk(w, h, paint, ox, oy) {
    const cv = document.createElement("canvas");
    cv.width = Math.max(1, Math.ceil(w * S)); cv.height = Math.max(1, Math.ceil(h * S));
    const k = cv.getContext("2d"), keep = c;
    k.scale(S, S); k.translate(ox || 0, oy || 0);
    c = k;
    try { paint(); } finally { c = keep; }
    return cv;
  }
  // de noche se oscurece cada trozo (en pasos tan pequeños que no se nota el salto)
  function tint(cv, a) {
    if (!cv || a <= 0) return cv;
    const t = document.createElement("canvas"); t.width = cv.width; t.height = cv.height;
    const k = t.getContext("2d");
    k.drawImage(cv, 0, 0);
    k.globalCompositeOperation = "source-atop"; k.fillStyle = `rgba(20,26,62,${a})`; k.fillRect(0, 0, t.width, t.height);
    return t;
  }
  const cache = new Map();
  function get(i, a) {
    let d = cache.get(i);
    if (!d) {
      const D = DEFS[((i % DEFS.length) + DEFS.length) % DEFS.length], P = D.P;
      d = {
        P,
        // el trozo de fuste se pinta tres veces (encima, en su sitio y debajo) para que case al repetirse
        tile: mk(W, P, () => { for (const dy of [-P, 0, P]) { c.save(); c.translate(0, dy); D.tile(P); c.restore(); } }),
        cap: mk(CW + 2 * MX, CH + MT + MB, D.cap, MX, MT),
        neck: D.neck ? mk(W, D.neck.h, D.neck.paint) : null, nh: D.neck ? D.neck.h : 0,
        base: D.base ? mk(CW + 2 * MX, BH + 4, D.base, MX, 2) : null,
        a: 0,
      };
      d.raw = { tile: d.tile, cap: d.cap, neck: d.neck, base: d.base };
      cache.set(i, d);
      if (cache.size > 6) cache.delete(cache.keys().next().value); // solo los últimos países
    }
    if (d.a !== a) { d.a = a; for (const k of ["tile", "cap", "neck", "base"]) d[k] = tint(d.raw[k], a); }
    return d;
  }

  // un pilar, del hueco (y = 0) hacia el final (y = L): capitel, fuste, adorno y base
  function piece(ctx, d, x, L, withBase) {
    const P = d.P, tw = d.tile.width;
    for (let y = CH; y < L; y += P) {
      const hh = Math.min(P, L - y);
      ctx.drawImage(d.tile, 0, 0, tw, Math.max(1, Math.round(hh * S)), x, y, W, hh + (hh === P ? 0.5 : 0));
    }
    if (d.neck && L > CH + FH + d.nh + 6) ctx.drawImage(d.neck, x, CH + FH, W, d.nh);
    if (withBase && d.base && L > CH + FH + d.nh + BH + 24) ctx.drawImage(d.base, x - O - MX, L - 2 - BH - 2, CW + 2 * MX, BH + 4);
    ctx.drawImage(d.cap, x - O - MX, -MT, CW + 2 * MX, CH + MT + MB);
  }

  // Pinta los dos pilares de una columna del país i (las banderas las pone el juego después).
  // k: puntos de la pantalla por unidad; night: de 0 a 1.
  function draw(ctx, i, x, top, bot, gt, k, night) {
    const s = Math.max(1.5, Math.min(3, Math.round((k || 2) * 2) / 2));
    if (s !== S) { S = s; cache.clear(); }
    const a = night > 0.05 ? Math.round(night * 0.5 * 40) / 40 : 0;
    const d = get(i, a);
    ctx.save(); ctx.translate(0, bot); piece(ctx, d, x, gt - bot + 2, true); ctx.restore();
    ctx.save(); ctx.translate(0, top); ctx.scale(1, -1); piece(ctx, d, x, top + 6, false); ctx.restore();
  }

  window.ElsPanetsPilares = { draw, count: DEFS.length };
})();
