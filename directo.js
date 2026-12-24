// Carrera en línea de Els Panets (23/12/2026; antes, partida en directo de dos).
// Hasta ocho a la vez, cada uno en su móvil, por el mismo recorrido y sin molestarse. Un solo menú:
//  · «¡Correr ahora!»: carrera abierta. Quien llega se apunta a la parrilla que esté esperando o abre
//    una; sale a los pocos segundos con quien haya, y los puestos libres los llenan robots.
//  · «Con amigos»: una sala con código (WhatsApp, QR o aviso a un amigo de la cuenta).
// Va por la Realtime Database de mr-taco-president (europe-west1). Solo se conecta mientras estás en
// una carrera, y al salir se desconecta (el plan gratis admite 100 conexiones a la vez).
// 23/12/2026: cada puesto tiene su llave secreta en llaves2, que nadie puede leer. Todo lo que se escribe va
// en un solo envío con la llave de tu puesto y un número que cambia: nadie puede mover, echar ni renombrar a otro.
// Las reglas están en apk/llave/directo.rules.json (se publican con node apk/llave/directo.mjs).
const DB_URL = "https://mr-taco-president-default-rtdb.europe-west1.firebasedatabase.app";
const SDK = "https://www.gstatic.com/firebasejs/10.14.1/";
const PUBLIC = "https://easybro92.github.io/els-panets/";
const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const EP = window.ElsPanets, UI = window.ElsPanetsUI;
const $ = (id) => document.getElementById(id);
const esc = (t) => String(t == null ? "" : t).replace(/[<>&"']/g, "");
const ov = $("liveOverlay"), titleEl = $("liveTitle"), bodyEl = $("liveBody"), leaveBtn = $("liveLeave");
const SLOTS = [1, 2, 3, 4, 5, 6, 7, 8];
const GRID_WAIT = 12500;   // lo que espera una parrilla abierta desde que la abre el primero
const JOIN_LIMIT = 6600;   // con menos de esto para la salida, ya no se entra: se abre otra
const LEAD = 4000;         // cuánto antes de la salida se quita la ventana y se ve la parrilla
const BOT_NAMES = ["", "Robot Pau", "Robot Lola", "Robot Nil", "Robot Marta", "Robot Quim", "Robot Rita", "Robot Blai", "Robot Ona"];
// el aspecto de cada robot, con los números de «Crea tu personaje» (el orden es SEL_KEYS, en game.js)
const BOT_LOOKS = ["", "0.0.1.0.1.1.1.4.4.0.0.0.0", "0.1.0.2.4.3.0.0.0.2.0.0.0", "4.0.0.0.0.0.0.0.0.0.0.2.0", "0.1.3.1.0.1.0.3.3.1.0.3.0", "0.0.2.1.5.0.2.0.8.0.0.2.0", "2.0.0.0.0.0.0.0.0.0.0.9.0", "0.0.4.4.0.0.0.2.9.3.0.0.0", "15.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.3"];

let fb = null, offset = 0, synced = false, connected = false;
let room = null; // { code, slot, tipo, data, round, view, wins, sent, table, ... }
let sender = 0, tick = 0;
const serverNow = () => Date.now() + offset;
const withTimeout = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error("sin-red")), ms || 10000))]);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const alAzar = (n) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => "abcdefghijklmnopqrstuvwxyz0123456789"[b % 36]).join("");
function guardado(k, n) {
  let v = null;
  try { v = localStorage.getItem(k); } catch (e) {}
  if (!v || !new RegExp("^[a-z0-9]{" + n + "}$").test(v)) { v = alAzar(n); try { localStorage.setItem(k, v); } catch (e) {} }
  return v;
}
// id de este móvil para la carrera (no es el de ranking): lo ven los demás; la llave, no
const myKey = () => guardado("elsPanetsDirectoId", 8), secreta = () => guardado("elsPanetsDirectoLlave", 20);
let nEnvio = 0;
const llave = () => ({ k: secreta(), q: Date.now().toString(36) + "-" + (nEnvio++).toString(36) + alAzar(4) });
// lo que se escribe en la carrera: rutas dentro de la sala, siempre con la llave de mi puesto
function envio(code, slot, o) { const u = { ["llaves2/" + code + "/" + slot]: llave() }; for (const k of Object.keys(o)) u["carreras2/" + code + "/" + k] = o[k]; return u; }
const manda = (o) => fb.m.update(fb.m.ref(fb.db), envio(room.code, room.slot, o));
const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(5)), (b) => CODE_CHARS[b % CODE_CHARS.length]).join("");
const shareBase = () => (location.hostname === "els.panets" ? PUBLIC : location.origin + location.pathname.replace(/index\.html$/, ""));
const linkFor = (code) => shareBase() + "?sala=" + code;
const seedFor = (code, r) => { let h = 2166136261; for (const ch of "carrera" + code + r) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
function meNode() {
  const p = EP.playerInfo(), look = EP.raceMe();
  const n = { i: myKey(), n: String(p.name || "Jugador").slice(0, 16), c: String(look.c || "gris").slice(0, 24) };
  if (look.sel) n.x = look.sel;
  if (p.flag) n.f = String(p.flag).slice(0, 8);
  const u = window.ElsPanetsCuenta && window.ElsPanetsCuenta.user();
  if (u) n.u = u;
  return n;
}
const safeName = (p) => (p && p.n && !EP.nameProblem(String(p.n).slice(0, 12)) ? String(p.n).slice(0, 12) : "Jugador");

// ---------- conexión ----------
async function net() {
  if (!fb) {
    const [a, m] = await withTimeout(Promise.all([import(SDK + "firebase-app.js"), import(SDK + "firebase-database.js")]), 15000);
    const db = m.getDatabase(a.getApp(), DB_URL);
    fb = { db, m };
    m.onValue(m.ref(db, ".info/serverTimeOffset"), (s) => { offset = Number(s.val()) || 0; synced = true; });
    m.onValue(m.ref(db, ".info/connected"), (s) => { connected = !!s.val(); if (connected && room) presence(); if (room) render(); });
  } else fb.m.goOnline(fb.db);
  for (let i = 0; !(connected && synced) && i < 100; i++) await wait(100); // la salida va con la hora del servidor
  if (!connected) throw new Error("sin-red");
  return fb;
}
const at = (path) => fb.m.ref(fb.db, path);
const base = () => "carreras2/" + room.code;
// estar en la carrera: si se corta la conexión, el servidor quita tu sitio solo
function presence() {
  if (!room || !fb) return;
  const n = meNode(), o = {};
  for (const k of Object.keys(n)) o["j/" + room.slot + "/" + k] = n[k];
  fb.m.onDisconnect(fb.m.ref(fb.db)).update(envio(room.code, room.slot, { ["j/" + room.slot]: null })).catch(() => {});
  manda(o).catch(() => { if (room) { toast("Te has quedado fuera de la carrera."); leave(); } });
}

// ---------- crear, entrar y salir ----------
async function create(code, tipo, inicio, parrilla) {
  const { m } = fb;
  cleanOld();
  await withTimeout(m.update(m.ref(fb.db), Object.assign({
    ["llaves2/" + code + "/1"]: llave(),
    ["carreras2/" + code]: { creada: m.serverTimestamp(), tipo, ronda: inicio ? 1 : 0, semilla: inicio ? seedFor(code, 1) : 0, inicio: inicio || 0, robots: 1, j: { 1: meNode() } },
    ["limpiarc2/" + Math.round(serverNow()) + "_" + code]: code,
  }, parrilla ? { parrilla2: { c: code, t: inicio, n: 1 } } : {})), 12000);
  enter(code, 1, tipo);
}
// devuelve "" si se ha entrado; si no, por qué no. p: la parrilla abierta de la que se viene
async function join(code, tries, p) {
  code = String(code || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (code.length !== 5) return "Escribe las 5 letras del código.";
  if (room && room.code === code) { show(); return ""; }
  if (room) await leave(true);
  await net();
  const { m } = fb;
  let snap = null;
  for (let i = 0; i <= (tries || 0); i++) { snap = await withTimeout(m.get(at("carreras2/" + code))); if (snap.exists()) break; if (i < tries) await wait(350); }
  if (!snap.exists()) {
    const vieja = await withTimeout(m.get(at("carreras/" + code + "/creada"))).catch(() => null);
    return vieja && vieja.exists() ? "Tu amigo tiene el juego sin actualizar. Que lo cierre, lo abra otra vez y te invite de nuevo." : "No existe esa carrera (o ya se cerró).";
  }
  for (let i = 0; i < 5; i++) {
    const j = snap.val().j || {}, slot = SLOTS.find((s) => !j[s]);
    if (!slot) return "La carrera está completa: ya son ocho.";
    const u = envio(code, slot, { ["j/" + slot]: meNode() });
    if (p && slot === p.n + 1) u.parrilla2 = { c: p.c, t: p.t, n: slot }; // en la parrilla, cuántos van
    try { await withTimeout(m.update(m.ref(fb.db), u)); enter(code, slot, snap.val().tipo); return ""; }
    catch (e) { // otro cogió ese sitio a la vez: el siguiente
      if (p) p = (await withTimeout(m.get(at("parrilla2"))).catch(() => null) || { val: () => null }).val();
      if (p && p.c !== code) p = null;
      snap = await withTimeout(m.get(at("carreras2/" + code))); if (!snap.exists()) break;
    }
  }
  return "No se pudo entrar. Prueba otra vez.";
}
let desdeMenu = false;
function enter(code, slot, tipo) {
  room = { code, slot, tipo, data: null, round: 0, view: "sala", wins: {}, sent: 0, table: null, seen: null, emo: {}, joined: Date.now() };
  // si has cerrado el menú mientras buscaba, ya no se entra
  if (desdeMenu && $("retosOverlay") && $("retosOverlay").classList.contains("hidden")) { desdeMenu = false; room.unsub = () => {}; leave(true); return; }
  presence();
  room.unsub = fb.m.onValue(at(base()), (s) => onRoom(s.val()));
  clearInterval(sender); clearInterval(tick);
  sender = setInterval(sendTick, 160);
  tick = setInterval(onTick, 200);
  if ($("retosOverlay")) $("retosOverlay").classList.add("hidden");
  show();
}
async function leave(quiet) {
  if (!room) return;
  const r = room;
  room = null;
  clearInterval(sender); clearInterval(tick);
  $("lvEmo").classList.add("hidden");
  ov.classList.add("hidden");
  try { r.unsub(); } catch (e) {}
  if (!quiet) EP.raceLeave();
  if (!fb) return;
  const raiz = fb.m.ref(fb.db), others = r.data && r.data.j ? Object.keys(r.data.j).filter((s) => Number(s) !== r.slot).length : 0;
  try { await fb.m.onDisconnect(raiz).cancel(); } catch (e) {}
  try {
    await withTimeout(fb.m.update(raiz, envio(r.code, r.slot, { ["j/" + r.slot]: null })), 5000);
    if (!others) await withTimeout(fb.m.update(raiz, { ["carreras2/" + r.code]: null, ["llaves2/" + r.code]: null }), 5000);
  } catch (e) {}
  if (!room && !quiet) fb.m.goOffline(fb.db);
}
// las carreras de hace más de un día se borran solas al crear una nueva
async function cleanOld() {
  try {
    const { db, m } = fb;
    const s = await withTimeout(m.get(m.query(m.ref(db, "limpiarc2"), m.orderByKey(), m.endAt(String(Math.round(serverNow() - 86400000 - 600000))), m.limitToFirst(10))));
    const jobs = [];
    s.forEach((c) => { jobs.push(m.update(m.ref(db), { ["carreras2/" + c.val()]: null, ["llaves2/" + c.val()]: null }).catch(() => {}).then(() => m.remove(at("limpiarc2/" + c.key))).catch(() => {})); });
    await Promise.all(jobs);
  } catch (e) {}
}

// ---------- carrera abierta: una sola parrilla esperando en toda la base de datos ----------
// La parrilla apunta a una sala que existe y con ese puesto ocupado (lo miran las reglas): ya no se puede
// poner una inventada. Y si algo falla, se corre igual, en una propia con robots.
async function runOpen(tries) {
  await net();
  const p = (await withTimeout(fb.m.get(at("parrilla2")), 10000)).val(), now = serverNow();
  if (p && p.n < SLOTS.length && p.t - now > JOIN_LIMIT && p.t - now < GRID_WAIT + 3000) {
    if (!(await join(p.c, 2, p))) return;
  } else {
    try { await create(newCode(), "abierta", Math.round(now + GRID_WAIT), true); return; }
    catch (e) { if (!/permission/i.test(String(e && (e.code || e.message)))) throw e; } // otro la ha abierto a la vez
  }
  if ((tries || 0) < 2) return runOpen((tries || 0) + 1);
  await create(newCode(), "abierta", Math.round(serverNow() + 7000), false);
}
async function createFriends() {
  await net();
  for (let i = 0; i < 4; i++) {
    try { await create(newCode(), "amigos", 0); return; }
    catch (e) { if (!/permission/i.test(String(e && (e.code || e.message)))) throw e; } // ese código ya existía
  }
  throw new Error("sin-codigo");
}
// en una sala de amigos, cualquiera da la salida
function startFriends() {
  const d = room && room.data;
  if (!d || raceLeft(d) > 0) return;
  const r = (d.ronda || 0) + 1;
  manda({ ronda: r, semilla: seedFor(room.code, r), inicio: Math.round(serverNow() + 5200), por: String(room.slot) })
    .catch(() => setTimeout(() => { if (room && room.data && !(raceLeft(room.data) > 0)) toast("No se pudo empezar. Prueba otra vez."); }, 900)); // si otro ha dado la salida a la vez, sale igual
}
// milisegundos que quedan de la carrera que está en marcha (0 si no hay)
const raceLeft = (d) => (d && d.inicio > 0 ? Math.max(0, d.inicio + EP.RACE_SECS * 1000 - serverNow()) : 0);

// ---------- reacciones: seis caras, sin texto libre ----------
const EMOS = ["👏", "😂", "😮", "🔥", "😭", "👋"];
let emoAt = 0;
function floatEmo(i, k) {
  const card = ov.querySelector(".liveCard"), em = EMOS[i];
  if (!card || !em || ov.classList.contains("hidden")) return;
  const r = card.getBoundingClientRect(), el = document.createElement("span");
  el.className = "lvFloat"; el.textContent = em;
  el.style.left = r.left + r.width * (0.1 + 0.1 * (k || 0)) + "px";
  el.style.top = r.top + 110 + "px";
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1750);
}
$("lvEmo").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-e]");
  if (!b || !room || !fb || Date.now() - emoAt < 800) return;
  emoAt = Date.now();
  const i = Number(b.dataset.e);
  floatEmo(i, room.slot);
  manda({ ["j/" + room.slot + "/e"]: { i, t: Date.now() } }).catch(() => {});
});

