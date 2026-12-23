// Cuentas de Els Panets (23/11/2026): usuario y contraseña, sin correo.
// Firebase Auth no está disponible en este proyecto (pide facturación), así que va con Firestore:
// - La contraseña nunca sale del móvil: de ella se saca una «clave» larga (PBKDF2).
// - elsPanetsCuentas/{usuario}: huella de la clave y del código de recuperación. Nadie la puede leer.
// - elsPanetsSellos/{usuario}: cada escritura manda aquí la clave y las reglas la comprueban.
// - elsPanetsAcceso/{huella}: de la clave (o del código) se llega a la partida guardada.
// - elsPanetsPartidas/{id}: el progreso. elsPanetsUsuarios/{usuario}: el perfil público.
// Las reglas están en apk/llave/firestore.rules (fuera de git).
const SDK = "https://www.gstatic.com/firebasejs/10.14.1/";
const EP = window.ElsPanets, UI = window.ElsPanetsUI;
const $ = (id) => document.getElementById(id);
const esc = (t) => String(t == null ? "" : t).replace(/[<>&"']/g, "");
const ov = $("cuentaOverlay"), bodyEl = $("cuBody"), titleEl = $("cuTitle");
const ls = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} },
};
const withT = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error("sin-red")), ms || 12000))]);
const T = { U: "elsPanetsUsuarios", C: "elsPanetsCuentas", S: "elsPanetsSellos", A: "elsPanetsAcceso", P: "elsPanetsPartidas", Q: "elsPanetsPeticiones", I: "elsPanetsInvita" };
const SES_KEY = "elsPanetsCuenta", BASE_KEY = "elsPanetsCuentaBase", FRIENDS_KEY = "elsPanetsAmigos", DUEL_KEY = "elsPanetsDuelos", DUEL_DAY_KEY = "elsPanetsDuelosHoy";
const ENV_KEY = "elsPanetsCuentaEnvio", MOVIL_KEY = "elsPanetsMovil", GUEST_KEY = "elsPanetsInvitado", PROOF_KEY = "elsPanetsPrueba";
const RELOJ = window.ElsPanetsReloj;

// ---------- qué se guarda en la cuenta y cómo se junta entre móviles ----------
const SPEND_KEY = "elsPanetsHucha", RANK_KEY = "elsPanetsLlave";
const MAX_KEYS = ["elsPanetsBest", "elsPanetsBestComidas"];
const PASS_KEY = "elsPanetsPasaporte", FAM_KEY = "elsPanetsFamosos", UPG_KEY = "elsPanetsMejoras", ACH_KEY = "elsPanetsLogros", STORY_KEY = "elsPanetsHistoria";
const SEM_KEY = "elsPanetsSemana", DIA_KEY = "elsPanetsDiario", MIS_KEY = "elsPanetsMisiones";
const DEEP_KEYS = ["elsPanetsCosas", PASS_KEY, FAM_KEY, UPG_KEY, ACH_KEY, STORY_KEY, "elsPanetsDatos", DUEL_KEY];
const LAST_KEYS = ["elsPanetsPlayerName", "elsPanetsCharacter", "elsPanetsPuesto", "elsPanetsPropio", FRIENDS_KEY, RANK_KEY];
const PROPIAS = [SEM_KEY, DIA_KEY, MIS_KEY]; // cada una se junta a su manera
const isSynced = (k) => k === SPEND_KEY || MAX_KEYS.includes(k) || DEEP_KEYS.includes(k) || LAST_KEYS.includes(k) || PROPIAS.includes(k) || k.startsWith("elsPanetsRopa_");
function readAll() {
  const o = {};
  try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && isSynced(k)) o[k] = localStorage.getItem(k); } } catch (e) {}
  return o;
}
function deepMax(a, b) {
  if (typeof a === "number" && typeof b === "number") return Math.max(a, b);
  if (Array.isArray(a) && Array.isArray(b)) return a.length >= b.length ? a : b;
  if (a && b && typeof a === "object" && typeof b === "object") {
    const o = Object.assign({}, a);
    for (const k of Object.keys(b)) o[k] = k in a ? deepMax(a[k], b[k]) : b[k];
    return o;
  }
  return a === undefined || a === null ? b : a;
}
const J = (t) => { try { const v = JSON.parse(t || "null"); return v && typeof v === "object" && !Array.isArray(v) ? v : {}; } catch (e) { return {}; } };
const num = (v) => Number(v) || 0;
// el último cobro manda; si es el mismo día, el que más lleva cobrado
function cobro(x, y) { if (!x || !y) return x || y; const d = (y.u || 0) - (x.u || 0) || (y.c || 0) - (x.c || 0); return d > 0 ? y : x; }
function juntaDia(l, c) { const f = cobro(c.f, l.f), m = f && l.f === f ? l : c; return Object.assign({}, c, l, m, { g: deepMax(l.g || {}, c.g || {}), prot: Math.max(num(l.prot), num(c.prot)) }); }
function juntaMis(l, c) {
  const una = (x, y) => (!x ? y : !y ? x : x.id !== y.id ? x : Object.assign({}, x, { prog: Math.max(num(x.prog), num(y.prog)), cobrada: !!(x.cobrada || y.cobrada), vistos: (x.vistos || []).length >= (y.vistos || []).length ? x.vistos : y.vistos }));
  const o = Object.assign({}, c, l), dia = !c.dia || (l.dia || "") > c.dia ? l : c, sem = !c.semana || (l.semana || "") > c.semana ? l : c;
  o.dia = dia.dia; o.lista = l.dia === c.dia && Array.isArray(l.lista) && Array.isArray(c.lista) ? l.lista.map((m, i) => una(m, c.lista[i])) : dia.lista;
  o.semana = sem.semana; o.semanal = l.semana === c.semana ? una(l.semanal, c.semanal) : sem.semanal;
  o.fd = cobro(c.fd, l.fd); o.fs = cobro(c.fs, l.fs); o.g = deepMax(l.g || {}, c.g || {});
  return o;
}
const juntaSem = (l, c) => (window.ElsPanetsSemana ? window.ElsPanetsSemana.junta(l, c) : deepMax(l, c));
const JUNTA = { [SEM_KEY]: juntaSem, [DIA_KEY]: juntaDia, [MIS_KEY]: juntaMis };
// 23/12/2026: lo que se ha cobrado en los dos móviles desde la última vez (el mismo regalo, la misma misión, el
// mismo sello…) se paga una sola vez, y lo comprado dos veces se cobra una sola vez.
function dobles(L, C, B) {
  if (!B) return 0;
  const los = (k, sub, f) => {
    const e = (o) => { const x = J(o[k]); return sub ? (x[sub] && typeof x[sub] === "object" ? x[sub] : {}) : x; }, l = e(L), c = e(C), b = e(B);
    let n = 0;
    for (const id of Object.keys(l)) if (l[id] && c[id] && !b[id]) n += f(id, l[id], c[id]);
    return n;
  };
  const menor = (id, x, y) => Math.min(num(x), num(y)), W = (EP.WORLDS || []).length;
  let n = los(DIA_KEY, "g", menor) + los(SEM_KEY, "p", menor) + los(MIS_KEY, "g", menor)
    + los(PASS_KEY, "s", () => EP.STAMP_PANETS) + los(ACH_KEY, "", (id) => num((window.ElsPanetsLogros || {})[id]));
  const pl = J(L[PASS_KEY]), pc = J(C[PASS_KEY]), pb = J(B[PASS_KEY]);
  if (pl.lleno && pc.lleno && !pb.lleno) n += EP.PASS_PANETS;
  // historia: 10 por estrella nueva, 50 por mundo acabado y 200 por el último
  const hl = J(L[STORY_KEY]), hc = J(C[STORY_KEY]), hb = J(B[STORY_KEY]);
  for (const k of Object.keys(hl)) {
    const p = /^(\d+)-(\d+)$/.exec(k);
    if (!p) continue;
    const e = Math.min(num(hl[k]), num(hc[k])) - num(hb[k]);
    if (e > 0) { n += e * 10; if (Number(p[2]) === EP.LEVELS_PER_WORLD - 1 && !hb[k]) n += 50 + (Number(p[1]) === W - 1 ? 200 : 0); }
  }
  const precio = {};
  for (const f of EP.famosos()) precio[f.id] = f.price;
  n -= los(FAM_KEY, "", (id) => num(precio[id]));
  const ul = J(L[UPG_KEY]), uc = J(C[UPG_KEY]), ub = J(B[UPG_KEY]);
  for (const k of Object.keys(ul)) for (let i = num(ub[k]); i < Math.min(num(ul[k]), num(uc[k])); i++) n -= num(EP.UPGRADE_COSTS[i]);
  return n;
}
// L: este móvil, C: la nube, B: cómo estaba la última vez que se juntaron (null: es la primera vez)
function mergeAll(L, C, B) {
  const out = {};
  for (const k of new Set([...Object.keys(L), ...Object.keys(C)])) {
    const l = L[k], c = C[k], b = B ? B[k] : undefined;
    if (l === undefined) { out[k] = c; continue; }
    if (c === undefined) { out[k] = l; continue; }
    if (k === SPEND_KEY) {
      // lo ganado o gastado en este móvil desde la última vez se aplica sobre la nube. Puede quedar en negativo
      out[k] = String(B ? num(c) + num(l) - num(b) - dobles(L, C, B) : Math.max(num(l), num(c)));
    } else if (MAX_KEYS.includes(k)) out[k] = String(Math.max(num(l), num(c)));
    else if (PROPIAS.includes(k)) out[k] = JSON.stringify(JUNTA[k](J(l), J(c)));
    else if (DEEP_KEYS.includes(k)) {
      try { out[k] = JSON.stringify(deepMax(JSON.parse(l), JSON.parse(c))); } catch (e) { out[k] = l; }
    } else out[k] = !B || l === b ? c : l; // si aquí no ha cambiado, manda la nube
  }
  return out;
}
// ¿dicen lo mismo? (el orden de lo de dentro da igual; la semana, las misiones y el regalo se comparan ya ordenados)
const orden = (v) => (Array.isArray(v) ? v.map(orden) : v && typeof v === "object" ? Object.keys(v).sort().reduce((o, k) => { if (v[k] !== undefined) o[k] = orden(v[k]); return o; }, {}) : v);
function igual(k, a, b) {
  if (a === b) return true;
  if (a === undefined || b === undefined) return false;
  try { let x = JSON.parse(a), y = JSON.parse(b); if (PROPIAS.includes(k)) { x = JUNTA[k](x, {}); y = JUNTA[k](y, {}); } return JSON.stringify(orden(x)) === JSON.stringify(orden(y)); } catch (e) { return false; }
}
const canon = (o) => JSON.stringify(Object.keys(o).sort().reduce((r, k) => { r[k] = o[k]; return r; }, {}));

