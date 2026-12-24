// Ventana de la historia de Els Panets: «La gran fiesta» (17/11/2026; rehecha el 24/12/2026).
// 5 capítulos de 8 niveles, con sus estrellas y el vecino al que se ayuda en cada uno.
// El cuento se ve en escenas dibujadas (cuento.js): salen solas al empezar y al acabar cada
// capítulo, y desde aquí se pueden volver a ver.
(function () {
  "use strict";
  const EP = window.ElsPanets, UI = window.ElsPanetsUI;
  if (!EP || !EP.WORLDS || !UI) return;
  const $ = (id) => document.getElementById(id);
  const esc = (t) => String(t == null ? "" : t).replace(/[<>&"']/g, "");
  const ov = $("storyOverlay"), tabs = $("storyTabs"), body = $("storyBody");
  const W = EP.WORLDS, N = EP.LEVELS_PER_WORLD;
  let world = 0, pick = -1;
  const stars = (n) => "★".repeat(n) + "☆".repeat(3 - n);
  const worldOpen = (w) => w === 0 || EP.worldDone(w - 1);

  function render() {
    tabs.innerHTML = W.map((x, w) => `<button type="button" data-w="${w}" class="${w === world ? "on" : ""}${worldOpen(w) ? "" : " off"}">${worldOpen(w) ? w + 1 : "🔒"}</button>`).join("");
    const Wd = W[world], open = worldOpen(world), V = EP.vecino(Wd.quien), hecho = EP.worldDone(world);
    let h = `<div class="stWorld${open ? "" : " off"}"><canvas id="stFriend" width="160" height="166"></canvas><div><small>Capítulo ${world + 1}</small><b>${esc(Wd.name)}</b>
      <p>${esc(open ? (hecho ? Wd.end : Wd.intro) : "Acaba el capítulo " + world + " para abrir este.")}</p>${open ? '<button type="button" id="stCuento" class="ghostBtn stCuento">▶ Ver el cuento</button>' : ""}</div></div>`;
    if (open) {
      h += '<div class="stLevels">';
      for (let n = 0; n < N; n++) {
        const lo = EP.levelOpen(world, n), st = EP.levelStars(world, n), boss = n === N - 1;
        h += `<button type="button" class="stLv${lo ? "" : " off"}${pick === n ? " on" : ""}${boss ? " boss" : ""}" data-n="${n}" ${lo ? "" : "disabled"} aria-label="Nivel ${n + 1}">
          <b>${boss ? "🐦" : n + 1}</b><small>${lo ? stars(st) : "🔒"}</small></button>`;
      }
      h += "</div>";
      if (pick >= 0) {
        const I = EP.levelInfo(world, pick), st = EP.levelStars(world, pick);
        h += `<div class="stPick"><b>${pick + 1}. ${esc(I.name)}</b><ul>${I.goals.map((g, i) => { const ok = EP.levelMarked(world, pick) ? EP.levelDid(world, pick, i + 1) : i < st; return `<li class="${ok ? "ok" : ""}">${ok ? "★" : "☆"} ${esc(g)}</li>`; }).join("")}</ul>
          <button type="button" id="stPlay" class="bigBtn">¡Jugar!</button></div>`;
      } else h += '<p class="stHint">Elige un nivel. Cada uno tiene 3 estrellas: llegar, comer y un reto.</p>';
    }
    body.innerHTML = h;
    $("stTotal").textContent = "★ " + EP.totalStars() + " de " + W.length * N * 3;
    const cv = $("stFriend");
    if (cv && V) EP.drawLookTo(cv, V.look);
  }
  tabs.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-w]");
    if (!b) return;
    world = Number(b.dataset.w); elige(); EP.sfx("click"); render();
  });
  body.addEventListener("click", (e) => {
    if (e.target.closest("#stPlay")) {
      if (EP.startLevel(world, pick)) { ov.classList.add("hidden"); EP.sfx("click"); }
      return;
    }
    if (e.target.closest("#stCuento")) {
      const w = world, ids = ["c" + w + "a"];
      if (w === 0) ids.unshift("intro");
      if (EP.worldDone(w)) ids.push("c" + w + "b");
      ov.classList.add("hidden"); EP.sfx("click");
      if (!EP.verCuento(ids, () => open(w))) open(w);
      return;
    }
    const b = e.target.closest("button[data-n]");
    if (b && !b.disabled) { pick = Number(b.dataset.n); EP.sfx("click"); render(); }
  });
  $("storyClose").addEventListener("click", () => ov.classList.add("hidden"));

  // el nivel que toca: el último abierto del capítulo
  function elige() { pick = -1; for (let n = 0; n < N; n++) if (EP.levelOpen(world, n)) pick = n; }
  function open(w) {
    if (w != null) world = w;
    else { world = 0; for (let i = 0; i < W.length; i++) if (worldOpen(i)) world = i; }
    elige();
    render();
    ov.classList.remove("hidden");
  }
  UI.openStory = open;
})();