// ---------- lo que pasa en la carrera ----------
function humans(d) { const j = (d && d.j) || {}; return SLOTS.filter((s) => j[s] && j[s].n).map((s) => Object.assign({ s }, j[s])); }
// los puestos: la gente que hay y robots hasta llenar la parrilla
function grid(d) {
  const hs = humans(d), out = hs.map((p) => ({ id: "s" + p.s, s: p.s, name: safeName(p), c: p.c, sel: p.x || "", me: p.s === room.slot }));
  if (d && d.robots) { const want = room.tipo === "abierta" ? 5 : 4; for (const s of SLOTS) if (out.length < want && !hs.some((p) => p.s === s)) out.push({ id: "b" + s, s, bot: s, name: BOT_NAMES[s], c: "propio", sel: BOT_LOOKS[s] }); }
  return out;
}
function onRoom(d) {
  if (!room) return;
  if (!d || !d.j || !d.j[room.slot]) { // se cerró, o el servidor nos ha quitado al cortarse la conexión
    if (!d && room.data) { toast("La carrera se ha cerrado."); leave(); }
    if (!d) return;
  }
  const first = !room.data;
  room.data = d;
  if (first && d.inicio > 0 && d.inicio - serverNow() < LEAD - 1500) room.round = d.ronda; // ya había empezado: a esperar la siguiente
  const hs = humans(d);
  // quién llega y quién se va
  const now = hs.map((p) => p.s + ":" + safeName(p));
  if (room.seen) {
    for (const x of now) if (!room.seen.includes(x)) { EP.sfx("click"); if (!playing()) toast(x.slice(2) + " se ha apuntado"); }
    for (const x of room.seen) if (!now.includes(x)) { EP.raceFeed("s" + x[0], { gone: true }); if (!playing()) toast(x.slice(2) + " se ha ido"); }
  }
  room.seen = now;
  for (const p of hs) {
    if (p.s === room.slot) continue;
    if (p.e && p.e.t !== room.emo[p.s]) { if (!first) floatEmo(p.e.i, p.s); room.emo[p.s] = p.e.t; }
    if (p.p && p.p.r === room.round) EP.raceFeed("s" + p.s, { t: p.p.t / 1000, d: p.p.d, y: p.p.y });
    if (p.fin && p.fin.r === room.round) EP.raceFeed("s" + p.s, { fin: p.fin.d });
  }
  if (room.view === "fin") updateTable();
  if (!ov.classList.contains("hidden")) render();
}
const playing = () => { const s = EP.raceState(); return !!s && !s.over; };
function onTick() {
  if (!room || !room.data) return;
  const d = room.data, left = d.inicio - serverNow();
  if (d.ronda > room.round && d.inicio > 0 && left < LEAD && left > -3000) { begin(d); return; }
  if (!ov.classList.contains("hidden") && (d.inicio > serverNow() || raceLeft(d) > 0 || room.view === "fin")) paintClock();
}
function begin(d) {
  room.round = d.ronda; room.view = "juego"; room.sent = 0; room.counted = false; room.pay = 0;
  room.racers = grid(d);
  if (!EP.startRace(d.semilla, room.racers.filter((r) => !r.me), d.inicio - offset)) { toast("Termina antes la partida que estás jugando."); return; }
  // fuera todas las ventanas (el premio diario, la tienda…): se corre ya
  for (const el of document.querySelectorAll(".overlay")) el.classList.add("hidden");
  $("lvEmo").classList.add("hidden");
}
// unas seis veces por segundo: por dónde vas y a qué altura
function sendTick() {
  if (!room || !fb || !room.round) return;
  const st = EP.raceState();
  if (!st || !st.playing || st.over) return;
  const t = Math.round(st.t * 1000);
  if (t - room.sent < 120) return;
  room.sent = t;
  if (humans(room.data).length < 2) return; // con robots nada más, no hace falta mandar nada
  manda({ ["j/" + room.slot + "/p"]: { r: room.round, t, d: Math.round(st.d), y: Math.round(st.y) } }).catch(() => {});
}
EP.on("carreraFin", (r) => {
  if (!room || !fb) return;
  room.endAt = Date.now();
  const fin = { r: room.round, d: Math.round(r.d) }, llega = () => (room && room.round === fin.r ? manda({ ["j/" + room.slot + "/fin"]: fin }) : Promise.resolve());
  llega().catch(() => setTimeout(() => llega().catch(() => {}), 1200)); // si el reloj del servidor aún no llega al final, otra vez
  setTimeout(() => { if (room) { room.view = "fin"; updateTable(); show(); } }, 1500);
});
// la clasificación: se da por buena cuando han llegado todas las marcas (o a los 5 segundos)
function updateTable() {
  room.table = EP.raceTable();
  const ready = !room.table.some((r) => r.sin) || Date.now() - room.endAt > 5000;
  if (!ready || room.counted || !room.table.length) return;
  room.counted = true;
  const people = room.table.filter((r) => !r.bot), pos = people.findIndex((r) => r.me), all = room.table.findIndex((r) => r.me);
  const w = room.table[0]; if (!w.bot) room.wins[w.id] = (room.wins[w.id] || 0) + 1;
  if (people.length > 1) {
    // la victoria solo cuenta si ha llegado la marca de alguno de los otros; si no, es empate
    const j = (room.data && room.data.j) || {}, ids = people.filter((q) => !q.me).map((q) => { const x = j[q.id.slice(1)] || {}; return String(x.u || x.i || q.id); });
    const yo = window.ElsPanetsCuenta && window.ElsPanetsCuenta.user(), otros = ids.filter((x) => x !== yo && x !== myKey());
    room.pay = window.ElsPanetsCuenta && otros.length ? window.ElsPanetsCuenta.duelo(pos !== 0 ? "l" : people.some((q) => !q.me && !q.sin) ? "w" : "e", otros) : 0;
  }
  else room.pay = soloPay(all);
  EP.raceDone(all, room.table.length);
}
// contra robots también hay premio, más pequeño y con un tope al día
function soloPay(pos) {
  const day = window.ElsPanetsReloj.dia();
  let st = {};
  try { st = JSON.parse(localStorage.getItem("elsPanetsCarreraDia")) || {}; } catch (e) {}
  if (!(st.d >= day)) st = { d: day, n: 0 };
  const n = st.n || 0, pay = n < 10 ? [8, 5, 3][pos] || 1 : 0;
  if (pay) { EP.addHucha(pay); try { localStorage.setItem("elsPanetsCarreraDia", JSON.stringify({ d: st.d, n: n + 1 })); } catch (e) {} }
  return pay;
}