// ---------- Firebase y claves ----------
let fsdb = null;
async function fire() {
  if (fsdb) return fsdb;
  // en las pruebas del ordenador se puede usar una base de datos de mentira
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && (window.__cuentaFake || sessionStorage.getItem("cuentaFake"))) {
    while (!window.__cuentaFake) await new Promise((r) => setTimeout(r, 50));
    return (fsdb = window.__cuentaFake);
  }
  const [a, m] = await withT(Promise.all([import(SDK + "firebase-app.js"), import(SDK + "firebase-firestore.js")]), 15000);
  const app = a.getApps()[0];
  if (!app) throw new Error("sin-red");
  fsdb = { db: m.getFirestore(app), m };
  return fsdb;
}
const hex = (buf) => Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
async function sha(t) { return hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t))); }
async function derive(u, pass) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(pass), "PBKDF2", false, ["deriveBits"]);
  return hex(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: new TextEncoder().encode("elsPanets|cuenta|" + u), iterations: 150000 }, key, 256));
}
const randHex = (n) => hex(crypto.getRandomValues(new Uint8Array(n)));
function newCode() {
  const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", r = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(r, (b) => A[b % A.length]).join("");
}
const showCode = (c) => c.replace(/(.{4})(?=.)/g, "$1-");
const normCode = (c) => String(c || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
const normUser = (n) => String(n || "").trim().toLowerCase();
const userProblem = (n) => {
  const t = String(n || "").trim();
  if (!/^[A-Za-z0-9_]{3,12}$/.test(t)) return "De 3 a 12 letras o números, sin tildes ni espacios.";
  return EP.nameProblem(t) || "";
};

// ---------- la sesión ----------
function ses() {
  try { const s = JSON.parse(ls.get(SES_KEY) || "null"); return s && s.u && s.clave && s.sid ? s : null; } catch (e) { return null; }
}
const setSes = (s) => ls.set(SES_KEY, JSON.stringify(s));
const readJ = (k, d) => { try { return JSON.parse(ls.get(k) || "null") || d; } catch (e) { return d; } };
const duels = (t) => { const d = t ? J(t) : readJ(DUEL_KEY, {}); return { w: Number(d.w) || 0, l: Number(d.l) || 0, e: Number(d.e) || 0 }; };
const friends = () => { const f = readJ(FRIENDS_KEY, []); return Array.isArray(f) ? f : []; };
const TOPE = EP.TOPE;
// M: lo que se va a guardar (este móvil y la nube, ya juntos)
function perfil(m, s, M) {
  const p = EP.playerInfo(), d = duels(M[DUEL_KEY]);
  const o = { n: s.n, c: String(M.elsPanetsCharacter || p.char || "gris").slice(0, 24), best: Math.max(0, Math.min(TOPE, Math.floor(num(M.elsPanetsBest)))), w: d.w, l: d.l, ts: m.serverTimestamp() };
  if (p.flag) o.f = String(p.flag).slice(0, 8);
  if (window.ElsPanetsSemana) Object.assign(o, window.ElsPanetsSemana.perfil(M[SEM_KEY])); // la clasificación semanal
  return o;
}

// ---------- guardar en la nube ----------
let syncing = false, again = false, softT = 0, reloadWait = 0;
const libre = () => !document.body.classList.contains("enJuego") && !UI.isOpen() && !(window.ElsPanetsLive && window.ElsPanetsLive.inRoom());
// lo que ha llegado de otro móvil se pone cuando no se está jugando: el juego lleva la hucha en memoria y lo pisaría
function aplicaCuandoLibre() {
  clearInterval(reloadWait);
  reloadWait = setInterval(() => { if (libre() && !syncing) { clearInterval(reloadWait); sync(false, true); } }, 1500);
}
function movil() {
  let id = ls.get(MOVIL_KEY);
  if (!/^[a-z0-9]{8}$/.test(id || "")) { id = Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => "abcdefghijklmnopqrstuvwxyz0123456789"[b % 36]).join(""); ls.set(MOVIL_KEY, id); }
  return id;
}
const negado = (e) => /permission/i.test(String(e && (e.code || e.message)));
const AL_VUELO = [SEM_KEY, FRIENDS_KEY, DUEL_KEY]; // el juego las lee cada vez: se ponen sin recargar
// first: primera vez en este móvil; aplicar: poner aquí lo de la nube y recargar; solo: sin juntar lo que había en el móvil
async function sync(first, aplicar, solo) {
  const s = ses();
  if (!s || EP.parado()) return false;
  if (syncing) { again = true; return false; }
  syncing = true;
  try {
    const { db, m } = await fire();
    const snap = await withT(m.getDoc(m.doc(db, T.P, s.sid)));
    if (!snap.exists()) { if (!(snap.metadata && snap.metadata.fromCache)) borradaFuera(); return false; }
    const row = snap.data(), cloud = J(row.d), env = cloud._envios && typeof cloud._envios === "object" ? cloud._envios : {};
    delete cloud._envios;
    const L = solo ? {} : readAll(), pend = readJ(ENV_KEY, {});
    let B = first ? null : readJ(BASE_KEY, null);
    // un envío del que no llegó respuesta pero sí entró: se parte de él. Sin esto, lo ganado se sumaba dos veces
    const hecho = !first && pend[env[movil()]];
    if (hecho) { B = hecho; ls.set(BASE_KEY, JSON.stringify(B)); ls.del(ENV_KEY); }
    const M = mergeAll(L, cloud, B), cambia = Object.keys(M).filter((k) => !igual(k, M[k], L[k]));
    let pushed = true;
    if (Object.keys(M).some((k) => !igual(k, M[k], cloud[k]))) {
      const n = Date.now().toString(36) + randHex(3), envios = {};
      for (const k of Object.keys(env).slice(-6)) envios[k] = env[k];
      delete envios[movil()]; envios[movil()] = n;
      if (!first) { const q = readJ(ENV_KEY, {}), ks = Object.keys(q); if (ks.length > 1) delete q[ks[0]]; q[n] = L; ls.set(ENV_KEY, JSON.stringify(q)); }
      const d = JSON.stringify(Object.assign(J(canon(M)), { _envios: envios }));
      const manda = async (conPerfil) => {
        const b = m.writeBatch(db);
        b.set(m.doc(db, T.S, s.u), { clave: s.clave, ts: m.serverTimestamp() });
        b.set(m.doc(db, T.P, s.sid), { u: s.u, a: row.a, r: row.r, d, ts: m.serverTimestamp() });
        if (conPerfil) b.set(m.doc(db, T.U, s.u), perfil(m, s, M));
        await withT(b.commit());
      };
      try {
        try { await manda(true); }
        catch (e) { if (!negado(e)) throw e; await manda(false); soon(90000); } // el perfil no ha gustado: que no se pierda la partida
      } catch (e) { pushed = false; if (negado(e)) { const q = readJ(ENV_KEY, {}); delete q[n]; ls.set(ENV_KEY, JSON.stringify(q)); } }
    }
    if (!pushed) return false;
    ls.del(ENV_KEY);
    const quieto = canon(solo ? {} : readAll()) === canon(L); // ¿ha cambiado algo aquí mientras se enviaba?
    if (first || (aplicar && quieto && libre())) {
      // si la cuenta ya tenía su llave de ranking, se quita la ficha que este móvil tenía por su cuenta
      if (L[RANK_KEY] && M[RANK_KEY] && L[RANK_KEY] !== M[RANK_KEY] && window.TacoLeaderboard) { try { await window.TacoLeaderboard.deleteMyData(); } catch (e) {} }
      if (cambia.length || solo) {
        EP.quieto();
        if (solo) for (const k of Object.keys(readAll())) ls.del(k);
        for (const k of Object.keys(M)) ls.set(k, M[k]);
        ls.set(BASE_KEY, JSON.stringify(M));
        if (num(M[SPEND_KEY]) < 0 && num(L[SPEND_KEY]) >= 0) ls.set(AVISO_KEY, "Has gastado los mismos panets en dos móviles, así que debes " + -num(M[SPEND_KEY]) + ". Se irán pagando solos con lo que ganes volando.");
        if (!first) location.reload();
        return true;
      }
    }
    const base = Object.assign({}, L);
    for (const k of cambia) if (AL_VUELO.includes(k) && ls.get(k) === (L[k] === undefined ? null : L[k])) { ls.set(k, M[k]); base[k] = M[k]; }
    ls.set(BASE_KEY, JSON.stringify(base));
    if (cambia.some((k) => !AL_VUELO.includes(k))) aplicaCuandoLibre();
    return true;
  } catch (e) { return false; }
  finally {
    syncing = false;
    if (again) { again = false; soon(); }
  }
}
// la cuenta se borró desde otro móvil: el récord y los personajes se quedan; los panets y los famosos eran de la
// cuenta (si no, borrándola se sacaban copias en cada móvil)
function borradaFuera() {
  EP.quieto();
  for (const k of [SES_KEY, BASE_KEY, ENV_KEY, SPEND_KEY, FAM_KEY, UPG_KEY, SEM_KEY]) ls.del(k);
  ls.set(AVISO_KEY, "Tu cuenta se borró desde otro móvil. Tu récord y tus personajes siguen aquí, pero los panets, las mejoras y los famosos se han ido con ella.");
  location.reload();
}
const AVISO_KEY = "elsPanetsAviso";
function aviso(t) {
  const el = document.createElement("div");
  el.className = "overlay";
  el.innerHTML = '<div class="nameCard"><div class="nameTitle">Tu cuenta</div><p class="rtInfo"></p><button type="button" class="bigBtn">Vale</button></div>';
  el.querySelector("p").textContent = t;
  el.querySelector("button").addEventListener("click", () => el.remove());
  document.body.appendChild(el);
}
function soon(ms) { if (!ses()) return; clearTimeout(softT); softT = setTimeout(() => sync(false), ms == null ? 15000 : ms); }
// al salir de la cuenta: fuera lo suyo, y vuelve la partida que había en el móvil antes de entrar, si la había.
// Los contadores de premios de hoy no se tocan: saliendo y entrando se volvía a cobrar.
function endLocal() {
  EP.quieto();
  for (const k of Object.keys(readAll())) ls.del(k);
  for (const k of [SES_KEY, BASE_KEY, ENV_KEY, PROOF_KEY, "elsPanetsPendiente"]) ls.del(k);
  const g = readJ(GUEST_KEY, null);
  if (g) { for (const k of Object.keys(g)) if (typeof g[k] === "string") ls.set(k, g[k]); ls.del(GUEST_KEY); }
  location.reload();
}

