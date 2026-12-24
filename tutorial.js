// Aprender a volar, volando (24/12/2026).
// Antes eran tres fichas con un botón «Siguiente»: enseñaban a pulsar el botón, no a volar. Ahora el
// personaje se cae de verdad, el juego se para justo antes de que toque el suelo y un dedo enorme
// enseña qué hay que hacer. Tres toques, una columna y a jugar: unos diez segundos.
// Aquí no se puede perder, y nada de esto cuenta para la partida (ni puntos, ni la prueba del vuelo).
(function () {
  "use strict";
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const LENTO = 0.55;      // todo va a poco más de la mitad de velocidad
  const TOQUES = 3;

  window.ElsPanetsTutorial = function (K) {
    // fase: "toca" (los tres toques), "hueco" (la columna) y "listo"
    let fase = "toca", t = 0, toques = 0, quieto = false, velo = 0, subida = 0, col = null, comida = false;
    const alto = () => K.gt * 0.42;              // desde donde cae
    const tope = () => (fase === "hueco" && col ? col.gapY + col.gap * 0.62 : K.gt * 0.42 + 62); // aquí se para el juego
    const salta = () => ({ x: K.LW - 104, y: 18 + K.pad, w: 88, h: 38 });

    function empieza() {
      fase = "toca"; t = 0; toques = 0; quieto = false; velo = 0; subida = 0; col = null; comida = false;
      K.cols.length = 0;
      const p = K.player; p.x = 108; p.y = alto(); p.vy = 0; p.rot = 0;
    }
    function paso(dt) {
      const p = K.player;
      t += dt; subida = Math.max(0, subida - dt);
      p.x += (108 - p.x) * Math.min(1, dt * 5);
      velo += ((quieto ? 1 : 0) - velo) * Math.min(1, dt * 7);
      if (fase === "listo") {
        // planea solo mientras se lee «¡ya sabes volar!»
        p.vy = 0; p.rot += (0 - p.rot) * Math.min(1, dt * 6); p.flap += dt * 10;
        p.y += (alto() - p.y) * Math.min(1, dt * 2.4);
        K.corre(110 * dt);
        if (t > 1.7) K.fin();
        return;
      }
      if (quieto) { p.flap += dt * 3; return; }
      const d = dt * LENTO;
      p.vy = Math.min(p.vy + K.GRAVITY * d, 420);
      p.y += p.vy * d;
      p.rot += (clamp(p.vy / 560, -0.42, 0.7) - p.rot) * Math.min(1, dt * 9);
      p.flap += dt * (p.vy < 0 ? 16 : 6);
      if (p.y < K.gt * 0.2) { p.y = K.gt * 0.2; p.vy = Math.max(0, p.vy); }
      const v = fase === "hueco" ? 150 : 90;
      K.corre(v * d);
      if (col) {
        col.x -= v * d; col.bob += dt * 3;
        // dentro del hueco no se choca: se resbala por el borde
        if (col.x < p.x + 24 && col.x + K.COL_W > p.x - 24) p.y = clamp(p.y, col.gapY + 34, col.gapY + col.gap - 26);
        if (!comida && col.x + K.COL_W / 2 < p.x + 14) {
          comida = true; col.eaten = true;
          K.come(p.x + 24, p.y - 26);
        }
        if (col.x + K.COL_W < p.x - 34) { fase = "listo"; t = 0; K.bien(); return; }
      }
      if (p.vy > 0 && p.y >= tope()) { p.y = tope(); p.vy = 0; quieto = true; if (toques === 0) K.aviso(); }
    }
    function toca(q) {
      const b = salta();
      if (q && q.x >= b.x - 6 && q.x <= b.x + b.w + 6 && q.y >= b.y - 6 && q.y <= b.y + b.h + 6) { K.clic(); K.fin(); return; }
      if (fase === "listo") { if (t > 0.35) K.fin(); return; }
      if (t < 0.25) return; // el toque que abrió esta pantalla no cuenta
      quieto = false; toques++; subida = 0.55;
      K.aletea();
      if (fase === "toca" && toques === TOQUES) {
        fase = "hueco";
        const gap = 216, medio = K.gt * 0.44;
        col = K.columna(K.LW + 70, medio - gap / 2, gap);
        K.cols.push(col);
      }
    }

    // una flecha gorda junto al personaje: verde hacia arriba o roja hacia abajo
    function flecha(x, y, arriba, a) {
      const c = K.ctx, s = arriba ? 1 : -1;
      if (a <= 0.02) return;
      c.save(); c.globalAlpha = Math.min(1, a); c.translate(x, y); c.scale(1, s);
      c.fillStyle = arriba ? "#37c25b" : "#ff5a4a"; c.strokeStyle = "#fff"; c.lineWidth = 7; c.lineJoin = "round";
      c.beginPath(); c.moveTo(0, -26); c.lineTo(20, -3); c.lineTo(8, -3); c.lineTo(8, 24); c.lineTo(-8, 24); c.lineTo(-8, -3); c.lineTo(-20, -3); c.closePath();
      c.stroke(); c.strokeStyle = "#3b2414"; c.lineWidth = 2.5; c.fill(); c.stroke();
      c.restore();
    }
    function pinta() {
      const c = K.ctx, p = K.player, cx = K.LW / 2, y0 = Math.max(K.LH * 0.15, 104 + K.pad);
      if (velo > 0.01) {
        // el resto se oscurece un poco: se mira al personaje y al dedo
        const g = c.createRadialGradient(p.x, p.y, 50, p.x, p.y, 330);
        g.addColorStop(0, "rgba(10,14,40,0)"); g.addColorStop(1, "rgba(10,14,40," + (0.5 * velo).toFixed(3) + ")");
        c.fillStyle = g; c.fillRect(0, 0, K.LW, K.LH);
      }
      // el camino por el hueco
      if (col && fase === "hueco" && col.x + K.COL_W > p.x) {
        const y = col.gapY + col.gap / 2;
        c.strokeStyle = "rgba(255,255,255,0.95)"; c.lineWidth = 5; c.lineCap = "round"; c.setLineDash([1, 13]);
        c.beginPath(); c.moveTo(p.x + 34, p.y); c.quadraticCurveTo((p.x + 34 + col.x) / 2, y, col.x + K.COL_W + 16, y); c.stroke();
        c.setLineDash([]); c.lineCap = "butt";
      }
      flecha(p.x, p.y - 74, true, subida / 0.35);
      flecha(p.x, p.y + 68, false, toques === 0 && !quieto ? clamp(t / 0.3, 0, 1) : velo);

      let tit, sub, color = "#ffd23f";
      if (fase === "listo") { tit = "¡YA SABES VOLAR!"; sub = "Ahora, de verdad"; color = "#8bf0a0"; }
      else if (quieto) { tit = toques === 0 ? "¡SE CAE!" : "¡TOCA!"; sub = toques === 0 ? "Toca la pantalla con el dedo" : fase === "hueco" ? "Un toque y sube al hueco" : "Otra vez: cada toque lo sube"; color = toques === 0 ? "#ff8a7a" : "#ffd23f"; }
      else if (fase === "hueco") { tit = "PASA POR EL HUECO"; sub = "Toca cuando empiece a bajar"; }
      else if (toques === 0) { tit = "¡MIRA!"; sub = "Si no tocas, se cae"; }
      else { tit = "¡MUY BIEN!"; sub = "Cada toque lo hace subir"; color = "#8bf0a0"; }
      K.text(tit, cx, y0, tit.length > 13 ? 36 : 46, color, "#3b2414", 11);
      K.pildora(sub, cx, y0 + 46, 19);

      if (quieto) K.mano(cx + 78, p.y - 4, 1.35, (t * 1.05) % 1);
      // por dónde va: tres toques y una columna
      const y1 = K.gt + 48;
      c.fillStyle = "rgba(40,24,12,0.72)"; K.roundRect(cx - 82, y1 - 21, 164, 42, 21); c.fill();
      for (let i = 0; i < TOQUES; i++) {
        const on = toques > i;
        c.fillStyle = on ? "#37c25b" : "rgba(255,255,255,0.25)"; c.beginPath(); c.arc(cx - 56 + i * 32, y1, 11, 0, Math.PI * 2); c.fill();
        c.strokeStyle = "#fff"; c.lineWidth = 2; c.stroke();
        if (on) { c.beginPath(); c.moveTo(cx - 61 + i * 32, y1); c.lineTo(cx - 57 + i * 32, y1 + 4); c.lineTo(cx - 51 + i * 32, y1 - 4); c.lineWidth = 3; c.stroke(); }
      }
      const h = fase === "listo";
      c.fillStyle = h ? "#37c25b" : "rgba(255,255,255,0.35)"; c.strokeStyle = "#fff"; c.lineWidth = 2;
      for (const [a, b] of [[-14, 9], [5, 9]]) { K.roundRect(cx + 46, y1 + a, 14, b, 3); c.fill(); c.stroke(); }

      const b = salta();
      if (fase !== "listo") K.saltar(b);
    }
    return { empieza, paso, toca, pinta };
  };
})();