// ---------- ventana ----------
function show() { render(); ov.classList.remove("hidden"); }
let painted = "";
function paint(html) { if (html !== painted || !bodyEl.children.length) { painted = html; bodyEl.innerHTML = html; paintChars(); paintQR(); } paintClock(); }
function render() {
  if (!room) return;
  const d = room.data, open = room.tipo === "abierta";
  $("lvEmo").classList.toggle("hidden", !d || humans(d).length < 2 || playing());
  if (!$("lvEmo").children.length) $("lvEmo").innerHTML = EMOS.map((e, i) => `<button type="button" data-e="${i}" aria-label="Reacción">${e}</button>`).join("");
  leaveBtn.textContent = open || playing() ? "Salir de la carrera" : "Salir de la sala";
  if (playing()) { titleEl.textContent = "¿Lo dejas?"; paint('<p class="rtInfo lvHint">La carrera sigue mientras lees esto.</p><button type="button" id="lvBack" class="bigBtn">Seguir corriendo</button>'); return; }
  if (!d) { titleEl.textContent = "Carrera"; paint('<p class="rtInfo lvHint">Entrando…</p>'); return; }
  if (room.view === "fin" && room.table) { renderEnd(d); return; }
  titleEl.textContent = open ? "Parrilla de salida" : "Sala " + room.code;
  const cards = grid(d).map((r) => `<div class="rcCard${r.me ? " me" : ""}${r.bot ? " bot" : ""}"><canvas width="112" height="112" data-c="${esc(r.c)}" data-x="${esc(r.sel)}" data-me="${r.me ? 1 : ""}"></canvas><b>${esc(r.me ? "Tú" : r.name)}</b></div>`).join("");
  let h = `<div class="rcGrid">${cards}</div>`;
  if (!connected) h += '<p class="formMsg">Sin conexión… reconectando.</p>';
  h += '<p id="lvClock" class="rcClock"></p>';
  if (open) h += '<p class="rtInfo lvHint">Entra quien quiera hasta la salida. Los puestos libres los corren robots.</p>';
  else h += `<button type="button" id="lvGo" class="bigBtn">¡Empezar la carrera!</button>
    <div class="setRow lvBots"><span>Con robots<small>Llenan los puestos libres</small></span><button type="button" id="lvBots" class="${d.robots ? "on" : ""}">${d.robots ? "Sí" : "No"}</button></div>` + inviteBlock();
  paint(h);
}
function paintClock() {
  const el = $("lvClock"), go = $("lvGo");
  if (!room || !room.data || !el) return;
  const d = room.data, to = d.inicio - serverNow(), left = raceLeft(d);
  const s = to > 0 ? "Salida en " + Math.ceil(to / 1000) : left > 0 && room.view !== "fin" ? "Hay una carrera en marcha: acaba en " + Math.ceil(left / 1000) + " s" : "";
  if (el.textContent !== s) el.textContent = s;
  if (go) go.disabled = to > 0 || left > 0;
  if (room.view === "fin" && !room.counted) { updateTable(); if (room.counted) render(); }
}
function inviteBlock() {
  const url = linkFor(room.code), msg = "¡Corre conmigo en Els Panets! Entra con este enlace: " + url + " (código " + room.code + ")";
  return `<p class="rtInfo">Invita a quien quieras, hasta ocho. Saldrán aquí según entren.</p>
    <a class="bigBtn rtWa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(msg)}">Invitar por WhatsApp</a>
    <div class="lvShare">${navigator.share ? '<button type="button" id="lvShareNative" class="ghostBtn">Compartir…</button>' : ""}<button type="button" id="lvCopy" class="ghostBtn">Copiar enlace</button></div>
    <p id="lvCopyMsg" class="formMsg"></p>
    <div class="lvQRBox"><canvas id="lvQR" width="200" height="200"></canvas><span>Si está a tu lado, que lo escanee con la cámara o escriba el código <b>${room.code}</b></span></div>`;
}
const meters = (d) => Math.round(d / EP.RACE_M) + " m";
function renderEnd(d) {
  const t = room.table, me = t.findIndex((r) => r.me), by = (id) => (room.racers || []).find((r) => r.id === id) || {};
  titleEl.textContent = me === 0 ? "¡Has ganado!" : "Has quedado " + (me + 1) + ".º";
  // el podio: 2.º, 1.º y 3.º
  const top = [1, 0, 2].filter((i) => t[i]).map((i) => { const q = by(t[i].id); return `<div class="rcPod p${i + 1}"><canvas width="128" height="128" data-c="${esc(q.c || "")}" data-x="${esc(q.sel || "")}" data-me="${t[i].me ? 1 : ""}"></canvas><i>${i + 1}</i></div>`; }).join("");
  // cuánto te faltó para el de delante, y tu mejor marca
  const up = me > 0 ? t[me - 1] : null, mk = EP.raceMark();
  const cerca = up ? "Te faltaron " + Math.max(1, Math.round((up.d - t[me].d) / EP.RACE_M)) + " m para el " + me + ".º. " : "";
  const marca = !mk ? "" : mk.nuevo ? (mk.antes ? "¡Tu mejor carrera!" : "") : "Tu mejor carrera: " + meters(mk.antes) + ".";
  const rows = t.map((r, i) => `<li class="${r.me ? "me" : ""}"><span>${i + 1}</span><b>${esc(r.me ? "Tú" : r.name)}</b>${room.wins[r.id] ? `<em>🏆 ${room.wins[r.id]}</em>` : ""}<i>${r.sin && !room.counted ? "…" : meters(r.d)}</i></li>`).join("");
  let h = `<div class="rcPodium">${top}</div><ol class="rtTurnList lvScores">${rows}</ol>
    <p class="rtInfo lvHint">${room.counted ? (room.pay ? `Premio: <b>+${room.pay} panets</b>` : "") : "Esperando las marcas de todos…"}</p>`;
  if (room.counted && (cerca || marca)) h += `<p class="rtInfo lvHint">${cerca}${marca}</p>`;
  const busy = d.inicio > serverNow();
  h += `<p id="lvClock" class="rcClock"></p><button type="button" id="lvMore" class="bigBtn"${busy ? " disabled" : ""}>¡Otra carrera!</button>`;
  if (room.tipo !== "abierta") h += '<button type="button" id="lvLobby" class="ghostBtn">Invitar a más gente</button>';
  paint(h);
}
function paintChars() {
  for (const cv of bodyEl.querySelectorAll("canvas[data-c]")) { try { EP.drawRacerTo(cv, { c: cv.dataset.c, sel: cv.dataset.x, me: !!cv.dataset.me }); } catch (e) {} }
}
// código QR del enlace (qrcode.js, de Kazuhiko Arase, licencia MIT)
function paintQR() {
  const cv = $("lvQR");
  if (!cv) return;
  if (typeof window.qrcode !== "function") { cv.parentNode.classList.add("hidden"); return; }
  const q = window.qrcode(0, "M"); q.addData(linkFor(room.code)); q.make();
  const n = q.getModuleCount(), quiet = 3, cell = Math.floor(cv.width / (n + quiet * 2)), off = Math.floor((cv.width - cell * n) / 2);
  const c = cv.getContext("2d");
  c.fillStyle = "#fff"; c.fillRect(0, 0, cv.width, cv.height);
  c.fillStyle = "#1d130b";
  for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) c.fillRect(off + k * cell, off + r * cell, cell, cell);
}
let toastT = 0;
function toast(t) {
  let el = $("lvToast");
  if (!el) { el = document.createElement("div"); el.id = "lvToast"; el.className = "lvToast"; document.body.appendChild(el); }
  el.textContent = t; el.classList.add("on");
  clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove("on"), Math.max(2600, t.length * 60)); // lo largo, más rato
}