// ---------- entrar, crear, recuperar ----------
// las que se prueban primero para entrar en la cuenta de otro
const FACILES = /^(.)\1+$|^(0?123456789?0?|87654321|987654321|1234567890|12341234|11223344|12344321|qwerty.*|asdfgh.*|zxcvbn.*|contrase.a.*|password.*|passw0rd.*|iloveyou.*|tequiero.*|teamo.*|abcd?e?f?1234?5?6?|abcdefgh.*|elspanets.*|panets.*|barcelona.*|realmadrid.*|futbol.*|estrella.*|princesa.*|mariposa.*|superman.*|pokemon.*|minecraft.*|fortnite.*|roblox.*)$/;
function passProblem(u, pass) {
  const p = String(pass || "").toLowerCase();
  if (p.length < 8) return "La contraseña necesita al menos 8 letras o números.";
  if (FACILES.test(p) || p.includes(u) || new Set(p).size < 4) return "Esa contraseña es muy fácil de adivinar. Prueba con dos palabras y un número.";
  return "";
}
async function register(name, pass, pass2) {
  const prob = userProblem(name);
  if (prob) return prob;
  const facil = passProblem(normUser(name), pass);
  if (facil) return facil;
  if (pass !== pass2) return "Las dos contraseñas no coinciden.";
  if (!crypto.subtle) return "Este navegador no permite crear cuentas.";
  const n = String(name).trim(), u = normUser(n), { db, m } = await fire();
  if ((await withT(m.getDoc(m.doc(db, T.U, u)))).exists()) return "Ese nombre ya está cogido. Prueba con otro.";
  EP.setPlayerName(n);
  const clave = await derive(u, pass), rec = newCode(), sid = randHex(16);
  const [h, rh, aid, rid] = await Promise.all([sha(clave), sha(rec), sha("a|" + clave), sha("r|" + rec)]);
  const s = { u, n, clave, sid }, data = readAll(), ts = m.serverTimestamp(), b = m.writeBatch(db);
  b.set(m.doc(db, T.C, u), { h, r: rh, ts });
  b.set(m.doc(db, T.U, u), perfil(m, s, data));
  b.set(m.doc(db, T.S, u), { clave, ts });
  b.set(m.doc(db, T.A, aid), { s: sid, u });
  b.set(m.doc(db, T.A, rid), { s: sid, u });
  b.set(m.doc(db, T.P, sid), { u, a: aid, r: rid, d: canon(data), ts });
  try { await withT(b.commit()); } catch (e) { return negado(e) ? "Ese nombre ya está cogido. Prueba con otro." : "No se pudo crear la cuenta. Revisa la conexión."; }
  setSes(s);
  ls.set(BASE_KEY, JSON.stringify(data));
  view = "codigo"; newRec = rec;
  render();
  takeLink();
  return "";
}
async function login(name, pass) {
  const u = normUser(name);
  if (!u || !pass) return "Escribe tu usuario y tu contraseña.";
  const bad = "Usuario o contraseña incorrectos.";
  if (!/^[a-z0-9_]{3,12}$/.test(u)) return bad;
  if (!crypto.subtle) return "Este navegador no permite entrar.";
  const { db, m } = await fire(), clave = await derive(u, pass), aid = await sha("a|" + clave);
  const a = await withT(m.getDoc(m.doc(db, T.A, aid)));
  if (!a.exists() || a.data().u !== u) return bad;
  const pu = await withT(m.getDoc(m.doc(db, T.U, u)));
  return entra({ u, n: pu.exists() ? pu.data().n : u, clave, sid: a.data().s });
}
// si en este móvil ya hay una partida sin cuenta, se pregunta de quién es: antes se mezclaba sin avisar, y al
// salir se perdía la del dueño del móvil
let entrando = null;
async function entra(s) {
  if (num(ls.get("elsPanetsBest")) > 0 || num(ls.get(SPEND_KEY)) > 0) { entrando = s; view = "juntar"; render(); return ""; }
  return acabaEntrar(s, false);
}
async function acabaEntrar(s, solo) {
  while (syncing) await new Promise((r) => setTimeout(r, 100));
  setSes(s); ls.del(BASE_KEY); ls.del(ENV_KEY);
  if (solo) { const g = readAll(), p = ls.get(PROOF_KEY); if (p) g[PROOF_KEY] = p; ls.set(GUEST_KEY, JSON.stringify(g)); }
  if (!(await sync(true, false, solo))) { ls.del(SES_KEY); if (solo) ls.del(GUEST_KEY); return "No se pudo cargar tu partida. Revisa la conexión."; }
  if (solo) ls.del(PROOF_KEY);
  location.reload();
  return "";
}
async function setPass(u, proof, sid, oldAid, rid, d, pass) {
  const { db, m } = await fire(), clave = await derive(u, pass);
  const [h, aid] = await Promise.all([sha(clave), sha("a|" + clave)]);
  const ts = m.serverTimestamp(), b = m.writeBatch(db);
  b.update(m.doc(db, T.C, u), { h, p: proof, ts });
  b.set(m.doc(db, T.S, u), { clave, ts });
  if (aid !== oldAid) { b.set(m.doc(db, T.A, aid), { s: sid, u }); b.delete(m.doc(db, T.A, oldAid)); }
  b.set(m.doc(db, T.P, sid), { u, a: aid, r: rid, d, ts });
  await withT(b.commit());
  return clave;
}
async function recover(name, code, pass, pass2) {
  const u = normUser(name), rec = normCode(code);
  const bad = "Usuario o código incorrectos.";
  if (!/^[a-z0-9_]{3,12}$/.test(u) || rec.length !== 16) return bad;
  const facil = passProblem(u, pass);
  if (facil) return facil;
  if (pass !== pass2) return "Las dos contraseñas no coinciden.";
  const { db, m } = await fire(), rid = await sha("r|" + rec);
  const a = await withT(m.getDoc(m.doc(db, T.A, rid)));
  if (!a.exists() || a.data().u !== u) return bad;
  const sid = a.data().s, row = await withT(m.getDoc(m.doc(db, T.P, sid)));
  if (!row.exists()) return bad;
  const clave = await setPass(u, rec, sid, row.data().a, rid, row.data().d, pass);
  const pu = await withT(m.getDoc(m.doc(db, T.U, u)));
  return entra({ u, n: pu.exists() ? pu.data().n : u, clave, sid });
}
async function changePass(oldPass, pass, pass2) {
  const s = ses();
  const facil = passProblem(s.u, pass);
  if (facil) return facil;
  if (pass !== pass2) return "Las dos contraseñas no coinciden.";
  const old = await derive(s.u, oldPass);
  if (old !== s.clave) return "La contraseña actual no es esa.";
  const { db, m } = await fire(), row = await withT(m.getDoc(m.doc(db, T.P, s.sid)));
  if (!row.exists()) return "No se encuentra tu cuenta.";
  s.clave = await setPass(s.u, old, s.sid, row.data().a, row.data().r, row.data().d, pass);
  setSes(s);
  return "";
}
async function logout() {
  while (syncing) await new Promise((r) => setTimeout(r, 100));
  if (!(await sync(false))) return "No hay conexión: si sales ahora perderías lo último. Prueba cuando tengas internet.";
  endLocal();
  return "";
}
// borra la cuenta de internet (lo llama también «Borrar mis datos»)
async function deleteAccount() {
  const s = ses();
  if (!s) return;
  const { db, m } = await fire(), row = await withT(m.getDoc(m.doc(db, T.P, s.sid)));
  // primero, los avisos de amistad: los que mandé y los que me mandaron
  await loadRequests();
  await deOcho(friends().map((u) => m.doc(db, T.Q, u, "de", s.u)).concat(allReq.map((u) => m.doc(db, T.Q, s.u, "de", u)), friends().map((u) => m.doc(db, T.I, u, "de", s.u))));
  const b = m.writeBatch(db);
  b.set(m.doc(db, T.S, s.u), { clave: s.clave, ts: m.serverTimestamp() });
  b.delete(m.doc(db, T.U, s.u));
  if (row.exists()) {
    if (row.data().a) b.delete(m.doc(db, T.A, row.data().a));
    if (row.data().r) b.delete(m.doc(db, T.A, row.data().r));
    b.delete(m.doc(db, T.P, s.sid));
  }
  await withT(b.commit());
  await withT(m.deleteDoc(m.doc(db, T.C, s.u)));
  await withT(m.deleteDoc(m.doc(db, T.S, s.u))).catch(() => {});
  ls.del(SES_KEY); ls.del(BASE_KEY); ls.del(ENV_KEY);
}
// borra varios documentos enseñando la clave, de ocho en ocho (Google admite 20 consultas por envío)
async function deOcho(refs) {
  const s = ses(), { db, m } = await fire();
  for (let i = 0; i < refs.length; i += 8) {
    const b = m.writeBatch(db);
    b.set(m.doc(db, T.S, s.u), { clave: s.clave, ts: m.serverTimestamp() });
    for (const r of refs.slice(i, i + 8)) b.delete(r);
    await withT(b.commit());
  }
}

