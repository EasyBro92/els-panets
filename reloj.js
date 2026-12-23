// La hora de verdad (23/12/2026).
// El regalo diario, las misiones, el reto del día, la semana y la Navidad iban con la fecha del móvil,
// y bastaba con cambiarla en Ajustes para cobrar otra vez. Ahora se pregunta la hora a la web del juego.
// - Si el móvil va bien (menos de media hora de diferencia), se usa la suya tal cual.
// - Sin conexión se usa la del móvil, pero nunca una anterior a la última hora de verdad que se vio.
// - Lo que se cobra una vez al día (o a la semana) lleva la cuenta de los días que han pasado de verdad:
//   adelantar el reloj solo adelanta los premios, y después toca esperar los mismos días.
(function () {
  "use strict";
  const KEY = "elsPanetsHora", WEB = "https://easybro92.github.io/els-panets/";
  const SIN_RED = 7; // días seguidos que se puede cobrar sin conexión
  let d = 0, marca = 0, visto = false, base = 0, perf0 = 0, busy = null, ultima = -1e9;
  try { const g = JSON.parse(localStorage.getItem(KEY) || "null"); if (g) { d = Number(g.d) || 0; marca = Number(g.m) || 0; } } catch (e) {}
  const guarda = () => { try { localStorage.setItem(KEY, JSON.stringify({ d, m: marca })); } catch (e) {} };
  // el contador interno del aparato no se puede cambiar desde Ajustes
  const interno = () => base + performance.now() - perf0;

  function ahora() {
    const a = Date.now() + d;
    if (!visto) return Math.max(a, marca);
    const b = interno();
    return a < b - 60000 ? b : a; // le han atrasado el reloj con el juego abierto
  }
  // ¿se sabe seguro? (con el móvil dormido el contador se para: hay que volver a preguntar)
  function fiable() {
    if (!visto) return false;
    const dif = Date.now() + d - interno(), ok = dif < 5 * 60000;
    if (!ok) mira();
    return ok;
  }
  function pon(t) {
    const antes = visto ? new Date(ahora()).toDateString() : "", dif = t - Date.now();
    d = Math.abs(dif) < 30 * 60000 ? 0 : dif;
    base = Date.now() + d; perf0 = performance.now(); marca = base; visto = true;
    guarda();
    if (new Date(base).toDateString() !== antes) window.dispatchEvent(new Event("elsPanetsHora"));
  }
  function mira() {
    if (busy) return busy;
    if (performance.now() - ultima < 20000) return Promise.resolve(fiableYa());
    ultima = performance.now();
    busy = (async () => {
      const corte = new AbortController(), reloj = setTimeout(() => corte.abort(), 9000);
      try {
        const sitio = location.hostname === "els.panets" ? WEB : location.href.replace(/[?#].*$/, "").replace(/[^/]*$/, "");
        const r = await fetch(sitio + "manifest.json?h=" + Date.now().toString(36), { method: "HEAD", cache: "no-store", credentials: "omit", signal: corte.signal });
        // desde la app no se puede leer «Date», pero sí «Expires», que va hasta 10 minutos por delante
        const f = Date.parse(r.headers.get("date") || ""), x = Date.parse(r.headers.get("expires") || ""), t = f || (x ? x - 300000 : 0);
        if (r.ok && t > 1798000000000) { pon(t); return true; }
      } catch (e) {} finally { clearTimeout(reloj); busy = null; }
      return false;
    })();
    return busy;
  }
  const fiableYa = () => visto && Date.now() + d - interno() < 5 * 60000;

  // ---------- días y semanas, en la hora local ----------
  const hoy = () => new Date(ahora());
  const diaDe = (f) => Math.floor(Date.UTC(f.getFullYear(), f.getMonth(), f.getDate()) / 864e5);
  const dia = () => diaDe(hoy());
  const semana = () => Math.floor((dia() + 3) / 7); // de lunes a domingo (el día 0 fue jueves)

  // ---------- cobros por día o por semana ----------
  // f = { a: día en que empieza la cuenta, c: cobrados desde entonces, u: último día cobrado, s: seguidos sin conexión }
  function repasa(f, n) {
    if (!f || typeof f !== "object" || !(f.a >= 0)) return null;
    return fiable() && f.a > n ? { a: n, c: 1, u: n, s: 0 } : f; // se empezó con el reloj del móvil adelantado
  }
  function puede(f, n) {
    if (!f) return true;
    if (fiable()) return f.c < n - f.a + 1;
    return n > f.u && (f.s || 0) < SIN_RED;
  }
  const cobra = (f, n) => (!f || fiable() ? { a: n, c: 1, u: n, s: 0 } : { a: f.a, c: f.c + 1, u: n, s: (f.s || 0) + 1 });
  // lo que ya había antes de llevar la cuenta: solo se sabía el último día cobrado
  const deAntes = (n) => (n >= 0 ? { a: n, c: 1, u: n, s: 0 } : null);
  const sinRed = (f, n) => !!f && !fiable() && n > f.u && (f.s || 0) >= SIN_RED; // hay que conectarse

  mira();
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") { ultima = -1e9; mira(); } });
  window.addEventListener("online", () => { ultima = -1e9; mira(); });
  setInterval(() => { if (fiableYa()) { marca = ahora(); guarda(); } else if (document.visibilityState === "visible") mira(); }, 60000);

  window.ElsPanetsReloj = { ahora, hoy, dia, diaDe, semana, fiable, mira, repasa, puede, cobra, deAntes, sinRed };
})();