bodyEl.addEventListener("click", async (e) => {
  if (!room) return;
  const b = e.target.closest("button");
  if (!b) return;
  if (b.id === "lvBack") { ov.classList.add("hidden"); return; }
  if (b.id === "lvGo") { EP.sfx("click"); startFriends(); return; }
  if (b.id === "lvBots") { manda({ robots: room.data.robots ? 0 : 1, por: String(room.slot) }).catch(() => {}); return; }
  if (b.id === "lvLobby") { room.view = "sala"; render(); return; }
  if (b.id === "lvMore") {
    EP.sfx("click"); b.disabled = true;
    if (room.tipo !== "abierta") { startFriends(); return; }
    try { await leave(true); EP.raceLeave(); await runOpen(0); } catch (err) { toast("No se pudo conectar. Revisa la conexión."); if (UI.openRetos) UI.openRetos("directo"); }
    return;
  }
  if (b.id === "lvShareNative") { navigator.share({ title: "Els Panets", text: "¡Corre conmigo en Els Panets! Código " + room.code, url: linkFor(room.code) }).catch(() => {}); return; }
  if (b.id === "lvCopy") {
    const url = linkFor(room.code), msg = $("lvCopyMsg");
    try { await navigator.clipboard.writeText(url); msg.textContent = "Enlace copiado. Pégalo donde quieras."; msg.classList.add("ok"); }
    catch (err) { msg.textContent = url; msg.classList.remove("ok"); }
  }
});
leaveBtn.addEventListener("click", () => leave());