// ---------- amigos: perfiles y avisos de amistad (23/12/2026) ----------
// elsPanetsPeticiones/{a quién}/de/{quién}: al añadir a alguien le llega un aviso para que te añada.
// Solo lo puede escribir quién lo manda, y lo borran los dos.
const NO_KEY = "elsPanetsNoAmigos", LINK_KEY = "elsPanetsAmigoEnlace", MAX_FRIENDS = 30;
let reqs = [], allReq = [];
const friendRows = async (lista) => {
  const { db, m } = await fire();
  return withT(Promise.all((lista || friends()).slice(0, 60).map((u) => m.getDoc(m.doc(db, T.U, u)).then((d) => [u, d.exists() ? d.data() : null]))));
};
async function loadRequests() {
  const s = ses();
  if (!s) { reqs = allReq = []; return reqs; }
  const { db, m } = await fire();
  const q = await withT(m.getDocs(m.query(m.collection(db, T.Q, s.u, "de"), m.limit(30)))), no = readJ(NO_KEY, []), fr = friends();
  allReq = []; q.forEach((d) => { if (/^[a-z0-9_]{3,12}$/.test(d.id) && d.id !== s.u) allReq.push(d.id); });
  reqs = allReq.filter((u) => !fr.includes(u) && !no.includes(u) && !EP.nameProblem(u));
  const viejas = allReq.filter((u) => !reqs.includes(u));
  if (viejas.length) dropRequests(viejas).catch(() => {});
  return reqs;
}
async function dropRequests(list) {
  const s = ses(), { db, m } = await fire();
  await deOcho(list.map((u) => m.doc(db, T.Q, s.u, "de", u)));
  allReq = allReq.filter((u) => !list.includes(u));
}
async function sendRequest(u) {
  const s = ses(), { db, m } = await fire(), b = m.writeBatch(db);
  b.set(m.doc(db, T.S, s.u), { clave: s.clave, ts: m.serverTimestamp() });
  b.set(m.doc(db, T.Q, u, "de", s.u), { ts: m.serverTimestamp() });
  await withT(b.commit());
}
const tellWeek = (t) => { if (window.ElsPanetsSemana) window.ElsPanetsSemana.cambio(t); };
const saveFriends = (list) => { ls.set(FRIENDS_KEY, JSON.stringify(list)); soon(1000); };
// contestar a «quiere competir contigo»
async function answer(u, yes) {
  const list = friends();
  if (yes) {
    if (!list.includes(u)) { if (list.length >= MAX_FRIENDS) throw new Error("lleno"); saveFriends(list.concat(u)); }
  } else ls.set(NO_KEY, JSON.stringify(readJ(NO_KEY, []).filter((x) => x !== u).concat(u).slice(-60)));
  reqs = reqs.filter((x) => x !== u);
  await dropRequests([u]).catch(() => {}); // si no hay red, se borra la próxima vez
}
// «Quitar todos»: ninguno de los que han escrito vuelve a salir
async function noATodos() {
  const list = reqs.slice();
  ls.set(NO_KEY, JSON.stringify(readJ(NO_KEY, []).filter((x) => !list.includes(x)).concat(list).slice(-60)));
  reqs = [];
  await dropRequests(list).catch(() => {});
}
// añade a alguien que existe y le avisa; devuelve "" o lo que ha pasado
async function makeFriend(u) {
  const s = ses(), list = friends();
  if (!/^[a-z0-9_]{3,12}$/.test(u)) return "Escribe su usuario.";
  if (u === s.u) return "Ese eres tú.";
  if (list.includes(u)) return "Ya lo tienes en tus amigos.";
  if (list.length >= MAX_FRIENDS) return "Ya tienes 30 amigos, el máximo.";
  try {
    const { db, m } = await fire();
    if (!(await withT(m.getDoc(m.doc(db, T.U, u)))).exists()) return "No hay nadie con ese usuario.";
  } catch (e) { return "No se pudo buscar. Revisa la conexión."; }
  ls.set(NO_KEY, JSON.stringify(readJ(NO_KEY, []).filter((x) => x !== u)));
  saveFriends(list.concat(u));
  if (reqs.includes(u)) { reqs = reqs.filter((x) => x !== u); dropRequests([u]).catch(() => {}); }
  else await sendRequest(u).catch(() => {});
  return "";
}
// un enlace «?amigo=usuario»: si aún no hay cuenta, se guarda hasta que la haya
const linkFriend = () => { const u = normUser(ls.get(LINK_KEY)); return /^[a-z0-9_]{3,12}$/.test(u) ? u : ""; };
const pending = () => { const u = linkFriend(), s = ses(); return u && !(s && (u === s.u || friends().includes(u))) ? u : ""; };
const olvidaEnlace = () => ls.del(LINK_KEY);
async function takeLink() {
  const u = linkFriend();
  if (!u || !ses()) return "";
  const err = await makeFriend(u);
  if (err && /conexión/.test(err)) return ""; // otra vez al abrir
  ls.del(LINK_KEY);
  if (!err) tellWeek("¡" + u + " ya está en tu clasificación!");
  return err ? "" : u;
}

