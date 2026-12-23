// Robot que mide la dificultad (17/11/2026). Estaba dentro de game.js; el 23/12/2026 se sacó para no
// regalar un jugador automático con el juego publicado. Se usa con ?prueba, desde el ordenador:
//   elsPanetsPrueba.interno("(" + codigoDeEsteFichero + ")")(partidas, { modo: "goloso", ruido: 10, max: 600 })
function simulate(runs, opts) {
  opts = opts || {};
  const max = opts.max || 600, greedy = opts.modo === "goloso", noise = opts.ruido || 0;
  const keep = { state, hucha, best, placeFrom, placeTo, placeT };
  const res = { partidas: runs, llegan: 0, puntos: [], segundos: [], comida: [0, 0], apartada: [0, 0], filas: [0, 0], sueltas: [0, 0], muertes: [] };
  const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) * 1.15;
  sim = true; oldRules = !!opts.viejas;
  try {
    for (let r = 0; r < runs; r++) {
      resetRun(); state = STATE.PLAY; simDead = false;
      spawnColumn(LW + 60); player.vy = FLAP_V;
      const seenC = new Set(), seenB = new Set();
      let t = 0, lastFlap = 0, slip = 0;
      while (!simDead && score < max && t < 900) {
        const hx = player.x + 1, hy = player.y - 5, hr = player.hitR * miniK;
        // la columna que toca pasar y la siguiente
        let a = null, b = null;
        for (let i = 0; i < cols.length; i++) {
          const c = cols[i]; seenC.add(c);
          if (c.x + COL_W + CAP_OUT > hx - hr) { if (!a) a = c; else if (!b) b = c; }
        }
        for (let i = 0; i < bites.length; i++) seenB.add(bites[i]);
        let ty = groundTop() * 0.5;
        if (a) {
          const top = a.gapY, bot = a.gapY + a.gap;
          ty = bot - 30;                                            // por la parte baja del hueco
          if (b && b.gapY < a.gapY - 40) ty = top + 82;             // la siguiente está más arriba: por la parte alta
          if (greedy) {
            if (a.food && !a.eaten) ty = clamp(a.gapY + a.gap / 2 + a.fdy + 26, top + 80, bot - 26);
            // una fila antes de la columna: se va a por ella
            let bite = null;
            for (let i = 0; i < bites.length; i++) { const q = bites[i]; if (!q.eaten && q.x > hx - 12 && q.x < a.x - CAP_OUT - 8 && (!bite || q.x < bite.x)) bite = q; }
            if (bite && bite.x - hx < 170) ty = bite.y + 22;
          }
          // nunca apuntar a chocar con el suelo
          ty = Math.min(ty, groundTop() - hr - 16);
        }
        let want = hy > ty + 4 + slip;
        // si la siguiente está más abajo, no aletea de más al salir: se deja caer (como haría una persona)
        if (a && b && b.gapY > a.gapY + 40 && a.x - CAP_OUT < hx + hr) {
          const te = Math.max(0, (a.x + COL_W + CAP_OUT + hr - hx) / speed), yExit = hy + player.vy * te + 0.5 * GRAVITY * te * te;
          if (yExit < a.gapY + a.gap - hr - 4) want = false;
          // y si va a hacer falta un aleteo, mejor pronto que justo al salir
          else if (te > 0.27 && te <= 0.36 && hy - 62 - hr > a.gapY + 2) want = true;
        }
        const fast = hy > ty + 40 ? -300 : -80;
        if (want && player.vy > fast && t - lastFlap > 0.09) {
          player.vy = FLAP_V; lastFlap = t;
          slip = noise ? gauss() * noise : 0;                       // el siguiente toque llega antes o después de lo ideal
        }
        stepPlay(STEP); t += STEP;
        particles.length = 0; floaters.length = 0;
      }
      if (!simDead) res.llegan++;
      else if (res.muertes.length < 10) { const c = cols.find((q) => q.x + COL_W + CAP_OUT > player.x - 14) || {}; res.muertes.push({ puntos: score, y: Math.round(player.y - 5), vy: Math.round(player.vy), dx: Math.round(c.x - player.x), arriba: Math.round(c.gapY), abajo: Math.round(c.gapY + c.gap), suelo: Math.round(groundTop()) }); }
      res.puntos.push(score); res.segundos.push(Math.round(t));
      const hxEnd = player.x;
      for (const c of seenC) {
        if (!c.food || isPower(c.kind) || SPECIALS[c.kind] || c.x + COL_W > hxEnd) continue;
        const k = c.fdy ? res.apartada : res.comida; k[1]++; if (c.eaten) k[0]++;
      }
      const rows = new Map();
      for (const q of seenB) { if (!q.eaten && q.x > hxEnd - 40) continue; res.sueltas[1]++; if (q.eaten) res.sueltas[0]++; rows.set(q.row, q.row.n); }
      for (const n of rows.values()) { res.filas[1]++; if (n === 3) res.filas[0]++; }
    }
  } finally {
    sim = false; oldRules = false; simDead = false;
    resetRun();
    state = keep.state; hucha = keep.hucha; best = keep.best; placeFrom = keep.placeFrom; placeTo = keep.placeTo; placeT = keep.placeT;
  }
  const sorted = res.puntos.slice().sort((x, y) => x - y), pct = (a) => (a[1] ? Math.round((a[0] * 100) / a[1]) : 0);
  return {
    partidas: runs, llegan: res.llegan, tope: max, muertes: res.muertes,
    media: Math.round(res.puntos.reduce((s, v) => s + v, 0) / runs), mediana: sorted[Math.floor(runs / 2)], peor: sorted[0],
    segundosMedia: Math.round(res.segundos.reduce((s, v) => s + v, 0) / runs),
    comidaCentro: pct(res.comida) + " %", comidaApartada: pct(res.apartada) + " % de " + res.apartada[1],
    filasEnteras: pct(res.filas) + " % de " + res.filas[1], empanadillasDeFila: pct(res.sueltas) + " %",
  };
}