// ---------- pestaña «Carrera» ----------
function renderTab(box, preset) {
  const name = EP.settings().nombre;
  box.innerHTML = `<p class="rtInfo">Hasta <b>ocho a la vez</b>, cada uno en su móvil y sin chocar entre vosotros. Dura minuto y medio: gana quien llegue <b>más lejos</b>.</p>
    ${name ? "" : '<input id="lvName" class="lvName" type="text" maxlength="12" autocomplete="off" placeholder="Tu nombre (lo verán los demás)" />'}
    <button type="button" id="lvQuick" class="bigBtn">¡Correr ahora!</button>
    <div class="lvSep"><span>o con amigos</span></div>
    <div class="lvShare"><button type="button" id="lvCreate" class="ghostBtn">Crear carrera</button><button type="button" id="lvFriends" class="ghostBtn">Mis amigos</button></div>
    <div class="rtCode"><input id="lvCodeIn" type="text" maxlength="5" autocomplete="off" placeholder="CÓDIGO" value="${esc(preset || "")}" /><button type="button" id="lvJoin" class="bigBtn">Entrar</button></div>
    <p id="lvMsg" class="formMsg"></p>`;
  if (room) $("lvMsg").textContent = "Ya estás en una carrera.";
}
function needName() {
  if (EP.settings().nombre) return true;
  const el = $("lvName"), msg = $("lvMsg"), v = el ? el.value.trim() : "";
  const bad = !v ? "Escribe tu nombre para que sepan quién eres." : EP.nameProblem(v);
  if (bad) { msg.textContent = bad; if (el) el.focus(); return false; }
  EP.setPlayerName(v);
  return true;
}
document.addEventListener("click", async (e) => {
  if (e.target.closest("#lvFriends")) { if ($("retosOverlay")) $("retosOverlay").classList.add("hidden"); if (window.ElsPanetsCuenta) window.ElsPanetsCuenta.open("amigos"); return; }
  const c = e.target.closest("#lvCreate, #lvJoin, #lvQuick");
  if (!c) return;
  const msg = $("lvMsg");
  if (room) { show(); return; }
  if (!needName()) return;
  c.disabled = true; desdeMenu = true;
  try {
    if (c.id === "lvQuick") { msg.textContent = "Buscando la parrilla…"; await runOpen(0); msg.textContent = ""; }
    else if (c.id === "lvCreate") { msg.textContent = "Creando la carrera…"; await createFriends(); msg.textContent = ""; }
    else {
      msg.textContent = "Buscando la carrera…";
      const code = $("lvCodeIn").value, no = await join(code);
      // el código puede ser de un reto de un amigo: se prueba también ahí
      msg.textContent = no && /^No existe/.test(no) && UI.acceptReto && (await UI.acceptReto(code)) ? "" : no;
    }
  } catch (err) { msg.textContent = "No se pudo conectar. Revisa la conexión."; }
  c.disabled = false; desdeMenu = false;
});