// ---------- duelos en directo: victorias y premio ----------
const DUEL_PAY = { w: 15, l: 5, e: 8 }, DUEL_MAX_DAY = 10, DUEL_RIVAL = 5;
// 23/12/2026: ganar una y otra vez al mismo (o a tu otro móvil) cuenta cinco veces al día. rivales: sus usuarios o sus móviles
function duelo(r, rivales) {
  const day = RELOJ.dia(), g = readJ(DUEL_DAY_KEY, {}), st = num(g.d) >= day ? g : { d: day, n: 0, r: {} }, con = st.r || (st.r = {});
  if (rivales && rivales.length && rivales.every((x) => num(con[x]) >= DUEL_RIVAL)) return 0;
  for (const x of rivales || []) con[x] = num(con[x]) + 1;
  const d = duels();
  d[r] = (d[r] || 0) + 1;
  ls.set(DUEL_KEY, JSON.stringify(d));
  let pay = 0;
  if (num(st.n) < DUEL_MAX_DAY) { pay = DUEL_PAY[r] || 0; EP.addHucha(pay); st.n = num(st.n) + 1; }
  ls.set(DUEL_DAY_KEY, JSON.stringify(st));
  soon(2000);
  return pay;
}

// ---------- la ventana ----------
let view = "entrar", newRec = "";
const rowInput = (id, ph, type) => `<input id="${id}" class="cuIn" type="${type || "text"}" maxlength="${type === "password" ? 40 : 19}" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${ph}" />`;
function render() {
  const s = ses();
  if (s && ["entrar", "crear", "olvido", "juntar"].includes(view)) view = "perfil";
  if (!s && !["entrar", "crear", "olvido"].includes(view) && !(view === "juntar" && entrando)) view = "entrar";
  if (view === "entrar") {
    titleEl.textContent = "Iniciar sesión";
    bodyEl.innerHTML = `<p class="rtInfo">Guarda tu partida y juega en cualquier móvil sin perder nada.</p>
      ${rowInput("cuU", "Usuario")}${rowInput("cuP", "Contraseña", "password")}
      <p id="cuMsg" class="formMsg"></p>
      <button type="button" class="bigBtn" data-do="login">Entrar</button>
      <button type="button" class="ghostBtn" data-go="crear">Crear una cuenta</button>
      <button type="button" class="cuLink" data-go="olvido">He olvidado la contraseña</button>`;
  } else if (view === "crear") {
    titleEl.textContent = "Crear cuenta";
    bodyEl.innerHTML = `<p class="rtInfo">Solo un nombre y una contraseña, sin correo. Lo que ya llevas jugado se guarda en tu cuenta.</p>
      ${rowInput("cuU", "Nombre de usuario (3 a 12)")}${rowInput("cuP", "Contraseña (mínimo 8)", "password")}${rowInput("cuP2", "Repite la contraseña", "password")}
      <p id="cuMsg" class="formMsg"></p>
      <button type="button" class="bigBtn" data-do="register">Crear cuenta</button>
      <button type="button" class="ghostBtn" data-go="entrar">Ya tengo cuenta</button>`;
  } else if (view === "olvido") {
    titleEl.textContent = "Recuperar cuenta";
    bodyEl.innerHTML = `<p class="rtInfo">Escribe el <b>código de recuperación</b> que te dimos al crear la cuenta.</p>
      ${rowInput("cuU", "Usuario")}${rowInput("cuC", "XXXX-XXXX-XXXX-XXXX")}${rowInput("cuP", "Contraseña nueva", "password")}${rowInput("cuP2", "Repite la contraseña", "password")}
      <p id="cuMsg" class="formMsg"></p>
      <button type="button" class="bigBtn" data-do="recover">Cambiar contraseña</button>
      <button type="button" class="ghostBtn" data-go="entrar">Volver</button>`;
  } else if (view === "juntar") {
    titleEl.textContent = "¿De quién es?";
    bodyEl.innerHTML = `<p class="rtInfo">En este móvil ya hay una partida sin cuenta, con un récord de <b>${num(ls.get("elsPanetsBest"))}</b> y <b>${num(ls.get(SPEND_KEY))}</b> panets.</p>
      <p id="cuMsg" class="formMsg"></p>
      <button type="button" class="bigBtn" data-do="solo">Es de otra persona</button><p class="rtInfo wkMini">Se guarda aparte y volverá cuando cierres sesión.</p>
      <button type="button" class="ghostBtn" data-do="juntar">Es mía: júntala con mi cuenta</button>`;
  } else if (view === "codigo") {
    titleEl.textContent = "¡Cuenta creada!";
    bodyEl.innerHTML = `<p class="rtInfo"><b>Guarda este código.</b> Es la única forma de recuperar tu cuenta si olvidas la contraseña. No se volverá a enseñar.</p>
      <div class="cuCode">${esc(showCode(newRec))}</div>
      <button type="button" class="ghostBtn" data-do="copy">Copiar código</button>
      <p id="cuMsg" class="formMsg"></p>
      <button type="button" class="bigBtn" data-go="perfil">Ya lo he guardado</button>`;
  } else if (view === "perfil") {
    const d = duels(), i = Math.max(0, EP.current());
    titleEl.textContent = "Tu cuenta";
    bodyEl.innerHTML = `<div class="cuProfile"><canvas width="150" height="150" id="cuAvatar"></canvas><div><b>${esc(s.n)}</b>
        <span>Récord: <i>${EP.best()}</i></span><span>Duelos: <i>${d.w}</i> ganados · <i>${d.l}</i> perdidos</span></div></div>
      <p class="cuSaved">✓ Tu partida se guarda sola en tu cuenta</p>
      <button type="button" class="bigBtn" data-go="amigos">Amigos</button>
      <button type="button" class="ghostBtn" data-go="duelos">Ranking de duelos</button>
      <div class="cuRow"><button type="button" class="ghostBtn" data-go="clave">Contraseña</button><button type="button" class="ghostBtn" data-do="logout">Cerrar sesión</button></div>
      <p id="cuMsg" class="formMsg"></p>
      <button type="button" class="cuLink" data-go="borrar">Borrar mi cuenta</button>`;
    EP.drawCharTo($("cuAvatar"), i);
  } else if (view === "clave") {
    titleEl.textContent = "Cambiar contraseña";
    bodyEl.innerHTML = `${rowInput("cuO", "Contraseña actual", "password")}${rowInput("cuP", "Contraseña nueva", "password")}${rowInput("cuP2", "Repite la nueva", "password")}
      <p id="cuMsg" class="formMsg"></p>
      <button type="button" class="bigBtn" data-do="change">Cambiar</button><button type="button" class="ghostBtn" data-go="perfil">Volver</button>`;
  } else if (view === "borrar") {
    titleEl.textContent = "Borrar cuenta";
    bodyEl.innerHTML = `<p class="rtInfo">Se borrarán tu cuenta y tu partida guardada, también en este móvil, incluidos los famosos conseguidos. Si juegas en otro móvil, allí se quedarán tu récord y tus personajes, pero no los panets ni los famosos. Tu nombre quedará libre y otra persona podrá usarlo.</p><p class="rtInfo"><b>No se puede deshacer.</b></p>
      <p id="cuMsg" class="formMsg"></p>
      <button type="button" class="bigBtn dangerBtn" data-do="delete">Sí, borrar mi cuenta</button><button type="button" class="ghostBtn" data-go="perfil">No, volver</button>`;
  } else if (view === "amigos") renderFriends();
  else if (view === "duelos") renderDuels();
}
const avatarIdx = (id) => { const i = EP.charIndexOf(id), c = EP.charList().find((x) => x.id === id); return i >= 0 && c && !c.custom ? i : 0; };
function paintAvatars() { for (const cv of bodyEl.querySelectorAll("canvas[data-ci]")) { try { EP.drawCharTo(cv, Number(cv.dataset.ci) || 0); } catch (e) {} } }
async function renderFriends() {
  titleEl.textContent = "Amigos";
  const list = friends();
  bodyEl.innerHTML = `<div class="rtCode"><input id="cuAdd" type="text" maxlength="12" autocomplete="off" autocapitalize="off" placeholder="Su usuario" /><button type="button" class="bigBtn" data-do="addFriend">Añadir</button></div>
    <p id="cuMsg" class="formMsg"></p><div id="cuFriends" class="cuList">${list.length ? '<div class="aEmpty">Cargando…</div>' : '<div class="aEmpty">Añade a tus amigos por su usuario. Les llegará un aviso para que te añadan.</div>'}</div>
    <button type="button" class="ghostBtn" data-go="perfil">Volver</button>`;
  if (!list.length) return;
  try {
    const rows = await friendRows();
    if (view !== "amigos") return;
    $("cuFriends").innerHTML = rows.map(([u, p]) => `<div class="cuFr"><canvas width="84" height="84" data-ci="${avatarIdx(p && p.c)}"></canvas><div><b>${esc(p ? EP.cleanName(String(p.n)) : u)}</b><small>${p ? `Récord ${p.best} · ${p.w} victorias` : "Ya no existe"}</small></div>
      ${p ? `<button type="button" class="cuGo" data-reta="${esc(u)}">Retar</button>` : ""}<button type="button" class="cuX" data-quita="${esc(u)}" aria-label="Quitar">✕</button></div>`).join("");
    paintAvatars();
  } catch (e) { if ($("cuFriends")) $("cuFriends").innerHTML = '<div class="aEmpty">No se pudo cargar. Revisa la conexión.</div>'; }
}
async function renderDuels() {
  titleEl.textContent = "Ranking de duelos";
  bodyEl.innerHTML = `<p class="rtInfo">Quién ha ganado más carreras en línea.</p><div id="cuTop" class="rtTop"><div class="aEmpty">Cargando…</div></div><button type="button" class="ghostBtn" data-go="perfil">Volver</button>`;
  try {
    const { db, m } = await fire(), me = ses().u;
    const q = await withT(m.getDocs(m.query(m.collection(db, T.U), m.orderBy("w", "desc"), m.limit(20))));
    if (view !== "duelos") return;
    const veto = (window.TacoLeaderboard && window.TacoLeaderboard.getConfig() || {}).vetados || [];
    const rows = []; q.forEach((d) => { if (!veto.includes(d.id)) rows.push([d.id, d.data()]); });
    $("cuTop").innerHTML = rows.some((r) => r[1].w > 0) ? "<ol>" + rows.filter((r) => r[1].w > 0).map(([id, p], i) => `<li class="${id === me ? "me" : ""}"><span>${i + 1}</span>${p.f && EP.flagImg && Object.prototype.hasOwnProperty.call(EP.FLAG_NAMES, p.f) ? EP.flagImg(p.f) : ""}<b>${esc(EP.cleanName(String(p.n)))}</b><i>${p.w}</i></li>`).join("") + "</ol>"
      : '<div class="aEmpty">Aún nadie ha ganado un duelo. ¡Sé el primero!</div>';
  } catch (e) { if ($("cuTop")) $("cuTop").innerHTML = '<div class="aEmpty">No se pudo cargar. Revisa la conexión.</div>'; }
}
async function addFriend() {
  const msg = $("cuMsg"), u = normUser($("cuAdd").value), yaMePidio = reqs.includes(u);
  msg.classList.remove("ok");
  msg.textContent = "Buscando…";
  const err = await makeFriend(u);
  if (view !== "amigos") return;
  if (err) { if ($("cuMsg")) $("cuMsg").textContent = err; return; }
  renderFriends(); tellWeek("");
  const ok = $("cuMsg"); if (ok) { ok.classList.add("ok"); ok.textContent = yaMePidio ? "¡Ya sois amigos!" : "¡Añadido! A " + u + " le llegará un aviso para que te añada."; }
}

