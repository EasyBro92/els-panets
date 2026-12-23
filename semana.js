// Clasificación semanal entre amigos (23/12/2026).
// Suman tus 5 mejores vuelos de la semana, de lunes a domingo; el lunes se empieza de cero
// y los que volaron cobran su premio. Las sumas van en el perfil de la cuenta (cuenta.js):
// s = número de semana, sp = puntos de esa semana, sa = puntos de la semana anterior.
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const esc = (t) => String(t == null ? "" : t).replace(/[<>&"']/g, "");
  const KEY = "elsPanetsSemana", AMIGOS = "elsPanetsSemanaAmigos", TOP = 5, PREMIO = [150, 100, 60], PREMIO_RESTO = 30;
  const MODOS = [null, "diario", "reto"]; // la carrera va en metros, la historia no tiene puntos y en los turnos juegan otros
  const read = (k) => { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const cuenta = () => window.ElsPanetsCuenta, EP = () => window.ElsPanets;

  // ---------- la semana: lunes a domingo, en la hora del móvil ----------
  const dia = (d) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) + 3; // +3: el día 0 fue jueves
  const semana = () => Math.floor(dia(new Date()) / 7);
  const quedan = () => 7 - (dia(new Date()) % 7);

  // ---------- mis vuelos: { v: { semana: { hora: puntos } }, p: { semana: premio cobrado } } ----------
  // se guardan por su hora para que, al juntar dos móviles, el mismo vuelo no cuente dos veces
  function mios() {
    const d = read(KEY) || {};
    return { v: d.v && typeof d.v === "object" ? d.v : {}, p: d.p && typeof d.p === "object" ? d.p : {} };
  }
  const mejores = (d, w) => Object.values(d.v[w] || {}).map((n) => Math.max(0, Math.min(9999, Math.floor(Number(n) || 0)))).filter((n) => n > 0).sort((a, b) => b - a).slice(0, TOP);
  const suma = (d, w) => mejores(d, w).reduce((a, n) => a + n, 0);
  function guarda(d) {
    const w = semana(), out = { v: {}, p: {} };
    for (const k of [w - 1, w]) {
      if (d.v[k]) out.v[k] = Object.fromEntries(Object.entries(d.v[k]).sort((a, b) => b[1] - a[1]).slice(0, TOP));
      if (d.p[k]) out.p[k] = d.p[k];
    }
    write(KEY, out);
  }

  // ---------- los amigos: lo último que se leyó, guardado en el móvil ----------
  let mem = null, busy = null;
  function guardados() {
    const u = cuenta() && cuenta().user();
    if (!u) return null;
    if (!mem) mem = read(AMIGOS);
    return mem && mem.de === u && Array.isArray(mem.rows) ? mem : null;
  }
  // puntos de un amigo en una semana (si aún no ha jugado esta, lo suyo está en la anterior)
  const deAmigo = (r, w) => { const n = r.s === w ? r.sp : r.s === w + 1 ? r.sa : 0; return Math.max(0, Math.min(49995, Number(n) || 0)); };
  // lee los perfiles si lo guardado tiene más de «ms»; devuelve false si no hay conexión
  function refresca(ms) {
    const c = cuenta();
    if (!c || !c.user()) { avisa(); return Promise.resolve(true); }
    const g = guardados(), lista = c.friends();
    const vale = g && Date.now() - g.at < ms && Date.now() >= g.at && lista.every((u) => g.lista.includes(u));
    if (vale) { avisa(); return Promise.resolve(true); }
    if (busy) return ms ? busy : busy.then(() => refresca(0)); // con ms = 0 se quiere lo de ahora mismo
    busy = (async () => {
      try {
        const de = c.user(), [rows] = await Promise.all([lista.length ? c.friendRows() : [], c.loadRequests()]);
        mem = { de, at: Date.now(), lista, rows: rows.filter((r) => r[1]).map(([u, p]) => ({ u, n: String(p.n || u), c: p.c || "", s: Number(p.s) || 0, sp: Number(p.sp) || 0, sa: Number(p.sa) || 0 })) };
        write(AMIGOS, mem);
        return true;
      } catch (e) { return false; }
      finally { busy = null; avisa(); }
    })();
    return busy;
  }
  // la tabla de una semana, de más a menos puntos; los empatados comparten puesto
  function tabla(w) {
    const c = cuenta(), g = guardados(), d = mios(), lista = c ? c.friends() : [];
    const rows = (g ? g.rows : []).filter((r) => lista.includes(r.u)).map((r) => ({ u: r.u, n: r.n, c: r.c, p: deAmigo(r, w) }));
    rows.push({ me: true, n: (c && c.name()) || "Tú", p: suma(d, w) });
    rows.sort((a, b) => b.p - a.p || (b.me ? 1 : 0) - (a.me ? 1 : 0));
    for (const r of rows) r.pos = 1 + rows.filter((q) => q.p > r.p).length;
    return rows;
  }
  // el premio de la semana pasada: hay que haber volado, y que hubiera al menos otro
  function premio() {
    const w = semana() - 1, d = mios();
    if (!cuenta() || !cuenta().user() || d.p[w] || !suma(d, w)) return null;
    const t = tabla(w).filter((r) => r.p > 0), yo = t.find((r) => r.me);
    return !yo || t.length < 2 ? null : { w, t, pos: yo.pos, panets: PREMIO[yo.pos - 1] || PREMIO_RESTO };
  }

  // ---------- el aviso rojo del trofeo ----------
  let nAviso = 0;
  function avisa() {
    const c = cuenta();
    nAviso = c ? c.requests().length + (premio() ? 1 : 0) + (c.pending() ? 1 : 0) : 0;
  }

  // ---------- al acabar un vuelo (lo llama game.js antes de los mensajes del final) ----------
  const faltan = (n) => (n === 1 ? "Te falta 1" : "Te faltan " + n);
  function apunta(score, modo) {
    if (!MODOS.includes(modo) || !(score > 0)) return null;
    const w = semana(), d = mios(), antes = suma(d, w), v = d.v[w] || (d.v[w] = {});
    let t = Date.now();
    while (v[t]) t++;
    v[t] = Math.floor(score);
    guarda(d);
    const ahora = suma(d, w), otros = tabla(w).filter((r) => !r.me);
    if (!otros.length) return null;
    const pasados = otros.filter((r) => r.p > 0 && r.p >= antes && r.p < ahora).sort((a, b) => b.p - a.p);
    if (pasados.length) return { txt: "¡Adelantas a " + pasados[0].n + " esta semana!", color: "#7dff9a", alto: true };
    const delante = otros.filter((r) => r.p >= ahora).sort((a, b) => a.p - b.p)[0];
    if (delante) return { txt: "Semana: " + faltan(delante.p - ahora + 1).toLowerCase() + " para pasar a " + delante.n, color: "#fff" };
    return { txt: "Semana: vas en cabeza con " + ahora, color: "#7dff9a" };
  }

  // ---------- la pestaña «Amigos» del ranking ----------
  let caja = null, nota = "", notaT = 0, cobrado = null;
  const abierta = () => caja && caja.isConnected && caja.offsetParent !== null;
  const base = () => (location.hostname === "els.panets" ? "https://easybro92.github.io/els-panets/" : location.origin + location.pathname.replace(/index\.html$/, ""));
  function enlace() {
    const u = cuenta().user();
    return "https://wa.me/?text=" + encodeURIComponent("¡Compite conmigo cada semana en Els Panets! Suman tus 5 mejores vuelos. Entra aquí: " + base() + "?amigo=" + u + " · Si ya tienes la app, añádeme: mi usuario es " + u);
  }
  const ORDEN = (n) => n + ".º";
  function plazo() { const n = quedan(); return n === 1 ? "¡Último día!" : "Quedan " + n + " días"; }
  function filas(t) {
    return t.map((r) => `<li class="${[r.p > 0 && r.pos < 4 ? "top" + r.pos : "", r.me ? "lbMe" : ""].join(" ").trim()}"><span class="lbRank">${r.p > 0 ? r.pos : "–"}</span><canvas width="68" height="68" data-w="${r.me ? "yo" : esc(r.c)}"></canvas><span class="lbName">${esc(r.n)}${r.me ? " <small>(tú)</small>" : ""}</span>${r.p > 0 ? `<span class="lbScore">${r.p}</span>` : '<small class="wkNo">sin volar aún</small>'}</li>`).join("");
  }
  function pinta(sinRed) {
    const c = cuenta(), w = semana();
    if (!caja) return;
    if (!c) { caja.innerHTML = '<p class="rtInfo">No se ha podido cargar. Revisa la conexión.</p>'; return; }
    const quien = c.pending();
    if (!c.user()) {
      const app = location.hostname === "els.panets";
      caja.innerHTML = `${quien ? `<div class="wkCard"><b>${esc(quien)}</b> te invita a competir cada semana.</div>` : ""}
        <p class="rtInfo">Cada semana, a ver quién vuela mejor. Suman tus <b>5 mejores vuelos</b> y el lunes se empieza de cero, con premio.</p>
        <p class="rtInfo">Para tener amigos hace falta una cuenta: solo un nombre y una contraseña.</p>
        <button type="button" class="bigBtn" data-wk="crear">Crear mi cuenta</button><button type="button" class="ghostBtn" data-wk="entrar">Ya tengo cuenta</button>
        ${quien && !app ? `<p class="rtInfo wkMini">¿Ya juegas con la app? Ábrela y añade a <b>${esc(quien)}</b> en Ranking → Amigos.</p>` : ""}`;
      return;
    }
    const t = tabla(w), d = mios(), yo = t.find((r) => r.me), otros = t.length > 1, pr = premio();
    const delante = t.filter((r) => !r.me && r.p >= yo.p && r.p > 0).sort((a, b) => a.p - b.p)[0];
    const m = mejores(d, w), pasada = tabla(w - 1).filter((r) => r.p > 0);
    let h = "";
    if (cobrado && cobrado.w === w - 1) h += `<div class="wkCard wkOk">¡${cobrado.panets} panets a tu hucha!</div>`;
    else if (pr) h += `<div class="wkCard"><b>Semana pasada: ${pr.pos === 1 ? "¡has ganado!" : ORDEN(pr.pos) + " de " + pr.t.length}</b><small>${pr.pos === 1 ? "Con " + pr.t.find((r) => r.me).p + " puntos" : "Ganó " + esc(pr.t[0].n) + " con " + pr.t[0].p}</small><button type="button" class="bigBtn" data-wk="premio">Coger ${pr.panets} panets</button></div>`;
    for (const u of c.requests()) h += `<div class="wkCard wkPide"><span><b>${esc(u)}</b> quiere competir contigo</span><button type="button" class="cuGo" data-si="${esc(u)}">Añadir</button><button type="button" class="cuX" data-no="${esc(u)}" aria-label="No añadir">✕</button></div>`;
    if (nota) h += `<p class="formMsg ok wkNota">${esc(nota)}</p>`;
    h += `<div class="wkHead"><span>Esta semana</span><i>${plazo()}</i></div><ol class="lbList wkList">${filas(t)}</ol>`;
    h += `<div class="wkMios"><span>Tus 5 mejores</span>${Array.from({ length: TOP }, (_, i) => `<i class="${m[i] ? "" : "no"}">${m[i] || "–"}</i>`).join("")}</div>`;
    h += `<p class="rtInfo wkMini">${!otros ? "Aún estás solo. Invita a tus amigos y cada lunes habrá premio." : sinRed ? "Sin conexión: los puntos de tus amigos son de la última vez." : !yo.p ? "Vuela y entra en la lista." : delante ? faltan(delante.p - yo.p + 1) + " para pasar a " + esc(delante.n) + "." : "¡Vas en cabeza!"}${otros && !pr && !cobrado && pasada.length > 1 ? (pasada[0].me ? " La semana pasada ganaste tú." : " La semana pasada ganó " + esc(pasada[0].n) + ".") : ""}</p>`;
    h += `<a class="bigBtn rtWa" target="_blank" rel="noopener" href="${enlace()}">Invitar por WhatsApp</a><button type="button" class="ghostBtn" data-wk="amigos">Añadir o quitar amigos</button>`;
    caja.innerHTML = h;
    // con muchos amigos, la lista se abre por donde vas tú
    const lista = caja.querySelector(".wkList"), mia = lista.querySelector(".lbMe");
    lista.scrollTop = Math.max(0, mia.offsetTop - lista.offsetTop - lista.clientHeight / 2 + mia.offsetHeight / 2);
    for (const cv of caja.querySelectorAll("canvas[data-w]")) {
      try { EP().drawCharTo(cv, cv.dataset.w === "yo" ? Math.max(0, EP().current()) : c.avatarIdx(cv.dataset.w)); } catch (e) {}
    }
  }
  function abre(el) {
    if (caja !== el) { caja = el; el.addEventListener("click", toca); }
    if (Date.now() - notaT > 8000) nota = ""; // la del enlace llega justo antes de abrirse
    cobrado = null;
    pinta();
    if (cuenta() && cuenta().user()) refresca(20000).then((ok) => { if (abierta()) pinta(!ok); });
  }
  async function toca(e) {
    const c = cuenta(), b = e.target.closest("button");
    if (!b || !c) return;
    const wk = b.dataset.wk;
    if (wk === "premio") {
      const pr = premio();
      if (!pr) { pinta(); return; }
      const d = mios();
      d.p[pr.w] = pr.panets; guarda(d);
      EP().addHucha(pr.panets); EP().sfx("record");
      cobrado = pr; avisa(); pinta();
      c.sync(false);
    } else if (wk) {
      EP().sfx("click");
      $("leaderboardOverlay").classList.add("hidden");
      c.open(wk);
    } else if (b.dataset.si || b.dataset.no) {
      b.disabled = true;
      const u = b.dataset.si || b.dataset.no;
      try { await c.answer(u, !!b.dataset.si); nota = b.dataset.si ? "¡" + u + " ya está en tu clasificación!" : ""; }
      catch (err) { nota = err && err.message === "lleno" ? "Ya tienes 30 amigos, el máximo." : "No se ha podido. Revisa la conexión."; }
      pinta();
      refresca(0).then((ok) => { if (abierta()) pinta(!ok); });
    }
  }

  // al abrir el juego y al acabar una partida, si lo guardado ya es viejo
  const callado = () => { if (document.visibilityState === "visible") refresca(600000); };
  setTimeout(callado, 3500);
  if (EP()) EP().on("partidaFin", callado);
  setInterval(avisa, 60000);

  window.ElsPanetsSemana = {
    apunta, abre, avisa, aviso: () => nAviso,
    perfil: () => { const w = semana(), d = mios(); return { s: w, sp: suma(d, w), sa: suma(d, w - 1) }; },
    // cuenta.js: han cambiado los amigos (o se ha entrado con un enlace)
    cambio: (txt) => { nota = txt || ""; notaT = Date.now(); refresca(0).then((ok) => { if (abierta()) pinta(!ok); }); if (abierta()) pinta(); },
    _semana: semana, _tabla: tabla, _premio: premio,
  };
})();