// retar a un amigo de tu cuenta: se crea la sala y le llega un aviso a su móvil
async function inviteFriend(u, from) {
  if (room && room.tipo === "abierta") await leave(true);
  if (!room) await createFriends();
  await window.ElsPanetsCuenta.invita(u, room.code);
  toast("Aviso enviado a " + u + ". Si no le llega, que te añada de amigo: tu usuario es " + from + ".");
  show();
}
async function joinByCode(code, quiet) {
  let err = "";
  try { err = await join(code); } catch (e) { err = "No se pudo conectar. Revisa la conexión."; }
  if (err && !quiet) toast(err);
  return err;
}
window.ElsPanetsLive = {
  // botón «atrás» del móvil: en plena carrera solo cierra la pregunta; en la sala, sale
  back: () => { if (playing()) ov.classList.add("hidden"); else leave(); },
  inRoom: () => !!room, join: joinByCode, inviteFriend,
};
UI.openLive = () => { if (room) show(); };
UI.renderLiveTab = renderTab;

// ¿se ha abierto el juego con un enlace? (?sala=ABCDE)
const linkCode = new URLSearchParams(location.search).get("sala");
if (linkCode) setTimeout(async () => {
  if (EP.settings().nombre) {
    toast("Entrando en la carrera…");
    if (await joinByCode(linkCode) && UI.openRetos) UI.openRetos("directo", linkCode);
  } else if (UI.openRetos) UI.openRetos("directo", linkCode);
}, 2200);