bodyEl.addEventListener("click", async (e) => {
  const go = e.target.closest("[data-go]");
  if (go) { view = go.dataset.go; EP.sfx("click"); render(); return; }
  const qt = e.target.closest("[data-quita]");
  if (qt) { saveFriends(friends().filter((u) => u !== qt.dataset.quita)); renderFriends(); tellWeek(""); return; }
  const rt = e.target.closest("[data-reta]");
  if (rt) {
    rt.disabled = true;
    const msg = $("cuMsg");
    try { ov.classList.add("hidden"); await window.ElsPanetsLive.inviteFriend(rt.dataset.reta, ses().u); }
    catch (err) { ov.classList.remove("hidden"); if (msg) msg.textContent = "No se pudo conectar. Revisa la conexión."; rt.disabled = false; }
    return;
  }
  const b = e.target.closest("[data-do]");
  if (!b) return;
  const act = b.dataset.do, msg = $("cuMsg"), v = (id) => ($(id) ? $(id).value : "");
  if (act === "copy") { try { await navigator.clipboard.writeText(showCode(newRec)); msg.textContent = "Código copiado."; msg.classList.add("ok"); } catch (err) { msg.textContent = "Cópialo a mano."; } return; }
  if (act === "addFriend") { addFriend(); return; }
  b.disabled = true;
  msg.classList.remove("ok");
  msg.textContent = "Un momento…";
  let err = "";
  try {
    if (act === "login") err = await login(v("cuU"), v("cuP"));
    else if (act === "register") err = await register(v("cuU"), v("cuP"), v("cuP2"));
    else if (act === "recover") err = await recover(v("cuU"), v("cuC"), v("cuP"), v("cuP2"));
    else if (act === "change") { err = await changePass(v("cuO"), v("cuP"), v("cuP2")); if (!err) { view = "perfil"; render(); return; } }
    else if (act === "solo" || act === "juntar") err = await acabaEntrar(entrando, act === "solo");
    else if (act === "logout") err = await logout();
    else if (act === "delete") { await deleteAccount(); endLocal(); return; }
  } catch (x) { err = "No se pudo conectar. Revisa la conexión."; }
  if ($("cuMsg")) $("cuMsg").textContent = err;
  if (b.isConnected) b.disabled = false;
});
$("cuClose").addEventListener("click", () => ov.classList.add("hidden"));
function open(v) { view = v || (ses() ? "perfil" : "entrar"); render(); ov.classList.remove("hidden"); }

