// El cuento de Els Panets (24/12/2026): escenas dibujadas con el propio mundo del juego.
// Los vecinos hablan en bocadillos, la gaviota entra y sale volando, y se pasa tocando.
// Los vecinos son inventados: no se parecen a nadie de verdad.
//
// Cada escena: { lugar, hora, pasos: [...] }. Cada paso:
//   q: quién habla (null: lo cuenta el narrador)   t: lo que dice (como mucho, tres líneas)
//   a: quién sale y dónde (x de 0 a 400; con «y», va volando a esa altura, de 0 a 1)
//   g: la gaviota { x, y, carga, de: [x, y] }       mesa: cuántos platos hay (sin mesa si no se pone)
//   nido, restos, guirnalda: adornos                plato: lo que se enseña junto a quien habla
//   regalo: objeto que se gana                      boton: texto del botón del último paso
(function () {
  "use strict";
  const PLATOS = ["empanada", "mangu", "biberon", "crema", "patomaquet"];

  const VECINOS = {
    carmela: { nombre: "Carmela", look: { kind: "human", fem: true, skin: "#e3b08c", skinD: "#c48e68", hair: "#dfe1e7", hairD: "#aeb2bd", hairStyle: "bun", part: -1,
      face: { rx: 12, ry: 13.4, chin: 0.52 }, eye: "#4a2c18", lips: "#b8605c", smile: "soft", nose: 5, brow: { color: "#b4b8c2", w: 1.6, y: 4.5, arch: 1.5 },
      top: "longsleeve", topColor: "#b5483f", noLogo: true, necklace: "#f3ead2", legs: "#3d4a5c", shoes: "#3a2c28", shoeSole: "#241a17" } },
    tomas: { nombre: "Tomás", look: { kind: "human", skin: "#c98f66", skinD: "#a87148", hair: "#e6e7ea", hairD: "#b9bdc6", hairStyle: "swept", part: -3,
      face: { rx: 11.8, ry: 14.8, chin: 0.56 }, eye: "#2f6fa8", nose: 6, lips: "#a8604c", smile: "closed", brow: { color: "#c3c7cf", w: 2.4, y: 4.1, arch: 0.7 },
      beard: { color: "#dcdee3", alpha: 0.95, top: 3.5 }, top: "polo", topColor: "#2f6fb5", noLogo: true, legs: "#e9e3d6", shoes: "#8a6a4a", shoeSole: "#5a4028", hat: { type: "sunhat", color: "#e8d3a2" } } },
    vera: { nombre: "Vera", look: { kind: "human", fem: true, baby: true, skin: "#f6d2b6", skinD: "#dfae8e", hair: "#e08a3a", hairD: "#b0621f", hairStyle: "ponytail", scrunchie: "#2f8f86", part: 0,
      face: { rx: 11.4, ry: 13.6, chin: 0.48 }, eye: "#3f7a5a", lips: "#cf6f72", smile: "teeth", nose: 4.8, freckles: true, brow: { color: "#a85a20", w: 1.6, y: 4.5, arch: 1.4 },
      top: "jacket", topColor: "#2f8f86", noLogo: true, legs: "#4a4f63", shoes: "#8a4b2f", shoeSole: "#4a2818", hat: { type: "beanie", color: "#e63946" } } },
    paco: { nombre: "Paco", look: { kind: "human", skin: "#f0c09c", skinD: "#d29a72", hair: "#7a4a2a", hairD: "#4f2d18", hairStyle: "buzz", part: 0,
      face: { rx: 13, ry: 14.2, chin: 0.62 }, eye: "#563822", nose: 6, lips: "#b0705c", smile: "teeth", brow: { color: "#5f3a20", w: 2.2, y: 4.2, arch: 0.8 },
      top: "longsleeve", topColor: "#fbfbf8", noLogo: true, legs: "#6d7687", shoes: "#2a2a2e", shoeSole: "#111", hat: { type: "cocinero", color: "#ffffff" } } },
    merce: { nombre: "Mercè", look: { kind: "human", fem: true, skin: "#d9a07a", skinD: "#bd8058", hair: "#2a1c22", hairD: "#140c10", hairStyle: "curly", part: 0,
      face: { rx: 11.6, ry: 13.8, chin: 0.5 }, eye: "#3a2418", lips: "#b8324a", smile: "teeth", nose: 5, brow: { color: "#24161a", w: 1.9, y: 4.5, arch: 1.4 },
      top: "tee", topColor: "#f2b134", noLogo: true, legs: "#2f6b4a", shoes: "#f4f4f4", shoeSole: "#d0d0d0" } },
  };

  const FIESTA = { carmela: 46, merce: 116, tomas: 300, paco: 360 };
  const ESCENAS = {
    intro: { titulo: "La gran fiesta", lugar: 4, hora: 17, musica: "inicio", pasos: [
      { q: "merce", t: "¡Hoy es la gran fiesta de los Panets! Cada vecino ha traído su mejor plato.", mesa: 5, a: FIESTA },
      { q: "gaviota", t: "¡Ñam! ¡Me lo llevo todo!", mesa: 0, a: FIESTA, g: { x: 208, y: 0.66, carga: 1, de: [470, 0.3] } },
      { q: "carmela", t: "¡Se le va cayendo todo por el camino! Si alguien supiera volar…", mesa: 0, a: FIESTA, restos: 1, g: { x: 480, y: 0.34, carga: 1 } },
      { q: "yo", t: "¡Yo sé volar! La traeré de vuelta, plato a plato.", mesa: 0, a: Object.assign({ yo: { x: 160, y: 0.7 } }, FIESTA), restos: 1, boton: "¡A VOLAR!" },
    ] },
    c0a: { titulo: "Capítulo 1 · Caracas", lugar: 0, pasos: [
      { q: "carmela", t: "¡Mis empanadillas! Las hice esta mañana para la fiesta.", a: { carmela: 110 }, g: { x: 300, y: 0.62, carga: 1, de: [170, 0.8] } },
      { q: "gaviota", t: "¡Cógeme si puedes!", a: { carmela: 110 }, g: { x: 330, y: 0.6, carga: 1 } },
      { q: "yo", t: "¡Por encima de los tejados no te me escapas!", a: { carmela: 110, yo: { x: 190, y: 0.68 } }, g: { x: 480, y: 0.45, carga: 1 }, boton: "¡VAMOS!" },
    ] },
    c0b: { titulo: "Capítulo 1 · Caracas", lugar: 0, pasos: [
      { q: "carmela", t: "¡Mis empanadillas! ¡Gracias! Nos vemos en la fiesta.", a: { carmela: 120, yo: { x: 270, y: 0.7 } }, plato: "empanada" },
      { q: "gaviota", t: "¡Bah! Aún me quedan cuatro platos.", a: { carmela: 120, yo: { x: 210, y: 0.72 } }, g: { x: 320, y: 0.6, carga: 1, de: [470, 0.4] } },
      { q: "carmela", t: "Toma mi cámara, para que no se te olvide nada del viaje.", a: { carmela: 80, yo: 320 }, g: { x: 480, y: 0.3, carga: 1 }, regalo: "camara", boton: "¡GRACIAS!" },
    ] },
    c1a: { titulo: "Capítulo 2 · La playa", lugar: 1, pasos: [
      { q: "tomas", t: "Iba a comerme mi mangú y… ¡zas! ¡La gaviota!", a: { tomas: 110 }, g: { x: 300, y: 0.62, carga: 1, de: [170, 0.8] } },
      { q: "gaviota", t: "¡Con vistas al mar sabe mejor!", a: { tomas: 110 }, g: { x: 330, y: 0.6, carga: 1 } },
      { q: "yo", t: "¡Suelta ese plato!", a: { tomas: 110, yo: { x: 190, y: 0.68 } }, g: { x: 480, y: 0.45, carga: 1 }, boton: "¡VAMOS!" },
    ] },
    c1b: { titulo: "Capítulo 2 · La playa", lugar: 1, pasos: [
      { q: "tomas", t: "¡Mi mangú! Y está entero… No lo ha ni probado.", a: { tomas: 120, yo: { x: 270, y: 0.7 } }, plato: "mangu" },
      { q: "yo", t: "Qué raro. ¿Una gaviota que roba comida y no se la come?", a: { tomas: 90, yo: 280 } },
      { q: "tomas", t: "Llévate un plato para el camino. ¡Y averígualo!", a: { tomas: 80, yo: 320 }, regalo: "mangu", boton: "¡GRACIAS!" },
    ] },
    c2a: { titulo: "Capítulo 3 · La montaña", lugar: 2, pasos: [
      { q: "vera", t: "¡Se ha llevado el biberón de mi bebé!", a: { vera: 100 }, g: { x: 310, y: 0.6, carga: 1, de: [170, 0.8] } },
      { q: "yo", t: "¿Un biberón? ¿Para qué lo quiere una gaviota?", a: { vera: 80, yo: { x: 205, y: 0.72 } }, g: { x: 330, y: 0.58, carga: 1 } },
      { q: "gaviota", t: "¡Eso es cosa mía! ¡Adiós!", a: { vera: 80, yo: { x: 190, y: 0.72 } }, g: { x: 345, y: 0.5, carga: 1 }, boton: "¡VAMOS!" },
    ] },
    c2b: { titulo: "Capítulo 3 · La montaña", lugar: 2, pasos: [
      { q: "vera", t: "¡El biberón! Mira qué contento se ha puesto.", a: { vera: 110, yo: { x: 290, y: 0.7 } }, plato: "biberon" },
      { q: "vera", t: "Esa gaviota vuela con prisa, como vuelan las madres.", a: { vera: 90, yo: 290 }, g: { x: 350, y: 0.5, carga: 1, de: [470, 0.4] } },
      { q: "vera", t: "Ten, llévate otro. Nunca se sabe.", a: { vera: 80, yo: 320 }, g: { x: 480, y: 0.3, carga: 1 }, regalo: "biberon", boton: "¡GRACIAS!" },
    ] },
    c3a: { titulo: "Capítulo 4 · El pueblo", lugar: 3, pasos: [
      { q: "paco", t: "¡Mi crema catalana! ¡Con lo que cuesta quemar el azúcar!", a: { paco: 110 }, g: { x: 300, y: 0.62, carga: 1, de: [170, 0.8] } },
      { q: "gaviota", t: "¡La necesito más que tú!", a: { paco: 110 }, g: { x: 330, y: 0.6, carga: 1 } },
      { q: "yo", t: "¿La necesitas? ¿Para quién?", a: { paco: 110, yo: { x: 190, y: 0.68 } }, g: { x: 480, y: 0.45, carga: 1 }, boton: "¡VAMOS!" },
    ] },
    c3b: { titulo: "Capítulo 4 · El pueblo", lugar: 3, pasos: [
      { q: "paco", t: "¡Salvada! Y sin una gota fuera: la llevaba con mucho cuidado.", a: { paco: 120, yo: { x: 270, y: 0.7 } }, plato: "crema" },
      { q: "paco", t: "Me pareció oír piar. Eran varios… y muy pequeños.", a: { paco: 100, yo: 280 } },
      { q: "yo", t: "Creo que ya lo entiendo. ¡Me voy a Barcelona!", a: { paco: 90, yo: 290 } },
      { q: "paco", t: "¡Pues llévales crema de mi parte!", a: { paco: 80, yo: 320 }, regalo: "crema", boton: "¡GRACIAS!" },
    ] },
    c4a: { titulo: "Capítulo 5 · Barcelona", lugar: 4, pasos: [
      { q: "merce", t: "¡Mi pa amb tomàquet! Es el último plato que falta.", a: { merce: 110 }, g: { x: 300, y: 0.62, carga: 1, de: [170, 0.8] } },
      { q: "gaviota", t: "¡Este no! ¡Este no te lo doy!", a: { merce: 110 }, g: { x: 330, y: 0.6, carga: 1 } },
      { q: "yo", t: "Esta vez te sigo hasta tu casa.", a: { merce: 110, yo: { x: 190, y: 0.68 } }, g: { x: 480, y: 0.45, carga: 1 }, boton: "¡VAMOS!" },
    ] },
    c4b: { titulo: "Capítulo 5 · Barcelona", lugar: 4, hora: 18, musica: "inicio", pasos: [
      { q: "yo", t: "¡Te pillé! Un momento… ¿Quién pía ahí?", a: { yo: { x: 90, y: 0.72 } }, nido: 320, g: { x: 215, y: 0, quieta: 1, de: [215, 0] } },
      { q: "gaviota", t: "Mis pollitos. Tenían hambre, y no supe a quién pedir ayuda.", a: { yo: 90 }, nido: 320, g: { x: 215, y: 0, quieta: 1 } },
      { q: "merce", t: "¡Haberlo dicho! En nuestra mesa cabe todo el mundo.", a: { merce: 60, yo: 135 }, nido: 320, g: { x: 215, y: 0, quieta: 1 } },
      { q: null, t: "Y aquella noche, en la gran fiesta de los Panets, hubo cuatro invitados más.", hora: 20.6, guirnalda: 1, mesa: 5, nido: 350, a: { carmela: 32, merce: 82, vera: 134, tomas: 258, paco: 300 }, g: { x: 350, y: -0.045, quieta: 1 } },
      { q: "merce", t: "Y para ti, el primer trozo. ¡Gracias por traernos a todos!", hora: 20.6, guirnalda: 1, mesa: 5, nido: 350, a: { carmela: 32, merce: 82, vera: 134, tomas: 258, paco: 300 }, g: { x: 350, y: -0.045, quieta: 1 }, regalo: "patomaquet", boton: "FIN" },
    ] },
  };

  window.ElsPanetsCuento = function (K) {
    let E = null, id = "", i = 0, t = 0, alFin = null, act = {}, gav = null, platos = 0, adorno = 0, lineas = null, hora = 12;
    const paso1 = () => E.pasos[i];
    const escala = () => Math.max(1.35, Math.min(1.75, K.gt / 400));
    const suelo = () => K.gt + 16;
    const salta = () => ({ x: K.LW - 104, y: 18 + K.pad, w: 88, h: 38 });
    const boton = () => ({ x: K.LW / 2 - 105, y: K.LH - 76, w: 210, h: 54 });

    // a dónde va cada uno en este paso
    function coloca(primero) {
      const p = paso1(), van = p.a || {};
      for (const k of Object.keys(act)) if (!(k in van)) act[k].tx = act[k].x < 200 ? -70 : K.LW + 70;
      for (const k of Object.keys(van)) {
        const v = van[k], x = typeof v === "number" ? v : v.x, y = typeof v === "number" ? null : v.y;
        const A = act[k] || (act[k] = { x: primero ? x : x < 200 ? -70 : K.LW + 70, y: y == null ? 1 : y, vol: y == null ? 0 : 1 });
        A.tx = x; A.ty = y == null ? 1 : y; A.tv = y == null ? 0 : 1; A.queda = true;
      }
      for (const k of Object.keys(act)) if (!(k in van)) act[k].queda = false;
      if (p.g) {
        if (!gav || p.g.de) gav = { x: p.g.de ? p.g.de[0] : p.g.x, y: p.g.de ? p.g.de[1] : p.g.y, dir: 1 };
        gav.tx = p.g.x; gav.ty = p.g.y; gav.carga = !!p.g.carga; gav.quieta = !!p.g.quieta;
        gav.dir = gav.quieta ? 1 : gav.tx < gav.x - 8 ? -1 : 1;
      } else gav = null;
      lineas = null; t = 0;
      if (p.regalo) K.premio(); else if (p.q === "gaviota") K.grazna(); else if (!primero) K.pasa();
    }
    function empieza(que, fin) {
      E = ESCENAS[que]; id = que; i = 0; alFin = fin; act = {}; gav = null; adorno = 0;
      platos = E.pasos[0].mesa || 0; hora = E.hora || 12;
      coloca(true);
    }
    function acaba() { const f = alFin; E = null; alFin = null; if (f) f(); }
    function paso(dt) {
      if (!E) return;
      t += dt;
      const p = paso1(), k = Math.min(1, dt * 4.2);
      for (const n of Object.keys(act)) { const A = act[n]; A.x += (A.tx - A.x) * k; if (A.ty != null) { A.y += (A.ty - A.y) * k; A.vol += (A.tv - A.vol) * k; } if (!A.queda && (A.x < -60 || A.x > K.LW + 60)) delete act[n]; }
      if (gav) { gav.x += (gav.tx - gav.x) * Math.min(1, dt * 2.6); gav.y += (gav.ty - gav.y) * Math.min(1, dt * 2.6); if (Math.abs(gav.tx - gav.x) < 12) gav.dir = gav.x > 250 && p.q === "gaviota" && !gav.quieta ? -1 : gav.dir; }
      const quiero = p.mesa == null ? platos : p.mesa;
      if (quiero > platos || !gav || t > 0.75) platos += (quiero - platos) * Math.min(1, dt * 7);
      adorno += ((p.guirnalda ? 1 : 0) - adorno) * Math.min(1, dt * 1.6);
      hora += ((p.hora || E.hora || 12) - hora) * Math.min(1, dt * 1.4);
    }
    function toca(q) {
      if (!E) return;
      const b = salta();
      if (q && q.x >= b.x - 6 && q.x <= b.x + b.w + 6 && q.y >= b.y - 6 && q.y <= b.y + b.h + 6) { K.clic(); acaba(); return; }
      if (t < 0.4) return; // un toque de más no se come una frase
      K.clic();
      if (i >= E.pasos.length - 1) { acaba(); return; }
      i++; coloca(false);
    }

    // ---------- dibujo ----------
    function mesa(x) {
      const c = K.ctx, y = suelo() - 4, w = 118, h = 50;
      c.fillStyle = "rgba(30,20,10,0.22)"; c.beginPath(); c.ellipse(x, y + 5, w * 0.56, 7, 0, 0, Math.PI * 2); c.fill();
      c.strokeStyle = "#3b2414"; c.lineWidth = 2.5; c.lineJoin = "round";
      const tela = new Path2D(`M${x - w / 2},${y - h} L${x + w / 2},${y - h} L${x + w / 2 + 6},${y - 6} Q${x + w / 3},${y + 2} ${x + w / 6},${y - 6} Q${x},${y + 2} ${x - w / 6},${y - 6} Q${x - w / 3},${y + 2} ${x - w / 2 - 6},${y - 6} Z`);
      c.fillStyle = "#fffaf0"; c.fill(tela);
      c.save(); c.clip(tela); c.fillStyle = "rgba(214,58,50,0.55)";
      for (let k = -4; k < 5; k++) c.fillRect(x + k * 15 - 4, y - h, 7, h + 6);
      for (let k = 0; k < 4; k++) c.fillRect(x - w, y - h + 5 + k * 14, w * 2, 6);
      c.restore(); c.stroke(tela);
      PLATOS.forEach((k, n) => {
        const a = Math.max(0, Math.min(1, platos - n));
        c.globalAlpha = 0.35 + 0.65 * (a > 0 ? 1 : 0);
        c.fillStyle = "#e9edf2"; c.lineWidth = 1.5; c.beginPath(); c.ellipse(x - 44 + n * 22, y - h - 1, 10.5, 3.4, 0, 0, Math.PI * 2); c.fill(); c.stroke();
        if (a > 0.02) { c.globalAlpha = a; K.drawFood(k, x - 44 + n * 22, y - h - 11, 0, 0.62, false); }
        c.globalAlpha = 1;
      });
    }
    function pollito(x, y, s, f) {
      const c = K.ctx, b = Math.max(0, Math.sin(K.t * 2.2 + f)) * 2.5;
      c.save(); c.translate(x, y - b * s); c.scale(s, s); c.strokeStyle = "#3b2414"; c.lineWidth = 1.6; c.lineJoin = "round";
      c.fillStyle = "#e4e0d6"; c.beginPath(); c.ellipse(0, 0, 7.5, 7, 0, 0, Math.PI * 2); c.fill(); c.stroke();
      c.fillStyle = "#f3f0e8"; c.beginPath(); c.arc(1, -9, 5.8, 0, Math.PI * 2); c.fill(); c.stroke();
      const abre = 1.5 + b * 0.9;
      c.fillStyle = "#f5a623"; c.beginPath(); c.moveTo(-4, -10); c.lineTo(-11, -9 - abre); c.lineTo(-4.5, -8); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(-4.5, -8); c.lineTo(-10, -7 + abre * 0.6); c.lineTo(-3.5, -6.5); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = "#3b2414"; c.beginPath(); c.arc(-0.6, -10.4, 1.2, 0, Math.PI * 2); c.fill();
      c.restore();
    }
    function nido(x) {
      const c = K.ctx, y = suelo() - 6, s = 1.35;
      pollito(x - 17, y - 16, s, 0); pollito(x + 17, y - 16, s, 2); pollito(x, y - 19, s, 4);
      c.fillStyle = "#9a6b3c"; c.strokeStyle = "#3b2414"; c.lineWidth = 2.4; c.lineJoin = "round";
      c.beginPath(); c.moveTo(x - 38, y - 16); c.quadraticCurveTo(x, y - 6, x + 38, y - 16); c.quadraticCurveTo(x + 34, y + 6, x, y + 7); c.quadraticCurveTo(x - 34, y + 6, x - 38, y - 16); c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = "#6e4824"; c.lineWidth = 1.8; c.lineCap = "round";
      for (const [a, b, d, e] of [[-32, -10, -6, -3], [-22, 0, 8, 2], [-4, -5, 26, -9], [6, 3, 27, -3], [-14, 4, 2, 5]]) { c.beginPath(); c.moveTo(x + a, y + b); c.lineTo(x + d, y + e); c.stroke(); }
      c.lineCap = "butt";
    }
    function guirnalda(a) {
      const c = K.ctx, y = K.gt * 0.56, cols = ["#e63946", "#ffd23f", "#2fa64a", "#4aa3d8", "#ff8fb1"];
      c.save(); c.globalAlpha = a; c.strokeStyle = "#5a4a3a"; c.lineWidth = 2;
      const yy = (x) => y + Math.sin((x / K.LW) * Math.PI) * 34;
      c.beginPath(); for (let x = 0; x <= K.LW; x += 10) c.lineTo(x, yy(x)); c.stroke();
      for (let n = 0; n < 11; n++) {
        const x = 20 + n * 36;
        c.fillStyle = cols[n % 5]; c.strokeStyle = "#3b2414"; c.lineWidth = 1.5;
        c.beginPath(); c.moveTo(x - 9, yy(x - 9)); c.lineTo(x + 9, yy(x + 9)); c.lineTo(x, yy(x) + 22); c.closePath(); c.fill(); c.stroke();
        // una bombilla encendida entre cada dos banderines
        const g = c.createRadialGradient(x + 18, yy(x + 18) + 5, 1, x + 18, yy(x + 18) + 5, 20);
        g.addColorStop(0, "rgba(255,226,140,0.85)"); g.addColorStop(1, "rgba(255,226,140,0)");
        c.fillStyle = g; c.fillRect(x - 4, yy(x + 18) - 17, 44, 44);
        c.fillStyle = "#fff3c4"; c.beginPath(); c.arc(x + 18, yy(x + 18) + 5, 3.6, 0, Math.PI * 2); c.fill(); c.stroke();
      }
      c.restore();
    }
    function parte(txt, ancho, talla) {
      const c = K.ctx, out = []; c.font = K.fuente(talla);
      let l = "";
      for (const w of txt.split(" ")) { const n = l ? l + " " + w : w; if (l && c.measureText(n).width > ancho) { out.push(l); l = w; } else l = n; }
      out.push(l);
      return out;
    }
    function bocadillo(p, x0) {
      const c = K.ctx, S = 18.5, W = K.LW - 36, quien = p.q === "yo" ? K.miNombre() : p.q === "gaviota" ? "La gaviota" : p.q ? VECINOS[p.q].nombre : "";
      if (!lineas) {
        // las líneas, parecidas de largo: que no quede una palabra suelta al final
        lineas = parte(p.t, W - 36, S);
        for (let a = W - 46; a > 140 && lineas.length > 1; a -= 10) { const l = parte(p.t, a, S); if (l.length > lineas.length) break; lineas = l; }
      }
      const h = lineas.length * 25 + (quien ? 48 : 30), y = Math.max(74 + K.pad, K.gt * 0.3 - h / 2), a = Math.min(1, t / 0.18);
      c.save(); c.globalAlpha = a;
      c.fillStyle = "rgba(0,0,0,0.22)"; K.roundRect(18, y + 5, W, h, 20); c.fill();
      c.fillStyle = "#fffdf6"; c.strokeStyle = "#3b2414"; c.lineWidth = 3; K.roundRect(18, y, W, h, 20); c.fill(); c.stroke();
      if (quien) {
        // el pico, hacia quien habla
        const px = Math.max(52, Math.min(K.LW - 52, x0));
        c.beginPath(); c.moveTo(px - 13, y + h - 1.6); c.lineTo(px + (x0 - px) * 0.4, y + h + 24); c.lineTo(px + 13, y + h - 1.6); c.fill();
        c.beginPath(); c.moveTo(px - 13, y + h); c.lineTo(px + (x0 - px) * 0.4, y + h + 24); c.lineTo(px + 13, y + h); c.stroke();
        K.text(quien, 38, y + 22, 19, p.q === "gaviota" ? "#a03a1c" : p.q === "yo" ? "#1f6fb5" : "#b0560a", null, 0, "left");
      }
      lineas.forEach((l, n) => K.text(l, quien ? 38 : K.LW / 2, y + (quien ? 47 : 28) + n * 25, S, "#2e1c10", null, 0, quien ? "left" : "center"));
      c.restore();
      return y + h;
    }
    function pinta() {
      if (!E) return;
      const c = K.ctx, p = paso1(), s = escala(), b = salta();
      if (adorno > 0.02) guirnalda(adorno);
      // primero los de detrás de la mesa
      const quien = (k) => (k === "yo" ? K.yo() : VECINOS[k].look);
      let boca = K.LW / 2;
      for (const k of Object.keys(act)) {
        const A = act[k], habla = k === p.q, sube = A.vol * Math.sin(K.t * 2.4) * 5, py = (suelo() - 31 * s) * (1 - A.vol) + K.gt * A.y * A.vol + sube;
        if (A.vol < 0.5) { c.fillStyle = "rgba(30,20,10,0.2)"; c.beginPath(); c.ellipse(A.x, suelo() + 1, 19 * s * 0.8, 5, 0, 0, Math.PI * 2); c.fill(); }
        // quien habla se mueve un poco; los demás escuchan quietos
        K.drawChar(quien(k), A.x, py, 0, A.vol > 0.5 ? K.t * 9 : habla ? Math.sin(K.t * 3) * 0.9 : 0.4, s, "");
        if (habla) boca = A.x;
      }
      if (p.mesa != null) mesa(208);
      if (p.restos) PLATOS.forEach((k, n) => { const f = Math.max(0, Math.min(1, t * 1.6 - n * 0.18 + (i === 3 ? 9 : 0))); if (f > 0) { c.globalAlpha = f; K.drawFood(k, 226 + n * 38, K.gt * (0.62 - n * 0.045) + Math.sin(K.t * 1.6 + n) * 3, 0, 0.85, true); c.globalAlpha = 1; } });
      if (gav) { K.gaviota(gav.x, gav.quieta ? suelo() - 36 + K.gt * gav.y : K.gt * gav.y + Math.sin(K.t * 2) * 5, 1.9, gav.quieta ? 0 : K.t, gav.carga, gav.dir); if (p.q === "gaviota") boca = gav.x; }
      if (p.nido) nido(p.nido);
      const y1 = bocadillo(p, boca);
      if (p.plato) { const x = act[p.q] ? act[p.q].x + (p.q === "vera" ? 112 : 58) : 200; K.drawFood(p.plato, x, suelo() - 60 * s, 0, 1.25, true); }
      if (p.regalo) {
        const a = Math.min(1, Math.max(0, (t - 0.25) / 0.4)), y = Math.min(suelo() - 96 * s, Math.max(y1 + 96, K.gt * 0.56));
        c.save(); c.globalAlpha = a;
        const g = c.createRadialGradient(200, y, 8, 200, y, 78); g.addColorStop(0, "rgba(255,240,170,0.95)"); g.addColorStop(1, "rgba(255,240,170,0)");
        c.fillStyle = g; c.fillRect(120, y - 80, 160, 160);
        K.drawFood(p.regalo, 200, y, 0, 1.9, false);
        K.pildora("Objeto nuevo: " + K.objeto(p.regalo), 200, y + 54, 17, "#ffd23f");
        c.restore();
      }
      // arriba: el capítulo y saltar
      K.pildora(E.titulo, 14, 37 + K.pad, 16, "#fff", K.LW - 136, "left");
      K.saltar(b);
      if (p.boton) K.button(boton(), p.boton, true, 26);
      else { K.pildora("Toca para seguir", K.LW / 2 - 14, K.LH - 46, 17); K.mano(K.LW / 2 + 82, K.LH - 64, 0.62, (K.t * 0.8) % 1); }
    }
    return { empieza, paso, toca, pinta, acaba, VECINOS, ESCENAS, hay: () => !!E, id: () => id, lugar: () => (E ? E.lugar : 0), hora: () => hora, musica: () => (E ? E.musica || null : null) };
  };
})();
