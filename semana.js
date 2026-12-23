// Clasificación semanal entre amigos (23/12/2026).
// Suman tus 5 mejores vuelos de la semana, de lunes a domingo; el lunes se empieza de cero
// y los que volaron cobran su premio. Van en el perfil de la cuenta (cuenta.js):
// s = número de semana, sp = puntos de esa semana, sa = puntos de la semana anterior, y
// q = los vuelos con su prueba, { semana: [[puntos, prueba], …] }: cada móvil los repite antes de sumarlos,
// así que da igual lo que alguien escriba en sp. Solo cuentan los vuelos normales hechos con la cuenta: su
// recorrido sale de la semana y del usuario, y no se pueden guardar para otra ni presentar los de otro.
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const esc = (t) => String(t == null ? "" : t).replace(/[<>&"']/g, "");
  const KEY = "elsPanetsSemana", AMIGOS = "elsPanetsSemanaAmigos", TOP = 5, PREMIO = [150, 100, 60], PREMIO_RESTO = 30, PREMIO_DOS = [80, 50];
  const RELOJ = window.ElsPanetsReloj;
  const read = (k) => { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } };
  const write = (k, v) => { try { if (!EP().parado()) localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const cuenta = () => window.ElsPanetsCuenta, EP = () => window.ElsPanets;

  // ---------- la semana: lunes a domingo, con la hora de verdad (reloj.js) ----------
  const semana = RELOJ.semana, quedan = () => 7 - ((RELOJ.dia() + 3) % 7);
  const lunes = (w) => (w * 7 - 3) * 864e5;

  // ---------- mis vuelos ----------
  // { v: { semana: { hora: puntos } }, q: { semana: { hora: prueba } }, p: { semana: premio cobrado },
  //   r: { semana: los que han estado en mi lista esa semana } }
  // se guardan por su hora para que, al juntar dos móviles, el mismo vuelo no cuente dos veces
  const obj = (x) => (x && typeof x === "object" && !Array.isArray(x) ? x : {});
  const mios = () => de(read(KEY));
  function de(x) { const d = obj(typeof x === "string" ? JSON.parse(x) : x); return { v: obj(d.v), q: obj(d.q), p: obj(d.p), r: obj(d.r) }; }
  const duenos = {}; // de quién es cada prueba (para no leerla una y otra vez)
  const deQuien = (q) => { if (!(q in duenos)) { let o = ""; try { o = JSON.parse(q).o || ""; } catch (e) {} duenos[q] = o; } return duenos[q]; };
  // mis cinco mejores de una semana: [puntos, prueba]
  function mejores(d, w) {
    const u = cuenta() && cuenta().user(), v = obj(d.v[w]), q = obj(d.q[w]);
    if (!u) return [];
    return Object.keys(v).filter((t) => typeof q[t] === "string" && deQuien(q[t]) === u).map((t) => [Math.max(0, Math.min(EP().TOPE, Math.floor(Number(v[t]) || 0))), q[t]]).filter((x) => x[0] > 0).sort((x, y) => y[0] - x[0] || (x[1] < y[1] ? -1 : 1)).slice(0, TOP);
  }
  const suma = (d, w) => mejores(d, w).reduce((n, x) => n + x[0], 0);
  // deja lo de esta semana y la anterior (los premios cobrados se quedan siempre)
  function poda(d) {
    if (!RELOJ.fiable()) return d; // con la fecha del móvil mal puesta se borrarían vuelos buenos
    const w = semana(), out = { v: {}, q: {}, p: d.p, r: {} };
    for (const k of [w - 1, w]) {
      const v = obj(d.v[k]), q = obj(d.q[k]), ts = Object.keys(v).filter((t) => q[t]).sort((x, y) => v[y] - v[x] || (x < y ? -1 : 1)).slice(0, TOP);
      if (ts.length) { out.v[k] = {}; out.q[k] = {}; for (const t of ts.sort()) { out.v[k][t] = v[t]; out.q[k][t] = q[t]; } }
      if (Array.isArray(d.r[k])) out.r[k] = d.r[k];
    }
    return out;
  }
  const guarda = (d) => write(KEY, poda(d));
  // junta lo de dos móviles de la misma cuenta (cuenta.js)
  function junta(a, b) {
    const x = { v: {}, q: {}, p: {}, r: {} };
    for (const d of [obj(a), obj(b)]) {
      for (const c of ["v", "q"]) for (const w of Object.keys(obj(d[c]))) x[c][w] = Object.assign(x[c][w] || {}, obj(d[c][w]));
      for (const w of Object.keys(obj(d.p))) x.p[w] = Math.max(x.p[w] || 0, Number(d.p[w]) || 0);
      for (const w of Object.keys(obj(d.r))) x.r[w] = Array.from(new Set((x.r[w] || []).concat(Array.isArray(d.r[w]) ? d.r[w] : []))).sort();
    }
    return poda(x);
  }

  // ---------- los amigos: lo último que se leyó, guardado en el móvil ----------
  let mem = null, busy = null, leido = 0; // leido: a qué hora de verdad se han leído en esta visita
  function guardados() {
    const u = cuenta() && cuenta().user();
    if (!u) return null;
    if (!mem) mem = read(AMIGOS);
    return mem && mem.de === u && Array.isArray(mem.rows) ? mem : null;
  }
  // con quién se compite una semana: mis amigos y los que lo fueron esos días (quitar a quien va ganando no vale)
  function rivales(w) { const c = cuenta(), r = mios().r[w]; return Array.from(new Set((c ? c.friends() : []).concat(Array.isArray(r) ? r : []))); }
  // puntos de un amigo en una semana: solo los vuelos que salen al repetirlos
  function deAmigo(r, w) {
    let lista = [], p = 0, pend = false;
    try { lista = JSON.parse(r.q || "{}")[w] || []; } catch (e) {}
    if (!Array.isArray(lista)) lista = [];
    const visto = new Set();
    for (const x of lista.slice(0, TOP)) {
      if (!Array.isArray(x) || visto.has(x[1])) continue;
      visto.add(x[1]);
      const ok = EP().vale(x[1], x[0], lunes(w), { w, u: r.u });
      if (ok === undefined) pend = true; else if (ok) p += x[0];
    }
    return { p, pend };
  }
  // pone a comprobar los vuelos de los amigos; se hace de uno en uno, en el inicio
  function comprueba() {
    const w = semana(), qs = [];
    for (const r of mem ? mem.rows : []) { let o = {}; try { o = JSON.parse(r.q || "{}"); } catch (e) {} for (const k of [w, w - 1]) if (Array.isArray(o[k])) for (const x of o[k].slice(0, TOP)) if (Array.isArray(x) && EP().vale(x[1], x[0], lunes(k), { w: k, u: r.u }) === undefined) qs.push(x[1]); }
    if (qs.length) EP().mirar(qs, () => { avisa(); if (abierta()) pinta(); });
  }
  // lee los perfiles si lo guardado tiene más de «ms»; devuelve false si no hay conexión
  function refresca(ms) {
    const c = cuenta();
    if (!c || !c.user()) { avisa(); return Promise.resolve(true); }
    const g = guardados(), w = semana(), lista = Array.from(new Set(rivales(w).concat(rivales(w - 1))));
    const vale = g && Date.now() - g.at < ms && Date.now() >= g.at && lista.every((u) => g.lista.includes(u));
    if (vale) { avisa(); return Promise.resolve(true); }
    if (busy) return ms ? busy : busy.then(() => refresca(0)); // con ms = 0 se quiere lo de ahora mismo
    busy = (async () => {
      try {
        const de = c.user(), [rows] = await Promise.all([lista.length ? c.friendRows(lista) : [], c.loadRequests()]);
        mem = { de, at: Date.now(), lista, rows: rows.filter((r) => r[1]).map(([u, p]) => ({ u, n: EP().cleanName(String(p.n || u)), c: p.c || "", q: typeof p.q === "string" ? p.q.slice(0, 120000) : "" })) };
        write(AMIGOS, mem);
        if (RELOJ.fiable()) { leido = RELOJ.ahora(); const d = mios(), am = c.friends().slice().sort(); if (JSON.stringify(d.r[w] || []) !== JSON.stringify(rivales(w).sort())) { d.r[w] = Array.from(new Set((d.r[w] || []).concat(am))).sort(); guarda(d); } }
        comprueba();
        return true;
      } catch (e) { return false; }
      finally { busy = null; avisa(); }
    })();
    return busy;
  }
  // la tabla de una semana, de más a menos puntos; los empatados comparten puesto
  function tabla(w) {
    const c = cuenta(), g = guardados(), d = mios(), lista = rivales(w);
    const rows = (g ? g.rows : []).filter((r) => lista.includes(r.u)).map((r) => Object.assign({ u: r.u, n: r.n, c: r.c }, deAmigo(r, w)));
    rows.push({ me: true, n: (c && c.name()) || "Tú", p: suma(d, w) });
    rows.sort((a, b) => b.p - a.p || (b.me ? 1 : 0) - (a.me ? 1 : 0));
    for (const r of rows) r.pos = 1 + rows.filter((q) => q.p > r.p).length;
    return rows;
  }
  // el premio de la semana pasada: hay que haber volado, y que hubiera al menos otro. Con la hora de verdad y las
  // marcas de los amigos recién leídas y comprobadas; si solo volasteis dos, es más pequeño
  function premio() {
    const w = semana() - 1, d = mios();
    if (!cuenta() || !cuenta().user() || !RELOJ.fiable() || leido < lunes(w + 1) - 14 * 36e5 || d.p[w] || !suma(d, w)) return null;
    const todos = tabla(w), t = todos.filter((r) => r.p > 0), yo = t.find((r) => r.me);
    if (!yo || t.length < 2 || todos.some((r) => r.pend)) return null;
    return { w, t, pos: yo.pos, panets: (t.length === 2 ? PREMIO_DOS : PREMIO)[yo.pos - 1] || PREMIO_RESTO };
  }

  // ---------- el aviso rojo del trofeo ----------
  let nAviso = 0;
  function avisa() {
    const c = cuenta();
    nAviso = c ? c.requests().length + (premio() ? 1 : 0) + (c.pending() ? 1 : 0) : 0;
  }

  // ---------- al acabar un vuelo (lo llama game.js antes de los mensajes del final) ----------
  const faltan = (n) => (n === 1 ? "Te falta 1" : "Te faltan " + n);
  function apunta(score, modo, prueba) {
    if (modo || !(score > 0) || !prueba || !cuenta() || !cuenta().user()) return null;
    let c = null;
    try { c = JSON.parse(prueba); } catch (e) {}
    const w = semana(), d = mios();
    if (!c || c.o !== cuenta().user() || (c.w !== w && (c.w !== w - 1 || d.p[c.w]))) return null;
    const antes = suma(d, w), v = d.v[c.w] || (d.v[c.w] = {}), q = d.q[c.w] || (d.q[c.w] = {});
    let t = Date.now();
    while (v[t]) t++;
    v[t] = Math.min(EP().TOPE, Math.floor(score)); q[t] = prueba;
    guarda(d);
    if (c.w !== w) return null; // empezó el domingo y acabó el lunes: cuenta para la semana pasada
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
    return t.map((r) => `<li class="${[r.p > 0 && r.pos < 4 ? "top" + r.pos : "", r.me ? "lbMe" : ""].join(" ").trim()}"><span class="lbRank">${r.p > 0 ? r.pos : "–"}</span><canvas width="68" height="68" data-w="${r.me ? "yo" : esc(r.c)}"></canvas><span class="lbName">${esc(r.n)}${r.me ? " <small>(tú)</small>" : ""}</span>${r.p > 0 ? `<span class="lbScore">${r.p}</span>` : `<small class="wkNo">${r.pend ? "comprobando…" : "sin volar aún"}</small>`}</li>`).join("");
  }
  function pinta(sinRed) {
    const c = cuenta(), w = semana();
    if (!caja) return;
    if (!c) { caja.innerHTML = '<p class="rtInfo">No se ha podido cargar. Revisa la conexión.</p>'; return; }
    const quien = c.pending();
    if (!c.user()) {
      const app = location.hostname === "els.panets";
      caja.innerHTML = `${quien ? `<div class="wkCard"><b>${esc(quien)}</b> te invita a competir cada semana.</div>` : ""}
        <p class="rtInfo">Cada semana, a ver quién vuela mejor. Suman tus <b>5 mejores vuelos</b> normales y el lunes se empieza de cero, con premio.</p>
        <p class="rtInfo">Para tener amigos hace falta una cuenta: solo un nombre y una contraseña.</p>
        <button type="button" class="bigBtn" data-wk="crear">Crear mi cuenta</button><button type="button" class="ghostBtn" data-wk="entrar">Ya tengo cuenta</button>
        ${quien && !app ? `<p class="rtInfo wkMini">¿Ya juegas con la app? Ábrela y añade a <b>${esc(quien)}</b> en Ranking → Amigos.</p>` : ""}`;
      return;
    }
    const t = tabla(w), d = mios(), yo = t.find((r) => r.me), otros = t.length > 1, pr = premio();
    const delante = t.filter((r) => !r.me && r.p >= yo.p && r.p > 0).sort((a, b) => a.p - b.p)[0];
    const m = mejores(d, w).map((x) => x[0]), pasada = tabla(w - 1).filter((r) => r.p > 0);
    let h = "";
    if (cobrado && cobrado.w === w - 1) h += `<div class="wkCard wkOk">¡${cobrado.panets} panets a tu hucha!</div>`;
    else if (pr) h += `<div class="wkCard"><b>Semana pasada: ${pr.pos === 1 ? "¡has ganado!" : ORDEN(pr.pos) + " de " + pr.t.length}</b><small>${pr.pos === 1 ? "Con " + pr.t.find((r) => r.me).p + " puntos" : "Ganó " + esc(pr.t[0].n) + " con " + pr.t[0].p}</small><button type="button" class="bigBtn" data-wk="premio">Coger ${pr.panets} panets</button></div>`;
    if (quien) h += `<div class="wkCard wkPide"><span>¿Añadir a <b>${esc(quien)}</b>?</span><button type="button" class="cuGo" data-enlace="1">Añadir</button><button type="button" class="cuX" data-enlace="0" aria-label="No añadir">✕</button></div>`;
    const piden = c.requests();
    if (piden.length > 3) h += `<div class="wkCard"><small>${piden.length} personas quieren competir contigo</small><button type="button" class="ghostBtn" data-wk="ninguno">Quitar todos</button></div>`;
    for (const u of piden.slice(0, 3)) h += `<div class="wkCard wkPide"><span><b>${esc(u)}</b> quiere competir contigo</span><button type="button" class="cuGo" data-si="${esc(u)}">Añadir</button><button type="button" class="cuX" data-no="${esc(u)}" aria-label="No añadir">✕</button></div>`;
    if (nota) h += `<p class="formMsg ok wkNota">${esc(nota)}</p>`;
    h += `<div class="wkHead"><span>Esta semana</span><i>${plazo()}</i></div><ol class="lbList wkList">${filas(t)}</ol>`;
    h += `<div class="wkMios"><span>Tus 5 mejores</span>${Array.from({ length: TOP }, (_, i) => `<i class="${m[i] ? "" : "no"}">${m[i] || "–"}</i>`).join("")}</div>`;
    h += `<p class="rtInfo wkMini">${!otros ? "Aún estás solo. Invita a tus amigos y cada lunes habrá premio." : sinRed ? "Sin conexión: los puntos de tus amigos son de la última vez." : !yo.p ? "Haz un vuelo normal y entra en la lista." : delante ? faltan(delante.p - yo.p + 1) + " para pasar a " + esc(delante.n) + "." : "¡Vas en cabeza!"}${otros && !pr && !cobrado && pasada.length > 1 ? (pasada[0].me ? " La semana pasada ganaste tú." : " La semana pasada ganó " + esc(pasada[0].n) + ".") : ""}</p>`;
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
    if (b.dataset.enlace) {
      b.disabled = true;
      const u = c.pending();
      if (b.dataset.enlace === "1") { const ok = await c.takeLink(); nota = ok ? "¡" + u + " ya está en tu clasificación!" : "No se ha podido añadir a " + u + "."; }
      else { c.olvidaEnlace(); nota = ""; }
      avisa(); pinta();
      refresca(0).then((ok) => { if (abierta()) pinta(!ok); });
    } else if (wk === "ninguno") {
      b.disabled = true; await c.noATodos(); avisa(); pinta();
    } else if (wk === "premio") {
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
  // la primera vez de cada visita se lee siempre: sin eso no hay premio
  const callado = () => { if (document.visibilityState === "visible") refresca(leido ? 600000 : 0); };
  setTimeout(callado, 3500);
  if (EP()) EP().on("partidaFin", callado);
  setInterval(avisa, 60000);
  window.addEventListener("elsPanetsHora", () => { avisa(); if (abierta()) pinta(); });

  window.ElsPanetsSemana = {
    apunta, abre, avisa, aviso: () => nAviso,
    // con las pruebas de los vuelos, para que los amigos las repitan
    perfil: (t0) => {
      const w = semana(), d = t0 ? de(t0) : mios(), q = { [w]: mejores(d, w), [w - 1]: mejores(d, w - 1) };
      let t = JSON.stringify(q);
      while (t.length > 100000) { (q[w - 1].length ? q[w - 1] : q[w]).pop(); t = JSON.stringify(q); }
      return { s: w, sp: suma(d, w), sa: suma(d, w - 1), q: t };
    },
    junta,
    // cuenta.js: han cambiado los amigos (o se ha entrado con un enlace)
    cambio: (txt) => { nota = txt || ""; notaT = Date.now(); refresca(0).then((ok) => { if (abierta()) pinta(!ok); }); if (abierta()) pinta(); },
    _semana: semana, _tabla: tabla, _premio: premio,
  };
})();