// ---------- aviso de reto de un amigo ----------
// 23/12/2026: van en Firestore y con la clave de quien invita; antes cualquiera podía mandarlas en nombre de otro
let inviteEl = null, invFrom = "";
async function borraInvita(list) { const s = ses(), { db, m } = await fire(); await deOcho(list.map((u) => m.doc(db, T.I, s.u, "de", u))); }
async function invita(u, code) {
  const s = ses(), { db, m } = await fire(), b = m.writeBatch(db);
  b.set(m.doc(db, T.S, s.u), { clave: s.clave, ts: m.serverTimestamp() });
  b.set(m.doc(db, T.I, u, "de", s.u), { c: code, ts: m.serverTimestamp() });
  await withT(b.commit());
}
function showInvite(from, code) {
  const s = ses();
  if (!s || invFrom === from) return;
  invFrom = from;
  if (!inviteEl) { inviteEl = document.createElement("div"); inviteEl.className = "cuInvite"; document.body.appendChild(inviteEl); }
  inviteEl.innerHTML = `<b>${esc(from)}</b> te invita a una carrera<div><button type="button" data-a="1">Jugar</button><button type="button" data-a="0">Ahora no</button></div>`;
  inviteEl.classList.add("on");
  EP.sfx("power");
  inviteEl.onclick = async (e) => {
    const b = e.target.closest("button[data-a]");
    if (!b) return;
    inviteEl.classList.remove("on");
    borraInvita([from]).catch(() => {});
    invFrom = "";
    if (b.dataset.a === "1") window.ElsPanetsLive.join(code);
  };
}
// se escuchan en vez de preguntar cada rato: solo se gasta cuando llega una
let oye = null, oido = [];
async function escucha() {
  const s = ses(), quiere = !!s && !document.hidden && friends().length > 0;
  if (!quiere) { if (oye) { oye(); oye = null; } return; }
  if (oye) return;
  oye = () => {};
  try {
    const { db, m } = await fire();
    if (!m.onSnapshot) return;
    oye = m.onSnapshot(m.query(m.collection(db, T.I, s.u, "de"), m.limit(5)), (q) => {
      oido = []; q.forEach((d) => { const x = d.data(); oido.push({ de: d.id, c: String(x.c || ""), t: x.ts && x.ts.toMillis ? x.ts.toMillis() : Date.now() }); });
      miraInvita();
    }, () => { oye = null; });
  } catch (e) { oye = null; }
}
function miraInvita() {
  if (!oido.length || !ses()) return;
  const fr = friends(), ahora = RELOJ.ahora(), vale = (i) => fr.includes(i.de) && /^[A-Z2-9]{5}$/.test(i.c) && ahora - i.t < 120000;
  const malas = oido.filter((i) => !vale(i)).map((i) => i.de);
  if (malas.length) { oido = oido.filter(vale); borraInvita(malas).catch(() => {}); }
  if (document.hidden || document.body.classList.contains("enJuego") || UI.isOpen() || invFrom || !oido.length || (window.ElsPanetsLive && window.ElsPanetsLive.inRoom())) return;
  const i = oido.shift();
  showInvite(i.de, i.c);
}

// ---------- al abrir el juego ----------
for (const ev of ["partidaFin", "famoso", "caja", "diario", "mejora"]) EP.on(ev, () => soon());
document.addEventListener("visibilitychange", () => { if (document.hidden && ses()) { clearTimeout(softT); sync(false); } });
if (ses()) setTimeout(() => sync(false), 1800);
setTimeout(escucha, 4000);
setInterval(() => { escucha(); miraInvita(); }, 5000);
document.addEventListener("visibilitychange", escucha);
const deAviso = ls.get(AVISO_KEY);
if (deAviso) { ls.del(AVISO_KEY); setTimeout(() => aviso(deAviso), 1200); }
// ¿se ha abierto con el enlace de un amigo? (?amigo=usuario): se enseña la clasificación en cuanto no haya nada delante
const linkArg = normUser(new URLSearchParams(location.search).get("amigo"));
if (/^[a-z0-9_]{3,12}$/.test(linkArg) && !(ses() && (linkArg === ses().u || friends().includes(linkArg)))) ls.set(LINK_KEY, linkArg);
if (linkFriend()) setTimeout(async () => {
  if (ses()) { if (!pending()) { olvidaEnlace(); return; } }
  if (linkArg !== linkFriend()) return; // guardado de otro día: basta con el aviso del trofeo
  const t = setInterval(() => {
    if (document.body.classList.contains("enJuego") || UI.isOpen()) return;
    clearInterval(t); EP.openRanking("amigos");
  }, 400);
}, 2200);

window.ElsPanetsCuenta = { user: () => { const s = ses(); return s ? s.u : null; }, name: () => { const s = ses(); return s ? s.n : null; }, open, sync, duelo, deleteAccount, friends, friendRows, loadRequests, requests: () => reqs, noATodos, pending, takeLink, olvidaEnlace, invita, answer, avatarIdx, _merge: mergeAll };
