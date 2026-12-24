// Els Panets: los amigos vuelan por Caracas comiendo empanadillas venezolanas
// (nació como variante de MR Taco President). Rehecho entero el 31/10/2026:
// dibujo a la resolución real de la pantalla, escenario por capas, columnas
// coloniales, personaje nuevo, menús nuevos, «prepárate», medallas, música.
(function () {
  "use strict";

  // Listas fijas de números que usan los dibujos: se crean una vez, no en cada cuadro (16/11/2026).
  const NUMS_1 = [-1, 1];
  const NUMS_2 = [14, 26, 40, 52];
  const NUMS_3 = [12, 25, 41, 54];
  const NUMS_4 = [0, 1];
  const NUMS_5 = [[-6, -1], [-6, 1], [0, 0], [6, -1], [6, 1]];
  const NUMS_6 = [[-8, -3, 1.6], [-3, -9, 1.2], [4, -5, 1.5], [9, -1, 1.1], [-11, 3, 1.1], [2, 1, 1.3], [7, -10, 1]];
  const NUMS_9 = [[-7, -1, 2.4], [3, -3, 2], [6, 4, 2.6], [-3, 5, 1.8], [10, 0, 1.6]];
  const NUMS_10 = [[-5, 2], [1, 0], [5, -1], [-1, 6]];
  const NUMS_11 = [[-8, -4], [5, -2], [9, -5], [-2, -1]];
  const NUMS_12 = [[-5, -4], [2, -6], [6, -1], [-2, 1]];
  const NUMS_13 = [[-8, 7, 2.5], [3, 3, 3], [10, 8, 2], [-1, 9.5, 1.6], [9, -1, 1.5]];
  const NUMS_14 = [-3, 3];
  const NUMS_15 = [[-4, -5], [5, -4], [0, 4]];
  const NUMS_16 = [-5, 3];
  const NUMS_17 = [-2, 1.5];
  const NUMS_18 = [0, 4.5];
  const NUMS_19 = [[-8, 3], [-6, 4.2], [-9, 5], [-5.5, 2.5], [6.5, 3], [8.5, 4.2], [6, 5], [9.5, 2.8], [0.5, 3.5], [2.5, 3]];
  const NUMS_20 = [-1.5, 4.5];
  const NUMS_21 = [[-5, -0.25], [3, 0.15]];
  const NUMS_22 = [[6, 1], [11, 1.5], [9, 5], [13, -0.5]];
  const NUMS_23 = [-13, -7, -1];
  const NUMS_24 = [0.35, 0.6, 0.8];
  const NUMS_25 = [-7, -1, 5];

  // ---------- Pantalla ----------
  // Ancho lógico fijo (400) y alto según la forma de la pantalla, para llenar
  // el móvil sin bandas. Se dibuja a los píxeles reales: nada borroso.
  const LW = 400;
  let LH = 700;
  const GROUND_H = 96;
  const canvas = document.getElementById("game");
  const mainCtx = canvas.getContext("2d");
  let ctx = mainCtx; // se cambia un momento para pintar la zona nueva aparte
  const FONT = "'Lilita One', 'Arial Black', 'Segoe UI', sans-serif";
  // 24/12/2026: la letra gorda es para títulos y números grandes; las frases pequeñas van con Nunito, que se lee mucho mejor
  const LETRA = "'Nunito', 'Segoe UI', system-ui, sans-serif";

  // Las ayudas de prueba (?puntos, ?comidas, ?hora, ?hoja, ?prueba) solo valen en el ordenador.
  const LOCAL = location.hostname === "localhost" || location.hostname === "127.0.0.1";
  const QS = new URLSearchParams(LOCAL ? location.search : "");

  // ---------- Guardado (con red de seguridad) ----------
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } },
    set(k, v) { if (sim || quieto) return; try { localStorage.setItem(k, String(v)); } catch (e) {} },
    del(k) { if (quieto) return; try { localStorage.removeItem(k); } catch (e) {} },
  };
  let quieto = false; // ya no se guarda nada: manda otra pestaña, o la cuenta va a recargar el juego
  const RELOJ = window.ElsPanetsReloj;
  let sim = false; // medición de la dificultad: sin sonido ni guardado
  let rep = null;  // el vuelo que se está repitiendo para comprobarlo (ver «La prueba de cada vuelo»)
  // Avisos de lo que pasa en la partida (17/11/2026): los escucha progreso.js
  // (misiones, logros, estadísticas y álbum). En la medición no se avisa de nada.
  const listeners = {};
  function emit(ev, data) {
    if (sim || quieto) return;
    const l = listeners[ev];
    if (l) for (const f of l) { try { f(data); } catch (e) {} }
  }
  // 16/11/2026: las claves antiguas (tacoSuitFlap…, compartidas con MR Taco President)
  // se copian una vez a las propias (elsPanets…). Las antiguas se dejan como estaban.
  if (store.get("elsPanetsMigrado", null) === null) {
    for (const k of ["Music", "Best", "PlayerName", "RecordHolder", "Skin", "PlayerId"]) {
      const old = store.get("tacoSuitFlap" + k, null);
      if (old !== null && store.get("elsPanets" + k, null) === null) store.set("elsPanets" + k, old);
    }
    store.set("elsPanetsMigrado", "1");
  }
  const BEST_KEY = "elsPanetsBest";
  const NAME_KEY = "elsPanetsPlayerName";
  const HOLDER_KEY = "elsPanetsRecordHolder";
  const SKIN_KEY = "elsPanetsSkin";
  // Ajustes (16/11/2026)
  const MUSIC_KEY = "elsPanetsMusica", SFX_KEY = "elsPanetsEfectos", VIBRA_KEY = "elsPanetsVibracion";
  const FLASH_KEY = "elsPanetsDestellos", QUALITY_KEY = "elsPanetsCalidad", TUTORIAL_KEY = "elsPanetsTutorial";
  let lowQ = store.get(QUALITY_KEY, "alta") === "baja";       // calidad baja: menos resolución y sin adornos
  let softFlash = store.get(FLASH_KEY, "1") !== "0";          // «Reducir destellos», activado de serie

  // 23/12/2026: en un iPhone instalado, lo de arriba baja para no quedar debajo de la hora y la isla
  let topPad = 0;
  const padProbe = document.createElement("div");
  padProbe.style.cssText = "position:fixed;top:0;left:0;width:0;height:0;visibility:hidden;padding-top:env(safe-area-inset-top)";
  document.body.appendChild(padProbe);
  const lowered = (draw) => { if (!topPad) { draw(); return; } ctx.save(); ctx.translate(0, topPad); draw(); ctx.restore(); };
  function resize() {
    const vw = window.innerWidth || LW, vh = window.innerHeight || 700;
    // hasta 1000 de alto: los móviles 20:9 y más largos se llenan sin bandas a los lados
    const raw = (LW * vh) / vw, fill = raw >= 640 && raw <= 1000;
    let cssW, cssH;
    if (fill) {
      // 05/12/2026: el lienzo ocupa la pantalla entera; antes el redondeo lo dejaba 1 px más
      // corto y se veía una raya del fondo justo abajo del todo
      canvas.style.width = "100%";
      canvas.style.height = "100%";
      const r = canvas.getBoundingClientRect();
      cssW = r.width || vw; cssH = r.height || vh;
    } else {
      LH = Math.round(Math.max(640, Math.min(1000, raw)));
      const scale = Math.min(vw / LW, vh / LH);
      cssW = Math.floor(LW * scale); cssH = Math.floor(LH * scale);
      canvas.style.width = cssW + "px";
      canvas.style.height = cssH + "px";
    }
    let dpr = window.devicePixelRatio || 1;
    if (lowQ) dpr = Math.min(dpr, 1.5);
    const maxPx = lowQ ? 700000 : 2600000; // tope de puntos del lienzo
    if (cssW * cssH * dpr * dpr > maxPx) dpr = Math.sqrt(maxPx / (cssW * cssH));
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    const k = canvas.width / LW;
    // el alto del juego sale del lienzo real, para que se pinte hasta la última fila de puntos
    if (fill) LH = Math.max(640, Math.min(1000, Math.ceil(canvas.height / k - 0.01)));
    ctx.setTransform(k, 0, 0, k, 0, 0);
    topPad = Math.max(0, Math.min(70, (parseFloat(getComputedStyle(padProbe).paddingTop) || 0) * LW / Math.max(1, cssW) - 6));
    offCv.width = canvas.width; offCv.height = canvas.height;
    offCtx.setTransform(k, 0, 0, k, 0, 0);
  }
  const offCv = document.createElement("canvas"), offCtx = offCv.getContext("2d");
  window.addEventListener("resize", resize);
  window.addEventListener("orientationchange", () => setTimeout(resize, 100));
  resize();
  setTimeout(resize, 300);

  const groundTop = () => LH - GROUND_H;

  let best = Number(store.get(BEST_KEY, 0)) || 0;
  let recordHolder = store.get(HOLDER_KEY, null);
  // quien ya había jugado no necesita el tutorial
  if (best > 0 && store.get(TUTORIAL_KEY, null) === null) store.set(TUTORIAL_KEY, "1");

  // ---------- Sonido (todo sintetizado, sin archivos) ----------
  let actx = null, master = null, sfx = null, musicBus = null, noiseBuf = null;
  // música y efectos por separado (antes iban juntos: se respeta lo que hubiera)
  const oldSound = store.get("elsPanetsMusic", "1");
  let musicOn = store.get(MUSIC_KEY, oldSound) !== "0", sfxOn = store.get(SFX_KEY, oldSound) !== "0";
  let vibraOn = store.get(VIBRA_KEY, "1") !== "0";
  // 24/11/2026: volumen de 0 a 100 para música y efectos, ahorro de batería y fondo tranquilo
  const VOLM_KEY = "elsPanetsVolMusica", VOLS_KEY = "elsPanetsVolEfectos", SAVE_KEY = "elsPanetsAhorro", CALM_KEY = "elsPanetsCalma";
  const volOf = (k) => { const v = Number(store.get(k, 100)); return isNaN(v) ? 1 : Math.max(0, Math.min(1, v / 100)); };
  let musicVol = volOf(VOLM_KEY), sfxVol = volOf(VOLS_KEY);
  let saveOn = store.get(SAVE_KEY, "0") === "1";  // unas 30 imágenes por segundo
  let calmOn = store.get(CALM_KEY, "0") === "1";  // sin gente, coches ni pájaros por el fondo
  const MUSIC_LEVEL = 0.34;                       // para que la música quede suave por debajo de los efectos
  // el oído nota el volumen al cuadrado: así la barra se siente pareja
  const musicGain = () => (musicOn ? MUSIC_LEVEL * musicVol * musicVol : 0), sfxGain = () => (sfxOn ? 0.8 * sfxVol * sfxVol : 0);

  function audio() {
    if (!actx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      actx = new AC();
      master = actx.createGain();
      master.gain.value = 1;
      master.connect(actx.destination);
      sfx = actx.createGain();
      sfx.gain.value = sfxGain();
      sfx.connect(master);
      musicBus = actx.createGain();
      musicBus.gain.value = musicGain();
      musicBus.connect(master);
      noiseBuf = actx.createBuffer(1, actx.sampleRate, actx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (actx.state === "suspended") actx.resume();
    return actx;
  }

  function tone(freq, dur, type, vol, glide, delay, dest) {
    if (!sfxOn || sim) return;
    const ac = audio();
    if (!ac) return;
    const t = ac.currentTime + (delay || 0);
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type || "sine";
    o.frequency.setValueAtTime(freq, t);
    if (glide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + glide), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(dest || sfx);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  function noise(dur, vol, filter, freq, freqEnd, delay) {
    if (!sfxOn || sim) return;
    const ac = audio();
    if (!ac) return;
    const t = ac.currentTime + (delay || 0);
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noiseBuf;
    f.type = filter;
    f.frequency.setValueAtTime(freq, t);
    if (freqEnd) f.frequency.exponentialRampToValueAtTime(freqEnd, t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(sfx);
    s.start(t, Math.random() * 0.5);
    s.stop(t + dur + 0.02);
  }

  // Efectos con los instrumentos de la música y en su mismo tono (23/12/2026): así nada desafina.
  // notas: [cuándo, grado de la escala, volumen]. Si el instrumento aún no está listo, suena la onda sencilla.
  function chime(ins, notes, vol) {
    if (!sfxOn || sim || !audio()) return;
    for (const [d, g, v] of notes) if (!(MUSICA && MUSICA.toca(ins, g, vol * (v || 1), d, sfx))) tone(MUSICA ? MUSICA.hz(g) : 523, 0.16, "sine", vol * 0.4 * (v || 1), 0, d);
  }
  const CLIMB = [8, 9, 10, 12, 13, 15, 16, 17, 19, 20, 22, 23, 24];
  const snd = {
    flap() { noise(0.13, 0.26, "bandpass", 640 + Math.random() * 120, 1800); },
    eat() {
      noise(0.05, 0.26, "highpass", 2500);
      noise(0.05, 0.2, "highpass", 3000, 0, 0.06);
      chime("marimba", [[0.02, 8], [0.09, 12, 0.9]], 0.27);
    },
    point(k) { chime("celesta", [[0, CLIMB[Math.min(k || 0, CLIMB.length - 1)]]], 0.13); },
    hit() { tone(170, 0.24, "triangle", 0.3, -100); noise(0.22, 0.45, "lowpass", 900, 200); },
    fall() { tone(880, 0.55, "sine", 0.07, -560, 0.12); },
    click() { if (!sfxOn || sim) return; if (!(audio() && MUSICA && MUSICA.golpe("madera", 0.15, 0, sfx))) tone(660, 0.05, "triangle", 0.12); },
    record() { chime("celesta", [[0, 5], [0.12, 6], [0.24, 8], [0.42, 10], [0.54, 12], [0.7, 15, 1.2]], 0.14); chime("marimba", [[0.24, 1], [0.7, 1], [0.7, 5]], 0.12); },
    medal() { chime("celesta", [[0, 12], [0.07, 13], [0.14, 15]], 0.09); },
    tick(n) { chime("marimba", [[0, n > 0 ? 5 : 8]], 0.2); },
    // la gaviota: dos graznidos suaves
    grazna() { for (const d of [0, 0.19]) { tone(1180, 0.15, "triangle", 0.12, -470, d); noise(0.1, 0.1, "bandpass", 1900, 900, d); } },
    // cámara: clic del obturador y el chasquido del espejo
    shutter() {
      noise(0.03, 0.7, "highpass", 3500);
      tone(2600, 0.03, "square", 0.05, 0, 0.01);
      noise(0.05, 0.5, "bandpass", 1600, 0, 0.08);
    },
    // mosto: la pajita y unos glu-glu
    mosto() {
      noise(0.09, 0.22, "bandpass", 900, 700);
      [0.13, 0.22, 0.31].forEach((d, i) => tone(300 - i * 40, 0.08, "sine", 0.18, -90, d));
    },
    // horchata: un sorbo y tres notas alegres
    horchata() {
      noise(0.09, 0.22, "bandpass", 900, 700);
      [659, 880, 1175].forEach((f, i) => tone(f, 0.12, "triangle", 0.15, 0, 0.09 + i * 0.07));
    },
    // poder cogido: subida rápida de notas
    power() { chime("vibra", [[0, 5], [0.05, 8], [0.1, 10], [0.15, 12]], 0.13); },
    // el escudo se rompe y te salva
    shieldPop() { noise(0.18, 0.35, "bandpass", 2200, 600); chime("celesta", [[0.02, 12], [0.09, 15]], 0.12); },
    // lugar nuevo: las tres notas de la casa, «Els-pa-NETS», y arriba
    place() { chime("vibra", [[0, 5], [0.14, 6], [0.28, 8, 1.2]], 0.16); chime("celesta", [[0.46, 10], [0.58, 12]], 0.1); },
    // 05/12/2026: el gato maúlla al salir y bufa al chocar
    miau() {
      tone(560, 0.1, "triangle", 0.12, 280);
      tone(840, 0.34, "triangle", 0.12, -400, 0.09);
      tone(1680, 0.3, "sine", 0.025, -800, 0.09);
    },
    bufido() { noise(0.45, 0.28, "highpass", 2400, 4400, 0.12); },
  };

  function setMusic(on) {
    musicOn = on;
    store.set(MUSIC_KEY, on ? "1" : "0");
    if (MUSICA) MUSICA.activa(on);
    if (musicBus) musicBus.gain.setTargetAtTime(musicGain(), actx.currentTime, 0.04);
  }
  function setMusicVol(v) {
    musicVol = Math.max(0, Math.min(1, v));
    store.set(VOLM_KEY, Math.round(musicVol * 100));
    if (musicVol <= 0) { if (musicOn) setMusic(false); return; }
    if (!musicOn) { setMusic(true); startMusic(); }
    else if (musicBus) musicBus.gain.setTargetAtTime(musicGain(), actx.currentTime, 0.04);
  }
  function setSfxVol(v) {
    sfxVol = Math.max(0, Math.min(1, v));
    store.set(VOLS_KEY, Math.round(sfxVol * 100));
    if (sfxVol <= 0) { if (sfxOn) setSfx(false); return; }
    if (!sfxOn) setSfx(true);
    else if (sfx) sfx.gain.setTargetAtTime(sfxGain(), actx.currentTime, 0.04);
  }
  function setSfx(on) {
    sfxOn = on;
    store.set(SFX_KEY, on ? "1" : "0");
    if (sfx) sfx.gain.setTargetAtTime(sfxGain(), actx.currentTime, 0.04);
  }

  // ---------- Música (musica.js, 23/12/2026) ----------
  // Un tema propio que en cada pantalla y en cada país suena con sus instrumentos. Aquí solo se
  // dice dónde está el jugador; la música cambia sola al acabar el compás, sin cortes.
  const MUSICA = window.ElsPanetsMusica || null;
  const STORY_SCENE = ["ve", "do", "montana", "pueblo", "es"];
  let musicStarted = false;
  let countTick = -1;
  const shopEl = document.getElementById("boxOverlay");
  function sceneNow() {
    if (shopEl && !shopEl.classList.contains("hidden")) return "tienda";
    if (state === STATE.OVER || state === STATE.NAME) return raceOn() || (levelResult && levelResult.win) ? (xmas ? "navidad" : "inicio") : "fin";
    if (state === STATE.START) return xmas ? "navidad" : "inicio";
    if (escena) return cuento.musica() || STORY_SCENE[placeTo] || "ve";
    if (level && level.boss) return "gaviota";
    return worldOn() ? MUNDO.ROUTE[placeTo].id : STORY_SCENE[placeTo] || "ve";
  }
  function musicTick() {
    if (!actx || !MUSICA) return;
    const id = sceneNow(), quiet = state === STATE.PAUSE || state === STATE.SEGUIR || state === STATE.COUNT;
    MUSICA.escena(id);
    MUSICA.sordina(quiet ? 0.5 : 1);
    MUSICA.carrera(raceOn() && state !== STATE.OVER);
    // cuanto más lejos, más instrumentos: sube un poco dentro de cada país y con los puntos
    MUSICA.fuerza(raceOn() ? 0.45 + 0.5 * clamp(raceTime() / RACE_SECS, 0, 1) : state === STATE.PLAY || state === STATE.DYING ? 0.3 + 0.35 * legK() + 0.35 * Math.min(1, score / 250) : state === STATE.READY || state === STATE.TUTO ? 0.2 : 0.75);
    // los sonidos del país siguiente se van preparando con tiempo
    if (raceOn() && worldOn()) MUSICA.preparar(MUNDO.ROUTE[racePlace(race.leg + 1)].id);
    else if (state === STATE.PLAY && worldOn() && legK() > 0.5) MUSICA.preparar(MUNDO.ROUTE[(placeTo + 1) % MUNDO.ROUTE.length].id);
  }
  function startMusic() {
    if (musicStarted || !audio() || !MUSICA) return;
    musicStarted = true;
    MUSICA.activa(musicOn);
    MUSICA.escena(sceneNow());
    MUSICA.arranca(actx, musicBus, lowQ);
    setInterval(musicTick, 120);
  }

  function vibrate(p) { if (!vibraOn || sim) return; try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} }

  // ---------- Utilidades de color y azar ----------
  function hexToRgb(hex) { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function rgbToHex(r, g, b) {
    const c = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0");
    return "#" + c(r) + c(g) + c(b);
  }
  function lighten(hex, a) { const [r, g, b] = hexToRgb(hex); return rgbToHex(r + (255 - r) * a, g + (255 - g) * a, b + (255 - b) * a); }
  function darken(hex, a) { const [r, g, b] = hexToRgb(hex); return rgbToHex(r * (1 - a), g * (1 - a), b * (1 - a)); }
  // Mezcla un color con el azul de la noche
  function nightTint(hex, n) {
    const [r, g, b] = hexToRgb(hex);
    return rgbToHex(r + (28 - r) * n * 0.62, g + (34 - g) * n * 0.62, b + (78 - b) * n * 0.55);
  }
  const rgb = (a, alpha) => alpha === undefined ? `rgb(${a[0]},${a[1]},${a[2]})` : `rgba(${a[0]},${a[1]},${a[2]},${alpha})`;
  const lerp = (a, b, f) => a + (b - a) * f;
  const lerpArr = (a, b, f) => a.map((v, i) => Math.round(v + (b[i] - v) * f));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const easeOut = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
  function seeded(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function roundRect(x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  const fontMemo = {};
  const fontOf = (size) => fontMemo[size] || (fontMemo[size] = size < 19 ? "800 " + size + "px " + LETRA : size + "px " + FONT);
  function text(t, x, y, size, fill, stroke, sw, align) {
    ctx.font = fontOf(size);
    ctx.textAlign = align || "center";
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = sw || 4; ctx.strokeText(t, x, y); }
    ctx.fillStyle = fill;
    ctx.fillText(t, x, y);
  }

  // ---------- Trajes (mismo personaje, distinta ropa) ----------
  const SKINS = [
    { name: "Traje azul", type: "suit", suit: "#27407a", tie: "#d63a32", unlock: 0 },
    { name: "Golf", type: "golf", suit: "#f4f4f2", tie: "#d63a32", cap: "#d63a32", unlock: 10 },
    { name: "Esmoquin", type: "tuxedo", suit: "#1b1d24", tie: "#1b1d24", unlock: 25 },
    { name: "Traje blanco", type: "suit", suit: "#f1eee2", tie: "#d63a32", unlock: 50 },
  ];
  let skinIndex = Number(store.get(SKIN_KEY, 0)) || 0;
  const skinUnlocked = (i) => best >= SKINS[i].unlock;
  const currentSkin = () => (skinUnlocked(skinIndex) ? SKINS[skinIndex] : SKINS[0]);

  // ---------- Personajes desbloqueables (31/10/2026, sacados de su foto) ----------
  // El de salida es un tipo gris y sin nombre (31/10: sustituye al presidente); los demás se dibujan con el
  // mismo estilo y se desbloquean por la mejor puntuación.
  const CHARACTERS = [
    { id: "gris", name: "", unlock: 0, kind: "human",
      skin: "#c4c4c4", skinD: "#a6a6a6", hair: "#6f6f6f", hairD: "#555555", hairStyle: "swept", part: 0,
      face: { rx: 11.5, ry: 14.5, chin: 0.55 }, eye: "#7c7c7c", nose: 5.2, smile: "neutral",
      brow: { color: "#5e5e5e", w: 1.8, y: 4.2, arch: 0.3 },
      top: "plain", topColor: "#8e8e8e", legs: "#707070", shoes: "#5c5c5c", shoeSole: "#4a4a4a" },
    // 24/12/2026: ya no hay personajes con nombre: todos empiezan con el gris y se crean el suyo (con los
    // objetos, peinados y ropa que tenían aquellos). De los de antes queda lo justo para poder repetir
    // sus vuelos guardados (si no, sus récords desaparecerían del ranking); no se pueden elegir.
    { id: "blanco", special: "camara" }, { id: "deportista", special: "tequila" }, { id: "nuria", special: "patomaquet" },
    { id: "maria", special: "crema" }, { id: "polo", special: "vino" }, { id: "chaqueta", special: "mangu" },
    { id: "perro", kind: "dog" }, { id: "maykel", special: "novia", specialEvery: 5 }, { id: "pamela", special: "biberon" },
  ];
  for (const c of CHARACTERS) if (c.id !== "gris") { c.viejo = true; c.name = ""; c.unlock = 0; c.kind = c.kind || "human"; c.outfits = []; }

  // special: el objeto que sale cada 15 bocados y vale +5 (lo elige cada uno en «Crea tu personaje»)
  const HAT = (type, color) => ({ type, color });
  CHARACTERS[0].outfits = [{ name: "Gris", look: {} }];

  // ---------- Los famosos de la zona Premium (23/11/2026, famosos.js) ----------
  // Van antes de «tu personaje», que siempre es el último.
  // No dan ninguna ventaja al jugar: así el ranking sigue siendo justo cuando sean de pago.
  const FAMOSOS = (window.ElsPanetsFamosos && window.ElsPanetsFamosos.list) || [];
  for (const f of FAMOSOS) CHARACTERS.push(f);

  // ---------- Tu propio personaje (03/11/2026) ----------
  // Lo crea cada jugador y se guarda en su móvil al momento. No sale del móvil.
  const CUSTOM_BASE = { id: "propio", name: "", unlock: 0, kind: "human", custom: true,
    skin: "#c4c4c4", skinD: "#a6a6a6", hair: "#6f6f6f", hairD: "#555555", hairStyle: "swept", part: 0,
    face: { rx: 11.4, ry: 14.6, chin: 0.52 }, eye: "#7c7c7c", nose: 5.2, smile: "neutral",
    brow: { color: "#5e5e5e", w: 1.8, y: 4.3, arch: 0.6 },
    top: "tee", topColor: "#9a9a9a", legs: "#707070", shoes: "#5c5c5c", shoeSole: "#4a4a4a",
    outfits: [{ name: "El tuyo", look: {} }] };
  const CUSTOM_KEY = "elsPanetsPropio";
  const customDef = Object.assign({}, CUSTOM_BASE);
  CHARACTERS.push(customDef);
  let customChar = null; // { estado, name, look }
  try { customChar = JSON.parse(store.get(CUSTOM_KEY, "null")); } catch (e) { customChar = null; }
  // libre (aún no lo ha hecho) o aprobado (ya lo tiene guardado)
  function customState() {
    if (!customChar || !customChar.look || customChar.estado === "denegado") return "libre";
    return "aprobado";
  }
  const lookCache = new Map(); // personajes ya vestidos, para no crearlos en cada cuadro
  function applyCustom(data) {
    customChar = data || null;
    lookCache.clear();
    store.set(CUSTOM_KEY, JSON.stringify(customChar));
    for (const k of Object.keys(customDef)) delete customDef[k];
    Object.assign(customDef, CUSTOM_BASE);
    const ok = customState() === "aprobado";
    if (ok) Object.assign(customDef, customChar.look);
    customDef.name = ok ? String(customChar.name || "").toUpperCase() : "";
  }
  applyCustom(customChar);

  const OUTFIT_PTS = [0, 150, 300, 450]; // el triple que antes (03/11/2026)
  const outfitKey = (id) => "elsPanetsRopa_" + id;
  const outfitUnlocked = (i) => best >= OUTFIT_PTS[i];
  const outfitMem = {}; // la ropa elegida de cada uno, leída una sola vez
  function outfitIndex(def) {
    if (!(def.id in outfitMem)) outfitMem[def.id] = Number(store.get(outfitKey(def.id), 0)) || 0;
    const i = outfitMem[def.id];
    return def.outfits && def.outfits[i] && outfitUnlocked(i) ? i : 0;
  }
  // el personaje con su ropa puesta (la elegida, o la que se diga). No modificar lo que devuelve.
  function dressed(def, i) {
    const idx = i == null ? outfitIndex(def) : i, o = def.outfits && def.outfits[idx];
    if (!o) return def;
    const k = def.id + ":" + idx;
    let d = lookCache.get(k);
    if (!d) { d = Object.assign({}, def, o.look); lookCache.set(k, d); }
    return d;
  }
  // ---------- Hucha, premio diario, caja sorpresa y lo que llevas puesto (12/11/2026) ----------
  // Las empanadillas que comes van a la hucha aunque pierdas. Con la hucha se abren cajas
  // (estelas y gorros para todos los personajes). Cada día hay premio y la racha lo sube.
  const HUCHA_KEY = "elsPanetsHucha", OWN_KEY = "elsPanetsCosas", WEAR_KEY = "elsPanetsPuesto", DAILY_KEY = "elsPanetsDiario", PITY_KEY = "elsPanetsCajas";
  const BOX_COST = 50, PITY_EVERY = 10, DAILY = [10, 15, 20, 25, 30, 40, 50];
  const readJSON = (k) => { try { const v = JSON.parse(store.get(k, "{}")); return v && typeof v === "object" && !Array.isArray(v) ? v : {}; } catch (e) { return {}; } };
  let hucha = Number(store.get(HUCHA_KEY, 0)) || 0;
  let owned = readJSON(OWN_KEY), wear = readJSON(WEAR_KEY);
  // puede quedar en negativo si se gastó lo mismo en dos móviles sin conexión: se va pagando con lo que ganes
  function addHucha(n) { hucha += Math.round(n); store.set(HUCHA_KEY, hucha); }
  const saveOwned = () => store.set(OWN_KEY, JSON.stringify(owned));
  // los famosos que ya tienes; hoy se consiguen con panets y más adelante podrán ser de pago
  const FAM_KEY = "elsPanetsFamosos";
  let famOwned = readJSON(FAM_KEY);
  function buyFamoso(id) {
    const f = FAMOSOS.find((x) => x.id === id);
    if (!f || famOwned[id] || hucha < f.price) return false;
    addHucha(-f.price);
    famOwned[id] = 1;
    store.set(FAM_KEY, JSON.stringify(famOwned));
    lookCache.clear();
    emit("famoso", { id });
    return true;
  }
  function setWear(kind, id) { if (id && !owned[id]) return; wear[kind] = id || null; store.set(WEAR_KEY, JSON.stringify(wear)); }
  const PRIZES = [
    ["e_burbujas", "estela", "Burbujas", 0], ["e_hojas", "estela", "Hojas", 0], ["e_corazones", "estela", "Corazones", 0],
    ["e_notas", "estela", "Notas musicales", 1], ["e_estrellas", "estela", "Estrellas", 1], ["e_copos", "estela", "Copos de nieve", 1], ["e_fuego", "estela", "Fuego", 1],
    ["e_arcoiris", "estela", "Arcoíris", 2], ["e_panets", "estela", "Panets", 2],
    ["g_fiesta", "gorro", "Gorro de fiesta", 0], ["g_flor", "gorro", "Flor", 0], ["g_cocinero", "gorro", "Gorro de cocinero", 0],
    ["g_cascos", "gorro", "Cascos", 1], ["g_orejas", "gorro", "Orejas de gato", 1], ["g_pirata", "gorro", "Sombrero pirata", 1], ["g_chistera", "gorro", "Chistera", 1], ["g_papanoel", "gorro", "Gorro de Papá Noel", 1],
    ["g_vikingo", "gorro", "Casco vikingo", 2], ["g_cuernos", "gorro", "Cuernos", 2], ["g_aureola", "gorro", "Aureola", 2],
    ["g_corona", "gorro", "Corona de la racha", 3, "7 días de racha"],
    ["g_explorador", "gorro", "Salacot de explorador", 3, "Pasaporte completo"],
  ].map(([id, kind, name, rar, hint]) => ({ id, kind, name, rar, hint }));
  const RARITY = [{ name: "Común", color: "#8a9bb0", w: 62 }, { name: "Rara", color: "#3b82f6", w: 30 }, { name: "Épica", color: "#a855f7", w: 8 }, { name: "Exclusiva", color: "#f5a300", w: 0 }];
  const HAT_COLORS = { fiesta: "#9b5de5", flor: "#ff6fa5", cocinero: "#ffffff", cascos: "#e63946", orejas: "#2a2a2e", pirata: "#1e1b1f", chistera: "#1e1b1f",
    papanoel: "#d62828", vikingo: "#9aa0a8", cuernos: "#d62828", aureola: "#ffd23f", corona: "#f5c400", explorador: "#dcc38c" };
  function pickRarity() {
    let r = Math.random() * 100;
    for (let i = 0; i < 3; i++) { if (r < RARITY[i].w) return i; r -= RARITY[i].w; }
    return 0;
  }
  // un premio cualquiera, solo para lo que pasa de largo en la ruleta
  function randomPrize() { const rar = pickRarity(), pool = PRIZES.filter((p) => p.rar === rar); return pool[Math.floor(Math.random() * pool.length)]; }
  // 16/11/2026: la caja no da repetidos hasta completar la colección, y cada 10 cajas
  // sin premio raro o épico, el siguiente lo es seguro. La exclusiva no sale en la caja.
  let pity = Number(store.get(PITY_KEY, 0)) || 0; // cajas abiertas desde el último raro o épico
  const leftOf = (rar) => PRIZES.filter((p) => p.rar === rar && !owned[p.id]);
  const boxComplete = () => !PRIZES.some((p) => p.rar < 3 && !owned[p.id]);
  // cuántas cajas faltan para el premio seguro (0: ya no quedan raros ni épicos)
  const boxSureIn = () => (leftOf(1).length || leftOf(2).length ? Math.max(1, PITY_EVERY - pity) : 0);
  // las probabilidades de verdad de la próxima caja: solo cuenta lo que falta por conseguir
  function boxOdds() {
    const sure = boxSureIn() === 1;
    const rows = [0, 1, 2].map((rar) => { const left = leftOf(rar).length; return { rar, left, w: left && !(sure && rar === 0) ? RARITY[rar].w : 0, pct: 0 }; });
    const tot = rows.reduce((s, r) => s + r.w, 0);
    for (const r of rows) r.pct = tot ? (r.w * 100) / tot : 0;
    return rows;
  }
  function rollBox() {
    if (hucha < BOX_COST || boxComplete()) return null;
    const odds = boxOdds().filter((o) => o.pct > 0);
    let r = Math.random() * 100, rar = odds[0].rar;
    for (const o of odds) { rar = o.rar; if (r < o.pct) break; r -= o.pct; }
    const pool = leftOf(rar), p = pool[Math.floor(Math.random() * pool.length)];
    addHucha(-BOX_COST);
    owned[p.id] = 1; saveOwned(); setWear(p.kind, p.id);
    pity = rar >= 1 ? 0 : pity + 1;
    store.set(PITY_KEY, pity);
    emit("caja", { id: p.id, rar });
    return { id: p.id };
  }
  const dayStr = (d) => d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
  const dayNum = (t) => { const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(t || ""); return m ? Math.floor(Date.UTC(Number(m[1]), m[2] - 1, Number(m[3])) / 864e5) : -1; };
  // 23/12/2026: los días van con la hora de verdad (reloj.js); cambiar la fecha del móvil ya no da otro regalo
  function dailyState() {
    const hoy = RELOJ.dia();
    let s = readJSON(DAILY_KEY), f = s.f || RELOJ.deAntes(dayNum(s.last));
    const g = RELOJ.repasa(f, hoy);
    if (g !== f) { f = g; s = Object.assign({}, s, { f, prot: Math.min(s.prot || 0, RELOJ.ahora()) }); store.set(DAILY_KEY, JSON.stringify(s)); }
    if (!RELOJ.puede(f, hoy)) return { claimed: true, streak: s.streak || 1, idx: ((s.streak || 1) - 1) % 7, sinRed: RELOJ.sinRed(f, hoy), f };
    const van = f ? hoy - f.u : 0;
    // 21/11/2026: protector de racha gratis, una vez cada 7 días, si solo se ha saltado un día
    const saved = van === 2 && (s.streak || 0) > 1 && (!s.prot || RELOJ.ahora() - s.prot >= 7 * 864e5);
    const streak = f && (van <= 1 || saved) ? (s.streak || 0) + 1 : 1;
    return { claimed: false, streak, idx: (streak - 1) % 7, saved, lost: f && streak === 1 && (s.streak || 0) > 1 ? s.streak : 0, f };
  }
  function claimDaily() {
    const st = dailyState();
    if (st.claimed) return null;
    const nav = xmasNow();
    let n = DAILY[st.idx] * (nav ? 2 : 1), item = null; // por Navidad, el doble
    if (st.idx === 6) { if (!owned.g_corona) { owned.g_corona = 1; saveOwned(); setWear("gorro", "g_corona"); item = "g_corona"; } else n += 30; }
    if (xmasBigDay()) n += 100; // Navidad y Reyes: regalo gordo
    addHucha(n);
    // g: lo cobrado cada día, para que la cuenta no lo pague dos veces si se coge en dos móviles
    const old = readJSON(DAILY_KEY), hoy = RELOJ.dia(), g = { [hoy]: n };
    for (const k of Object.keys(old.g || {})) if (hoy - k < 40) g[k] = old.g[k];
    store.set(DAILY_KEY, JSON.stringify({ last: dayStr(RELOJ.hoy()), streak: st.streak, prot: st.saved ? RELOJ.ahora() : old.prot || 0, f: RELOJ.cobra(st.f, RELOJ.dia()), g }));
    if (wear.navAviso) { delete wear.navAviso; store.set(WEAR_KEY, JSON.stringify(wear)); }
    emit("diario", st.streak);
    return { n, item, streak: st.streak, idx: st.idx };
  }
  // el personaje con su ropa y, encima, el gorro de la caja si lleva uno
  function worn(def) {
    if (def.premium) return dressed(def); // los famosos van siempre con su ropa de verdad
    const d = dressed(def), g = wear.gorro && owned[wear.gorro] ? wear.gorro.slice(2) : null;
    if (!g) return d;
    const k = def.id + ":" + outfitIndex(def) + ":" + g;
    let w = lookCache.get(k);
    if (!w) { w = Object.assign({}, d, { hat: HAT(g, HAT_COLORS[g] || "#e63946") }); lookCache.set(k, w); }
    return w;
  }

  // ---------- Navidad (04/12/2026): del 1 de diciembre al 6 de enero ----------
  // Nieve suave, suelo nevado, luces fijas en los pilares, gorro de Papá Noel y regalo diario doble.
  // En el ordenador se puede forzar con ?navidad=1 (o quitar con ?navidad=0).
  const XMAS_Q = QS.get("navidad");
  function xmasNow() {
    if (XMAS_Q != null) return XMAS_Q !== "0";
    const d = RELOJ.hoy(), m = d.getMonth();
    return m === 11 || (m === 0 && d.getDate() <= 6);
  }
  const xmas = xmasNow();
  const xmasBigDay = () => { if (!xmas) return false; const d = RELOJ.hoy(); return (d.getMonth() === 11 && d.getDate() === 25) || (d.getMonth() === 0 && d.getDate() === 6); };
  const xmasSeason = () => { const d = RELOJ.hoy(); return String(d.getMonth() === 11 ? d.getFullYear() : d.getFullYear() - 1); };
  // el gorro de Papá Noel se regala (te lo quedas) y se pone solo una vez por temporada;
  // se puede cambiar cuando quieras. Pasado Reyes vuelve el gorro que llevabas.
  (function xmasHat() {
    if (xmas) {
      if (wear.nav === xmasSeason()) return;
      owned.g_papanoel = 1; saveOwned(); wear.navAviso = 1; // para decírselo en el primer regalo
      wear.navPrev = wear.gorro || null; wear.nav = xmasSeason(); wear.gorro = "g_papanoel";
    } else if (wear.nav) {
      if (wear.gorro === "g_papanoel") wear.gorro = wear.navPrev || null;
      delete wear.nav; delete wear.navPrev;
    } else return;
    store.set(WEAR_KEY, JSON.stringify(wear)); lookCache.clear();
  })();

  // ---------- Pasaporte (05/12/2026) ----------
  // En la vuelta al mundo, cada país al que llegas te pone un sello (se guarda para siempre).
  // Cada sello nuevo da 25 panets; con los quince, 500 panets y el salacot de explorador.
  const PASS_KEY = "elsPanetsPasaporte", STAMP_PANETS = 25, PASS_PANETS = 500;
  let pass = readJSON(PASS_KEY);
  if (!pass.s || typeof pass.s !== "object") pass.s = {};
  let stampBanner = false; // el cartel del país dice «¡Sello nuevo!»
  const passCount = () => (MUNDO ? MUNDO.ROUTE.filter((r) => pass.s[r.id]).length : 0);
  let runStamps = []; // sellos de esta partida, para el final
  function arrive(i) {
    if (sim) return;
    if (!MUNDO || !MUNDO.ROUTE[i]) return;
    const id = MUNDO.ROUTE[i].id;
    if (pass.s[id]) return;
    pass.s[id] = todayKey(); runStamps.push(bonito(MUNDO.ROUTE[i].name));
    pass.nuevos = (pass.nuevos || 0) + 1;
    addHucha(STAMP_PANETS);
    stampBanner = true; placeBanner = 3.2;
    snd.record();
    if (passCount() >= MUNDO.ROUTE.length && !pass.lleno) {
      pass.lleno = 1;
      addHucha(PASS_PANETS);
      owned.g_explorador = 1; saveOwned(); setWear("gorro", "g_explorador"); lookCache.clear();
      floaters.push({ x: LW / 2, y: LH * 0.42, txt: "¡PASAPORTE COMPLETO!", t: 0, size: 26, color: "#ffe066" });
      emit("pasaporte", 1);
    }
    store.set(PASS_KEY, JSON.stringify(pass));
    emit("sello", id);
  }

  const CHAR_KEY = "elsPanetsCharacter";
  let charIndex = Math.max(0, CHARACTERS.findIndex((c) => c.id === store.get(CHAR_KEY, "gris")));
  let viewIndex = charIndex; // el que se está mirando en el inicio
  const charUnlocked = (i) => (CHARACTERS[i].viejo ? false : CHARACTERS[i].premium ? !!famOwned[CHARACTERS[i].id] : CHARACTERS[i].custom ? customState() === "aprobado" : true);
  if (CHARACTERS[charIndex].viejo) charIndex = viewIndex = 0; // tenía elegido uno de los de antes
  const selectedChar = () => rep ? rep.def : (charUnlocked(charIndex) ? CHARACTERS[charIndex] : CHARACTERS[0]);
  // tu personaje solo sale en la fila cuando ya lo has creado; para crearlo está el botón del gris
  const customShown = () => customState() === "aprobado";
  const shownCount = () => CHARACTERS.length - (customShown() ? 0 : 1);
  function viewChar(i) {
    const n = shownCount();
    viewIndex = (i + n) % n;
    if (CHARACTERS[viewIndex].viejo) viewIndex = 0;
    if (charUnlocked(viewIndex)) { charIndex = viewIndex; store.set(CHAR_KEY, CHARACTERS[viewIndex].id); }
  }

  // las flechas del inicio se saltan los famosos que aún no tienes
  function stepChar(dir) {
    const n = shownCount();
    let k = viewIndex;
    for (let t = 0; t < n; t++) { k = (k + dir + n) % n; if (charUnlocked(k)) break; }
    viewChar(k);
  }
  // cuántos puedes elegir: con uno solo, las flechas del inicio sobran
  const cuantos = () => { let n = 0; for (let i = 0; i < CHARACTERS.length; i++) if (charUnlocked(i)) n++; return n; };

  // ---------- Cielo: las horas del día ----------
  // La partida empieza a las 8 de la mañana y cada empanadilla adelanta el reloj
  // 6 minutos (10 empanadillas = 1 hora). El cielo pasa por las horas poco a poco.
  const START_HOUR = 8, MIN_PER_EMPANADA = 6;
  const SKY_HOURS = [
    { h: 0, top: [10, 14, 40], bottom: [34, 36, 78], mount: [24, 32, 58], city: [34, 40, 76], cloud: [70, 78, 120], night: 1 },
    { h: 5, top: [16, 22, 58], bottom: [52, 54, 104], mount: [32, 42, 72], city: [44, 50, 90], cloud: [96, 104, 146], night: 1 },
    { h: 6.5, top: [96, 104, 170], bottom: [250, 178, 150], mount: [100, 100, 128], city: [150, 130, 150], cloud: [255, 210, 200], night: 0.35 },
    { h: 8, top: [110, 180, 228], bottom: [220, 232, 230], mount: [84, 144, 132], city: [150, 180, 200], cloud: [255, 250, 245], night: 0 },
    { h: 12, top: [70, 170, 236], bottom: [190, 234, 246], mount: [80, 152, 128], city: [146, 188, 206], cloud: [255, 255, 255], night: 0 },
    { h: 16.5, top: [92, 176, 226], bottom: [230, 230, 200], mount: [96, 146, 120], city: [166, 180, 190], cloud: [255, 248, 232], night: 0 },
    { h: 19, top: [240, 120, 92], bottom: [255, 206, 140], mount: [142, 94, 112], city: [196, 128, 124], cloud: [255, 226, 206], night: 0.2 },
    { h: 20.5, top: [70, 50, 110], bottom: [200, 110, 120], mount: [62, 52, 86], city: [90, 70, 110], cloud: [160, 120, 160], night: 0.65 },
    { h: 22, top: [16, 22, 58], bottom: [52, 54, 104], mount: [32, 42, 72], city: [44, 50, 90], cloud: [96, 104, 146], night: 1 },
  ];
  const START_SKY = Number(QS.get("hora")) || START_HOUR;
  const hourFor = (n) => START_SKY + (n * MIN_PER_EMPANADA) / 60;
  let skyHour = START_SKY; // la hora que se ve, que va alcanzando a la del reloj sin saltos
  let palMemo = null, palHour = -99;
  function palette(hour) {
    const h = ((hour % 24) + 24) % 24;
    // la misma paleta vale mientras la hora casi no cambie (no se crea una en cada cuadro)
    if (palMemo && Math.abs(h - palHour) < 0.004) return palMemo;
    palHour = h;
    let i = SKY_HOURS.length - 1;
    while (i > 0 && SKY_HOURS[i].h > h) i--;
    const a = SKY_HOURS[i], b = SKY_HOURS[(i + 1) % SKY_HOURS.length];
    const span = ((b.h - a.h) + 24) % 24 || 24;
    const g = smooth(clamp((((h - a.h) + 24) % 24) / span, 0, 1));
    return palMemo = {
      top: lerpArr(a.top, b.top, g), bottom: lerpArr(a.bottom, b.bottom, g),
      mount: lerpArr(a.mount, b.mount, g), city: lerpArr(a.city, b.city, g),
      cloud: lerpArr(a.cloud, b.cloud, g), night: lerp(a.night, b.night, g), hour: h,
    };
  }
  function smooth(t) { return t * t * (3 - 2 * t); }
  function clockText(hour) {
    const m = Math.floor((((hour % 24) + 24) % 24) * 60 + 0.001);
    return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
  }

  // ---------- Escenario (se genera una vez, siempre igual) ----------
  const MOUNT_TILE = 800, CITY_TILE = 640, HOUSE_TILE = 560;
  const rnd = seeded(1811); // año de la independencia de Venezuela

  // El Ávila: sierra suave que se repite sin cortes
  const mountain = [];
  for (let x = 0; x <= MOUNT_TILE; x += 8) {
    const p = (x / MOUNT_TILE) * Math.PI * 2;
    mountain.push(70 + 38 * Math.sin(p) + 22 * Math.sin(2 * p + 1.3) + 9 * Math.sin(5 * p + 0.4) + 4 * Math.sin(11 * p));
  }

  const city = [];
  for (let x = 0; x < CITY_TILE;) {
    const w = 24 + Math.floor(rnd() * 26), h = 40 + Math.floor(rnd() * 90);
    city.push({ x, w, h, lit: Array.from({ length: 40 }, () => rnd() < 0.55) });
    x += w + 3;
  }
  // las dos torres de Parque Central
  city.push({ x: 300, w: 30, h: 178, lit: Array.from({ length: 60 }, () => rnd() < 0.6), tower: true });
  city.push({ x: 338, w: 30, h: 178, lit: Array.from({ length: 60 }, () => rnd() < 0.6), tower: true });

  const HOUSE_COLORS = ["#f6d365", "#f4a259", "#7cc6d6", "#f28f8f", "#8fcf94", "#fbeec1", "#c9a7e8"];
  const houses = [];
  for (let x = 0; x < HOUSE_TILE;) {
    const w = 62 + Math.floor(rnd() * 34), h = 46 + Math.floor(rnd() * 30);
    houses.push({ x, w, h, color: HOUSE_COLORS[Math.floor(rnd() * HOUSE_COLORS.length)], palm: rnd() < 0.45 });
    x += w + (rnd() < 0.4 ? 26 : 2);
  }

  const stars = Array.from({ length: 46 }, () => ({ x: rnd() * LW, y: rnd() * 0.55, r: 0.6 + rnd() * 1.2 }));
  const clouds = Array.from({ length: 5 }, (_, i) => ({ x: i * 110 + rnd() * 60, y: 60 + rnd() * 220, s: 0.7 + rnd() * 0.6, v: 6 + rnd() * 10 }));

  // ---------- Estado de la partida ----------
  // COUNT: la cuenta «3, 2, 1» al volver de la pausa
  const STATE = { START: 0, READY: 1, PLAY: 2, DYING: 3, OVER: 4, NAME: 5, PAUSE: 6, COUNT: 7, SEGUIR: 8, TUTO: 9, CUENTO: 10 };
  // 21/11/2026: al chocar, una vez por partida, se puede seguir pagando con lo comido en ella
  // (como en MAGA Taco: no se toca la hucha). Solo en partidas normales.
  const SEGUIR_COST = 10, SEGUIR_SECS = 5;
  let continued = false;
  // aviso de descanso a la media hora de juego (Ajustes; de serie activado)
  const REST_KEY = "elsPanetsDescanso";
  let restOn = store.get(REST_KEY, "1") !== "0", playSecs = 0;
  const COUNT_STEP = 0.8;
  let state = STATE.START;
  let stateT = 0; // tiempo en el estado actual

  const GRAVITY = 1500, FLAP_V = -430, COL_W = 66, CAP_H = 22, CAP_OUT = 6, SPACING = 236;
  const PLAYER_SCALE = 1.2;
  const player = { x: LW / 2, y: 300, vy: 0, rot: 0, flap: 0, eatT: 0, hitR: 14 };
  // Para probar (solo en el ordenador): ?puntos=30 empieza con 30 puntos; ?hora=19 empieza el día a las 19:00
  const START_SCORE = Number(QS.get("puntos")) || 0;
  let cols = [], particles = [], floaters = [];
  let bites = [];          // empanadillas pequeñas de las filas de tres
  let nextGapY = null;     // la altura del hueco siguiente, decidida con una columna de adelanto
  let sinceLastRow = 0;
  let score = 0, eaten = 0, speed = 150, gap = 178, distToSpawn = 0, lastGapY = 0;
  let scroll = 0;          // distancia recorrida (para el fondo)
  let worldT = 0;          // reloj general
  let scorePop = 0, flashT = 0, newBest = false, medalPlayed = false;
  let pressLockUntil = 0;
  // Para probar (solo en el ordenador): ?comidas=24 empieza con 24 empanadillas (a una del objeto especial)
  const START_EATEN = Number(QS.get("comidas")) || 0;
  const SPECIAL_EVERY = 15;
  // 24/12/2026: para todas las edades, el vino es mosto, el tequila es horchata y la novia, una amiga. Sus
  // claves de dentro no cambian: están en los vuelos y en los personajes que la gente ya tiene guardados.
  const SPECIALS = {
    vino: { label: "¡MOSTO!", colors: ["#7b2a6e", "#b457a0", "#ffd166"] },
    tequila: { label: "¡HORCHATA!", colors: ["#fff3d6", "#e0a552", "#ffffff"] },
    camara: { label: "¡FOTO!", colors: ["#ffffff", "#c7ccd4", "#ffd23f"] },
    novia: { label: "¡AMIGA NUEVA!", colors: ["#ff6fa5", "#ffd1e0", "#ffffff"] },
    // 03/11/2026: los que no tenían objeto
    patomaquet: { label: "¡PA AMB TOMÀQUET!", colors: ["#e85a4a", "#f3dcaa", "#f0d25a"] },
    crema: { label: "¡CREMA CATALANA!", colors: ["#f2c66a", "#d98f2e", "#ffffff"] },
    mangu: { label: "¡MANGÚ!", colors: ["#e9d27a", "#b0397a", "#ffffff"] },
    biberon: { label: "¡BIBERÓN!", colors: ["#5fb0e8", "#ffffff", "#ff8fb1"] },
  };
  const specialEvery = (ch) => ch.specialEvery || SPECIAL_EVERY;

  // ---------- El objeto «Amiga nueva» (02/11/2026) ----------
  // Cada una sale con piel, pelo, cara y ropa al azar; al cogerla vuela con tu personaje
  // hasta que llega la siguiente.
  const pickOf = (a) => a[Math.floor(Math.random() * a.length)];
  const GIRL_SKINS = [["#f6d2b6", "#dfae8e"], ["#eec09c", "#d39d77"], ["#d9a07a", "#bd8058"], ["#b47a52", "#955c38"], ["#8a5a3c", "#6e4228"], ["#f2c8a8", "#d9a482"]];
  const GIRL_HAIRS = [["#2a1c14", "#140c08"], ["#5a3a22", "#3a2414"], ["#a8642e", "#7a4218"], ["#e8c67c", "#c99d55"], ["#c8642e", "#8a3d18"], ["#111111", "#000000"], ["#8a2c4c", "#5a1830"]];
  const GIRL_STYLES = ["longStraight", "longWavy", "ponytail", "bun", "curly"];
  const GIRL_TOPS = ["tee", "tank", "longsleeve", "jacket", "polo"];
  const GIRL_COLORS = ["#ff6fa5", "#e63946", "#ffd166", "#7ec8b0", "#5b7fae", "#9b5de5", "#ffffff", "#1e1b1f", "#f28c28", "#2e8b57"];
  const GIRL_EYES = ["#3f9a5a", "#4a2c18", "#2f6fa8", "#6b6a3e", "#2a1a10"];
  const GIRL_LIPS = ["#cf6f72", "#c9776d", "#b8324a", "#d98a8a", "#a8484e"];
  function randomGirl() {
    const [skin, skinD] = pickOf(GIRL_SKINS), [hair, hairD] = pickOf(GIRL_HAIRS);
    const g = { kind: "human", fem: true, skin, skinD, hair, hairD, hairStyle: pickOf(GIRL_STYLES), part: pickOf([-3, -1, 0, 2]),
      scrunchie: pickOf(GIRL_COLORS),
      face: { rx: 10.8 + Math.random() * 1.2, ry: 13.2 + Math.random() * 1.2, chin: 0.4 + Math.random() * 0.12 },
      eye: pickOf(GIRL_EYES), lips: pickOf(GIRL_LIPS), smile: pickOf(["soft", "teeth"]), nose: 4.6 + Math.random() * 0.6,
      freckles: Math.random() < 0.2,
      brow: { color: darken(hair, 0.3), w: 1.4 + Math.random() * 0.6, y: 4.5, arch: 1.2 + Math.random() * 0.5 },
      top: pickOf(GIRL_TOPS), topColor: pickOf(GIRL_COLORS), noLogo: true,
      legs: pickOf(["#3a4a66", "#1d1e23", "#e9e3d6", "#8e9198", "#5b7fae", "#3a1c2e"]),
      shoes: pickOf(["#ffffff", "#1d1e23", "#c9a27a", "#e63946"]), shoeSole: "#d0d0d0",
      glasses: Math.random() < 0.2, necklace: Math.random() < 0.35 ? "#d9b45a" : null };
    if (Math.random() < 0.25) g.hat = HAT(pickOf(["cap", "beret", "sunhat"]), pickOf(GIRL_COLORS));
    return g;
  }
  let girlfriend = null;           // la amiga que vuela contigo ahora
  const previewGirl = randomGirl(); // la que se ve en la pantalla de Prepárate
  const DOG_FOODS = ["empanada", "jamon", "queso", "huevo", "salchicha", "pollo", "pizza", "hueso"];
  // 05/12/2026: el gato come lo que le gusta a un gato
  const CAT_FOODS = ["pescado", "sardinas", "pescado", "gamba"];
  const isCat = (d) => !!d && d.kind === "critter" && d.species === "gato";
  let pendingSpecial = false;
  // la foto de la cámara: se copia la pantalla, sale un flash y la foto se va a la esquina
  let photoPending = false, photoT = -1, camFlash = 0, photoStamp = "";
  const photoCv = document.createElement("canvas");
  photoCv.width = photoCv.height = 300;

  // ---------- La prueba de cada vuelo (23/12/2026) ----------
  // El motor da siempre el mismo resultado con la misma semilla y los mismos toques. Por eso cada vuelo
  // guarda sus toques (en qué paso se dio cada uno) y cualquier otro móvil puede repetirlo sin pintarlo y
  // ver si de verdad salen esos puntos. Un número escrito a mano, un juego trucado o un personaje que
  // atraviesa columnas no pasan la prueba.
  // REGLAS: hay que subirlo cada vez que cambie algo que afecte al vuelo (velocidad, huecos, poderes,
  // comida, choques…); las pruebas con otras reglas ya no se pueden repetir.
  const REGLAS = 1, CINTA_MAX = 120 * 60 * 60; // como mucho, una hora de vuelo
  let cinta = null, ultimaCinta = null; // la del vuelo de ahora y la del último que ha acabado
  function empiezaCinta(xy, salida) {
    if (sim || level || raceOn() || START_SCORE || START_EATEN) return;
    const c = selectedChar();
    cinta = { n: 0, last: 0, ev: [], cab: { v: REGLAS, s: runSeed, m: runMode || "", w: boleto ? boleto.w : 0, r: boleto ? boleto.r : 0, o: boleto ? boleto.o : "", c: c.id, k: c.custom ? [c.kind || "", c.species || ""].concat(c.special ? [c.special] : []) : 0, u: UPGRADABLE.map((k) => upgrades[k] || 0).join(""), p: salida, g: groundTop(), a: rival && rival.alto && runMode === "reto" ? rival.alto : 0, x: xy[0], y: xy[1] } };
  }
  // un toque es un número (los pasos desde el anterior, en base 36); lo demás lleva su letra delante:
  // R se reanuda tras la pausa, S se paga por seguir y G cambia el alto de la pantalla
  function apuntaToque(t) {
    if (!cinta || rep) return;
    cinta.ev.push((t[0] || "") + (cinta.n - cinta.last).toString(36) + (t.length > 1 ? ":" + t.slice(1) : ""));
    cinta.last = cinta.n;
  }
  function cierraCinta() {
    ultimaCinta = cinta && cinta.n < CINTA_MAX ? Object.assign({}, cinta.cab, { n: cinta.n, t: cinta.ev.join(" ") }) : null;
    cinta = null;
    return ultimaCinta;
  }
  // repite un vuelo sin pintarlo y devuelve lo que sale; null si la prueba no es buena
  function repite(q) {
    if (state !== STATE.START || sim) return undefined; // solo desde el inicio: usa el mismo motor que la partida
    if (!q || typeof q !== "object" || q.v !== REGLAS || typeof q.t !== "string" || q.t.length > 200000) return null;
    const num = (v, a, b) => typeof v === "number" && isFinite(v) && v >= a && v <= b;
    if (!num(q.s, 0, 4294967295) || !num(q.n, 1, CINTA_MAX) || !num(q.g, 640 - GROUND_H, 1000 - GROUND_H) || !num(q.x, 107, LW / 2 + 1) || !num(q.y, (q.g + GROUND_H) * 0.42 - 9, (q.g + GROUND_H) * 0.42 + 9) || !["", "diario", "reto"].includes(q.m) || !/^[0-5]{6}$/.test(q.u)) return null;
    if (q.p && !START_COSTS[q.p]) return null;
    if (q.m === "" && (!Number.isInteger(q.w) || !Number.isInteger(q.r) || q.r < 0 || q.r > 65535 || typeof q.o !== "string" || q.o.length > 12 || semillaDe(q.w, q.r, q.o) !== q.s)) return null;
    if (q.a && !(q.m === "reto" && num(q.a, 640 - GROUND_H, 1000 - GROUND_H))) return null;
    let def = CHARACTERS.find((c) => c.id === q.c);
    if (!def) return null;
    if (def.custom) { if (!Array.isArray(q.k)) return null; def = { id: def.id, custom: true, kind: String(q.k[0]), species: String(q.k[1]), special: SPECIALS[q.k[2]] ? q.k[2] : null, outfits: [] }; }
    const ev = [];
    let at = 0;
    for (const w of q.t ? q.t.split(" ") : []) {
      const m = /^([RSG]?)([0-9a-z]{1,6})(?::(\d{3,4}))?$/.exec(w);
      if (!m) return null;
      at += parseInt(m[2], 36); ev.push([at, m[1], Number(m[3]) || 0]);
    }
    const kLH = LH, kGT = bandGT, kBand = band, kMode = runMode, kRival = rival, kPl = Object.assign({}, player), kSky = skyHour, kScroll = scroll, kSecs = playSecs;
    let out = null;
    sim = true; simDead = false;
    rep = { def, mej: Object.fromEntries(UPGRADABLE.map((k, i) => [k, Number(q.u[i])])) };
    try {
      LH = q.g + GROUND_H; runMode = q.m || null; rival = q.a ? { alto: q.a } : null; nextSeed = q.s;
      resetRun(); state = STATE.PLAY;
      player.x = q.x; player.y = q.y; player.rot = 0;
      spawnColumn(LW + 60); distToSpawn = -40; player.vy = FLAP_V;
      if (q.p) collectPower(q.p, player.x + 30, player.y);
      if (abil() === "gris") lives = Math.max(lives, 1);
      let i = 0, n = 0, bien = true, pausas = 0, cambios = 0;
      while (n < q.n && bien) {
        while (i < ev.length && ev[i][0] === n) {
          const [, k, v] = ev[i++];
          if (k === "S") { bien = false; break; } // solo se puede seguir justo después de chocar
          if (k === "R") { player.vy = Math.min(player.vy, 0); if (++pausas > 3) { bien = false; break; } }
          else if (k === "G") { if (v < 640 - GROUND_H || v > 1000 - GROUND_H || ++cambios > 30) { bien = false; break; } LH = v + GROUND_H; refit(); state = STATE.PLAY; }
          else player.vy = FLAP_V;
        }
        if (!bien) break;
        stepPlay(STEP); n++;
        particles.length = 0; floaters.length = 0; trail.length = 0; ghostRec.length = 0;
        if (simDead) {
          // ha chocado: o acaba aquí, o paga por seguir
          if (i < ev.length && ev[i][0] === n && ev[i][1] === "S" && !continued && runMode === null && eaten >= SEGUIR_COST) { i++; simDead = false; acceptSeguir(); state = STATE.PLAY; }
          else break;
        }
      }
      if (bien && n === q.n && i === ev.length) out = { puntos: score, comidas: eaten, segundos: Math.round(n * STEP), pausas, choque: simDead, semilla: q.s, modo: q.m };
    } catch (e) { out = null; }
    finally {
      sim = false; rep = null; simDead = false;
      LH = kLH; runMode = kMode; rival = kRival; nextSeed = null;
      try { resetRun(); } catch (e) {}
      state = STATE.START; bandGT = kGT; band = kBand; skyHour = kSky; scroll = kScroll; playSecs = kSecs;
      Object.assign(player, kPl);
    }
    return out;
  }

  // ---------- ¿Es verdad? Comprobar los récords de los demás (23/12/2026) ----------
  // Al subir las REGLAS, apuntar aquí hasta cuándo se dan por buenas las pruebas de las anteriores: { 1: Date.UTC(…) }
  const REGLAS_HASTA = {}, TOPE = 5000;
  // lo de antes de que existieran las pruebas se queda como está; lo posterior, sin prueba, no sale
  const CORTE = Date.UTC(2026, 11, 23, 23, 0);
  const VISTAS_KEY = "elsPanetsVistas", PROOF_KEY = "elsPanetsPrueba";
  const vistas = readJSON(VISTAS_KEY);
  function huella(t) { let a = 2166136261, b = 5381; for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = Math.imul(a ^ c, 16777619); b = (Math.imul(b, 33) + c) | 0; } return (a >>> 0).toString(36) + (b >>> 0).toString(36); }
  // lo que sale al repetir una prueba: { p: puntos, w, o, m, s }; null si no vale; undefined si ahora no se puede mirar
  // «ya»: repetirla ahora mismo si hace falta (tarda); si no, se mira solo lo ya comprobado
  function comprueba(q, ya) {
    if (typeof q !== "string" || !q || q.length > 60000) return null;
    let c = null;
    try { c = JSON.parse(q); } catch (e) {}
    if (!c || typeof c !== "object") return null;
    const d = { v: Number(c.v) || 0, w: c.w, o: c.o || "", m: c.m, s: c.s, p: 0 };
    if (d.v !== REGLAS) return d; // de otra versión: quien pregunta decide
    const h = huella(q);
    if (!(h in vistas)) {
      const x = ya ? repite(c) : undefined;
      if (x === undefined) return undefined;
      vistas[h] = x ? x.puntos : -1;
      const ks = Object.keys(vistas);
      for (let i = 0; i < ks.length - 500; i++) delete vistas[ks[i]];
      store.set(VISTAS_KEY, JSON.stringify(vistas));
    }
    d.p = vistas[h];
    return d.p < 0 ? null : d;
  }
  // ¿esta prueba da estos puntos? true, false o undefined (aún no se ha podido mirar)
  // t: cuándo se guardó. o: { semilla } si tiene que ser la del reto del día; { w, u } si es de la semana de alguien;
  // { ya } para no esperar turno
  function vale(q, puntos, t, o) {
    const c = comprueba(q, o && o.ya);
    if (c === undefined) return undefined;
    if (!c) return false;
    if (o && o.semilla != null && (c.m !== "diario" || c.s !== o.semilla)) return false;
    if (o && o.w != null && (c.m !== "" || c.w !== o.w || c.o !== o.u)) return false;
    if (c.v !== REGLAS) return c.v > REGLAS || (t || 0) < (REGLAS_HASTA[c.v] || 0);
    return Math.min(c.p, TOPE) === puntos;
  }
  // quita de una lista lo que no es verdad: sin prueba, con una que no sale, o copiada de otro (se queda el primero)
  function limpia(rows, o) {
    const veto = adminConfig().vetados || [], visto = {}, out = [];
    for (const r of (rows || []).slice().sort((a, b) => (a.t || 0) - (b.t || 0))) {
      if (veto.includes(r.id)) continue;
      const k = r.q ? huella(r.q) : "", ok = !r.q ? (r.t || 0) < CORTE : visto[k] ? false : vale(r.q, r.score, r.t, o);
      if (ok === false) continue;
      if (k) visto[k] = 1;
      out.push(ok ? r : Object.assign({}, r, { pend: true }));
    }
    return out.sort((a, b) => b.score - a.score);
  }
  // las comprobaciones van de una en una y solo en el inicio, que es cuando el motor está libre
  const cola = [], enCola = new Set();
  function mirar(qs, luego) {
    for (const q of qs) if (typeof q === "string" && !enCola.has(q)) { enCola.add(q); cola.push(() => { enCola.delete(q); comprueba(q, true); }); }
    if (luego) cola.push(luego);
  }
  setInterval(() => { if (cola.length && state === STATE.START && !document.hidden && !quieto) { try { cola.shift()(); } catch (e) {} } }, 90);

  // ---------- Poderes (01/11/2026) ----------
  // Salen de vez en cuando en el hueco de una columna, en lugar de la comida.
  const POWERS = {
    iman: { label: "¡IMÁN!", time: 6, colors: ["#e63946", "#d9dde3", "#ffd166"], halo: "255,120,120" },
    escudo: { label: "¡ESCUDO!", time: 0, colors: ["#7fd3f0", "#ffffff", "#2a8bb5"], halo: "120,210,255" },
    doble: { label: "¡PUNTOS x2!", time: 8, colors: ["#ffd23f", "#f59e0b", "#ffffff"], halo: "255,220,110" },
    mini: { label: "¡MINI!", time: 6, colors: ["#7ee08a", "#2fa64a", "#ffffff"], halo: "130,230,140" },
    // 17/11/2026: cuatro nuevos
    paraguas: { label: "¡PARAGUAS!", time: 6, colors: ["#b07cff", "#ffffff", "#ffd23f"], halo: "190,150,255" },
    lenta: { label: "¡CÁMARA LENTA!", time: 5, colors: ["#6ab7ff", "#ffffff", "#2a6fb5"], halo: "150,200,255" },
    corazon: { label: "¡VIDA EXTRA!", time: 0, colors: ["#ff4d6d", "#ffffff", "#ffb3c1"], halo: "255,120,150" },
    lluvia: { label: "¡LLUVIA DE PANETS!", time: 6, colors: ["#f2a93b", "#ffe2a0", "#c96d16"], halo: "255,200,120" },
  };
  // Mejoras de la tienda: cada nivel suma 1 segundo al poder (hasta 5 niveles)
  const UPG_KEY = "elsPanetsMejoras", UPGRADABLE = ["iman", "doble", "mini", "paraguas", "lenta", "lluvia"];
  const UPGRADE_COSTS = [40, 80, 150, 250, 400];
  let upgrades = readJSON(UPG_KEY);
  // Habilidad suave de cada personaje (17/11/2026). Las de los personajes de antes siguen en ABIL_TIME y en
  // los abil() sueltos: hacen falta para repetir sus vuelos.
  const ABILITIES = {
    gris: "Suerte de principiante: empieza cada partida con una vida extra",
    propio: "Ahorrador: 10 % más de panets en la hucha",
  };
  const abil = () => selectedChar().id;
  const ABIL_TIME = { nuria: ["iman", 1], polo: ["doble", 2], maykel: ["mini", 2], pamela: ["paraguas", 2], deportista: ["lenta", 2] };
  const powerTime = (k) => { const a = ABIL_TIME[abil()]; return POWERS[k].time + ((rep ? rep.mej : upgrades)[k] || 0) + (a && a[0] === k ? a[1] : 0); };
  function buyUpgrade(k) {
    const lv = upgrades[k] || 0;
    if (!UPGRADABLE.includes(k) || lv >= UPGRADE_COSTS.length || hucha < UPGRADE_COSTS[lv]) return false;
    addHucha(-UPGRADE_COSTS[lv]);
    upgrades[k] = lv + 1;
    store.set(UPG_KEY, JSON.stringify(upgrades));
    emit("mejora", k);
    return true;
  }
  // Poder de salida: se compra para la próxima partida y se gasta al empezarla
  const START_KEY = "elsPanetsSalida", START_COSTS = { escudo: 20, iman: 20, doble: 30, corazon: 40 };
  function buyStartPower(k) {
    if (!START_COSTS[k] || store.get(START_KEY, "") || hucha < START_COSTS[k]) return false;
    addHucha(-START_COSTS[k]);
    store.set(START_KEY, k);
    return true;
  }
  let lives = 0; // vidas extra (corazones), como mucho 2
  // racha: comer seguidas sin dejarse ninguna; desde 5, cada empanadilla da 1 punto más
  let combo = 0, runMaxCombo = 0, runPowers = 0, runPlaces = 0;
  // un aviso encima de otro: el nuevo sube hasta que hay sitio
  function say(o) {
    while (floaters.some((f) => Math.abs(f.y - f.t * 40 - o.y) < 25 && Math.abs(f.x - o.x) < 130)) o.y -= 26;
    floaters.push(o);
  }
  function gainCombo() {
    combo++;
    if (combo > runMaxCombo) runMaxCombo = combo;
    if (combo >= 5 && combo % 5 === 0) say({ x: Math.max(player.x + 30, 90), y: player.y - 62, txt: "¡RACHA x" + combo + "!", t: 0, size: 20, color: "#ffe066" });
    return combo >= (abil() === "chaqueta" ? 4 : 5) ? 1 : 0;
  }
  const POWER_MIN_SCORE = 5, POWER_GAP_COLS = 6, POWER_CHANCE = 0.22;
  let powerT = {}, shield = false, shieldSafe = 0, sinceLastPower = 0, miniK = 1;
  const powerOn = (k) => (powerT[k] || 0) > 0;
  const isPower = (kind) => kind && kind.startsWith("p_");

  // ---------- Lugares: cambian cada 40 puntos (01/11/2026) ----------
  const PLACES = [
    { name: "LA CIUDAD", grass: "#5cb85c", grass2: "#3f8f44", tile: "#e6d6b8", line: "#d2c09f", curb: "#bdb3a2", road: "#4a4f5a" },
    { name: "LA PLAYA", grass: "#e9cf8f", grass2: "#d7b874", tile: "#f3e3b6", line: "#e4cf98", curb: "#d9c391", road: "#3f7fa6" },
    { name: "LA MONTAÑA", grass: "#6cbf5a", grass2: "#4a9a3f", tile: "#b8946a", line: "#a2805a", curb: "#8a7457", road: "#55703f" },
    { name: "EL PUEBLO", grass: "#8fc46a", grass2: "#6aa04d", tile: "#d8cfbf", line: "#bfb4a1", curb: "#c4a483", road: "#8a6f55" },
    // 17/11/2026: quinto lugar, con su acera de panot
    { name: "BARCELONA", grass: "#7fb85e", grass2: "#5c9a46", tile: "#cdc8bf", line: "#b3ada2", curb: "#a8a196", road: "#56575d", panot: true },
  ];
  // 25/11/2026: cada 50 puntos, y en las partidas normales es la vuelta al mundo (mundo.js);
  // la historia sigue con sus cinco lugares de siempre.
  const PLACE_EVERY = 50;
  const MUNDO = window.ElsPanetsMundo || null;
  let escena = false; // se está viendo una escena del cuento
  const worldOn = () => !!MUNDO && !level && !escena;
  const nPlaces = () => (worldOn() ? MUNDO.ROUTE.length : PLACES.length);
  // 23/12/2026: el viaje sigue donde lo dejaste: se sale del último país sellado (con el pasaporte lleno,
  // de uno al azar). Un país dura 50 puntos y, como poco, 16 columnas, para que dé tiempo a verlo.
  const LEG_COLS = 16;
  let legScore = 0, legCols = 0, runCols = 0, pagado = 0, freeStart = Math.floor(Math.random() * 99);
  const legK = () => Math.min(clamp((score - legScore) / PLACE_EVERY, 0, 1), clamp(legCols / LEG_COLS, 0, 1));
  function startPlace() {
    const n = nPlaces();
    if (!worldOn() || runMode !== null || START_SCORE > 0) return Math.floor(START_SCORE / PLACE_EVERY) % n;
    if (passCount() >= n) return freeStart % n;
    let i = 0;
    while (i + 1 < n && pass.s[MUNDO.ROUTE[i + 1].id]) i++;
    // el camino se guarda: con KM_NEXT puntos juntados en un país entre varias partidas, se pasa al siguiente
    if (i + 1 < n && kmOf(i) >= KM_NEXT) i++;
    return i;
  }
  const KM_NEXT = 100, kmOf = (i) => (pass.km && pass.km[MUNDO.ROUTE[i].id]) || 0;
  function saveKm() {
    if (!worldOn() || runMode !== null || START_SCORE > 0 || passCount() >= nPlaces() || score <= legScore) return;
    const id = MUNDO.ROUTE[placeTo].id;
    if (!pass.km || typeof pass.km !== "object") pass.km = {};
    pass.km[id] = Math.min(KM_NEXT, (pass.km[id] || 0) + score - legScore);
    store.set(PASS_KEY, JSON.stringify(pass));
  }
  const placeDef = (i) => (worldOn() ? MUNDO.ROUTE[i] : PLACES[i]);
  const groundOf = (i) => (worldOn() ? MUNDO.ROUTE[i].g : PLACES[i]);
  let placeFrom = 0, placeTo = 0, placeT = 1, placeBanner = 0;

  // ---------- La sombra de tu mejor partida (03/11/2026, la activa el admin) ----------
  // Se guarda por dónde ibas (la altura, 30 veces por segundo) en tu récord y
  // en la siguiente partida vuela a tu lado, en transparente.
  const GHOST_KEY = "elsPanetsSombra", GHOST_MAX = 30 * 300;
  let ghost = null, ghostRec = [], runT = 0;
  try { ghost = JSON.parse(store.get(GHOST_KEY, "null")); } catch (e) { ghost = null; }
  const adminConfig = () => (window.TacoLeaderboard && window.TacoLeaderboard.getConfig && window.TacoLeaderboard.getConfig()) || {};
  // ---------- Carrera en línea (23/12/2026) ----------
  // Varios a la vez por el mismo recorrido, cada uno a su ritmo y sin chocar entre ellos. Dura lo mismo
  // para todos y gana quien llega más lejos. Comer da turbo; chocar no elimina: se para un momento y se
  // sigue. Los huecos salen de la semilla y del número de columna, así que son idénticos en todos los
  // móviles, sean altos o bajos (RACE_H es la franja donde se vuela, siempre del mismo alto).
  const RACE_SECS = (LOCAL && Number(QS.get("carrera"))) || 90, RACE_LEG = 15, RACE_TURBO = 0.28, RACE_H = 544, RACE_M = 24, RACE_LAG = 0.35;
  const TURBO_FOOD = 0.8, TURBO_BITE = 0.3, TURBO_GOLD = 2.5, TURBO_MAX = 4, RACE_STUN = 1.3;
  let race = null;
  const raceOn = () => runMode === "carrera" && !!race;
  const raceTime = () => (race.sim != null ? race.sim : Math.max(Date.now() - race.at, performance.now() - race.p0) / 1000); // atrasar el reloj del móvil no da más tiempo
  const raceOff = () => Math.max(0, (groundTop() - RACE_H) * 0.5);
  const raceBase = (n) => 166 + 28 * clamp(n / 60, 0, 1);  // velocidad sin turbo, según la columna
  const raceGap = (n) => 184 - 16 * clamp(n / 60, 0, 1);
  // el recorrido de un robot: siempre el mismo con la misma semilla, así todos ven lo mismo
  function botTrack(seed, slot) {
    const R = seededRng((seed ^ Math.imul(slot, 0x9e3779b1)) >>> 0), lv = [0, 0.35, 0.65, 0.92][(slot + (seed >>> 3)) % 4], D = [0], dt = 0.1;
    let d = 0, tb = 0, k = 0, stun = 0, sp = raceBase(0), food = 2 + R(), crash = lv ? 7 + R() * 14 : 3 + R() * 4;
    for (let i = 1; i <= (RACE_SECS + 3) * 10; i++) {
      if (stun > 0) { stun -= dt; sp = 0; }
      else {
        tb = Math.max(0, tb - dt); k += ((tb > 0 ? 1 : 0) - k) * 0.22;
        sp += (raceBase(d / SPACING) * (1 + RACE_TURBO * k) - sp) * 0.3;
        if ((food -= dt) <= 0) { food = 1 + R() * 0.7; if (R() < lv) tb = Math.min(TURBO_MAX, tb + TURBO_FOOD); }
        if ((crash -= dt) <= 0) { crash = lv ? (10 + R() * 16) * (0.4 + lv * 1.5) : 3 + R() * 4; stun = RACE_STUN; tb = 0; k = 0; }
      }
      d += sp * dt; D.push(d);
    }
    return D;
  }
  // tu mejor carrera corre contigo, medio transparente: no cuenta en los puestos (23/12/2026)
  const RACE_BEST_KEY = "elsPanetsCarreraMejor";
  function raceBest() { const b = readJSON(RACE_BEST_KEY); return b.s === RACE_SECS && b.d > 0 && Array.isArray(b.D) && b.D.length > 20 ? b : null; }
  // racers: [{ id, name, c, sel, bot }] (sin ti)
  function startRace(seed, racers, at) {
    if (state !== STATE.START && state !== STATE.OVER && state !== STATE.READY) return false;
    level = null; levelResult = null; rival = null;
    runMode = "carrera"; nextSeed = seed >>> 0;
    race = { seed: seed >>> 0, at, d: 0, k: 0, turbo: 0, stun: 0, col: 0, crashes: 0, p0: performance.now() + at - Date.now(), leg: 0, start: Math.floor(seed % 997), pos: 1, shownPos: 0, posT: 0, over: false, sim: null, list: [], ahead: null, told: 0 };
    race.rivals = racers.map((r) => Object.assign({ buf: [], D: r.bot ? botTrack(seed, r.bot) : null, d: 0, x: 0, y: null, seen: false, gone: false, fin: null }, r, { look: raceLook(r), spr: [] }));
    const mejor = raceBest();
    race.rec = [0]; race.prevBest = mejor ? mejor.d : 0; race.newBest = false;
    if (mejor) race.rivals.unshift({ id: "mejor", own: true, D: mejor.D, d: 0, x: 0, y: null, seen: true, gone: false, fin: null, name: "Tu mejor", look: raceMe().look, spr: [] });
    resetRun();
    placeFrom = placeTo = racePlace(0); placeT = 1; if (worldOn()) MUNDO.reset(placeTo);
    lastGapY = raceOff() + RACE_H / 2 - gap / 2; speed = raceBase(0);
    setState(STATE.READY);
    return true;
  }
  const racePlace = (leg) => (worldOn() ? (race.start + leg) % MUNDO.ROUTE.length : 0);
  // el orden en que viajan los números de un personaje creado (lo nuevo, siempre al final)
  const SEL_KEYS = ["tipo", "sexo", "piel", "peinado", "pelo", "ojos", "barba", "ropa", "color", "pantalon", "pelaje", "extra", "bandera", "objeto", "boca", "cara", "zapatos", "gafas", "cuello", "muneca", "acomp"];
  // el aspecto de otro jugador: su personaje con su ropa, o el que se ha creado (viene en números)
  function raceLook(r) {
    try {
      if (r.sel) { const n = String(r.sel).split(".").map(Number), o = {}; SEL_KEYS.forEach((k, i) => (o[k] = n[i] | 0)); return Object.assign({}, CUSTOM_BASE, window.ElsPanets.buildLook(o)); }
    } catch (e) {}
    const [id, o] = String(r.c || "gris").split(":"), def = CHARACTERS.find((c) => c.id === id && !c.custom && !c.viejo) || CHARACTERS[0];
    return dressed(def, clamp(Number(o) || 0, 0, 3));
  }
  // cada rival se pinta una vez en seis posturas de aleteo: dibujar siete a la vez no pesa
  const SPR = 150;
  function raceSprite(r, ph) {
    if (!r.spr[ph]) {
      const cv = document.createElement("canvas"); cv.width = cv.height = SPR * 2;
      const keep = ctx; ctx = cv.getContext("2d");
      try { ctx.scale(2, 2); drawChar(r.look, SPR / 2, SPR / 2 + 8, 0, (ph / 6) * Math.PI * 2, PLAYER_SCALE, ""); } catch (e) {} finally { ctx = keep; }
      r.spr[ph] = cv;
    }
    return r.spr[ph];
  }
  // llega por la red dónde estaba: { t: segundo de carrera, d: distancia, y: altura }
  function raceFeed(id, p) {
    const r = race && race.rivals.find((q) => q.id === id);
    if (!r || !p) return;
    if (p.gone) { r.gone = true; return; }
    if (p.fin != null) { r.fin = p.fin; return; }
    const b = r.buf, l = b[b.length - 1];
    if (l && p.t <= l.t) return;
    b.push({ t: p.t, d: p.d, y: p.y }); r.gone = false;
    if (b.length > 40) b.shift();
  }
  // dónde va cada rival ahora. Su altura va un pelín atrasada (para que se mueva suave); su distancia se
  // adelanta con la velocidad que llevaba, así los puestos salen iguales en todos los móviles.
  function raceWhere(r, T) {
    if (r.D) { const i = clamp(T * 10, 0, r.D.length - 1.001), a = Math.floor(i); r.d = r.D[a] + (r.D[a + 1] - r.D[a]) * (i - a); return; }
    if (r.fin != null && T >= RACE_SECS) { r.d = r.fin; return; }
    const b = r.buf;
    if (!b.length) return;
    const t = T - RACE_LAG; let i = b.length - 1;
    while (i > 0 && b[i].t > t) i--;
    const p = b[i], q = b[i + 1], l = b[b.length - 1], f = q ? clamp((t - p.t) / (q.t - p.t), 0, 1) : 0;
    const v = b.length > 1 ? (l.d - b[Math.max(0, b.length - 4)].d) / Math.max(0.05, l.t - b[Math.max(0, b.length - 4)].t) : 0;
    const d = l.d + v * clamp(T - l.t, 0, 0.7), y = (q ? p.y + (q.y - p.y) * f : p.y) + raceOff();
    if (!r.seen) { r.seen = true; r.d = d; r.y = y; }
    r.td = d; r.y = y;
  }
  // altura del camino en un punto de la pantalla: por el centro de los huecos (robots, y para que nadie atraviese una columna)
  function racePath(x) {
    let a = null, b = null;
    for (const c of cols) { const m = c.x + COL_W / 2; if (m <= x) { if (!a || m > a.x + COL_W / 2) a = c; } else if (!b || m < b.x + COL_W / 2) b = c; }
    const ca = a ? a.gapY + a.gap / 2 : null, cb = b ? b.gapY + b.gap / 2 : null;
    if (ca == null) return cb == null ? LH * 0.42 : cb;
    if (cb == null) return ca;
    const x0 = a.x + COL_W, x1 = b.x;
    return lerp(ca, cb, smooth(clamp((x - x0) / Math.max(1, x1 - x0), 0, 1)));
  }
  function raceTurbo(s) {
    if (race.turbo <= 0 && race.k < 0.2) chime("vibra", [[0, 8], [0.06, 12]], 0.08);
    race.turbo = Math.min(TURBO_MAX, race.turbo + s);
  }
  function raceCrash() {
    race.stun = RACE_STUN; race.crashes++; race.turbo = 0; race.k = 0; speed = 0; combo = 0;
    shieldSafe = RACE_STUN + 1.5;
    snd.hit(); vibrate(40);
    burst(player.x, player.y, CRASH_COLORS, 12, 130);
    floaters.push({ x: Math.max(player.x + 20, 90), y: player.y - 50, txt: "¡Uy!", t: 0, size: 24, color: "#fff" });
  }
  // parado tras chocar: se le lleva con suavidad al centro del hueco siguiente
  function stepStun(dt) {
    race.stun -= dt;
    const c = cols.find((q) => q.x + COL_W + CAP_OUT > player.x - 20);
    player.y += ((c ? c.gapY + c.gap / 2 + 6 : LH * 0.42) - player.y) * Math.min(1, dt * 4);
    player.vy = 0; player.rot += (0 - player.rot) * Math.min(1, dt * 6); player.flap += dt * 12;
    if (race.stun <= 0) { player.vy = FLAP_V * 0.55; speed = raceBase(race.d / SPACING) * 0.55; }
  }
  // cuentas de la carrera en cada paso: puesto, países y final
  function stepRace(dt) {
    if (!race) return;
    const T = Math.min(raceTime(), RACE_SECS); // pasada la meta no corre nadie, tampoco los robots
    for (const r of race.rivals) {
      raceWhere(r, T);
      if (!r.D && r.td != null) r.d += (r.td - r.d) * Math.min(1, dt * 7);
    }
    if (state !== STATE.PLAY) return;
    const leg = Math.floor(clamp(T, 0, RACE_SECS - 0.01) / RACE_LEG);
    if (leg !== race.leg && worldOn()) {
      race.leg = leg; placeFrom = placeT < 1 ? placeFrom : placeTo; placeTo = racePlace(leg); placeT = 0; placeBanner = 3.2; stampBanner = false;
      MUNDO.cross(placeTo, scroll); snd.place();
    }
    while (race.rec.length <= T * 10) race.rec.push(Math.round(race.d));
    raceRank(race.d);
    race.posT = race.pos === race.lastPos ? race.posT + dt : 0; race.lastPos = race.pos;
    if (race.posT > 0.5 && race.shownPos !== race.pos) {
      if (race.shownPos && race.pos < race.shownPos && T > 4) {
        const b = race.list[race.pos]; // a quien acabas de pasar
        if (b && b.r) floaters.push({ x: LW / 2, y: LH * 0.3, txt: "¡Adelantas a " + b.name + "!", t: -0.5, size: 20, color: "#7dff9a" });
        chime("celesta", [[0, 8], [0.08, 10], [0.16, 12]], 0.1);
      }
      race.shownPos = race.pos;
    }
    const left = Math.ceil(RACE_SECS - T);
    if (left <= 3 && left > 0 && race.told !== left) { race.told = left; snd.tick(left); }
    if (T >= RACE_SECS) endRace();
  }
  function raceRank(myD) {
    const l = race.rivals.filter((r) => !r.own && (!r.gone || r.fin != null)).map((r) => ({ r, id: r.id, name: r.name, d: r.fin != null && race.over ? r.fin : r.d }));
    l.push({ r: null, id: "yo", name: "Tú", d: myD });
    l.sort((a, b) => b.d - a.d || (a.r ? 1 : -1));
    race.list = l; race.pos = l.findIndex((x) => !x.r) + 1;
    race.ahead = race.pos > 1 ? l[race.pos - 2] : null; race.behind = l[race.pos] || null;
  }
  function endRace() {
    race.over = true;
    race.newBest = race.d > race.prevBest;
    if (race.newBest) store.set(RACE_BEST_KEY, JSON.stringify({ s: RACE_SECS, d: Math.round(race.d), D: race.rec }));
    runEarned = Math.max(0, eaten - START_EATEN);
    if (runEarned) addHucha(runEarned);
    // los países de la carrera cambian solos: no cuentan como fronteras cruzadas
    emit("fin", { score: 0, comidas: runEarned, poderes: 0, lugares: 0, racha: runMaxCombo, segundos: Math.round(runT), char: selectedChar().id, record: false, prev: best });
    chime("celesta", [[0, 5], [0.12, 6], [0.24, 8], [0.42, 10], [0.54, 12]], 0.14);
    emit("carreraFin", { d: race.d, seed: race.seed });
    setState(STATE.OVER);
    pressLockUntil = worldT + 0.7;
  }
  function drawRaceRivals() {
    if (state === STATE.START || (state === STATE.OVER && stateT > 1.2)) return;
    const ph = Math.floor(worldT * 9), names = []; // los nombres que ya se ven, para que no se pisen
    for (let i = race.rivals.length - 1; i >= 0; i--) {
      const r = race.rivals[i];
      if (r.gone && r.fin == null) continue;
      if (!r.D && !r.seen && state !== STATE.READY) continue;
      const x = player.x + r.d - race.d;
      if (x < -50 || x > LW + 50) { r.dy = null; continue; }
      const path = racePath(x);
      let y = r.D || r.y == null ? path + Math.sin(worldT * 5 + i * 1.7) * 9 : r.y;
      // dentro de una columna va siempre por el hueco
      const c = cols.find((q) => x > q.x - 30 && x < q.x + COL_W + 30);
      if (c) y = clamp(y, c.gapY + 26, c.gapY + c.gap - 20);
      r.dy = r.dy == null ? y : r.dy + (y - r.dy) * 0.3;
      // quien va pegado a ti se ve casi transparente, para que no estorbe
      const near = clamp((Math.hypot(x - player.x, r.dy - player.y) - 24) / 70, 0, 1);
      ctx.globalAlpha = r.own ? 0.1 + 0.25 * near : 0.16 + 0.5 * near;
      ctx.drawImage(raceSprite(r, (ph + i * 2) % 6), x - SPR / 2, r.dy - SPR / 2, SPR, SPR);
      if (near > 0.25 && !names.some((q) => Math.abs(q[0] - x) < 74 && Math.abs(q[1] - r.dy) < 17)) { names.push([x, r.dy]); ctx.globalAlpha = 0.9 * near; text(r.name, x, r.dy - 46, 13, "#fff", "#3b2414", 4); }
    }
    ctx.globalAlpha = 1;
  }
  const mmss = (s) => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
  // arriba: el tiempo, tu puesto, a quién tienes delante y la barra con la cara de todos
  function drawRaceHud() {
    const left = Math.max(0, RACE_SECS - Math.max(0, raceTime())), n = race.list.length || race.rivals.length + 1;
    text(mmss(Math.ceil(left)), LW / 2, 62, 40, left <= 10 ? "#ffd23f" : "#fff", "#2a1c14", 8);
    ctx.fillStyle = "rgba(40,24,12,0.62)"; roundRect(LW / 2 - 104, 88, 208, 34, 17); ctx.fill();
    text((race.shownPos || race.pos) + ".º", LW / 2 - 66, 106, 25, (race.shownPos || race.pos) === 1 ? "#ffd23f" : "#fff");
    text("de " + n, LW / 2 - 24, 107, 14, "#ffe7a3");
    text(Math.round(race.d / RACE_M) + " m", LW / 2 + 56, 106, 19, "#fff");
    const o = race.ahead || race.behind;
    if (o && o.r) { const m = Math.max(1, Math.round(Math.abs(o.d - race.d) / RACE_M)); text(race.ahead ? o.name + ", a " + m + " m" : "Le sacas " + m + " m a " + o.name, LW / 2, 136, 14, "#fff", "#3b2414", 4); }
    // la barra: de quien va último a quien va primero
    const x0 = 34, x1 = LW - 34, y = 166; let lo = race.d, hi = race.d;
    for (const q of race.list) { lo = Math.min(lo, q.d); hi = Math.max(hi, q.d); }
    const mid = (lo + hi) / 2, half = Math.max(420, (hi - lo) / 2 * 1.08);
    ctx.fillStyle = "rgba(40,24,12,0.5)"; roundRect(x0 - 8, y - 3, x1 - x0 + 16, 6, 3); ctx.fill();
    for (let i = race.list.length - 1; i >= -1; i--) {
      const q = i < 0 ? race.list.find((z) => !z.r) : race.list[i];
      if (!q || (i >= 0 && !q.r)) continue; // tú, el último: encima de los demás
      const o2 = q.r || race, tx = lerp(x0, x1, clamp((q.d - mid) / half / 2 + 0.5, 0, 1));
      o2.bx = o2.bx == null ? tx : o2.bx + (tx - o2.bx) * 0.08;
      ctx.fillStyle = q.r ? "#fff6e2" : "#ffd23f"; ctx.strokeStyle = "#3b2414"; ctx.lineWidth = q.r ? 1.5 : 2.5;
      const R = q.r ? 11 : 14;
      ctx.beginPath(); ctx.arc(o2.bx, y, R, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.save(); ctx.beginPath(); ctx.arc(o2.bx, y, R - 1, 0, Math.PI * 2); ctx.clip();
      const S = R * 5.4; ctx.drawImage(raceSprite(q.r || raceMe(), 0), o2.bx - S / 2, y - S * 0.42, S, S);
      ctx.restore();
    }
    // turbo: una barra corta sobre el suelo
    if (race.k > 0.03 && state === STATE.PLAY) {
      const w = 116, by = groundTop() + 30;
      ctx.globalAlpha = clamp(race.k * 1.6, 0, 1);
      ctx.fillStyle = "rgba(40,24,12,0.6)"; roundRect(LW / 2 - w / 2 - 34, by - 13, w + 68 - 26, 26, 13); ctx.fill();
      text("TURBO", LW / 2 - w / 2 + 2, by + 1, 14, "#ffd23f");
      ctx.fillStyle = "rgba(255,255,255,0.25)"; roundRect(LW / 2 - 26, by - 4, 84, 8, 4); ctx.fill();
      ctx.fillStyle = "#ffd23f"; roundRect(LW / 2 - 26, by - 4, Math.max(8, 84 * clamp(race.turbo / TURBO_MAX, 0, 1)), 8, 4); ctx.fill();
      ctx.globalAlpha = 1;
    }
  }
  let raceMeSpr = null;
  function raceMe() { const l = worn(selectedChar()); if (!raceMeSpr || raceMeSpr.look !== l) raceMeSpr = { look: l, spr: [] }; return raceMeSpr; }
  // la parrilla, con la cuenta atrás
  function drawRaceReady() {
    const left = -raceTime(), y = Math.max(LH * 0.2, 118);
    text("¡CARRERA!", LW / 2, y, 46, "#ffd23f", "#5a2a06", 10);
    pildora("Gana quien llegue más lejos en " + mmss(RACE_SECS), LW / 2, y + 42, 17);
    if (left > 0 && left < 9) {
      const n = Math.ceil(left), f = 1 - (left - (n - 1));
      if (n <= 3 && countTick !== n) { countTick = n; snd.tick(n); }
      ctx.save(); ctx.globalAlpha = Math.min(clamp(f / 0.2, 0, 1), clamp((1 - f) / 0.3, 0, 1));
      const sc = 1.08 - 0.08 * easeOut(f); ctx.translate(LW / 2 + (best < 15 ? 130 : 40), LH * 0.45); ctx.scale(sc, sc);
      text(String(n), 0, 0, 96, "#fff", "#2a1c14", 12); ctx.restore();
    }
    pildora("Come para ir más rápido", LW / 2 + 22, LH * 0.62, 17);
    drawFood(counterFood(), LW / 2 - 104, LH * 0.62, 0, 1, true);
    // quien nunca ha jugado (un amigo invitado) tiene que ver aquí cómo se vuela
    const nuevo = best < 15;
    pildora(nuevo ? "Toca la pantalla para volar" : "Si chocas, sigues tras un momento", LW / 2, LH * 0.62 + 44, nuevo ? 19 : 17, nuevo ? "#ffd23f" : "#fff");
    if (nuevo) dedoQueToca(true);
  }
  function beginRace() {
    setState(STATE.PLAY);
    if (race.sim == null) { race.at = Math.min(race.at, Date.now()); race.p0 = Math.min(race.p0, performance.now()); }
    spawnRaceCol(LW + 60);
    player.vy = FLAP_V; snd.tick(0); snd.flap();
    if (isCat(selectedChar())) snd.miau();
    emit("partida", { char: selectedChar().id });
  }
  // una columna de la carrera: nada depende de cómo vaya cada jugador
  function spawnRaceCol(x) {
    const n = race.col++, off = raceOff(), ch = selectedChar();
    gap = raceGap(n);
    const top = off + 60, bot = off + RACE_H - 60, vmax = raceBase(n) * (1 + RACE_TURBO);
    const pick = (prev) => {
      const T = (SPACING - COL_W - 2 * CAP_OUT - 28) / vmax + 0.12, down = clamp(FLAP_V * T + 0.5 * GRAVITY * T * T + gap - 38, 90, 185);
      return clamp(clamp(top + gapRng() * (bot - gap - top), prev - 175, prev + down), top, bot - gap);
    };
    const y = nextGapY == null ? pick(lastGapY) : clamp(nextGapY, top, bot - gap);
    lastGapY = y; nextGapY = pick(y);
    const r1 = itemRng(), r2 = itemRng(), r3 = itemRng(), r4 = itemRng(), r5 = itemRng();
    const own = (r) => (ch.kind === "dog" ? DOG_FOODS[Math.floor(r * DOG_FOODS.length)] : isCat(ch) ? CAT_FOODS[Math.floor(r * CAT_FOODS.length)] : plainFood());
    const gold = n % 9 === 7, food = gold || r1 < 0.72, fdy = n > 3 && r2 < 0.35 ? (r3 < 0.5 ? -1 : 1) * (gap / 2 - 36) : 0;
    cols.push({ x, gapY: y, gap, passed: false, food, kind: gold ? "dorada" : own(r5), eaten: false, bob: r3 * 6, pull: 0, fdy: gold ? 0 : fdy, place: worldOn() ? MUNDO.ROUTE[placeTo].col : placeTo, cty: worldOn() ? placeTo : -1, flag: placeFlag(), girl: null });
    const cyA = y + gap / 2, cyB = nextGapY + gap / 2;
    if (n > 2 && Math.abs(cyB - cyA) <= 80 && r4 < 0.55) {
      const mx = x + COL_W + (SPACING - COL_W) / 2, side = r3 < 0.5 ? -1 : 1, row = { n: 0 };
      for (let i = -1; i <= 1; i++) bites.push({ x: mx + i * 36, y: (cyA + cyB) / 2 + side * (i === 0 ? 40 : 28), row, eaten: false, pull: 0, ph: i * 0.9, kind: own(r5) });
    }
  }

  function drawGhost() {
    if (raceOn()) { drawRaceRivals(); return; }
    // el fantasma del rival (reto del día o de un amigo), con su nombre encima
    if (rival && rival.y && rival.y.length && (state === STATE.PLAY || state === STATE.DYING || state === STATE.PAUSE || state === STATE.COUNT)) {
      const i = Math.floor(runT * 30), fade = i < rival.y.length ? 1 : Math.max(0, 1 - (i - rival.y.length) / 20);
      if (fade > 0) {
        const y = bandOut(rival.y[Math.min(i, rival.y.length - 1)]);
        ctx.save(); ctx.globalAlpha = 0.35 * fade;
        drawChar(dressed(CHARACTERS[0]), player.x, y, 0, worldT * 8, PLAYER_SCALE, "");
        ctx.globalAlpha = 0.8 * fade;
        text(rival.name || "Rival", player.x, y - 48, 14, "#fff", "#3b2414", 4);
        ctx.restore();
      }
    }
    if (!ghost || !ghost.length || !adminConfig().sombra || rival) return;
    if (state !== STATE.PLAY && state !== STATE.DYING && state !== STATE.PAUSE && state !== STATE.COUNT) return;
    const i = Math.floor(runT * 30);
    const fade = i < ghost.length ? 1 : Math.max(0, 1 - (i - ghost.length) / 20);
    if (fade <= 0) return;
    const y = ghost[Math.min(i, ghost.length - 1)];
    ctx.save();
    ctx.globalAlpha = 0.3 * fade;
    drawChar(worn(selectedChar()), player.x, y, 0, worldT * 8, PLAYER_SCALE, "");
    ctx.restore();
  }

  function setState(s) { if (sim) { state = s; stateT = 0; return; } state = s; stateT = 0; countTick = -1; document.body.classList.toggle("enJuego", s !== STATE.START); syncGuard(); }

  // ---------- Dificultad (16/11/2026) ----------
  // Sube poco a poco hasta los 400 puntos (antes se paraba en 100). Al llegar a cada
  // lugar nuevo (cada 40 puntos, desde los 80) hay un tramo de respiro: el hueco se
  // abre y se va algo más despacio durante unos puntos.
  function restAt(s) {
    if (s < 80) return 0;
    const p = s % PLACE_EVERY;
    return p < 8 ? 1 : p < 14 ? 1 - (p - 8) / 6 : 0;
  }
  let oldRules = false; // solo para medir: las reglas de antes (v28), para comparar
  const speedAt = (s) => oldRules ? 150 + Math.min(60, Math.floor(s / 10) * 6)
    : 150 + 60 * clamp(s / 130, 0, 1) + 35 * clamp((s - 130) / 270, 0, 1) - 14 * restAt(s);
  const gapAt = (s) => oldRules ? Math.max(152, 178 - Math.floor(s / 10) * 3)
    : 178 - 26 * clamp(s / 130, 0, 1) - 8 * clamp((s - 130) / 270, 0, 1) + 14 * restAt(s);

  // ---------- Historia: «El viaje de los Panets» (17/11/2026) ----------
  // Una gaviota glotona ha robado las bandejas de la gran fiesta. En cada mundo (un lugar)
  // hay 8 niveles con recorrido fijo, una meta y 3 estrellas; en el último se recupera la
  // bandeja de un amigo, que queda desbloqueado aunque no se tenga su récord.
  const STORY_KEY = "elsPanetsHistoria";
  let story = readJSON(STORY_KEY);
  const saveStory = () => store.set(STORY_KEY, JSON.stringify(story));
  // 24/12/2026: el cuento ya no son párrafos, son escenas dibujadas (cuento.js). Los vecinos son inventados.
  const WORLDS = [
    { place: 0, name: "Caracas", flag: "ve", quien: "carmela", dish: "Las empanadillas",
      niveles: ["Primeros aleteos", "Sobre los tejados", "El mercado", "Hora punta", "Entre las torres", "Viento del Ávila", "¡Ya casi es mía!", "¡La gaviota!"],
      intro: "Carmela se ha quedado sin empanadillas.", end: "Carmela ya tiene sus empanadillas. ¡Y tú, su cámara!" },
    { place: 1, name: "La playa", flag: "do", quien: "tomas", dish: "El mangú",
      niveles: ["Olor a mar", "Las sombrillas", "El chiringuito", "Entre palmeras", "Marea alta", "Olas grandes", "Rumbo al muelle", "¡La gaviota!"],
      intro: "La gaviota le ha quitado el mangú a Tomás.", end: "Tomás ya tiene su mangú, y estaba entero. Qué raro…" },
    { place: 2, name: "La montaña", flag: "hn", quien: "vera", dish: "El biberón",
      niveles: ["Primera nevada", "Los abetos", "Las cabañas", "El telesilla", "Aire frío", "La cumbre", "Cuesta abajo", "¡La gaviota!"],
      intro: "El bebé de Vera se ha quedado sin biberón.", end: "El bebé vuelve a sonreír. ¿Para qué quería un biberón?" },
    { place: 3, name: "El pueblo", flag: "cat", quien: "paco", dish: "La crema catalana",
      niveles: ["Calles blancas", "La plaza", "Ropa tendida", "El campanario", "La fuente", "La siesta", "Últimas casas", "¡La gaviota!"],
      intro: "A Paco le han robado su crema catalana.", end: "Paco oyó piar a alguien muy pequeño…" },
    { place: 4, name: "Barcelona", flag: "cat", quien: "merce", dish: "El pa amb tomàquet",
      niveles: ["La Rambla", "El mercado", "Los mosaicos", "El puerto", "Las torres", "Viento de mar", "El último tejado", "¡La gaviota!"],
      intro: "Falta el último plato: el pa amb tomàquet de Mercè.", end: "¡La fiesta está completa! Con cuatro invitados más." },
  ];
  const LEVELS_PER_WORLD = 8;
  // los objetos para tu personaje: con este récord, o acabando el capítulo «w» de la historia (-1: solo con récord)
  const OBJETOS = [
    { id: "camara", name: "Cámara", art: "la cámara", pts: 5, w: 0 }, { id: "tequila", name: "Horchata", art: "la horchata", pts: 15, w: -1 },
    { id: "patomaquet", name: "Pa amb tomàquet", art: "el pa amb tomàquet", pts: 20, w: 4 }, { id: "crema", name: "Crema catalana", art: "la crema catalana", pts: 25, w: 3 },
    { id: "vino", name: "Mosto", art: "el mosto", pts: 30, w: -1 }, { id: "mangu", name: "Mangú", art: "el mangú", pts: 40, w: 1 },
    { id: "novia", name: "Amiga nueva", art: "la amiga nueva", pts: 70, w: -1 }, { id: "biberon", name: "Biberón", art: "el biberón", pts: 80, w: 2 },
  ];
  const SPECIAL_GOALS = ["dorada", "sinPoderes", "racha", "filas"];
  function makeLevel(w, n) {
    const boss = n === LEVELS_PER_WORLD - 1;
    const len = 12 + n * 2 + w * 2 + (boss ? 6 : 0);
    return { w, n, boss, len, seed: 7000 + w * 100 + n * 7, place: WORLDS[w].place, base: w * 40 + n * 6,
      foodGoal: Math.max(4, Math.round(len * 0.45)), special: boss ? "sinPoderes" : SPECIAL_GOALS[n % 4], k: 4 + w + Math.floor(n / 2),
      passed: 0, spawned: 0, rows: 0, gold: false };
  }
  function goalTexts(L) {
    const sp = { dorada: "Cómete la empanadilla dorada", sinPoderes: "No cojas ningún poder", racha: "Haz una racha de " + L.k + " seguidas", filas: "Completa una fila de tres" }[L.special];
    return [(L.boss ? "Alcanza a la gaviota" : "Llega a la meta") + " (" + L.len + " columnas)", "Come " + L.foodGoal + " bocados", sp];
  }
  // 23/12/2026: se apunta qué se ha hecho en cada nivel («h»: meta 1, comida 2, reto 3), y se suma entre intentos
  const levelDid = (w, n, b) => !!(story.h && story.h[w + "-" + n + ":" + b]);
  const levelMarked = (w, n) => [1, 2, 3].some((b) => levelDid(w, n, b));
  const levelStars = (w, n) => story[w + "-" + n] || 0;
  const worldDone = (w) => levelStars(w, LEVELS_PER_WORLD - 1) > 0;
  const objOpen = (o) => best >= o.pts || worldDone(o.w);
  const levelOpen = (w, n) => (n === 0 ? w === 0 || worldDone(w - 1) : levelStars(w, n - 1) > 0);
  const totalStars = () => Object.values(story).reduce((a, b) => a + (Number(b) || 0), 0);
  let level = null, levelResult = null;
  // dificultad dentro de un nivel: según el mundo y el nivel, y sube un poco al avanzar
  const effScore = () => (level ? Math.min(400, level.base + level.passed * 0.8) : runMode === "diario" ? runCols * 3 : score); // el reto del día: igual para todos
  function startLevel(w, n) {
    if (!levelOpen(w, n)) return false;
    level = makeLevel(w, n); levelResult = null; nextSeed = level.seed;
    goReady();
    return true;
  }
  function specialDone(L) {
    return L.special === "dorada" ? L.gold : L.special === "sinPoderes" ? runPowers === 0 : L.special === "racha" ? runMaxCombo >= L.k : L.rows >= 1;
  }
  // se acaba el nivel (ganado o no): hucha, estrellas, premio y avisos
  function finishLevel(win) {
    const L = level;
    runEarned = Math.max(0, eaten - START_EATEN);
    if (runEarned) addHucha(abil() === "propio" ? Math.round(runEarned * 1.1) : runEarned);
    const foodOk = runEarned >= L.foodGoal, specOk = specialDone(L);
    const key = L.w + "-" + L.n, prev = story[key] || 0;
    if (win) {
      if (!story.h) story.h = {};
      if (prev >= 3) for (const b of [1, 2, 3]) story.h[key + ":" + b] = 1;
      story.h[key + ":1"] = 1;
      if (foodOk) story.h[key + ":2"] = 1;
      if (specOk) story.h[key + ":3"] = 1;
      saveStory();
    }
    const now = win ? 1 + (foodOk ? 1 : 0) + (specOk ? 1 : 0) : 0;
    const stars = win ? Math.max(now, [1, 2, 3].filter((b) => levelDid(L.w, L.n, b)).length) : 0;
    let reward = 0;
    if (stars > prev) { reward = (stars - prev) * 10; story[key] = stars; saveStory(); }
    const newWorld = win && L.boss && !prev;
    if (newWorld) reward += 50 + (L.w === WORLDS.length - 1 ? 200 : 0);
    if (reward) addHucha(reward);
    levelResult = { L, win, stars, prev, reward, foodOk, specOk, newWorld, goals: goalTexts(L), hasta: Math.min(L.len, L.passed || 0) };
    emit("fin", { score, comidas: runEarned, poderes: runPowers, lugares: 0, racha: runMaxCombo, segundos: Math.round(runT), char: selectedChar().id, record: false, prev: best });
    emit("nivel", { w: L.w, n: L.n, win, stars, newWorld });
  }
  function winLevel() {
    snd.record(); vibrate([20, 40, 20]);
    burst(player.x, player.y - 10, ["#ffd23f", "#ffffff", "#f59e0b"], 30, 200);
    finishLevel(true);
    const fin = () => { setState(STATE.OVER); pressLockUntil = worldT + 0.9; };
    // al recuperar un plato por primera vez, primero la escena y luego las estrellas
    if (levelResult.newWorld) verEscena("c" + level.w + "b", fin); else fin();
  }
  function nextLevelOf(L) {
    if (L.n < LEVELS_PER_WORLD - 1) return [L.w, L.n + 1];
    if (L.w < WORLDS.length - 1) return [L.w + 1, 0];
    return null;
  }

  // ---------- Retos (17/11/2026): del día, de un amigo y por turnos ----------
  // runMode: null (partida normal), "diario" (todos el mismo recorrido hoy), "reto" (el
  // recorrido de un amigo contra su fantasma) o "turnos" (varios en el mismo móvil).
  let runMode = null, rival = null; // rival: { name, score, y: [alturas] }
  const todayKey = () => { const d = RELOJ.hoy(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  const dailySeed = (day) => { let h = 2166136261; for (const ch of "diario" + (day || todayKey())) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  function startMode(mode, seed, rv) {
    if (state !== STATE.START && state !== STATE.OVER) return false;
    level = null; levelResult = null;
    runMode = mode; rival = rv || null; nextSeed = seed;
    // el alto del móvil del amigo, que viene delante de su fantasma (los retos de antes no lo traen)
    if (rival && rival.y && rival.y[0] <= -500) rival = Object.assign({}, rival, { alto: clamp(-rival.y[0], 640 - GROUND_H, 1000 - GROUND_H), y: rival.y.slice(1) });
    goReady();
    return true;
  }

  // ---------- Recorridos con semilla (17/11/2026) ----------
  // Cada partida tiene su número (semilla). La altura de los huecos sale de un azar propio,
  // así que con el mismo número se vuela por los mismos huecos (reto del día, retos entre
  // amigos, niveles de la historia). La comida y los poderes tienen otro azar aparte.
  function seededRng(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  // 23/12/2026: el número de una partida normal sale de la semana, de quién vuela y de un azar corto. Así un
  // vuelo guardado no se puede presentar otra semana ni en nombre de otro.
  const dueno = () => { try { return String(JSON.parse(store.get("elsPanetsCuenta", "null")).u || ""); } catch (e) { return ""; } };
  function semillaDe(w, r, o) { let h = 2166136261; for (const ch of w + "|" + r + "|" + o) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return Math.floor(seededRng(h >>> 0)() * 4294967296); }
  let boleto = null, giros = 0, frenos = 0;
  let runSeed = 0, nextSeed = null, gapRng = Math.random, itemRng = Math.random;

  function resetRun() {
    if (nextSeed != null) { runSeed = nextSeed >>> 0; boleto = null; nextSeed = null; }
    else { boleto = { w: RELOJ.semana(), r: Math.floor(Math.random() * 65536), o: dueno() }; runSeed = semillaDe(boleto.w, boleto.r, boleto.o); }
    giros = 0; frenos = 0;
    gapRng = seededRng(runSeed); itemRng = seededRng(runSeed ^ 0x5bd1e995);
    cols.length = 0; particles.length = 0; floaters.length = 0; bites.length = 0; trail.length = 0; trailAcc = 0; overMsgs = []; cinta = null;
    nextGapY = null; sinceLastRow = 0;
    score = START_SCORE; eaten = START_EATEN;
    if (level) { level.passed = 0; level.spawned = 0; level.rows = 0; level.gold = false; level.puesta = false; }
    speed = speedAt(effScore()); gap = gapAt(effScore());
    pendingSpecial = false; photoPending = false; photoT = -1; camFlash = 0; girlfriend = null;
    powerT = {}; shield = false; shieldSafe = 0; sinceLastPower = 0; miniK = 1;
    lives = 0; combo = 0; runMaxCombo = 0; runPowers = 0; runPlaces = 0;
    placeFrom = placeTo = level ? level.place : startPlace(); legScore = START_SCORE - (START_SCORE % PLACE_EVERY); legCols = 0; placeT = 1; placeBanner = 0; stampBanner = false;
    if (worldOn() && !sim) MUNDO.reset(placeTo);
    runCols = 0; pagado = 0; bandGT = groundTop(); band = makeBand();
    distToSpawn = 0; lastGapY = band.h / 2 - gap / 2;
    newBest = false; medalPlayed = false;
    player.y = LH * 0.42; player.vy = 0; player.rot = 0;
    skyHour = START_SKY;
    dishSeen = Object.create(null);
    runT = 0; ghostRec = []; runStamps = [];
    continued = false;
  }

  function goReady() {
    resetRun();
    loadRanking();
    antesDeVolar();
  }

  // ---------- Lo que se ve antes de volar (24/12/2026) ----------
  // Quien abre el juego por primera vez ve de qué va (cuatro frases) y aprende a volar tocando. Al empezar
  // cada capítulo de la historia, su escena. Todo sale una sola vez y se puede saltar.
  const VISTO_KEY = "elsPanetsCuentoVisto";
  const visto = readJSON(VISTO_KEY);
  const marcaVisto = (id) => { if (!visto[id]) { visto[id] = 1; store.set(VISTO_KEY, JSON.stringify(visto)); } };
  function antesDeVolar() {
    const nuevo = store.get(TUTORIAL_KEY, null) === null;
    if (cuento && level && level.n === 0) {
      if (level.w === 0 && !visto.intro) { verEscena("intro", antesDeVolar); return; }
      if (!visto["c" + level.w + "a"]) { verEscena("c" + level.w + "a", antesDeVolar); return; }
    } else if (cuento && nuevo && runMode === null && !level && !visto.intro) { verEscena("intro", antesDeVolar); return; }
    if (nuevo && tutorial) { tutorial.empieza(); setState(STATE.TUTO); return; }
    setState(STATE.READY);
  }
  function finTutorial() {
    store.set(TUTORIAL_KEY, "1");
    cols.length = 0; particles.length = 0; floaters.length = 0;
    player.vy = 0; player.rot = 0; player.y = LH * 0.42;
    setState(STATE.READY);
  }
  // pinta una escena del cuento encima del mundo y, al acabar, deja todo como estaba
  function verEscena(id, fin) {
    if (!cuento || !cuento.ESCENAS[id]) { fin(); return; }
    const antes = [placeFrom, placeTo, placeT, skyHour];
    escena = true;
    cols.length = 0; bites.length = 0; particles.length = 0; floaters.length = 0; trail.length = 0;
    cuento.empieza(id, () => {
      escena = false; marcaVisto(id);
      [placeFrom, placeTo, placeT, skyHour] = antes;
      fin();
    });
    placeFrom = placeTo = cuento.lugar(); placeT = 1; placeBanner = 0; skyHour = cuento.hora();
    setState(STATE.CUENTO);
  }
  // lo que el tutorial y el cuento necesitan del juego
  const KIT = {
    get ctx() { return ctx; }, LW, get LH() { return LH; }, get gt() { return groundTop(); }, get pad() { return topPad; }, get t() { return worldT; },
    player, cols, GRAVITY, COL_W, text, roundRect, button, drawChar, drawFood, pildora, mano, saltar, gaviota: drawGull,
    fuente: fontOf, clic: () => snd.click(), aviso: () => snd.tick(0),
    corre: (dx) => { scroll += dx; },
    columna: (x, gapY, gap) => ({ x, gapY, gap, passed: false, food: true, kind: plainFood(), eaten: false, bob: 0, pull: 0, fdy: 0, place: worldOn() ? MUNDO.ROUTE[placeTo].col : placeTo, cty: worldOn() ? placeTo : -1, flag: placeFlag(), girl: null }),
    come: (x, y) => { player.eatT = 0.3; snd.eat(); vibrate(8); burst(x, y, BITE_COLORS, 9, 120); floaters.push({ x: x + 20, y, txt: "+3", t: 0, size: 26 }); },
    bien: () => { snd.record(); burst(player.x, player.y - 10, ["#ffd23f", "#ffffff", "#7dff9a"], 22, 180); },
    aletea: () => { player.vy = FLAP_V; snd.flap(); }, fin: finTutorial,
    premio: () => snd.record(), pasa: () => snd.tick(1), grazna: () => snd.grazna(),
    objeto: (id) => (OBJETOS.find((o) => o.id === id) || { name: "" }).name,
    yo: () => worn(selectedChar()), miNombre: () => { const c = selectedChar(); return c.name ? niceName(c.name) : "El gris"; },
  };
  const tutorial = window.ElsPanetsTutorial ? window.ElsPanetsTutorial(KIT) : null;
  const cuento = window.ElsPanetsCuento ? window.ElsPanetsCuento(KIT) : null;

  // vuelve al inicio (botón INICIO y botón «atrás»)
  function goHome() {
    escena = false;
    level = null; levelResult = null; runMode = null; rival = null; race = null;
    resetRun();
    viewIndex = charIndex;
    setState(STATE.START);
  }
  // deja la partida a medias: lo comido va a la hucha y, si era récord, se guarda
  function leaveRun() {
    if (level) { finishLevel(false); level = null; levelResult = null; goHome(); return; }
    settleRun();
    if (newBest || newProof) { const name = store.get(NAME_KEY, null); if (name) publishRecord(name); }
    goHome();
  }
  function pauseGame() {
    if (runMode === "carrera") return; // la carrera no espera
    if (state === STATE.PLAY || state === STATE.COUNT) setState(STATE.PAUSE);
  }

  function beginPlay() {
    setState(STATE.PLAY);
    player.x = Math.round(player.x * 100) / 100; player.y = Math.round(player.y * 100) / 100; // sin decimales de sobra: así la prueba sale igual
    const inicio = [player.x, player.y];
    spawnColumn(LW + 60); distToSpawn = -40; // la segunda, a la misma distancia que las demás
    flap();
    if (isCat(selectedChar())) { snd.miau(); floaters.push({ x: player.x + 34, y: player.y - 34, txt: "¡Miau!", t: 0, size: 20, color: "#ffffff" }); }
    // poder de salida comprado en la tienda
    const sp = store.get(START_KEY, "");
    if (sp && POWERS[sp] && !(level && level.special === "sinPoderes")) { store.del(START_KEY); collectPower(sp, player.x + 30, player.y); }
    // el gris: suerte de principiante
    if (abil() === "gris") lives = Math.max(lives, 1);
    empiezaCinta(inicio, sp && POWERS[sp] && !(level && level.special === "sinPoderes") ? sp : "");
    emit("partida", { char: selectedChar().id });
  }

  function flap() {
    if (raceOn() && race.stun > 0) return;
    player.vy = FLAP_V;
    apuntaToque("");
    snd.flap();
    // soplo de aire suave debajo (05/11/2026)
    if (!lowQ && !sim) for (let i = 0; i < 4; i++) particles.push({ x: player.x - 6 + Math.random() * 10, y: player.y + 18, vx: -60 - Math.random() * 50, vy: 40 + Math.random() * 50,
      life: 0.35 + Math.random() * 0.2, max: 0.55, color: "rgba(255,255,255,0.75)", r: 2.5 + Math.random() * 2.5 });
  }

  // 23/12/2026: el recorrido se calcula sobre un alto fijo (band.h) y se coloca en la pantalla de cada
  // uno. En una partida normal es el de este móvil; en el reto del día, el mismo para todos; en el reto
  // de un amigo, el de su móvil (llega como primer número del fantasma, en negativo).
  let band = { h: 0, k: 1, o: 0 }, bandGT = 0;
  function makeBand() {
    const gt = groundTop(), h = runMode === "diario" ? 544 : runMode === "reto" && rival && rival.alto ? rival.alto : gt;
    const k = Math.min(1, gt / h);
    return { h, k, o: (gt - h * k) / 2 };
  }
  const bandIn = (y) => (y - band.o) / band.k, bandOut = (y) => y * band.k + band.o;
  // si la pantalla cambia en plena partida (girar el móvil, partir la pantalla), todo se recoloca y se para
  function refit() {
    const was = band, from = bandGT, gt = groundTop();
    if (from && from !== gt) apuntaToque("G" + gt);
    bandGT = gt; band = makeBand();
    if (!from || from === gt || !cols) return;
    const same = band.h === was.h && !raceOn(), k = gt / from;
    const to = raceOn() ? (y) => y + raceOff() - Math.max(0, (from - RACE_H) * 0.5) : same ? (y) => bandOut((y - was.o) / was.k) : (y) => y * k;
    for (const c of cols) c.gapY = to(c.gapY + c.gap / 2) - c.gap / 2;
    for (const b of bites) b.y = to(b.y);
    player.y = Math.min(to(player.y), gt - 30);
    if (raceOn()) lastGapY = to(lastGapY);
    else if (!same) { lastGapY *= k; if (nextGapY != null) nextGapY *= k; }
    if (Math.abs(gt - from) > 40 && !raceOn() && (state === STATE.PLAY || state === STATE.COUNT)) {
      if (giros < 2) { giros++; shieldSafe = Math.max(shieldSafe, 1.2); } // solo las dos primeras veces: repitiéndolo no se chocaba nunca
      pauseGame();
    }
  }

  // altura de un hueco: al azar, pero sin alejarse del anterior más de lo que da tiempo a volar
  function pickGapY(prevY, g) {
    const v = runMode === "diario" ? speedAt(effScore()) : speed;
    const minY = 70, maxY = band.h - 70 - g;
    const reach = oldRules ? 210 : lerp(210, 170, clamp((v - 210) / 35, 0, 1));
    // hacia abajo solo se puede caer: a más velocidad, menos tiempo para bajar al hueco siguiente,
    // así que el escalón hacia abajo se acorta para que siempre dé tiempo (aunque se aletee al salir)
    const T = (SPACING - COL_W - 2 * CAP_OUT - 28) / v + 0.12;
    const down = oldRules ? reach : clamp(FLAP_V * T + 0.5 * GRAVITY * T * T + g - 38, 90, reach);
    const y = clamp(minY + gapRng() * (maxY - minY), prevY - reach, prevY + (powerOn("paraguas") ? Math.min(90, down) : down));
    return clamp(y, minY, maxY);
  }

  function spawnColumn(x) {
    gap = gapAt(effScore());
    if (level) level.spawned++;
    const vy = nextGapY == null ? pickGapY(lastGapY, gap) : clamp(nextGapY, 70, band.h - 70 - gap);
    lastGapY = vy;
    nextGapY = pickGapY(vy, gap);
    const y = bandOut(vy + gap / 2) - gap / 2; // donde queda en esta pantalla
    const ch = selectedChar();
    let food = itemRng() < 0.85, kind = "empanada";
    if (pendingSpecial && ch.special) { kind = ch.special; food = true; pendingSpecial = false; }
    else if (ch.kind === "dog") kind = DOG_FOODS[Math.floor(itemRng() * DOG_FOODS.length)];
    else if (isCat(ch)) kind = CAT_FOODS[Math.floor(itemRng() * CAT_FOODS.length)];
    sinceLastPower++;
    if (!SPECIALS[kind] && score >= POWER_MIN_SCORE && sinceLastPower >= POWER_GAP_COLS && itemRng() < POWER_CHANCE) {
      let pick = Object.keys(POWERS).filter((k) => !(k === "escudo" && shield) && !(k === "corazon" && lives >= 2) && !powerOn(k) && !(k === "paraguas" && runMode === "diario"));
      // la vida extra sale menos que los demás
      if (pick.length > 1 && itemRng() < 0.6) pick = pick.filter((k) => k !== "corazon");
      if (pick.length) { kind = "p_" + pick[Math.floor(itemRng() * pick.length)]; food = true; sinceLastPower = 0; }
    }
    // 16/11/2026: la comida normal a veces va arriba o abajo del hueco (cuesta más cogerla,
    // pero siempre se llega: queda a 34 del borde y se coge desde 29)
    // lluvia de panets: todas las columnas llevan comida
    if (powerOn("lluvia") && !SPECIALS[kind] && !isPower(kind)) food = true;
    // empanadilla dorada: de vez en cuando, vale 10
    if (!oldRules && !SPECIALS[kind] && !isPower(kind) && food && score >= 15 && itemRng() < (abil() === "maria" ? 0.08 : 0.05)) kind = "dorada";
    if (level && level.special === "dorada" && !level.puesta && level.spawned >= Math.floor(level.len / 2) && !SPECIALS[kind] && !isPower(kind)) { kind = "dorada"; food = true; level.puesta = true; }
    let fdy = 0;
    const normal = !SPECIALS[kind] && !isPower(kind);
    if (!oldRules && normal && food && score >= 10 && itemRng() < 0.35) fdy = (itemRng() < 0.5 ? -1 : 1) * (gap / 2 - 34);
    if (kind === "empanada") kind = plainFood(); // 05/12/2026: en la vuelta al mundo, la comida del país
    cols.push({ x, gapY: y, gap, passed: false, food, kind, eaten: false, bob: itemRng() * 6, pull: 0, fdy, place: worldOn() ? MUNDO.ROUTE[placeTo].col : placeTo, cty: worldOn() ? placeTo : -1, flag: placeFlag(), girl: kind === "novia" ? randomGirl() : null });
    // fila de tres empanadillas pequeñas entre esta columna y la siguiente, un poco apartada
    // del camino recto: riesgo a cambio de premio. Solo si los dos huecos están a una altura
    // parecida, para que dé tiempo a ir y volver.
    sinceLastRow++;
    const cyA = y + gap / 2, cyB = bandOut(nextGapY + gap / 2);
    const rain = powerOn("lluvia");
    const wantRows = level && level.special === "filas" && sinceLastRow >= 2 && Math.abs(cyB - cyA) <= 80;
    if (!oldRules && (rain || wantRows || (score >= 20 && sinceLastRow >= 3 && Math.abs(cyB - cyA) <= 80 && itemRng() < 0.45))) {
      sinceLastRow = 0;
      const mx = x + COL_W + (SPACING - COL_W) / 2, mid = (cyA + cyB) / 2;
      let side = itemRng() < 0.5 ? -1 : 1;
      if (mid + side * 40 < 70 || mid + side * 40 > groundTop() - 70) side = -side;
      const row = { n: 0 };
      for (let i = -1; i <= 1; i++) {
        bites.push({ x: mx + i * 36, y: mid + side * (i === 0 ? 40 : 28), row, eaten: false, pull: 0, ph: i * 0.9,
          kind: ch.kind === "dog" ? DOG_FOODS[Math.floor(itemRng() * DOG_FOODS.length)] : isCat(ch) ? CAT_FOODS[Math.floor(itemRng() * CAT_FOODS.length)] : plainFood() });
      }
    }
  }

  // dónde está la comida de una columna (con el imán, va hacia el personaje).
  // Devuelve siempre el mismo objeto: hay que usarlo antes de volver a llamar.
  const FP = { x: 0, y: 0 };
  function foodPos(c) {
    const bx = c.x + COL_W / 2, by = c.gapY + c.gap / 2 + c.fdy + Math.sin(c.bob) * 5;
    if (!c.pull) { FP.x = bx; FP.y = by; return FP; }
    const p = smooth(Math.min(1, c.pull));
    FP.x = lerp(bx, player.x + 1, p); FP.y = lerp(by, player.y - 5, p);
    return FP;
  }
  function bitePos(b) {
    if (!b.pull) { FP.x = b.x; FP.y = b.y; return FP; }
    const p = smooth(Math.min(1, b.pull));
    FP.x = lerp(b.x, player.x + 1, p); FP.y = lerp(b.y, player.y - 5, p);
    return FP;
  }
  // una empanadilla pequeña vale 1 punto; la fila entera, 2 más
  function eatBite(b, x, y) {
    b.eaten = true;
    player.eatT = 0.3;
    eaten++;
    emit("come", 1);
    addScore(1);
    snd.eat();
    vibrate(8);
    burst(x, y, BITE_COLORS, 7, 110);
    if (raceOn()) raceTurbo(TURBO_BITE);
    if (++b.row.n === 3) {
      if (level) level.rows++;
      addScore(2, x, y - 18);
      floaters.push({ x: Math.max(x, 90), y: y - 46, txt: "¡FILA ENTERA!", t: 0, size: 20, color: "#fff" });
      emit("fila");
    }
    if (selectedChar().special && !raceOn() && eaten % specialEvery(selectedChar()) === 0) pendingSpecial = true;
  }
  const BITE_COLORS = ["#f2a93b", "#c96d16", "#ffe2a0"];

  function collectPower(k, x, y) {
    const p = POWERS[k];
    if (k === "escudo") shield = true;
    else if (k === "corazon") lives = Math.min(2, lives + 1);
    else powerT[k] = powerTime(k);
    runPowers++;
    emit("poder", k);
    floaters.push({ x: Math.max(x, 90), y: y - 44, txt: p.label, t: 0, size: 22, color: "#fff" });
    burst(x, y, p.colors, 18, 150);
    vibrate(15);
    snd.power();
  }

  // el escudo se rompe: te salva y durante un momento atraviesas las columnas
  function breakShield() {
    shield = false;
    shieldSafe = 1.3;
    burst(player.x, player.y - 5, POWERS.escudo.colors, 20, 170);
    floaters.push({ x: Math.max(player.x + 20, 90), y: player.y - 50, txt: "¡SALVADO!", t: 0, size: 22, color: "#fff" });
    vibrate(30);
    snd.shieldPop();
  }

  function collectSpecial(kind, x, y) {
    const sp = SPECIALS[kind];
    emit("especial", kind);
    addScore(kind === "camara" && abil() === "blanco" ? 7 : 5, x, y - 20);
    floaters.push({ x, y: y - 52, txt: sp.label, t: 0, size: 22, color: "#fff" });
    burst(x, y, sp.colors, 22, 170);
    vibrate(kind === "camara" ? [10, 40, 10] : 20);
    if (kind === "camara") { photoPending = true; snd.shutter(); }
    else if (kind === "novia" || kind === "patomaquet" || kind === "crema" || kind === "mangu" || kind === "biberon") snd.power();
    else if (kind === "vino") snd.mosto();
    else snd.horchata();
  }

  function addScore(n, x, y) {
    if (raceOn()) return; // en la carrera cuenta la distancia
    if (powerOn("doble")) n *= 2;
    score += n;
    scorePop = 1;
    if (n > 1 && x != null) floaters.push({ x, y, txt: "+" + n, t: 0 });
    // lugar nuevo cada 40 puntos
    if (state === STATE.PLAY && !level && score - legScore >= PLACE_EVERY && legCols >= LEG_COLS) {
      const pi = (placeTo + 1) % nPlaces();
      legScore = score; legCols = 0;
      placeFrom = placeT < 1 ? placeFrom : placeTo;
      placeTo = pi; placeT = 0; placeBanner = 3.2; stampBanner = false;
      if (worldOn() && !sim) MUNDO.cross(pi, scroll);
      snd.place();
      runPlaces++;
      emit("lugar", { i: pi, score, n: runPlaces, poderes: runPowers });
    }
    // pasaporte: el sello del país en el que estás (también el de salida, con el primer punto)
    if (state === STATE.PLAY && worldOn() && !pass.s[MUNDO.ROUTE[placeTo].id]) arrive(placeTo);
    // la velocidad y el hueco los marca la curva de dificultad (speedAt y gapAt)
  }

  // cierra la cuenta de la partida: lo comido va a la hucha y, si es récord, se guarda
  const TRUCADA = START_SCORE > 0 || START_EATEN > 0; // partida de prueba que no empieza de cero: no cuenta para nada
  let newProof = false, runQ = "";
  function settleRun() {
    freeStart++;
    prevBest = best;
    runQ = cierraCinta() ? JSON.stringify(ultimaCinta) : "";
    newProof = false;
    runFly = 0;
    if (runMode === "turnos") {
      runEarned = Math.max(0, eaten - START_EATEN);
      if (runEarned) addHucha(runEarned);
      emit("fin", { score, comidas: runEarned, poderes: runPowers, lugares: runPlaces, racha: runMaxCombo, segundos: Math.round(runT), char: selectedChar().id, record: false, prev: best });
      return;
    }
    runEarned = Math.max(0, eaten - START_EATEN);
    if (runEarned) addHucha(abil() === "propio" ? Math.round(runEarned * 1.1) : runEarned);
    runFly = Math.floor(runCols / 2); // volar también da: un panet cada dos columnas
    if (runFly) addHucha(runFly);
    saveKm();
    emit("fin", { score, comidas: runEarned + pagado, poderes: runPowers, lugares: runPlaces, racha: runMaxCombo,
      segundos: Math.round(runT), char: selectedChar().id, record: score > best, prev: best });
    // la mejor marca que se puede demostrar, con sus toques: es la que va al ranking
    if (runQ && runMode !== "turnos" && score > (readJSON(PROOF_KEY).p || 0)) { store.set(PROOF_KEY, JSON.stringify({ p: score, q: runQ, f: eaten })); newProof = true; }
    if (score > best && !TRUCADA) {
      best = score;
      newBest = true;
      store.set(BEST_KEY, best);
      store.set(BEST_FOOD_KEY, eaten);
      ghost = ghostRec.slice();
      store.set(GHOST_KEY, JSON.stringify(ghost));
    }
  }

  const CRASH_COLORS = ["#ffffff", "#ffd166", "#ef476f"];
  function crash() {
    if (state !== STATE.PLAY) return;
    if (sim && !rep) { if (raceOn()) raceCrash(); simDead = true; return; }
    if (LOCAL && window.elsPanetsPrueba && window.elsPanetsPrueba.inmortal) return;
    if (raceOn()) { raceCrash(); return; }
    // vida extra: se salva, sube un poco y atraviesa las columnas un momento
    if (lives > 0) {
      lives--;
      shieldSafe = 1.6;
      player.y = Math.min(player.y, groundTop() - 70); player.vy = FLAP_V;
      burst(player.x, player.y - 5, POWERS.corazon.colors, 20, 170);
      floaters.push({ x: Math.max(player.x + 20, 90), y: player.y - 50, txt: "¡TE SALVA EL CORAZÓN!", t: 0, size: 20, color: "#fff" });
      vibrate(30); snd.shieldPop();
      return;
    }
    if (rep) { simDead = true; return; }
    snd.hit();
    if (isCat(selectedChar())) snd.bufido();
    vibrate([40, 30, 60]);
    flashT = 1;
    burst(player.x, player.y, CRASH_COLORS, 16, 160);
    if (canContinue()) { setState(STATE.SEGUIR); return; }
    snd.fall();
    player.vy = Math.min(player.vy, -120);
    finishCrash();
  }
  const canContinue = () => !continued && !level && runMode === null && !sim && eaten - START_EATEN >= SEGUIR_COST;
  // sí: se paga, vuelve al hueco de la columna que tiene delante y no choca durante un rato
  function acceptSeguir() {
    apuntaToque("S");
    continued = true;
    eaten -= SEGUIR_COST; pagado = SEGUIR_COST;
    const c = cols.find((q) => q.x + COL_W + CAP_OUT > player.x - 20);
    player.y = c ? c.gapY + c.gap / 2 + 5 : LH * 0.42; player.vy = 0; player.rot = 0;
    shieldSafe = 2.4;
    floaters.push({ x: Math.max(player.x + 20, 90), y: player.y - 50, txt: "¡SEGUIMOS!", t: 0, size: 22, color: "#fff" });
    snd.shieldPop();
    emit("seguir", { score });
    setState(STATE.COUNT);
  }
  function declineSeguir() {
    snd.fall();
    player.vy = Math.min(player.vy, -120);
    finishCrash();
  }
  function finishCrash() {
    if (level) { finishLevel(false); overMsgs = []; setState(STATE.DYING); return; }
    settleRun();
    const sem = window.ElsPanetsSemana && !TRUCADA ? window.ElsPanetsSemana.apunta(score, runMode, runQ) : null; // clasificación semanal
    overMsgs = runMode === "turnos" ? [] : buildOverMessages(sem);
    // reto de un amigo: ¿le has ganado?
    if (runMode === "reto" && rival) overMsgs.unshift(score > rival.score ? { txt: "¡Le has ganado a " + rival.name + "! (" + rival.score + ")", color: "#7dff9a" }
      : score === rival.score ? { txt: "¡Empate con " + rival.name + "!", color: "#ffd23f" } : { txt: rival.name + " te gana: " + rival.score + " puntos", color: "#fff" });
    if (runMode === "diario") overMsgs.unshift({ txt: "Reto del día: " + score + " puntos", color: "#ffd23f" });
    // media hora jugando: un aviso amable (solo al acabar, nunca en mitad de la partida)
    if (restOn && playSecs >= 1800) { playSecs = 0; overMsgs.push({ txt: "Llevas media hora jugando. ¿Un descanso?", color: "#bfe8ff" }); }
    if (!TRUCADA) emit("partidaFin", { mode: runMode, score, seed: runSeed, q: runQ, y: ghostRec.slice(0, GHOST_MAX), char: selectedChar().id, flag: flagOf(selectedChar()), name: store.get(NAME_KEY, "") || "" });
    setState(STATE.DYING);
  }

  const PLAYED_KEY = "elsPanetsSinNombre";
  let nameAsked = false; // una vez por sesión, aunque se cancele
  function finishDying() {
    const name = store.get(NAME_KEY, null), jugadas = (Number(store.get(PLAYED_KEY, 0)) || 0) + 1;
    if (!name && !level) store.set(PLAYED_KEY, jugadas);
    const askName = !level && runMode === null && best > 0 && !name && !nameAsked && jugadas >= 3;
    if (((newBest || newProof) && name) || askName) {
      if (!name) { nameAsked = true; setState(STATE.NAME); showNameOverlay(); return; }
      publishRecord(name);
    }
    goOver();
  }

  function goOver() {
    setState(STATE.OVER);
    if (runMode === "turnos") setTimeout(() => emit("turnoFin", { score }), 600);
    pressLockUntil = worldT + 0.7;
    if (newBest) setTimeout(() => snd.record(), 350);
  }

  // ---------- «¡Casi!» y a quién adelantas del ranking (12/11/2026) ----------
  let rankCache = null, prevBest = 0, runEarned = 0, runFly = 0, overMsgs = [], simDead = false;
  // los 50 mejores; el módulo de Firebase los guarda 10 minutos, así que casi nunca lee
  function loadRanking() {
    const lb = window.TacoLeaderboard;
    if (!lb || !lb.ranking) return;
    lb.ranking().then((r) => { rankCache = limpia(r); mirar(r.map((x) => x.q), () => { rankCache = limpia(r); }); }).catch(() => {});
  }
  // «ESTADOS UNIDOS» → «Estados Unidos» (los nombres de los países están guardados en mayúsculas)
  const bonito = (n) => String(n || "").toLowerCase().replace(/(^|[\s-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase()).replace(/ (De|Del|La|El|Y) /g, (m) => m.toLowerCase());
  const niceName = (n) => { n = String(n || "").trim(); return n.length <= 2 ? n : n.charAt(0).toUpperCase() + n.slice(1).toLowerCase(); };
  function nextGoal() {
    // lo siguiente que se desbloquea con un récord más alto que el que tienes
    const goals = [];
    for (const o of OBJETOS) if (!objOpen(o)) goals.push([o.pts, o.art]);
    for (const k of SPECIES_KEYS) if (SPECIES[k].pts > best) goals.push([SPECIES[k].pts, SPECIES[k].art]);
    goals.sort((a, b) => a[0] - b[0]);
    return goals[0] || null;
  }
  // «Te faltó 1» / «Te faltaron 3»
  const faltan = (n, pasado) => (pasado ? (n === 1 ? "Te faltó " : "Te faltaron ") : n === 1 ? "Te falta " : "Te faltan ") + n;
  // lo que has desbloqueado con el récord de esta partida: objetos y animales para tu personaje
  function unlockedNow() {
    if (!newBest) return null;
    const nw = OBJETOS.filter((o) => o.pts > prevBest && o.pts <= best && !worldDone(o.w)).map((o) => [o.pts, o.art])
      .concat(SPECIES_KEYS.filter((k) => SPECIES[k].pts > prevBest && SPECIES[k].pts <= best).map((k) => [SPECIES[k].pts, SPECIES[k].art])).sort((a, b) => a[0] - b[0]);
    if (!nw.length) return null;
    return { txt: "¡Nuevo para tu personaje: " + nw[nw.length - 1][1] + "!" + (nw.length > 1 ? " Y " + (nw.length - 1) + " más" : ""), color: "#7dff9a" };
  }
  // el viaje: cuánto queda para salir del siguiente país
  function tripMessage() {
    if (!worldOn() || runMode !== null || score < 1 || passCount() >= nPlaces()) return null;
    const i = startPlace(), next = MUNDO.ROUTE[i + 1];
    if (i !== placeTo && !pass.s[MUNDO.ROUTE[i].id]) return { txt: "¡Próxima salida: " + bonito(MUNDO.ROUTE[i].name) + "!", color: "#7dff9a" };
    if (!next) return null;
    const km = kmOf(i);
    return { txt: faltan(KM_NEXT - km) + " para viajar a " + bonito(next.name), color: "#fff", bar: clamp(km / KM_NEXT, 0.02, 1) };
  }
  function buildOverMessages(sem) {
    const out = [], nuevo = unlockedNow(), viaje = tripMessage();
    if (best < 10 && score < 4 && !level) out.push({ txt: "Truco: toca justo cuando empiece a caer", color: "#ffd23f" });
    if (nuevo) out.push(nuevo);
    if (runStamps.length) out.push({ txt: (runStamps.length > 1 ? "Sellos nuevos: " : "Sello nuevo: ") + runStamps.slice(-2).join(" y ") + (runStamps.length > 2 ? " y " + (runStamps.length - 2) + " más" : ""), color: "#ffd23f" });
    if (!newBest && best > 0 && score > 0 && best - score <= Math.max(3, Math.round(best * 0.2))) {
      out.push({ txt: score === best ? "¡Igualas tu récord! Uno más y lo superas" : "¡Casi! " + faltan(best - score + 1, true) + " para tu récord", color: "#ffd23f", bar: clamp(score / (best + 1), 0, 1) });
    } else {
      const g = nextGoal();
      if (g) {
        const n = g[0] - score, casi = n <= Math.min(25, Math.max(3, Math.round(g[0] * 0.25)));
        out.push({ txt: casi ? "¡Casi! " + faltan(n, true) + " para desbloquear " + g[1] : "Llega a " + g[0] + " para desbloquear " + g[1], color: casi ? "#ffd23f" : "#fff", bar: clamp(best / g[0], 0, 1) });
      }
    }
    const lb = window.TacoLeaderboard, me = lb && lb.myId ? lb.myId() : null;
    const others = (rankCache || []).filter((r) => r.id !== me && typeof r.score === "number" && r.name);
    if (sem && sem.alto) out.splice(nuevo ? 1 : 0, 0, sem); // adelantas a un amigo esta semana
    else if (sem) out.push(sem);
    if (others.length && score > 0 && (!sem || newBest)) {
      const passed = newBest ? others.filter((r) => r.score >= prevBest && r.score < score).sort((a, b) => b.score - a.score) : [];
      if (passed.length) out.push({ txt: "¡Has adelantado a " + cleanName(passed[0].name) + (passed.length > 1 ? " y " + (passed.length - 1) + " más" : "") + "!", color: "#7dff9a" });
      else {
        const above = others.filter((r) => r.score >= score).sort((a, b) => a.score - b.score)[0];
        if (above) out.push({ txt: faltan(above.score - score + 1) + " para pasar a " + cleanName(above.name), color: "#fff" });
        else if (newBest) out.push({ txt: "¡Eres el número 1 del ranking!", color: "#7dff9a" });
      }
    }
    if (viaje) out.splice(Math.min(out.length, nuevo ? 2 : 1), 0, viaje);
    return out.slice(0, 3); // tres como mucho, lo más importante primero
  }

  // migas con contorno, del color de cada plato (mismo orden que comidas.js), y un aro suave que se abre
  const MIGAS = [["#f2d27a", "#fff2c9", "#5a9a3a"], ["#e0a04a", "#f6cf8a"], ["#f0c24a", "#d99a2a"], ["#4f9a3a", "#f2e6c8"], ["#f2c14e", "#d9432f", "#5fae3f"], ["#d98f3f", "#7a4424", "#5fae3f"], ["#ffffff", "#f08a5a", "#2a2a2e"], ["#fbf3e2", "#e9d7b8", "#c98a4a"],
    ["#e0a04a", "#c97a2a"], ["#8a5a2e", "#6fae3f"], ["#f2e2c0", "#c9683a", "#ffffff"], ["#f2c14e", "#d9432f", "#e8b070"], ["#e8a850", "#c97a2a", "#f8d89a"], ["#f2b52e", "#e5533d", "#4f9a3a"], ["#d9c58a", "#a83a6a", "#ffffff"]];
  function migas(x, y, cs) {
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * 6.283 + Math.random() * 0.4, v = 130 * (0.55 + Math.random() * 0.6);
      particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, life: 0.5 + Math.random() * 0.4, max: 0.9, color: cs[i % cs.length], r: 2.2 + Math.random() * 2.4, a: a, w: (Math.random() - 0.5) * 7 });
    }
    particles.push({ x, y, vx: 0, vy: 0, life: 0.4, max: 0.4, color: "#fff8e0", r: 12, aro: true });
  }
  function burst(x, y, colors, n, sp) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, v = sp * (0.4 + Math.random() * 0.8);
      particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, life: 0.5 + Math.random() * 0.4, max: 0.9,
        color: colors[i % colors.length], r: 1.6 + Math.random() * 2.6 });
    }
  }

  // ---------- Récord y ranking ----------
  const nameOverlay = document.getElementById("nameOverlay");
  const nameInput = document.getElementById("nameInput");
  const nameSubmit = document.getElementById("nameSubmit");

  const nameMsg = document.getElementById("nameMsg");

  // ---------- Nombres: filtro sencillo de palabrotas (castellano y catalán) ----------
  // Se quitan tildes, números que hacen de letra y letras repetidas antes de mirar.
  // trozos que no pueden salir en ninguna parte del nombre
  const BAD_PARTS = ["puta", "puto", "mierd", "merda", "cabron", "gilipoll", "joder", "jodid", "follar", "follad", "coño",
    "hijoput", "maricon", "polla", "zorra", "pendej", "capull", "subnorm", "imbecil", "culo", "sexo", "porno",
    "cagon", "cagad", "mecago", "cagoen", "malparit", "bagassa", "collons", "cojon", "huevon", "guevon", "gonorrea", "mamaguev",
    "violad", "violar", "retras", "mongol", "hitler", "fuck", "shit", "bitch", "nigg", "pajer", "chocho",
    "carallot", "bastard", "idiota", "estupid"];
  // palabras que solo se quitan si van sueltas (dentro de otras son normales: Penélope, Vergara…)
  const BAD_WORDS = ["pene", "teta", "tetas", "caca", "nazi", "paja", "pito", "pedo", "ano", "guarra", "guarro", "perra", "figa",
    "cony", "cabro", "pixa", "verga", "marica", "marico", "facha", "fatxa"];
  const LEET = { 0: "o", 1: "i", 3: "e", 4: "a", 5: "s", 7: "t", "@": "a", $: "s", "€": "e" };
  function nameBad(name) {
    const crudo = String(name || "").normalize("NFKC");
    if (/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/.test(crudo)) return true; // letras que no se ven o que dan la vuelta al texto
    if (/[\u0370-\u052f]/.test(crudo) && /[a-z]/i.test(crudo)) return true; // letras griegas o rusas mezcladas con las nuestras, para colar una palabrota
    let s = crudo.toLowerCase().replace(/ñ/g, "\u0001").normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/\u0001/g, "ñ");
    s = s.replace(/[013457@$€]/g, (ch) => LEET[ch]);
    const words = s.split(/[^a-zñ]+/).filter(Boolean), all = words.join("");
    // «puuuta» y «pollllla»: las letras repetidas tres veces o más se dejan en una y en dos
    const forms = [all, all.replace(/(.)\1{2,}/g, "$1"), all.replace(/(.)\1{2,}/g, "$1$1"), all.replace(/v/g, "u")];
    for (const f of forms) for (const b of BAD_PARTS) if (f.includes(b)) return true;
    for (const w of words.concat(all)) if (BAD_WORDS.includes(w)) return true;
    return false;
  }
  // "" si vale; si no, lo que hay que decirle al jugador
  function nameProblem(name) {
    const n = String(name || "").trim();
    if (!n) return "Escribe un nombre";
    if (n.length > 12) return "Como mucho, 12 letras";
    if (nameBad(n)) return "Ese nombre no vale. Elige otro, por favor";
    return "";
  }
  // los nombres del ranking que no pasan el filtro se enseñan como «Jugador»
  const cleanName = (n) => { n = String(n || "").trim().slice(0, 12); return !n || nameBad(n) ? "Jugador" : n; };

  function showNameOverlay() {
    nameOverlay.classList.remove("hidden");
    nameInput.value = "";
    nameMsg.textContent = "";
    setTimeout(() => nameInput.focus(), 50);
  }

  // ---------- Envío del récord (16/11/2026) ----------
  // El récord se apunta como pendiente y se envía cuando se puede: al momento, al
  // volver la conexión o en el siguiente arranque. En el ordenador no se envía nada
  // al ranking de verdad (salvo con ?enviar), y las partidas de prueba nunca se envían.
  const PENDING_KEY = "elsPanetsPendiente", BEST_FOOD_KEY = "elsPanetsBestComidas", RANK_NEW_KEY = "elsPanetsRankingNuevo";
  const CAN_SEND = !LOCAL || QS.has("enviar");
  const TEST_RUN = START_SCORE > 0 || START_EATEN > 0 || QS.has("prueba");
  let syncing = false;
  function syncRecord() {
    const lb = window.TacoLeaderboard, name = store.get(NAME_KEY, null);
    if (syncing || !CAN_SEND || !lb || !lb.submitScore || !name || best <= 0 || store.get(PENDING_KEY, null) !== "1") return;
    syncing = true;
    const pr = readJSON(PROOF_KEY), sent = pr.p || 0;
    lb.submitScore(name, flagOf(selectedChar()), pr.q ? pr : null).then((r) => {
      syncing = false;
      if (r === "sin-red") return;                 // se queda pendiente
      if (r === "espera") { setTimeout(syncRecord, 60000); return; } // la base pide que pase más tiempo: se vuelve a intentar
      if ((readJSON(PROOF_KEY).p || 0) > sent || store.get(NAME_KEY, null) !== name) { syncRecord(); return; } // cambió mientras se enviaba
      store.del(PENDING_KEY);
    }, () => { syncing = false; });
  }
  function queueRecord() {
    if (TEST_RUN || best <= 0 || !store.get(NAME_KEY, null)) return;
    store.set(PENDING_KEY, "1");
    syncRecord();
  }
  // al estrenar esta versión, el récord que ya había en el móvil sube al ranking nuevo
  if (store.get(RANK_NEW_KEY, null) === null) {
    store.set(RANK_NEW_KEY, "1");
    if (best > 0 && store.get(NAME_KEY, null)) store.set(PENDING_KEY, "1");
  }
  window.addEventListener("online", syncRecord);
  window.addEventListener("tacoLeaderboardReady", syncRecord);
  setTimeout(syncRecord, 2500);

  function publishRecord(name) {
    recordHolder = name;
    store.set(HOLDER_KEY, name);
    queueRecord();
  }
  // cambiar de nombre (Ajustes): también cambia en el ranking
  function setPlayerName(name) {
    name = String(name || "").trim().slice(0, 12);
    if (nameProblem(name)) return false;
    store.set(NAME_KEY, name);
    if (best > 0) publishRecord(name);
    return true;
  }

  function submitName() {
    const name = nameInput.value.trim().slice(0, 12);
    const bad = nameProblem(name);
    if (bad) { nameMsg.textContent = bad; return; }
    store.set(NAME_KEY, name);
    publishRecord(name);
    nameOverlay.classList.add("hidden");
    goOver();
  }
  nameSubmit.addEventListener("click", submitName);
  document.getElementById("nameLater").addEventListener("click", () => closeOverlays());
  nameInput.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter") submitName(); });

  const lbOverlay = document.getElementById("leaderboardOverlay");
  const lbList = document.getElementById("leaderboardList");
  document.getElementById("leaderboardClose").addEventListener("click", () => lbOverlay.classList.add("hidden"));

  // bandera pequeña como imagen, para el ranking y el panel del admin
  const FLAG_NAMES = { ve: "Venezuela", ec: "Ecuador", cat: "Cataluña", do: "R. Dominicana", hn: "Honduras" };
  // ---------- Banderas de todo el mundo (12/11/2026) ----------
  // Las cinco de los personajes están dibujadas a mano; el resto sale de los emojis
  // de bandera con la letra «Twemoji Country Flags» (style.css), igual en todos los móviles.
  const WORLD_CODES = ("ad ae af ag ai al am ao aq ar as at au aw ax az ba bb bd be bf bg bh bi bj bl bm bn bo bq br bs bt bw by bz " +
    "ca cc cd cf cg ch ci ck cl cm cn co cr cu cv cw cx cy cz de dj dk dm dz ee eg eh er es et fi fj fk fm fo fr ga gb gd ge gf gg gh gi " +
    "gl gm gn gp gq gr gs gt gu gw gy hk hr ht hu id ie il im in io iq ir is it je jm jo jp ke kg kh ki km kn kp kr kw ky kz la lb lc li " +
    "lk lr ls lt lu lv ly ma mc md me mf mg mh mk ml mm mn mo mp mq mr ms mt mu mv mw mx my mz na nc ne nf ng ni nl no np nr nu nz om pa " +
    "pe pf pg ph pk pl pm pn pr ps pt pw py qa re ro rs ru rw sa sb sc sd se sg sh si sk sl sm sn so sr ss st sv sx sy sz tc td tf tg th " +
    "tj tk tl tm tn to tr tt tv tw tz ua ug us uy uz va vc vg vi vn vu wf ws xk ye yt za zm zw").split(" ");
  const SUB_FLAGS = { eng: ["gbeng", "Inglaterra"], sct: ["gbsct", "Escocia"], wls: ["gbwls", "Gales"] };
  const WORLD_SET = new Set(WORLD_CODES.concat(Object.keys(SUB_FLAGS)));
  const regionNames = (() => { try { return new Intl.DisplayNames(["es"], { type: "region" }); } catch (e) { return null; } })();
  function flagName(f) {
    if (FLAG_NAMES[f]) return FLAG_NAMES[f];
    if (!WORLD_SET.has(f)) return "";
    if (SUB_FLAGS[f]) return SUB_FLAGS[f][1];
    let n = "";
    try { n = regionNames ? regionNames.of(f.toUpperCase()) : ""; } catch (e) {}
    return n || f.toUpperCase();
  }
  function flagEmoji(f) {
    if (SUB_FLAGS[f]) return "\u{1F3F4}" + [...SUB_FLAGS[f][0]].map((ch) => String.fromCodePoint(0xe0000 + ch.charCodeAt(0))).join("") + "\u{E007F}";
    return String.fromCodePoint(...[...f.toUpperCase()].map((ch) => 0x1f1e6 + ch.charCodeAt(0) - 65));
  }
  const FLAG_FONT = '"Twemoji Country Flags", "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
  // la bandera dibujada una vez en un lienzo, recortada a su tamaño
  const emojiFlags = {};
  let flagsReady = false; // ya llegó la letra de las banderas (o se dejó de esperar)
  function emojiFlagCanvas(f) {
    if (!flagsReady) return null; // mientras llega, no se guarda nada a medias
    if (emojiFlags[f] !== undefined) return emojiFlags[f];
    const S = 80, cv = document.createElement("canvas");
    cv.width = cv.height = S;
    const c = cv.getContext("2d");
    c.font = "60px " + FLAG_FONT; c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText(flagEmoji(f), S / 2, S / 2 + 4);
    let box = null;
    try {
      const d = c.getImageData(0, 0, S, S).data;
      let x0 = S, y0 = S, x1 = -1, y1 = -1;
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (d[(y * S + x) * 4 + 3] > 60) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (x1 > x0 && y1 > y0) box = { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
    } catch (e) {}
    emojiFlags[f] = box ? { cv, box } : null;
    return emojiFlags[f];
  }
  // cuando llega la letra de las banderas, se vuelven a dibujar
  if (document.fonts && document.fonts.load) {
    const ready = () => {
      if (flagsReady) return;
      flagsReady = true;
      for (const k of Object.keys(emojiFlags)) delete emojiFlags[k];
      for (const k of Object.keys(flagImgs)) if (!FLAG_NAMES[k]) delete flagImgs[k];
    };
    document.fonts.load("60px \"Twemoji Country Flags\"", "\u{1F1EA}\u{1F1F8}").then(ready, ready);
    setTimeout(ready, 5000); // sin conexión: se usan los emojis del móvil
  } else flagsReady = true;
  // la bandera estirada a lo largo de toda la cinta, igual que las cinco dibujadas a mano
  function drawWorldBand(x, y, w, h, f) {
    const e = emojiFlagCanvas(f);
    if (e) {
      const b = e.box, k = Math.max(1, Math.round(b.h * 0.05)); // sin el borde redondeado
      ctx.drawImage(e.cv, b.x + k, b.y + k, b.w - 2 * k, b.h - 2 * k, x, y, w, h);
    } else { ctx.fillStyle = "#f4ead6"; ctx.fillRect(x, y, w, h); }
    ctx.strokeStyle = "rgba(60,40,20,0.35)"; ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  }

  const flagImgs = {};
  function flagImg(f) {
    if (!FLAG_NAMES[f] && !WORLD_SET.has(f)) return "";
    if (!FLAG_NAMES[f] && !flagsReady) return `<span class="lbFlag flagEmoji" title="${flagName(f)}">${flagEmoji(f)}</span>`;
    if (!flagImgs[f]) {
      const cv = document.createElement("canvas");
      cv.width = (COL_W - 2) * 2; cv.height = FLAG_H * 2;
      const keep = ctx; ctx = cv.getContext("2d"); ctx.scale(2, 2);
      drawFlagBand(0, 0, COL_W - 2, FLAG_H, f);
      ctx = keep;
      flagImgs[f] = cv.toDataURL();
    }
    return `<img class="lbFlag" src="${flagImgs[f]}" alt="${flagName(f)}">`;
  }

  const lbTabs = document.getElementById("lbTabs");
  const lbWeek = document.getElementById("lbWeek");
  let lbMode = "";
  lbTabs.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-tab]");
    if (!b) return;
    snd.click(); showLeaderboard(b.dataset.tab);
  });

  function showLeaderboard(mode) {
    lbOverlay.classList.remove("hidden");
    const cfg = adminConfig(), sem = window.ElsPanetsSemana, cta = window.ElsPanetsCuenta;
    // la primera vez, o si hay un aviso, se abre por los amigos (si los tienes)
    if (mode) lbMode = mode;
    else if (sem && sem.aviso()) lbMode = "amigos";
    else if (!lbMode) lbMode = cta && cta.user() && cta.friends().length ? "amigos" : "jugadores";
    // el ranking por países y la bandera junto al nombre los enciende el admin
    if (lbMode === "paises" && !cfg.rankingPaises) lbMode = "jugadores";
    lbTabs.querySelector('[data-tab="paises"]').classList.toggle("hidden", !cfg.rankingPaises);
    for (const b of lbTabs.querySelectorAll("button")) b.classList.toggle("on", b.dataset.tab === lbMode);
    lbWeek.classList.toggle("hidden", lbMode !== "amigos");
    lbList.classList.toggle("hidden", lbMode === "amigos");
    if (lbMode === "amigos") { if (sem) sem.abre(lbWeek); return; }
    lbList.innerHTML = '<li class="lbEmpty">Cargando…</li>';
    if (!window.TacoLeaderboard) { lbList.innerHTML = '<li class="lbEmpty">Sin conexión al ranking</li>'; return; }
    const me = window.TacoLeaderboard.myId ? window.TacoLeaderboard.myId() : null;
    const note = '<li class="lbEmpty lbNote">Los 50 mejores. Se actualiza cada 10 minutos.</li>';
    if (lbMode === "paises") {
      window.TacoLeaderboard.ranking().then((rows) => {
        const by = {};
        mirar((rows || []).map((r) => r.q));
        for (const r of limpia(rows)) {
          if (!flagName(r.flag)) continue;
          const c = by[r.flag] || (by[r.flag] = { f: r.flag, pts: 0, n: 0 });
          c.pts += Number(r.score) || 0; c.n++;
        }
        const list = Object.values(by).sort((a, b) => b.pts - a.pts);
        if (!list.length) { lbList.innerHTML = '<li class="lbEmpty">Aún no hay récords con bandera</li>'; return; }
        lbList.innerHTML = list.map((c, i) => {
          const cls = i < 3 ? ` class="top${i + 1}"` : "";
          return `<li${cls}><span class="lbRank">${i + 1}</span>${flagImg(c.f)}<span class="lbName">${flagName(c.f)} <small>(${c.n})</small></span><span class="lbScore">${c.pts}</span></li>`;
        }).join("") + '<li class="lbEmpty lbNote">Suma de los récords de cada país entre los 50 mejores.</li>';
      }).catch(() => { lbList.innerHTML = '<li class="lbEmpty">No se pudo cargar el ranking</li>'; });
      return;
    }
    const pinta = (rows) => {
      if (lbMode !== "jugadores") return;
      rankCache = rows;
      if (!rows || !rows.length) { lbList.innerHTML = '<li class="lbEmpty">Aún no hay puntuaciones. ¡Sé el primero!</li>'; return; }
      lbList.innerHTML = rows.map((r, i) => {
        const name = cleanName(r.name).replace(/[<>&"']/g, "");
        const cls = [i < 3 ? "top" + (i + 1) : "", r.id === me ? "lbMe" : ""].join(" ").trim();
        const fl = cfg.banderaRanking ? flagImg(r.flag) : "";
        return `<li${cls ? ` class="${cls}"` : ""}><span class="lbRank">${i + 1}</span>${fl}<span class="lbName">${name}${r.id === me ? " <small>(tú)</small>" : ""}</span>${r.pend ? '<small class="lbPend">comprobando…</small>' : ""}<span class="lbScore">${Number(r.score) || 0}</span></li>`;
      }).join("") + note;
    };
    window.TacoLeaderboard.ranking().then((todas) => {
      const rows = limpia(todas);
      pinta(rows);
      if (rows.some((r) => r.pend)) mirar((todas || []).map((r) => r.q), () => pinta(limpia(todas)));
    }).catch(() => { lbList.innerHTML = '<li class="lbEmpty">No se pudo cargar el ranking</li>'; });
  }

  // ---------- Botones (posiciones según el alto de la pantalla) ----------
  // Se calculan una vez y se guardan: solo cambian con el alto de la pantalla o el número de personajes.
  let uiMemo = null, uiLH = 0, uiCount = 0;
  let uiPad = 0;
  function ui() {
    if (uiMemo && uiLH === LH && uiPad === topPad && uiCount === shownCount()) return uiMemo;
    uiLH = LH; uiPad = topPad; uiCount = shownCount();
    const cx = LW / 2;
    const overCardY = Math.max(120, Math.min(LH * 0.27, LH - 530)), titleY = Math.max(LH * 0.125, 116 + topPad);
    const charY = Math.max(LH * 0.31, titleY + 114), playY = Math.max(LH * 0.45, charY + 88), histY = playY + 80, cardsY = histY + 62;
    return uiMemo = {
      titleY, regalo: { x: cx + 132, y: cardsY + 110, r: 22 },
      gear: { x: 36, y: 34 + topPad, r: 22 },
      cuenta: { x: 92, y: 34 + topPad, r: 22 },
      pause: { x: 32, y: 36 + topPad, r: 18 },
      resume: { x: cx - 110, y: LH * 0.4 + 44, w: 220, h: 60 },
      pauseHome: { x: cx - 80, y: LH * 0.4 + 126, w: 160, h: 48 },
      rank: { x: LW - 36, y: 34 + topPad, r: 22 },
      pass: { x: LW - 100, y: 34 + topPad, r: 22 }, // 05/12/2026: pasaporte (en el inicio)
      misiones: { x: LW - 98, y: 34 + topPad, r: 22 },
      charY,
      prev: { x: cx - 118, y: charY - 6, r: 22 },
      next: { x: cx + 118, y: charY - 6, r: 22 },
      crea: { x: cx - 112, y: charY + 41, w: 224, h: 34 },
      play: { x: cx - 122, y: playY, w: 244, h: 68 },
      // 17/11/2026: inicio nuevo
      hist: { x: cx - 122, y: histY, w: 244, h: 52 },
      mPers: { x: cx - 188, y: cardsY, w: 91, h: 78 },
      mShop: { x: cx - 93, y: cardsY, w: 91, h: 78 },
      mMis: { x: cx + 2, y: cardsY, w: 91, h: 78 },
      mRetos: { x: cx + 97, y: cardsY, w: 91, h: 78 },
      charBox: { x: cx - 70, y: charY - 62, w: 140, h: 102 },
      titleBox: { x: cx - 150, y: titleY - 34, w: 300, h: 60 },
      overCard: { x: cx - 160, y: overCardY, w: 320, h: 240 },
      again: { x: cx - 150, y: overCardY + 262, w: 160, h: 58 },
      home: { x: cx + 20, y: overCardY + 262, w: 130, h: 58 },
      share: { x: cx - 120, y: overCardY + 332, w: 240, h: 42 },
      segYes: { x: cx - 120, y: LH * 0.4, w: 240, h: 64 },
      segNo: { x: cx - 95, y: LH * 0.4 + 106, w: 190, h: 46 },
    };
  }
  const inRect = (p, b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h;
  const inCircle = (p, b) => (p.x - b.x) ** 2 + (p.y - b.y) ** 2 <= (b.r + 6) ** 2;

  function eventPoint(e) {
    const r = canvas.getBoundingClientRect();
    if (!r.width) return null;
    const src = e.changedTouches && e.changedTouches.length ? e.changedTouches[0] : e;
    return { x: (src.clientX - r.left) * (LW / r.width), y: (src.clientY - r.top) * (LH / r.height) };
  }

  let titleTaps = 0, titleTapT = -9;
  function press(p) {
    if (window.ElsPanetsUI && window.ElsPanetsUI.isOpen()) return;
    startMusic();
    const u = ui();
    // la rueda de ajustes: en el inicio y en la pausa
    if (state === STATE.START && stateT < 0.35) return; // el segundo toque de INICIO no abre nada
    if (p && (state === STATE.START || (state === STATE.PAUSE && stateT > 0.35)) && inCircle(p, u.gear)) { snd.click(); if (window.ElsPanetsUI) window.ElsPanetsUI.openSettings(); return; }
    if (p && state === STATE.START && giftReady() && inCircle(p, u.regalo)) { snd.click(); openGift(); return; }
    if (p && state === STATE.START && inCircle(p, u.cuenta)) { snd.click(); if (window.ElsPanetsCuenta) window.ElsPanetsCuenta.open(); return; }
    if (p && state === STATE.START && MUNDO && !novato() && inCircle(p, u.pass)) { snd.click(); if (window.ElsPanetsUI && window.ElsPanetsUI.openPass) window.ElsPanetsUI.openPass(); return; }
    if (p && ((state === STATE.START && !novato()) || state === STATE.OVER) && inCircle(p, u.rank)) { snd.click(); showLeaderboard(); return; }
    if (p && state === STATE.OVER && inCircle(p, u.misiones) && window.ElsPanetsProgreso) { snd.click(); window.ElsPanetsProgreso.open(); return; }

    switch (state) {
      case STATE.START:
        if (!p) { if (charUnlocked(viewIndex)) { snd.click(); level = null; levelResult = null; runMode = null; rival = null; goReady(); } return; }
        // «Crea tu personaje» (o cambiarlo), debajo del personaje
        if (inRect(p, u.crea) && (!CHARACTERS[viewIndex].premium)) { snd.click(); seeFriends(); if (window.ElsPanetsUI) window.ElsPanetsUI.openCreator(customState() === "aprobado" ? customChar : null); return; }
        if (novato()) { if (inRect(p, u.play)) { snd.click(); level = null; levelResult = null; runMode = null; rival = null; goReady(); } return; }
        if (inRect(p, u.hist)) { snd.click(); if (window.ElsPanetsUI && window.ElsPanetsUI.openStory) window.ElsPanetsUI.openStory(); return; }
        // los tres botones grandes del inicio y el personaje (abre la pantalla de personajes)
        if (inRect(p, u.mPers) || inRect(p, u.charBox)) { snd.click(); seeFriends(); if (window.ElsPanetsUI && window.ElsPanetsUI.openChars) window.ElsPanetsUI.openChars(); return; }
        if (inRect(p, u.mShop)) { snd.click(); if (hucha >= BOX_COST) seeShop(true); if (window.ElsPanetsUI) window.ElsPanetsUI.openBox(); return; }
        if (inRect(p, u.mMis)) { snd.click(); if (window.ElsPanetsProgreso) window.ElsPanetsProgreso.open(); return; }
        if (inRect(p, u.mRetos)) { snd.click(); if (window.ElsPanetsUI && window.ElsPanetsUI.openRetos) window.ElsPanetsUI.openRetos(); return; }
        // 5 toques seguidos en el título: entrada del admin
        if (inRect(p, u.titleBox)) {
          titleTaps = worldT - titleTapT < 1.2 ? titleTaps + 1 : 1; titleTapT = worldT;
          if (titleTaps >= 5) { titleTaps = 0; if (window.ElsPanetsUI) window.ElsPanetsUI.openAdmin(); }
          return;
        }
        if (CHARACTERS[viewIndex].custom && inRect(p, u.play) && customState() === "libre") { snd.click(); if (window.ElsPanetsUI) window.ElsPanetsUI.openCreator(null); return; }
        if (CHARACTERS[viewIndex].premium && !charUnlocked(viewIndex) && inRect(p, u.play)) { snd.click(); if (window.ElsPanetsUI) window.ElsPanetsUI.openBox("premium"); return; }
        if (cuantos() > 1 && inCircle(p, u.prev)) { stepChar(-1); snd.click(); return; }
        if (cuantos() > 1 && inCircle(p, u.next)) { stepChar(1); snd.click(); return; }
        if (inRect(p, u.play) && charUnlocked(viewIndex)) { snd.click(); level = null; levelResult = null; runMode = null; rival = null; goReady(); }
        return;
      case STATE.READY:
        if (runMode === "carrera") return;
        if (stateT > 0.15) beginPlay();
        return;
      case STATE.TUTO: tutorial.toca(p); return;
      case STATE.CUENTO: cuento.toca(p); return;
      case STATE.PLAY:
        if (p && raceOn() && inCircle(p, u.pause)) { snd.click(); if (window.ElsPanetsUI && window.ElsPanetsUI.openLive) window.ElsPanetsUI.openLive(); return; }
        if (p && runMode !== "carrera" && inCircle(p, u.pause)) { snd.click(); pauseGame(); return; }
        flap();
        return;
      case STATE.SEGUIR:
        // los toques de aletear justo al chocar no cuentan
        if (!p || stateT < 0.9) return;
        if (inRect(p, u.segYes)) { snd.click(); acceptSeguir(); return; }
        if (inRect(p, u.segNo)) { snd.click(); declineSeguir(); }
        return;
      case STATE.PAUSE:
        if (stateT < 0.25) return;
        snd.click();
        if (p && inRect(p, u.pauseHome)) { leaveRun(); return; }
        // al seguir no se vuela de golpe: primero la cuenta «3, 2, 1»
        setState(STATE.COUNT);
        return;
      case STATE.OVER:
        if (worldT < pressLockUntil) return;
        if (levelResult) {
          const R = levelResult, nx = R.win ? nextLevelOf(R.L) : null;
          if (!p || inRect(p, u.again)) { snd.click(); if (nx) startLevel(nx[0], nx[1]); else startLevel(R.L.w, R.L.n); return; }
          if (inRect(p, u.home)) { snd.click(); goHome(); if (window.ElsPanetsUI && window.ElsPanetsUI.openStory) window.ElsPanetsUI.openStory(R.L.w); }
          return;
        }
        if (runMode === "carrera") { if (window.ElsPanetsUI && window.ElsPanetsUI.openLive) window.ElsPanetsUI.openLive(); return; }
        if (p && runMode !== "turnos" && inRect(p, u.share)) {
          snd.click();
          if (window.ElsPanetsUI && window.ElsPanetsUI.shareChallenge) window.ElsPanetsUI.shareChallenge({ score, seed: runSeed, q: runQ, y: [-Math.round(band.h)].concat(ghostRec.slice(0, GHOST_MAX - 1)), char: selectedChar().id });
          return;
        }
        if (!p || inRect(p, u.again)) {
          snd.click();
          if (runMode === "turnos") { emit("turnoSeguir"); return; } // en turnos manda la ventana de turnos
          if (runMode === "diario" || runMode === "reto") nextSeed = runSeed; // el mismo recorrido
          goReady(); return;
        }
        if (inRect(p, u.home)) { snd.click(); goHome(); }
        return;
    }
  }

  // ---------- El juego, en una sola pestaña (23/12/2026) ----------
  // Con dos abiertas, cada una llevaba su cuenta: se compraba en una y la otra devolvía los panets.
  // Manda la última que se abre; la otra se para y ya no guarda nada.
  const TAB_KEY = "elsPanetsPestana", tabId = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  store.set(TAB_KEY, tabId);
  window.addEventListener("storage", (e) => {
    if (e.key !== TAB_KEY || !e.newValue || e.newValue === tabId || quieto) return;
    if (state === STATE.PLAY || state === STATE.COUNT) setState(STATE.PAUSE);
    quieto = true;
    const el = document.createElement("div");
    el.id = "tabOverlay"; el.className = "overlay";
    el.innerHTML = '<div class="nameCard"><div class="nameTitle">Abierto en otro sitio</div><p class="rtInfo">Els Panets está abierto en otra pestaña o ventana. Para no liar tus panets, solo se puede jugar en una.</p><button type="button" class="bigBtn">Jugar aquí</button></div>';
    el.querySelector("button").addEventListener("click", () => location.reload());
    document.body.appendChild(el);
  });

  // ---------- Botón «atrás» de Android (16/11/2026) ----------
  // La app hace «atrás» en el historial si puede, y si no, se cierra. Mientras hay
  // partida o una ventana abierta se guarda una entrada de más en el historial: al
  // pulsar «atrás» se gasta esa entrada y aquí se decide qué toca (cerrar la ventana,
  // pausar o volver al inicio). En el inicio no hay entrada de más: «atrás» sale.
  let guard = false, dropGuard = false;
  const overlayEls = document.querySelectorAll("#nameOverlay, #leaderboardOverlay, #installOverlay, .overlay");
  function overlayOpen() {
    for (let i = 0; i < overlayEls.length; i++) if (!overlayEls[i].classList.contains("hidden")) return true;
    return false;
  }
  function syncGuard() {
    if (dropGuard || sim) return;
    const need = state !== STATE.START || overlayOpen();
    try {
      if (need && !guard) { history.pushState({ elsPanets: 1 }, ""); guard = true; }
      else if (!need && guard) {
        dropGuard = true; history.back();
        setTimeout(() => { if (dropGuard) { dropGuard = false; guard = false; } }, 1500);
      }
    } catch (e) {}
  }
  function closeOverlays() {
    if (!nameOverlay.classList.contains("hidden")) { nameOverlay.classList.add("hidden"); if (state === STATE.NAME) goOver(); return; }
    document.getElementById("leaderboardOverlay").classList.add("hidden");
    document.getElementById("installOverlay").classList.add("hidden");
    if (window.ElsPanetsUI && window.ElsPanetsUI.closeAll) window.ElsPanetsUI.closeAll();
  }
  function backPressed() {
    if (overlayOpen()) { closeOverlays(); return; }
    if (state === STATE.SEGUIR) { declineSeguir(); return; }
    if (raceOn() && state !== STATE.START) { if (window.ElsPanetsUI && window.ElsPanetsUI.openLive) window.ElsPanetsUI.openLive(); return; }
    if (state === STATE.PLAY || state === STATE.COUNT) pauseGame();
    else if (state === STATE.PAUSE) leaveRun();
    else if (state === STATE.CUENTO) cuento.acaba(); // «atrás» se salta la escena
    else if (state === STATE.READY || state === STATE.OVER || state === STATE.TUTO) goHome();
  }
  window.addEventListener("popstate", () => {
    guard = false;
    if (dropGuard) { dropGuard = false; return; }
    backPressed();
    syncGuard();
  });
  setInterval(syncGuard, 300);

  canvas.addEventListener("pointerdown", (e) => { e.preventDefault(); press(eventPoint(e)); });
  // el «clic» que llega al levantar el dedo caía en el botón de la ventana que se acababa de abrir
  canvas.addEventListener("touchstart", (e) => e.preventDefault(), { passive: false });
  window.addEventListener("keydown", (e) => {
    if (state === STATE.NAME || (window.ElsPanetsUI && window.ElsPanetsUI.isOpen())) return;
    if (state === STATE.START && (e.code === "ArrowLeft" || e.code === "ArrowRight")) {
      stepChar(e.code === "ArrowLeft" ? -1 : 1);
      snd.click();
      return;
    }
    // Escape o P: pausa (en el ordenador)
    if (e.code === "Escape" || e.code === "KeyP") {
      if (e.repeat) return;
      if (state === STATE.PLAY) pauseGame();
      else if (state === STATE.PAUSE) setState(STATE.COUNT);
      return;
    }
    if (e.code !== "Space" && e.code !== "ArrowUp" && e.code !== "Enter") return;
    e.preventDefault();
    if (e.repeat) return;
    press(null);
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) pauseGame();
    if (actx) { if (document.hidden) actx.suspend(); else actx.resume(); }
  });

  // ---------- Lógica (paso fijo: igual de rápido en cualquier equipo) ----------
  const STEP = 1 / 120;

  let streetT = 0;
  const STREET_INFO = { gt: 0, W: 0, scroll: 0, t: 0, night: 0, day: 1, tint: null, cty: null };
  function update(dt) {
    if (bandGT !== groundTop()) refit();
    worldT += dt;
    if (state !== STATE.PAUSE && state !== STATE.COUNT && state !== STATE.SEGUIR) streetT += dt;
    stateT += dt;
    scorePop = Math.max(0, scorePop - dt * 4);
    flashT = Math.max(0, flashT - dt * (softFlash ? 2.2 : 3.5));
    player.eatT = Math.max(0, player.eatT - dt);
    placeT = Math.min(1, placeT + dt / PLACE_SECS);
    // en la vuelta al mundo el suelo nuevo llega con la frontera
    if (worldOn() && placeFrom !== placeTo) { const e = MUNDO.groundEdge(scroll); if (e == null || e < -PLACE_BAND) placeFrom = placeTo; }
    placeBanner = Math.max(0, placeBanner - dt);
    for (const c of clouds) { c.x -= c.v * dt; if (c.x < -90) c.x += LW + 180; }

    const moving = state === STATE.START || state === STATE.READY || state === STATE.PLAY || state === STATE.OVER;
    if (moving) scroll += (state === STATE.PLAY ? worldSpeed() : 110) * dt;

    switch (state) {
      case STATE.START:
        player.x = lerp(player.x, LW / 2, Math.min(1, dt * 6));
        player.y = ui().charY + Math.sin(worldT * 2.4) * 6;
        player.rot = 0;
        player.flap += dt * 9;
        break;
      case STATE.READY:
        if (raceOn() && raceTime() >= 0) { beginRace(); break; }
        player.x = lerp(player.x, 108, Math.min(1, dt * 5));
        player.y = LH * 0.42 + Math.sin(worldT * 3) * 7;
        player.rot = 0;
        player.flap += dt * 10;
        brinco += (saltito() - brinco) * Math.min(1, dt * 14);
        break;
      case STATE.TUTO: brinco = 0; tutorial.paso(dt); break;
      case STATE.CUENTO: cuento.paso(dt); break;
      case STATE.PLAY:
        stepPlay(dt);
        break;
      case STATE.DYING:
        player.vy += GRAVITY * dt;
        player.y += player.vy * dt;
        player.rot = Math.min(1.5, player.rot + dt * 5);
        if (player.y > groundTop() - 22) { player.y = groundTop() - 22; if (stateT > 0.45) finishDying(); }
        else if (stateT > 1.6) finishDying();
        break;
      case STATE.SEGUIR:
        if (stateT >= SEGUIR_SECS) declineSeguir();
        break;
      case STATE.COUNT:
        // acabada la cuenta se sigue; si iba cayendo, la caída empieza de cero (las tres primeras pausas del vuelo)
        { const k = Math.floor(stateT / COUNT_STEP); if (k !== countTick && k < 3) { countTick = k; snd.tick(3 - k); } }
        if (stateT >= COUNT_STEP * 3) { countTick = -1; snd.tick(0); setState(STATE.PLAY); if (player.vy > 0 && frenos < 3) { frenos++; player.vy = 0; apuntaToque("R"); } }
        break;
    }

    if (raceOn()) stepRace(dt);
    // (las listas se limpian en su sitio, sin crear otras nuevas en cada paso)
    let k = 0;
    for (let i = 0; i < particles.length; i++) {
      const pt = particles[i];
      pt.x += pt.vx * dt; pt.y += pt.vy * dt; if (!pt.aro) pt.vy += 520 * dt; if (pt.w) pt.a += pt.w * dt; pt.life -= dt;
      if (pt.life > 0) particles[k++] = pt;
    }
    particles.length = k;
    // estela: un punto cada poco, que se va con el escenario
    if (state === STATE.PLAY) {
      for (let i = 0; i < trail.length; i++) trail[i].x -= worldSpeed() * dt;
      trailAcc += dt;
      if (trailAcc >= 0.055) { trailAcc = 0; trail.push({ x: player.x - 12, y: player.y - 2, t: worldT }); }
      while (trail.length && worldT - trail[0].t > TRAIL_LIFE) trail.shift();
    }
    k = 0;
    for (let i = 0; i < floaters.length; i++) { const f = floaters[i]; f.t += dt; if (f.t < 0.9) floaters[k++] = f; }
    floaters.length = k;
  }

  function stepPlay(dt) {
    if (raceOn() && race.stun > 0) { runT += dt; stepStun(dt); return; }
    if (cinta) cinta.n++;
    // paraguas: cae despacio
    const umb = powerOn("paraguas");
    player.vy = Math.min(player.vy + GRAVITY * dt, umb ? 420 : 720); // 23/12: solo frena la caída; el aleteo es el de siempre
    player.y += player.vy * dt;
    // la sombra: se apunta la altura 30 veces por segundo
    runT += dt;
    playSecs += dt;
    while (ghostRec.length < Math.min(runMode === "carrera" ? 0 : GHOST_MAX, runT * 30)) ghostRec.push(Math.round(bandIn(player.y)));
    const targetRot = clamp(player.vy / 560, -0.42, 1.25);
    player.rot += (targetRot - player.rot) * Math.min(1, dt * 12);
    player.flap += dt * (player.vy < 0 ? 18 : 7);
    if (player.y < 14) { player.y = 14; player.vy = Math.max(0, player.vy); }

    // poderes: se gastan con el tiempo; el mini encoge y crece sin saltos
    for (const k in powerT) powerT[k] = Math.max(0, powerT[k] - dt);
    shieldSafe = Math.max(0, shieldSafe - dt);
    miniK += ((powerOn("mini") ? 0.62 : 1) - miniK) * Math.min(1, dt * 5);

    // centro del cuerpo para los choques (algo más pequeño que el dibujo: justo)
    const hx = player.x + 1, hy = player.y - 5, hr = player.hitR * miniK;
    if (hy + hr > groundTop()) {
      if (shield || shieldSafe > 0) {
        if (shield) breakShield();
        player.y = groundTop() - hr + 4; player.vy = FLAP_V;
      } else { crash(); return; }
    }

    // la velocidad va hacia la que toca por puntos, sin saltos
    if (raceOn()) {
      race.turbo = Math.max(0, race.turbo - dt);
      race.k += ((race.turbo > 0 ? 1 : 0) - race.k) * Math.min(1, dt * 2.4);
      speed += (raceBase(race.d / SPACING) * (1 + RACE_TURBO * race.k) - speed) * Math.min(1, dt * 4);
      race.d += speed * dt;
    } else speed += (speedAt(effScore()) - speed) * Math.min(1, dt * 1.5);
    // cámara lenta: el mundo va más despacio (el personaje no)
    const wsp = worldSpeed();
    distToSpawn += wsp * dt;
    if (distToSpawn >= SPACING) { distToSpawn -= SPACING; if (raceOn()) spawnRaceCol(LW + 60 - distToSpawn); else if (!level || level.spawned < level.len) spawnColumn(LW + 20); }

    // filas de tres: se cogen de cerca (o vienen solas con el imán)
    let nb = 0;
    for (let i = 0; i < bites.length; i++) {
      const b = bites[i];
      b.x -= wsp * dt;
      if (powerOn("iman") && (b.pull > 0 || (b.x > hx - 20 && Math.hypot(b.x - hx, b.y - hy) < 200))) b.pull = Math.min(1, b.pull + dt * 2.4);
      const bp = bitePos(b), bx = bp.x, by = bp.y;
      if ((hx - bx) ** 2 + (hy - by) ** 2 < (hr + 12) ** 2) eatBite(b, bx, by);
      if (!b.eaten && b.x > -30) bites[nb++] = b;
    }
    bites.length = nb;

    for (let ci = 0; ci < cols.length; ci++) {
      const c = cols[ci];
      c.x -= wsp * dt;
      c.bob += dt * 3;
      const top = c.gapY, bot = c.gapY + c.gap;
      if (shieldSafe <= 0 && (hitRect(hx, hy, hr, c.x, -50, COL_W, top + 50 - CAP_H) || hitRect(hx, hy, hr, c.x - CAP_OUT, top - CAP_H, COL_W + CAP_OUT * 2, CAP_H) ||
          hitRect(hx, hy, hr, c.x - CAP_OUT, bot, COL_W + CAP_OUT * 2, CAP_H) || hitRect(hx, hy, hr, c.x, bot + CAP_H, COL_W, groundTop() - bot))) {
        if (shield) breakShield();
        else { crash(); return; }
      }
      if (!c.passed && c.x + COL_W < hx - hr) {
        c.passed = true; runCols++; legCols++; addScore(1); if (!raceOn()) snd.point(combo);
        // en la historia: ¿última columna? ¡meta!
        if (level && ++level.passed >= level.len) { winLevel(); return; }
        // se ha dejado la empanadilla: la racha vuelve a empezar
        if (c.food && !c.eaten && !isPower(c.kind) && !SPECIALS[c.kind]) combo = 0;
      }
      if (c.food && !c.eaten) {
        // imán: la comida cercana (no los poderes) viene sola
        // (Rim, con su olfato, atrae la comida que tiene muy cerca aunque no lleve imán)
        if ((powerOn("iman") || abil() === "perro") && !isPower(c.kind)) {
          const mx = c.x + COL_W / 2, my = c.gapY + c.gap / 2 + c.fdy;
          if (c.pull > 0 || (mx > hx - 20 && Math.hypot(mx - hx, my - hy) < (powerOn("iman") ? 200 : 80))) c.pull = Math.min(1, c.pull + dt * 2.4);
        }
        const fp = foodPos(c), fx = fp.x, fy = fp.y;
        if ((hx - fx) ** 2 + (hy - fy) ** 2 < (hr + 15) ** 2) {
          c.eaten = true;
          player.eatT = 0.3;
          if (isPower(c.kind)) { collectPower(c.kind.slice(2), fx, fy); continue; }
          if (c.kind === "novia") girlfriend = c.girl;
          if (SPECIALS[c.kind]) { collectSpecial(c.kind, fx, fy); continue; }
          eaten++;
          const gold = c.kind === "dorada", extra = gainCombo();
          if (raceOn()) raceTurbo(gold ? TURBO_GOLD : TURBO_FOOD);
          addScore((gold ? 10 : 3) + extra, fx, fy - 20);
          if (gold && level) level.gold = true;
          if (gold) { say({ x: Math.max(fx, 90), y: fy - 52, txt: "¡DORADA!", t: 0, size: 22, color: "#ffe066" }); snd.power(); emit("dorada"); }
          else snd.eat();
          if (DISH_IX[c.kind] != null && !dishSeen[c.kind]) {
            dishSeen[c.kind] = 1;
            say({ x: Math.max(fx, 90), y: fy - 52, txt: "¡" + COMIDAS.name(DISH_IX[c.kind]).toUpperCase() + "!", t: 0, size: 20, color: "#fff" });
          }
          emit("come", 1);
          vibrate(12);
          migas(fx, fy, MIGAS[DISH_IX[c.kind]] || BITE_COLORS);
          if (selectedChar().special && !raceOn() && eaten % specialEvery(selectedChar()) === 0) pendingSpecial = true;
        }
      }
    }
    let nc = 0;
    for (let i = 0; i < cols.length; i++) if (cols[i].x > -COL_W - 20) cols[nc++] = cols[i];
    cols.length = nc;
  }

  function worldSpeed() { return speed * (powerOn("lenta") ? 0.62 : 1); }

  function hitRect(cx, cy, r, x, y, w, h) {
    const nx = clamp(cx, x, x + w), ny = clamp(cy, y, y + h);
    return (cx - nx) ** 2 + (cy - ny) ** 2 < r * r;
  }

  // ---------- Dibujo del escenario ----------
  let skyGrad = null, skyPal = null, skyGT = 0;
  function drawSky(pal) {
    // el degradado del cielo se guarda mientras no cambien la hora ni la pantalla
    if (skyPal !== pal || skyGT !== groundTop()) {
      skyPal = pal; skyGT = groundTop();
      skyGrad = mainCtx.createLinearGradient(0, 0, 0, skyGT);
      skyGrad.addColorStop(0, rgb(pal.top));
      skyGrad.addColorStop(0.55, rgb(lerpArr(pal.top, pal.bottom, 0.62)));
      skyGrad.addColorStop(1, rgb(pal.bottom));
    }
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, LW, LH);

    // estrellas quietas (sin parpadeo)
    if (pal.night > 0.05 && !lowQ) {
      ctx.fillStyle = `rgba(255,255,240,${pal.night * 0.85})`;
      for (const s of stars) { ctx.beginPath(); ctx.arc(s.x, s.y * groundTop(), s.r, 0, Math.PI * 2); ctx.fill(); }
    }
    // el sol cruza el cielo de 6:30 a 20:00 y la luna por la noche
    const h = pal.hour, gt = groundTop();
    const arc = (k) => ({ x: lerp(30, LW - 30, k), y: gt - 150 - Math.sin(k * Math.PI) * (gt - 150 - LH * 0.1) });
    if (h > 6 && h < 20.5) {
      const k = (h - 6) / 14.5, p = arc(k);
      const low = 1 - Math.sin(k * Math.PI);
      const sr = lerp(26, 36, low);
      const a = clamp((20.5 - h) / 0.9, 0, 1) * clamp((h - 6) / 0.4, 0, 1); // se va al ponerse, no antes
      if (!lowQ) {
        const hc = lerpArr([255, 246, 200], [255, 214, 120], low), R = sr * 4.2;
        const halo = ctx.createRadialGradient(p.x, p.y, sr * 0.9, p.x, p.y, R);
        halo.addColorStop(0, rgb(hc, 0.55 * a)); halo.addColorStop(0.35, rgb(hc, 0.2 * a)); halo.addColorStop(1, rgb(hc, 0));
        ctx.fillStyle = halo;
        ctx.fillRect(p.x - R, p.y - R, R * 2, R * 2);
      }
      const disco = ctx.createRadialGradient(p.x - sr * 0.25, p.y - sr * 0.3, sr * 0.1, p.x, p.y, sr);
      disco.addColorStop(0, rgb([255, 253, 232], a)); disco.addColorStop(1, rgb(lerpArr([255, 232, 130], [255, 206, 104], low), a));
      ctx.fillStyle = disco;
      ctx.beginPath(); ctx.arc(p.x, p.y, sr, 0, Math.PI * 2); ctx.fill();
    }
    const mh = h < 12 ? h + 24 : h;
    if (mh > 19.5 && mh < 30.5 && pal.night > 0.2) {
      const k = (mh - 19.5) / 11, p = arc(k);
      const a = clamp((pal.night - 0.2) / 0.5, 0, 1);
      ctx.fillStyle = `rgba(250,246,220,${a})`;
      // media luna de una sola pieza: arco de fuera y arco de dentro (antes se tapaba con un disco oscuro)
      ctx.beginPath(); ctx.arc(p.x, p.y, 20, 0.509, 4.76); ctx.arc(p.x + 9, p.y - 5, 17, -2.092, 1.078, true); ctx.closePath(); ctx.fill();
    }
  }

  function drawClouds(pal) {
    const som = rgb(lerpArr(pal.cloud, pal.top, 0.26), 0.95), med = rgb(pal.cloud, 0.95), luz = rgb(lerpArr(pal.cloud, [255, 255, 255], 0.22), 0.95);
    for (let i = 0; i < clouds.length; i++) {
      const c = clouds[i], N = NUBES[i % NUBES.length];
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.scale(c.s, c.s);
      ctx.fillStyle = som; nube(N, 0, 6, 1);
      ctx.fillStyle = med; nube(N, 0, 0, 1);
      ctx.fillStyle = luz; nube(N, -3, 0, 0.66);
      ctx.restore();
    }
  }
  // tres siluetas: [x, y, radio] de cada bola
  const NUBES = [[[0, 0, 20], [24, -12, 26], [52, -4, 22], [72, 4, 15]], [[0, 2, 15], [20, -6, 21], [44, -14, 27], [70, -2, 19], [90, 6, 12]], [[0, 4, 13], [18, -2, 18], [40, -6, 20], [58, 4, 14]]];
  function nube(N, dx, dy, k) {
    ctx.beginPath();
    for (const [x, y, r] of N) { const yy = y + dy - (1 - k) * r * 0.65; ctx.moveTo(x + dx + r * k, yy); ctx.arc(x + dx, yy, r * k, 0, Math.PI * 2); }
    if (k === 1) ctx.rect(dx, dy, N[N.length - 1][0], 18);
    ctx.fill();
  }
  function cloudShape(dx, dy) {
    ctx.beginPath();
    ctx.arc(dx + 0, dy + 0, 20, 0, Math.PI * 2);
    ctx.arc(dx + 24, dy - 12, 26, 0, Math.PI * 2);
    ctx.arc(dx + 52, dy - 4, 22, 0, Math.PI * 2);
    ctx.arc(dx + 72, dy + 4, 15, 0, Math.PI * 2);
    ctx.rect(dx, dy, 72, 18);
    ctx.fill();
  }

  function drawMountains(pal) {
    const base = groundTop() - 70;
    const off = -((scroll * 0.08) % MOUNT_TILE);
    // dos cordilleras: la de detrás más clara
    for (let layer = 0; layer < 2; layer++) {
      const col = layer === 0 ? lerpArr(pal.mount, pal.bottom, 0.45) : pal.mount;
      const h = layer === 0 ? 1.25 : 0.95;
      const o = layer === 0 ? off * 0.6 - 200 : off;
      ctx.fillStyle = rgb(col);
      ctx.beginPath();
      ctx.moveTo(0, LH);
      for (let rep = -1; rep < 2; rep++) {
        for (let i = 0; i < mountain.length; i++) {
          const x = o + rep * MOUNT_TILE + i * 8;
          if (x < -10 || x > LW + 10) continue;
          ctx.lineTo(x, base - 40 - mountain[i] * h);
        }
      }
      ctx.lineTo(LW + 10, LH);
      ctx.closePath();
      ctx.fill();
    }
  }

  function drawCity(pal) {
    const base = groundTop() - 34;
    const off = -((scroll * 0.2) % CITY_TILE);
    const col = rgb(pal.city), win = pal.night;
    for (let rep = 0; rep < 2; rep++) {
      for (const b of city) {
        const x = off + rep * CITY_TILE + b.x;
        if (x > LW || x + b.w < 0) continue;
        ctx.fillStyle = col;
        ctx.fillRect(x, base - b.h, b.w, b.h + 40);
        if (b.tower) { ctx.fillRect(x + b.w / 2 - 1, base - b.h - 14, 2, 14); }
        // ventanas: de día apenas se ven, de noche encendidas
        ctx.fillStyle = win > 0.3 ? `rgba(255,214,120,${0.25 + win * 0.6})` : "rgba(255,255,255,0.22)";
        let k = 0;
        for (let wy = base - b.h + 8; wy < base - 4; wy += 11) {
          for (let wx = x + 5; wx < x + b.w - 6; wx += 8) {
            if (b.lit[k++ % b.lit.length]) ctx.fillRect(wx, wy, 4, 5);
          }
        }
      }
    }
  }

  function drawHouses(pal, white) {
    const base = groundTop();
    const off = -((scroll * 0.45) % HOUSE_TILE);
    const n = pal.night;
    for (let rep = 0; rep < 3; rep++) {
      for (const h of houses) {
        const x = off + rep * HOUSE_TILE + h.x;
        if (x > LW + 30 || x + h.w < -40) continue;
        if (h.palm && !white) drawPalm(x - 12, base, n);
        const wall = nightTint(white ? "#f8f4ea" : h.color, n);
        // pared
        ctx.fillStyle = wall;
        ctx.fillRect(x, base - h.h, h.w, h.h);
        ctx.fillStyle = nightTint(white ? h.color : darken(h.color, 0.18), n);
        ctx.fillRect(x, base - 8, h.w, 8);
        // tejado de teja
        ctx.fillStyle = nightTint("#b8553c", n);
        ctx.beginPath();
        ctx.moveTo(x - 6, base - h.h + 2);
        ctx.lineTo(x + 8, base - h.h - 14);
        ctx.lineTo(x + h.w - 8, base - h.h - 14);
        ctx.lineTo(x + h.w + 6, base - h.h + 2);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = nightTint("#8e3b28", n);
        ctx.lineWidth = 1;
        for (let tx = x + 4; tx < x + h.w; tx += 8) {
          ctx.beginPath(); ctx.moveTo(tx, base - h.h - 12); ctx.lineTo(tx - 2, base - h.h + 1); ctx.stroke();
        }
        // puerta con arco
        const dx = x + h.w * 0.5 - 8;
        ctx.fillStyle = nightTint(white ? darken(h.color, 0.3) : "#7a4a2a", n);
        ctx.beginPath();
        ctx.moveTo(dx, base - 8);
        ctx.lineTo(dx, base - 30);
        ctx.arc(dx + 8, base - 30, 8, Math.PI, 0);
        ctx.lineTo(dx + 16, base - 8);
        ctx.closePath();
        ctx.fill();
        // ventanas con reja
        const winCol = n > 0.5 ? "#ffd27a" : nightTint("#fff8e8", n);
        for (const wx of [x + 8, x + h.w - 24]) {
          if (wx + 16 > dx && wx < dx + 16) continue;
          ctx.fillStyle = winCol;
          ctx.fillRect(wx, base - h.h + 14, 16, 18);
          ctx.strokeStyle = nightTint("#5b4636", n);
          ctx.lineWidth = 1.2;
          ctx.strokeRect(wx, base - h.h + 14, 16, 18);
          ctx.beginPath();
          for (let i = 1; i < 4; i++) { ctx.moveTo(wx + i * 4, base - h.h + 14); ctx.lineTo(wx + i * 4, base - h.h + 32); }
          ctx.stroke();
        }
      }
    }
  }

  function drawPalm(x, base, n) {
    ctx.strokeStyle = nightTint("#8a6234", n);
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x, base);
    ctx.quadraticCurveTo(x + 8, base - 50, x + 2, base - 96);
    ctx.stroke();
    ctx.fillStyle = nightTint("#3f9a52", n);
    const tx = x + 2, ty = base - 98;
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI / 2 + (i - 2.5) * 0.62;
      ctx.beginPath();
      ctx.ellipse(tx + Math.cos(a) * 16, ty + Math.sin(a) * 9 + 6, 20, 5.5, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = nightTint("#6b4a25", n);
    ctx.beginPath(); ctx.arc(tx, ty + 3, 4, 0, Math.PI * 2); ctx.fill();
  }

  // ---------- Lugares: ciudad, playa, montaña y pueblo (01/11/2026) ----------
  const prnd = seeded(2026);
  const BEACH_TILE = 600, FOREST_TILE = 520, CABIN_TILE = 640, VILLAGE_TILE = 700;
  const BEACH_COLORS = ["#e63946", "#2a8bb5", "#f4a259", "#2fa64a"];
  const beachItems = [];
  for (let x = 20; x < BEACH_TILE - 60;) {
    const r = prnd();
    beachItems.push({ x, type: r < 0.4 ? "palm" : r < 0.8 ? "umbrella" : "hut", c: BEACH_COLORS[Math.floor(prnd() * 4)] });
    x += 90 + Math.floor(prnd() * 70);
  }
  // cordillera de picos (se repite sin cortes)
  const alps = [];
  for (let x = 0; x <= MOUNT_TILE; x += 8) {
    const p = (x / MOUNT_TILE) * Math.PI * 2;
    alps.push(100 + 60 * Math.abs(Math.sin(p * 1.5 + 0.3)) + 40 * Math.abs(Math.sin(p * 3.5 + 1.1)) + 10 * Math.sin(9 * p));
  }
  const forest = [];
  for (let x = 0; x < FOREST_TILE; x += 14 + Math.floor(prnd() * 12)) forest.push({ x, h: 36 + prnd() * 36 });
  const cabins = [];
  for (let x = 10; x < CABIN_TILE - 60;) {
    const cabin = prnd() < 0.3;
    cabins.push({ x, type: cabin ? "cabin" : "pine", h: 70 + prnd() * 50, w: 70 + prnd() * 20 });
    x += cabin ? 120 : 45 + prnd() * 40;
  }

  function mixHex(a, b, f) {
    const A = hexToRgb(a), B = hexToRgb(b);
    return rgbToHex(lerp(A[0], B[0], f), lerp(A[1], B[1], f), lerp(A[2], B[2], f));
  }
  // Cambio de zona: la nueva entra por la derecha y avanza despacio hacia la
  // izquierda, con un borde suave, como si fueras volando hacia ella.
  const PLACE_SECS = 10, PLACE_BAND = 160;
  function changingPlace() {
    if (worldOn()) {
      if (state === STATE.START || placeFrom === placeTo) return false;
      const e = MUNDO.groundEdge(scroll);
      return e != null && e < LW + PLACE_BAND && e > -PLACE_BAND;
    }
    return state !== STATE.START && placeT < 1 && placeFrom !== placeTo;
  }
  // 16/11/2026: el cambio se hace en una sola pasada. La zona nueva (paisaje y suelo) se
  // pinta una vez aparte y solo en el trozo que ya se ve; después se copia en dos partes:
  // el paisaje antes de las columnas y el suelo después. Lo viejo solo se pinta donde aún
  // se ve. Antes se pintaba todo dos veces, y aparte otras dos.
  let wipeOn = false, wipeX0 = 0, wipeX1 = 0;
  function prepareWipe(pal) {
    wipeOn = changingPlace();
    if (!wipeOn) return;
    const e = worldOn() ? MUNDO.groundEdge(scroll) : LW + PLACE_BAND / 2 - smooth(placeT) * (LW + PLACE_BAND); // centro del borde suave
    wipeX0 = Math.max(0, Math.floor(e - PLACE_BAND / 2));  // desde aquí hacia la derecha hay zona nueva
    wipeX1 = Math.min(LW, Math.ceil(e + PLACE_BAND / 2));  // hasta aquí queda algo de la vieja
    if (wipeX0 >= LW) { wipeOn = false; wipeX1 = LW; return; }
    offCtx.save();
    offCtx.beginPath(); offCtx.rect(wipeX0, 0, LW - wipeX0, LH); offCtx.clip();
    offCtx.clearRect(wipeX0, 0, LW - wipeX0, LH);
    ctx = offCtx;
    try { if (!worldOn()) drawPlace(placeTo, pal); drawGroundOf(pal, groundOf(placeTo)); } finally { ctx = mainCtx; }
    offCtx.restore();
    // el borde suave: solo se difumina la franja; a su derecha la zona nueva queda entera
    offCtx.save();
    offCtx.beginPath(); offCtx.rect(wipeX0, 0, wipeX1 - wipeX0, LH); offCtx.clip();
    offCtx.globalCompositeOperation = "destination-in";
    const g = offCtx.createLinearGradient(e - PLACE_BAND / 2, 0, e + PLACE_BAND / 2, 0);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(1, "rgba(0,0,0,1)");
    offCtx.fillStyle = g;
    offCtx.fillRect(wipeX0, 0, wipeX1 - wipeX0, LH);
    offCtx.restore();
  }
  // copia la zona nueva: el paisaje (top) o el suelo, punto por punto, sin estirar
  function copyWipe(top) {
    const k = canvas.width / LW, sx = Math.floor(wipeX0 * k), sy = Math.round(groundTop() * k);
    const y = top ? 0 : sy, h = top ? sy : canvas.height - sy, w = canvas.width - sx;
    if (w > 0 && h > 0) ctx.drawImage(offCv, sx, y, w, h, sx / k, y / k, w / k, h / k);
  }
  // lo viejo, solo en la parte de la pantalla donde todavía se ve
  function clipOld() { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, wipeX1, LH); ctx.clip(); }
  function drawPlace(i, pal) {
    if (i === 1) { drawSea(pal); drawBeach(pal); }
    else if (i === 2) { drawAlps(pal); drawForest(pal); drawCabins(pal); }
    else if (i === 3) { drawMountains(pal); drawVillageFar(pal); drawHouses(pal, true); }
    else if (i === 4) { drawMountains(pal); drawBcnFar(pal); drawBcnNear(pal); }
    else { drawMountains(pal); drawCity(pal); drawHouses(pal); }
  }
  const nieveEn = (c) => weatherOf(c) === "nieve";
  function drawScenery(pal) {
    if (worldOn()) {
      const I = WORLD_INFO; I.W = LW; I.H = LH; I.gt = groundTop(); I.scroll = scroll; I.night = pal.night; I.pal = pal;
      I.nieva = xmas ? nieveEn : null; I.baja = lowQ;
      MUNDO.draw(ctx, I);
      if (!lowQ && !calmOn) {
        // al cambiar de país, los adornos del viejo se van y los del nuevo entran con un fundido de 2,5 s
        const f = placeFrom === placeTo ? 1 : clamp(placeT * 4, 0, 1);
        lifeC = f < 0.5 ? placeFrom : placeTo; lifeK = Math.abs(f * 2 - 1);
        drawLife(MUNDO.ROUTE[lifeC].life, pal);
        lifeK = 1; lifeC = -1;
      }
      return;
    }
    if (state === STATE.START) { drawPlace(0, pal); if (!lowQ && !calmOn) drawLife(0, pal); return; }
    if (!wipeOn) drawPlace(placeTo, pal);
    else {
      clipOld(); drawPlace(placeFrom, pal); ctx.restore();
      copyWipe(true);
    }
    // en calidad baja no hay adornos (pájaros, globo, nieve, mariposas)
    if (!lowQ && !calmOn) drawLife(placeTo, pal);
  }

  const WORLD_INFO = { W: 0, H: 0, gt: 0, scroll: 0, night: 0, pal: null };
  // ---------- Vida en los mapas (05/11/2026) ----------
  // Todo se mueve despacio y sin parpadear: pájaros, y cada sitio lo suyo.
  const SNOW = Array.from({ length: 36 }, () => ({ x: Math.random() * LW, y: Math.random(), r: 1.2 + Math.random() * 1.8, v: 18 + Math.random() * 16, p: Math.random() * 6 }));
  const BUTTERFLIES = [{ c: "#ffd23f", p: 0 }, { c: "#ff8fb8", p: 2.1 }, { c: "#8fd3ff", p: 4.3 }];
  const FLOCK = [[0, 0, 1], [18, 9, 0.85], [30, -6, 0.8], [44, 12, 0.7]];
  function drawBird(x, y, s, ph) {
    const w = Math.sin(ph) * 4;
    ctx.beginPath(); ctx.moveTo(x - 7 * s, y - w * s); ctx.quadraticCurveTo(x - 3 * s, y - 3 * s, x, y); ctx.quadraticCurveTo(x + 3 * s, y - 3 * s, x + 7 * s, y - w * s); ctx.stroke();
  }
  // aves de cada país (índice en FLY de calle.js): 0 guacamayas, 1 gaviotas, 2 águila, 3 golondrinas, 4 cotorras verdes
  const AVE = { ve: 0, co: 0, pa: 0, hn: 0, us: 2, in: 4, es: 4, gr: 1, do: 1 };
  let lifeK = 1, lifeC = -1;
  function drawLife(i, pal) {
    const gt = groundTop(), day = clamp(1 - pal.night * 1.4, 0, 1) * lifeK, t = worldT, ave = lifeC < 0 ? i : AVE[MUNDO.ROUTE[lifeC].id] != null ? AVE[MUNDO.ROUTE[lifeC].id] : 3;
    // bandada de pájaros que cruza de vez en cuando (de día)
    if (day > 0.05 && window.ElsPanetsCalle) {
      const I = STREET_INFO; I.W = LW; I.t = worldT; I.night = pal.night; I.day = day * 0.95; I.tint = nightTint;
      window.ElsPanetsCalle.cielo(ctx, ave, I);
    } else if (day > 0.05) {
      ctx.globalAlpha = day * 0.8;
      ctx.strokeStyle = i === 1 || i === 4 ? "#ffffff" : "#3a3a48"; ctx.lineWidth = 1.8; ctx.lineCap = "round";
      const span = LW + 700, bx = LW + 60 - ((t * 34) % span), by = 110 + Math.sin(t * 0.4) * 14;
      for (const b of FLOCK) drawBird(bx + b[0], by + b[1], b[2], t * 7 + b[0]);
      ctx.lineCap = "butt"; ctx.globalAlpha = 1;
    }
    if (i === 0 && day > 0.05) {
      // ciudad: un globo que pasa muy despacio
      const span = LW + 240, gx = ((t * 9) % span) - 80, gy = 150 + Math.sin(t * 0.5) * 8;
      ctx.globalAlpha = day * 0.9;
      ctx.strokeStyle = "#5a3a20"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(gx - 8, gy + 14); ctx.lineTo(gx - 5, gy + 26); ctx.moveTo(gx + 8, gy + 14); ctx.lineTo(gx + 5, gy + 26); ctx.stroke();
      ctx.fillStyle = "#e5533d"; ctx.beginPath(); ctx.ellipse(gx, gy, 15, 18, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffd23f"; ctx.beginPath(); ctx.ellipse(gx, gy, 6, 18, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#8a5a2b"; ctx.fillRect(gx - 6, gy + 25, 12, 8);
      ctx.globalAlpha = 1;
    } else if (i === 2) {
      // montaña: nieve que cae despacio
      ctx.fillStyle = "rgba(255,255,255,0.85)";
      for (const f of SNOW) {
        const y = (f.y * gt + t * f.v) % gt, x = (((f.x + Math.sin(t * 0.8 + f.p) * 10) % LW) + LW) % LW;
        ctx.beginPath(); ctx.arc(x, y, f.r, 0, Math.PI * 2); ctx.fill();
      }
    } else if (i === 4) {
      // Barcelona: el teleférico de Montjuïc cruza muy despacio
      const y0 = gt - 300, y1 = gt - 230, cxp = ((t * 6) % (LW + 120)) - 60, k = clamp(cxp / LW, 0, 1), cy = lerp(y0, y1, k);
      ctx.globalAlpha = lifeK;
      ctx.strokeStyle = "rgba(40,40,50,0.55)"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(0, y0 - 6); ctx.lineTo(LW, y1 - 6); ctx.stroke();
      ctx.fillStyle = nightTint("#d63a32", pal.night); ctx.strokeStyle = "#3b2414";
      ctx.beginPath(); ctx.moveTo(cxp, cy - 6); ctx.lineTo(cxp, cy); ctx.stroke();
      roundRect(cxp - 8, cy, 16, 12, 3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = pal.night > 0.4 ? "#ffd27a" : "#cfe8f5"; ctx.fillRect(cxp - 5, cy + 3, 10, 4);
      ctx.globalAlpha = 1;
    } else if (i === 3 && day > 0.05) {
      // pueblo blanco: mariposas por encima de los tejados
      ctx.globalAlpha = day;
      for (const b of BUTTERFLIES) {
        const x = LW * 0.5 + Math.sin(t * 0.35 + b.p) * LW * 0.42, y = gt - 110 + Math.sin(t * 0.9 + b.p * 2) * 18;
        const w = 0.45 + Math.abs(Math.sin(t * 5 + b.p)) * 0.55;
        // las cuatro alas de una vez: contorno debajo y color encima
        ctx.beginPath();
        for (const sd of NUMS_1) {
          const u = x + sd * 4 * w, l = x + sd * 2.8 * w;
          ctx.moveTo(u, y - 2); ctx.ellipse(u, y - 2, 4 * w, 3.6, sd * 0.5, 0, Math.PI * 2);
          ctx.moveTo(l, y + 2.6); ctx.ellipse(l, y + 2.6, 2.6 * w, 2.4, 0, 0, Math.PI * 2);
        }
        ctx.strokeStyle = "#3b2414"; ctx.lineWidth = 1.8; ctx.stroke(); ctx.fillStyle = b.c; ctx.fill();
        ctx.fillStyle = "#3b2414"; ctx.beginPath(); ctx.ellipse(x, y + 0.4, 0.9, 4, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
  }

  // --- Playa ---
  function drawSea(pal) {
    const gt = groundTop(), hz = gt - 170, n = pal.night;
    // isla a lo lejos
    const io = -((scroll * 0.04) % 900);
    ctx.fillStyle = rgb(lerpArr(pal.mount, pal.bottom, 0.5));
    for (let rep = 0; rep < 2; rep++) {
      const ix = io + rep * 900 + 260;
      ctx.beginPath(); ctx.ellipse(ix, hz, 90, 26, 0, Math.PI, 0); ctx.fill();
    }
    const g = ctx.createLinearGradient(0, hz, 0, gt);
    g.addColorStop(0, nightTint("#5fb3d9", n));
    g.addColorStop(1, nightTint("#1f6f9e", n));
    ctx.fillStyle = g;
    ctx.fillRect(0, hz, LW, gt - hz);
    // rayitas de olas que se desplazan despacio (sin brillos que parpadeen)
    ctx.strokeStyle = `rgba(255,255,255,${0.28 * (1 - n * 0.6)})`;
    ctx.lineWidth = 2; ctx.lineCap = "round";
    ctx.beginPath();
    for (let row = 0; row < 6; row++) {
      const y = hz + 12 + row * 24, sp = 0.06 + row * 0.04, len = 10 + row * 5, step = 70 + row * 10;
      const o = -((scroll * sp + row * 37) % step);
      for (let x = o; x < LW + step; x += step) { ctx.moveTo(x, y); ctx.lineTo(x + len, y); }
    }
    ctx.stroke();
    // velero
    const bx = LW - ((scroll * 0.07 + 120) % (LW + 120)), by = hz + 18;
    ctx.fillStyle = nightTint("#ffffff", n);
    ctx.beginPath(); ctx.moveTo(bx, by - 2); ctx.lineTo(bx, by - 28); ctx.lineTo(bx + 15, by - 2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = nightTint("#7a4a2a", n);
    ctx.beginPath(); ctx.moveTo(bx - 10, by); ctx.lineTo(bx + 19, by); ctx.lineTo(bx + 15, by + 5); ctx.lineTo(bx - 6, by + 5); ctx.closePath(); ctx.fill();
  }

  function drawBeach(pal) {
    const gt = groundTop(), n = pal.night, so = scroll * 0.45;
    // arena con dunas suaves
    ctx.fillStyle = nightTint("#efd9a0", n);
    ctx.beginPath(); ctx.moveTo(0, gt);
    for (let x = 0; x <= LW; x += 10) ctx.lineTo(x, gt - 24 - 6 * Math.sin((x + so) / 60));
    ctx.lineTo(LW, gt); ctx.closePath(); ctx.fill();
    const off = -(so % BEACH_TILE);
    for (let rep = 0; rep < 3; rep++) {
      for (const it of beachItems) {
        const x = off + rep * BEACH_TILE + it.x;
        if (x < -80 || x > LW + 80) continue;
        if (it.type === "palm") drawPalm(x, gt - 12, n);
        else if (it.type === "umbrella") drawUmbrella(x, gt - 16, it.c, n);
        else drawHut(x, gt - 14, n);
      }
    }
  }
  function drawUmbrella(x, base, c, n) {
    ctx.strokeStyle = nightTint("#8a6234", n); ctx.lineWidth = 2.5; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x, base); ctx.lineTo(x - 3, base - 46); ctx.stroke();
    const tx = x - 3, ty = base - 40;
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = nightTint(i % 2 ? "#ffffff" : c, n);
      ctx.beginPath(); ctx.moveTo(tx, ty);
      ctx.arc(tx, ty, 28, Math.PI + (i * Math.PI) / 6, Math.PI + ((i + 1) * Math.PI) / 6);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = nightTint(c, n);
    ctx.fillRect(x + 6, base - 3, 30, 5); // toalla
  }
  function drawHut(x, base, n) {
    ctx.fillStyle = nightTint("#b07a45", n);
    ctx.fillRect(x - 26, base - 34, 52, 34);
    ctx.fillStyle = n > 0.5 ? "#ffd27a" : nightTint("#5a3a20", n);
    ctx.fillRect(x - 18, base - 30, 36, 11);
    ctx.fillStyle = nightTint("#e0b86a", n); // tejado de paja
    ctx.beginPath(); ctx.moveTo(x - 36, base - 30); ctx.lineTo(x, base - 58); ctx.lineTo(x + 36, base - 30); ctx.closePath(); ctx.fill();
    ctx.fillStyle = nightTint("#7a4a2a", n);
    ctx.fillRect(x - 30, base - 18, 60, 5); // barra
  }

  // --- Montaña ---
  function drawAlps(pal) {
    const base = groundTop() - 60, off = -((scroll * 0.08) % MOUNT_TILE);
    for (let layer = 0; layer < 2; layer++) {
      const col = layer === 0 ? lerpArr(pal.mount, pal.bottom, 0.5) : lerpArr(pal.mount, [96, 104, 124], 0.4);
      const h = layer === 0 ? 1.3 : 1.0, o = layer === 0 ? off * 0.6 - 300 : off;
      ctx.beginPath(); ctx.moveTo(-10, LH);
      for (let rep = -1; rep < 2; rep++) {
        for (let i = 0; i < alps.length; i++) {
          const x = o + rep * MOUNT_TILE + i * 8;
          if (x < -10 || x > LW + 10) continue;
          ctx.lineTo(x, base - 30 - alps[i] * h);
        }
      }
      ctx.lineTo(LW + 10, LH); ctx.closePath();
      ctx.fillStyle = rgb(col); ctx.fill();
      // nieve en las cumbres, con el borde ondulado
      ctx.save(); ctx.clip();
      ctx.fillStyle = nightTint(layer === 0 ? "#eef4f8" : "#ffffff", pal.night);
      const snowY = base - 30 - (layer === 0 ? 168 : 150) * h;
      ctx.beginPath(); ctx.moveTo(0, 0);
      for (let x = 0; x <= LW; x += 8) ctx.lineTo(x, snowY + 6 * Math.sin((x - o) / 19));
      ctx.lineTo(LW, 0); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  }
  function drawForest(pal) {
    const base = groundTop() - 30, off = -((scroll * 0.2) % FOREST_TILE);
    ctx.fillStyle = rgb(lerpArr(pal.mount, [24, 70, 46], 0.5));
    ctx.fillRect(0, base - 6, LW, 60);
    for (let rep = 0; rep < 2; rep++) {
      for (const t of forest) {
        const x = off + rep * FOREST_TILE + t.x;
        if (x < -20 || x > LW + 20) continue;
        ctx.beginPath(); ctx.moveTo(x - 10, base); ctx.lineTo(x, base - t.h); ctx.lineTo(x + 10, base); ctx.closePath(); ctx.fill();
      }
    }
  }
  function drawCabins(pal) {
    const base = groundTop(), n = pal.night, off = -((scroll * 0.45) % CABIN_TILE);
    for (let rep = 0; rep < 3; rep++) {
      for (const it of cabins) {
        const x = off + rep * CABIN_TILE + it.x;
        if (x < -100 || x > LW + 100) continue;
        if (it.type === "pine") drawPine(x, base, it.h, n);
        else drawCabin(x, base, it.w, n);
      }
    }
  }
  function drawPine(x, base, h, n) {
    ctx.fillStyle = nightTint("#6b4a25", n);
    ctx.fillRect(x - 3, base - 14, 6, 14);
    ctx.fillStyle = nightTint("#2f7a45", n);
    for (let k = 0; k < 3; k++) {
      const w = 22 - k * 5, y0 = base - 10 - k * h * 0.24;
      ctx.beginPath(); ctx.moveTo(x - w, y0); ctx.lineTo(x, y0 - h * 0.45); ctx.lineTo(x + w, y0); ctx.closePath(); ctx.fill();
    }
    const ty = base - 10 - 2 * h * 0.24 - h * 0.45; // nieve en la punta
    ctx.fillStyle = nightTint("#ffffff", n);
    ctx.beginPath(); ctx.moveTo(x - 5, ty + 9); ctx.lineTo(x, ty); ctx.lineTo(x + 5, ty + 9); ctx.closePath(); ctx.fill();
  }
  function drawCabin(x, base, w, n) {
    const h = 44;
    ctx.fillStyle = nightTint("#9a6638", n);
    ctx.fillRect(x, base - h, w, h);
    ctx.strokeStyle = nightTint("#7a4c26", n); ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let y = base - h + 7; y < base; y += 7) { ctx.moveTo(x, y); ctx.lineTo(x + w, y); }
    ctx.stroke();
    ctx.fillStyle = nightTint("#5a3a22", n);
    ctx.beginPath(); ctx.moveTo(x - 8, base - h + 2); ctx.lineTo(x + w / 2, base - h - 26); ctx.lineTo(x + w + 8, base - h + 2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = nightTint("#ffffff", n); // nieve en el tejado
    ctx.beginPath(); ctx.moveTo(x - 6, base - h); ctx.lineTo(x + w / 2, base - h - 26); ctx.lineTo(x + w + 6, base - h);
    ctx.lineTo(x + w / 2, base - h - 18); ctx.closePath(); ctx.fill();
    ctx.fillStyle = nightTint("#5a3a22", n);
    ctx.fillRect(x + w / 2 - 7, base - 24, 14, 24);
    ctx.fillStyle = n > 0.5 ? "#ffd27a" : nightTint("#fff3d6", n);
    ctx.fillRect(x + 8, base - h + 12, 13, 12);
    ctx.fillRect(x + w - 21, base - h + 12, 13, 12);
  }

  // --- Pueblo ---
  // --- Barcelona (17/11/2026): Collserola detrás, la Sagrada Família, la Torre Glòries
  // y casas del Eixample con sus balcones de hierro ---
  const BCN_TILE = 760, BCN_NEAR_TILE = 640;
  const bcnFar = (() => { const a = []; for (let x = 0; x < BCN_TILE; ) { const w = 26 + Math.floor(rnd() * 26); if ((x < 150 || x > 260) && (x < 500 || x > 580)) a.push({ x, w, h: 40 + Math.floor(rnd() * 50) }); x += w + 4; } return a; })();
  const SAGRADA = [[-32, 112, 8], [-20, 128, 8], [20, 128, 8], [32, 112, 8], [-8, 146, 9], [8, 146, 9], [0, 176, 11]];
  const BCN_COLORS = ["#ead7b6", "#d9b98e", "#f0e2cc", "#e2c1a2", "#d8c6a6", "#e9d0b8"];
  const bcnNear = (() => { const a = []; let x = 0; const ws = [104, 96, 112, 100, 108, 96]; for (let i = 0; i < ws.length; i++) { a.push({ x, w: ws[i], h: 112 + ((i * 37) % 34), color: BCN_COLORS[i], tree: i % 2 === 0 }); x += ws[i] + 6; } return a; })();
  function drawBcnFar(pal) {
    const base = groundTop() - 34, off = -((scroll * 0.2) % BCN_TILE), col = rgb(pal.city);
    for (let rep = 0; rep < 2; rep++) {
      const x0 = off + rep * BCN_TILE;
      if (x0 > LW || x0 + BCN_TILE < 0) continue;
      ctx.fillStyle = col;
      for (const b of bcnFar) if (x0 + b.x < LW && x0 + b.x + b.w > 0) ctx.fillRect(x0 + b.x, base - b.h, b.w, b.h + 40);
      // Sagrada Família: el templo y sus torres con la punta redonda
      const sx = x0 + 205;
      if (sx > -60 && sx < LW + 60) {
        ctx.fillRect(sx - 42, base - 66, 84, 106);
        for (const [dx, h, w] of SAGRADA) {
          ctx.fillRect(sx + dx - w / 2, base - h, w, h);
          ctx.beginPath(); ctx.ellipse(sx + dx, base - h, w / 2, w * 1.2, 0, Math.PI, Math.PI * 2); ctx.fill();
          ctx.fillRect(sx + dx - 1, base - h - w * 1.2 - 6, 2, 7);
        }
      }
      // Torre Glòries: la bala con lucecitas de noche
      const gx = x0 + 540, gh = 150;
      if (gx > -30 && gx < LW + 30) {
        ctx.beginPath(); ctx.moveTo(gx - 17, base + 40); ctx.lineTo(gx - 17, base - gh + 34);
        ctx.quadraticCurveTo(gx - 17, base - gh, gx, base - gh); ctx.quadraticCurveTo(gx + 17, base - gh, gx + 17, base - gh + 34);
        ctx.lineTo(gx + 17, base + 40); ctx.closePath(); ctx.fill();
        if (pal.night > 0.3) {
          for (let yy = base - gh + 20; yy < base; yy += 8) for (let xx = gx - 12; xx <= gx + 12; xx += 6) {
            ctx.fillStyle = ((xx + yy) % 3) ? "rgba(255,90,90," + pal.night * 0.55 + ")" : "rgba(90,170,255," + pal.night * 0.6 + ")";
            ctx.fillRect(xx, yy, 3, 3);
          }
        }
      }
    }
  }
  function drawBcnNear(pal) {
    const base = groundTop(), off = -((scroll * 0.45) % BCN_NEAR_TILE), n = pal.night;
    const iron = nightTint("#2a2a2e", n), win = n > 0.5 ? "#ffd27a" : nightTint("#5d4a3a", n);
    for (let rep = 0; rep < 3; rep++) {
      for (const b of bcnNear) {
        const x = off + rep * BCN_NEAR_TILE + b.x;
        if (x > LW + 30 || x + b.w < -40) continue;
        ctx.fillStyle = nightTint(b.color, n);
        ctx.fillRect(x, base - b.h, b.w, b.h);
        ctx.fillStyle = nightTint(darken(b.color, 0.2), n);
        ctx.fillRect(x - 3, base - b.h - 6, b.w + 6, 7);
        // planta baja con arcos de tienda
        ctx.fillStyle = nightTint("#7a5a3a", n);
        for (let ax = x + 8; ax < x + b.w - 20; ax += 30) { ctx.beginPath(); ctx.moveTo(ax, base); ctx.lineTo(ax, base - 18); ctx.arc(ax + 9, base - 18, 9, Math.PI, 0); ctx.lineTo(ax + 18, base); ctx.closePath(); ctx.fill(); }
        // pisos: puertas de balcón con su barandilla de hierro
        ctx.strokeStyle = iron; ctx.lineWidth = 1.2;
        for (let fy = base - b.h + 12; fy < base - 40; fy += 24) {
          for (let wx = x + 9; wx < x + b.w - 14; wx += 18) {
            ctx.fillStyle = win; ctx.fillRect(wx, fy, 8, 14);
            ctx.beginPath(); ctx.moveTo(wx - 3, fy + 14); ctx.lineTo(wx + 11, fy + 14); ctx.moveTo(wx - 3, fy + 9); ctx.lineTo(wx + 11, fy + 9);
            ctx.moveTo(wx - 3, fy + 9); ctx.lineTo(wx - 3, fy + 14); ctx.moveTo(wx + 11, fy + 9); ctx.lineTo(wx + 11, fy + 14); ctx.stroke();
          }
        }
        // plátano de sombra en la acera
        if (b.tree) {
          const tx = x - 6;
          ctx.fillStyle = nightTint("#6b4a2e", n); ctx.fillRect(tx - 2, base - 40, 4, 40);
          ctx.fillStyle = nightTint("#5c9a46", n);
          ctx.beginPath(); ctx.arc(tx, base - 48, 16, 0, Math.PI * 2); ctx.arc(tx - 11, base - 40, 11, 0, Math.PI * 2); ctx.arc(tx + 11, base - 41, 12, 0, Math.PI * 2); ctx.fill();
        }
      }
    }
  }

  function drawVillageFar(pal) {
    const base = groundTop() - 34, off = -((scroll * 0.2) % VILLAGE_TILE);
    ctx.fillStyle = rgb(pal.city);
    for (let rep = 0; rep < 2; rep++) {
      const x0 = off + rep * VILLAGE_TILE;
      if (x0 > LW || x0 + VILLAGE_TILE < 0) continue;
      for (let i = 0; i < 10; i++) ctx.fillRect(x0 + i * 70 + (i % 3) * 8, base - 26 - (i % 2) * 12, 54, 70);
      // campanario con su cruz
      const cx = x0 + 180;
      ctx.fillRect(cx, base - 120, 34, 130);
      ctx.beginPath(); ctx.moveTo(cx - 4, base - 120); ctx.lineTo(cx + 17, base - 150); ctx.lineTo(cx + 38, base - 120); ctx.closePath(); ctx.fill();
      ctx.fillRect(cx + 16, base - 164, 2, 16); ctx.fillRect(cx + 11, base - 159, 12, 2);
      // molino que gira despacio
      const mx = x0 + 470;
      ctx.beginPath(); ctx.moveTo(mx - 16, base); ctx.lineTo(mx - 10, base - 80); ctx.lineTo(mx + 10, base - 80); ctx.lineTo(mx + 16, base); ctx.closePath(); ctx.fill();
      ctx.save();
      ctx.translate(mx, base - 82);
      ctx.rotate(worldT * 0.3);
      for (let k = 0; k < 4; k++) { ctx.rotate(Math.PI / 2); ctx.fillRect(-3, 0, 6, 46); }
      ctx.restore();
    }
  }

  function drawGround(pal) {
    if (state === STATE.START) { drawGroundOf(pal, groundOf(worldOn() ? placeTo : 0)); return; }
    if (!wipeOn) { drawGroundOf(pal, groundOf(placeTo)); return; }
    clipOld(); drawGroundOf(pal, groundOf(placeFrom)); ctx.restore();
    copyWipe(false);
  }
  const MATAS = [[14, 5], [71, 4], [103, 6], [160, 4], [205, 5]];
  function drawGroundOf(pal, G) {
    const y = groundTop(), n = pal.night, mar = G.t === 1 || G === PLACES[1];
    // en Navidad solo nieva el suelo donde también cae nieve (no en Egipto con arena, ni en Japón con pétalos)
    const nevado = xmas && (G.i == null || weatherOf(G.i) === "nieve");
    // césped (por Navidad, nevado, con montoncitos que van con el suelo)
    ctx.fillStyle = nightTint(nevado ? "#f3f7fc" : G.grass, n);
    ctx.fillRect(0, y, LW, 10);
    ctx.fillStyle = nightTint(nevado ? "#cfdcea" : G.grass2, n);
    ctx.fillRect(0, y + 8, LW, 3);
    if (nevado) {
      ctx.fillStyle = nightTint("#f3f7fc", n);
      ctx.beginPath();
      for (let x = -(scroll % 30) - 15; x < LW + 30; x += 30) { ctx.moveTo(x + 16, y + 2); ctx.ellipse(x, y + 2, 16, 4, 0, 0, Math.PI * 2); }
      ctx.fill();
    } else if (!mar) {
      // matas de hierba, casi del mismo verde (no parpadean al pasar)
      ctx.fillStyle = nightTint(mixHex(G.grass, G.grass2, 0.55), n);
      ctx.beginPath();
      for (let x = -(scroll % 236); x < LW + 20; x += 236) for (const [dx, h] of MATAS) {
        const a = x + dx;
        ctx.moveTo(a - 5, y + 9); ctx.quadraticCurveTo(a - 4, y + 9 - h, a - 2.5, y + 7 - h); ctx.quadraticCurveTo(a - 1.5, y + 7, a, y + 5 - h);
        ctx.quadraticCurveTo(a + 1.5, y + 7, a + 3.5, y + 8 - h); ctx.quadraticCurveTo(a + 4, y + 8, a + 5, y + 9);
      }
      ctx.fill();
    }
    // acera de baldosas (juntas suaves, poco contraste: no marea)
    ctx.fillStyle = nightTint(G.tile, n);
    ctx.fillRect(0, y + 11, LW, 34);
    ctx.strokeStyle = nightTint(G.line, n);
    ctx.lineWidth = 1.5;
    const off = -(scroll % 44);
    ctx.beginPath();
    for (let x = off; x < LW + 44; x += 44) { ctx.moveTo(x, y + 11); ctx.lineTo(x, y + 45); }
    ctx.moveTo(0, y + 28); ctx.lineTo(LW, y + 28);
    ctx.stroke();
    // panot de Barcelona: la flor de cuatro pétalos en cada baldosa (suave, sin contraste)
    if (G.panot) {
      ctx.fillStyle = nightTint(G.line, n);
      for (let x = off + 22; x < LW + 22; x += 44) for (const yy of [y + 19.5, y + 36.5]) {
        for (const [dx, dy] of [[-4, 0], [4, 0], [0, -3.5], [0, 3.5]]) { ctx.beginPath(); ctx.arc(x + dx, yy + dy, 2.6, 0, Math.PI * 2); ctx.fill(); }
      }
    }
    // bordillo y calle
    ctx.fillStyle = nightTint(G.curb, n);
    ctx.fillRect(0, y + 45, LW, 7);
    ctx.fillStyle = nightTint(G.road, n);
    ctx.fillRect(0, y + 52, LW, LH - y - 52);
    // volumen, todo en franjas continuas: no hay nada que parpadee al correr
    let g = ctx.createLinearGradient(0, y + 11, 0, y + 45);
    g.addColorStop(0, "rgba(40,26,12,0.20)"); g.addColorStop(0.22, "rgba(40,26,12,0)"); g.addColorStop(1, "rgba(255,255,255,0.10)");
    ctx.fillStyle = g; ctx.fillRect(0, y + 11, LW, 34);                                   // sombra del césped en la acera
    ctx.fillStyle = "rgba(255,255,255,0.35)"; ctx.fillRect(0, y + 45, LW, 1.6);           // canto claro del bordillo
    ctx.fillStyle = "rgba(0,0,0,0.12)"; ctx.fillRect(0, y + 49.5, LW, 2.5);
    g = ctx.createLinearGradient(0, y + 52, 0, LH);
    if (mar) { g.addColorStop(0, "rgba(255,255,255,0.28)"); g.addColorStop(0.35, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(0,20,60,0.22)"); }
    else { g.addColorStop(0, "rgba(0,0,0,0.18)"); g.addColorStop(0.3, "rgba(255,255,255,0.05)"); g.addColorStop(1, "rgba(0,0,0,0.12)"); }
    ctx.fillStyle = g; ctx.fillRect(0, y + 52, LW, LH - y - 52);
    if (!mar) { ctx.globalAlpha = 0.42; ctx.fillStyle = nightTint(mixHex(G.road, "#f2ead2", 0.55), n); ctx.fillRect(0, y + 57, LW, 1.8); ctx.globalAlpha = 1; } // línea del arcén, seguida
    // 22/11/2026: coches, gente y animales (calle.js)
    if (!lowQ && !calmOn && window.ElsPanetsCalle) {
      const I = STREET_INFO; I.gt = y; I.W = LW; I.scroll = scroll; I.t = streetT; I.night = n; I.tint = nightTint;
      I.cty = G.i != null && MUNDO ? MUNDO.ROUTE[G.i].id : null; // 05/12/2026: la gente y los coches de cada país
      window.ElsPanetsCalle.calle(ctx, G.t != null ? G.t : PLACES.indexOf(G), I);
    }
  }

  // Columnas coloniales de estuco con la franja tricolor de Venezuela
  function columnGradient(x) {
    const g = ctx.createLinearGradient(x, 0, x + COL_W, 0);
    g.addColorStop(0, "#d4bb8e");
    g.addColorStop(0.22, "#fff4dc");
    g.addColorStop(0.55, "#efdcb4");
    g.addColorStop(1, "#a88a5c");
    return g;
  }

  function drawColumn(c, n) {
    const x = c.x, top = c.gapY, bot = c.gapY + c.gap, gt = groundTop();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#5e4630";
    // arriba, un tronco con pinchos que cuelga (05/11/2026); abajo, la columna de siempre
    colFlag = c.flag || placeFlag();
    // 29/11/2026: en la vuelta al mundo, los pilares de cada país (pilares.js), arriba y abajo
    const cty = c.cty != null ? c.cty : worldOn() ? placeTo : -1, PIL = window.ElsPanetsPilares;
    if (cty >= 0 && PIL) {
      PIL.draw(ctx, cty, x, top, bot, gt, canvas.width / LW, n);
      drawFlagBand(x + 1, bot + CAP_H, COL_W - 2, FLAG_H, colFlag);
      drawFlagBand(x + 1, top - CAP_H - FLAG_H, COL_W - 2, FLAG_H, colFlag);
      if (n > 0.05) {
        ctx.fillStyle = `rgba(20,26,62,${n * 0.5})`;
        ctx.fillRect(x + 1, bot + CAP_H, COL_W - 2, FLAG_H); ctx.fillRect(x + 1, top - CAP_H - FLAG_H, COL_W - 2, FLAG_H);
      }
      colFlag = null;
      if (xmas) drawXmasLights(x, top, bot, gt, n);
      return;
    }
    drawSpikyBranch(c, x, top);
    drawBottomColumn(c.place || 0, x, bot, gt);
    colFlag = null;
    // de noche se oscurecen con el resto
    if (n > 0.05) {
      ctx.fillStyle = `rgba(20,26,62,${n * 0.5})`;
      // solo la silueta: tronco, anillo y pinchos arriba; fuste y capitel abajo
      const sw = (COL_W + CAP_OUT * 2) / 6, y1 = top - CAP_H;
      ctx.beginPath();
      ctx.rect(x - 1, -4, COL_W + 2, y1 + 4); ctx.rect(x - CAP_OUT, y1, COL_W + CAP_OUT * 2, 8);
      for (let i = 0; i < 6; i++) { const px = x - CAP_OUT + i * sw; ctx.moveTo(px, y1 + 8); ctx.lineTo(px + sw / 2, top); ctx.lineTo(px + sw, y1 + 8); }
      ctx.rect(x - 1, bot + CAP_H, COL_W + 2, gt - bot - CAP_H + 2);
      ctx.fill();
      roundRect(x - CAP_OUT - 1, bot - 1, COL_W + CAP_OUT * 2 + 2, CAP_H + 1, 9); ctx.fill();
    }
    if (xmas) drawXmasLights(x, top, bot, gt, n);
  }

  // ---------- Navidad: nieve que cae despacio y luces fijas en los pilares (04/12/2026) ----------
  // Nada parpadea: la nieve no cambia de brillo y las luces están siempre encendidas
  // (de noche brillan más, poco a poco, con el resto del cielo).
  const XSNOW = Array.from({ length: 44 }, () => ({ x: Math.random() * LW, y: Math.random(), r: 1.1 + Math.random() * 1.9, v: 13 + Math.random() * 15, p: Math.random() * 6 }));
  function drawXmasSnow(pal) {
    if (calmOn) return;
    const gt = groundTop(), t = worldT, m = lowQ ? 22 : XSNOW.length;
    ctx.fillStyle = nightTint("#ffffff", pal.night * 0.5);
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    for (let i = 0; i < m; i++) {
      const f = XSNOW[i], y = (f.y * gt + t * f.v) % gt;
      const x = ((((f.x - scroll * 0.12 * f.r + Math.sin(t * 0.5 + f.p) * 7) % (LW + 10)) + LW + 10) % (LW + 10)) - 5;
      ctx.moveTo(x + f.r, y); ctx.arc(x, y, f.r, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  // ---------- El tiempo de cada país en la vuelta al mundo (17/12/2026) ----------
  // Todo cae o pasa despacio y nada cambia de brillo. Cambia en la frontera, con el mismo
  // borde suave que el paisaje. En Navidad, donde no hay tiempo propio, nieva.
  const WEATHER = { us: "nieve", jp: "cerezo", cn: "ginkgo", in: "calendula", eg: "arena", fr: "otono", mx: "monarca" };
  const weatherOf = (c) => WEATHER[MUNDO.ROUTE[c].id] || (xmas ? "nieve" : null);
  const WX = Array.from({ length: 60 }, () => ({ x: Math.random(), y: Math.random(), r: Math.random(), v: Math.random(), p: Math.random() * 6.28, q: Math.random() }));
  const wrapX = (x, m) => ((x % m) + m) % m;
  const WP = { x: 0, y: 0 };
  // hojas y pétalos: caen despacio, con un poco de viento hacia atrás y un vaivén suave
  function fallPos(f, t, gt, v, wind, sway, pad) {
    const H = gt + pad * 2;
    WP.y = ((f.y * H + t * v) % H) - pad;
    WP.x = wrapX(f.x * (LW + pad * 2) - t * wind - scroll * 0.14 + Math.sin(t * 0.6 + f.p) * sway, LW + pad * 2) - pad;
  }
  function petal(f, x, y, t, rx, ry) {
    const rot = f.p + t * (0.3 + f.q * 0.35) * (f.q > 0.5 ? 1 : -1);
    ry *= 0.35 + 0.65 * Math.abs(Math.cos(t * 0.7 + f.p)); // se da la vuelta despacio
    ctx.moveTo(x + Math.cos(rot) * rx, y + Math.sin(rot) * rx);
    ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  }
  // pétalo de cerezo: estrecho por un lado y con la muesca en la punta ancha
  function sakura(f, x, y, t, rx, ry) {
    const rot = f.p + t * (0.3 + f.q * 0.35) * (f.q > 0.5 ? 1 : -1), c = Math.cos(rot), s = Math.sin(rot);
    ry *= 0.35 + 0.65 * Math.abs(Math.cos(t * 0.7 + f.p));
    ctx.moveTo(x - c * rx, y - s * rx);
    ctx.quadraticCurveTo(x - 0.1 * rx * c + 1.5 * ry * s, y - 0.1 * rx * s - 1.5 * ry * c, x + rx * c + 0.55 * ry * s, y + rx * s - 0.55 * ry * c);
    ctx.lineTo(x + 0.62 * rx * c, y + 0.62 * rx * s);
    ctx.lineTo(x + rx * c - 0.55 * ry * s, y + rx * s + 0.55 * ry * c);
    ctx.quadraticCurveTo(x - 0.1 * rx * c - 1.5 * ry * s, y - 0.1 * rx * s + 1.5 * ry * c, x - c * rx, y - s * rx);
    ctx.closePath();
  }
  const WTYPES = {
    // nieve (Estados Unidos, y en Navidad donde no hay otro tiempo): la misma de Navidad
    nieve: { n: 44, low: 22, a: 0.85, cols: ["#ffffff"],
      pos(f, t, gt) { const r = 1.1 + f.r * 1.9; WP.y = (f.y * gt + t * (13 + f.v * 15)) % gt; WP.x = wrapX(f.x * LW - scroll * 0.12 * r + Math.sin(t * 0.5 + f.p) * 7, LW + 10) - 5; },
      shape(f, x, y) { const r = 1.1 + f.r * 1.9; ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, Math.PI * 2); } },
    // Japón: pétalos de cerezo
    cerezo: { n: 30, low: 16, a: 0.95, cols: ["#ffb8d2", "#ff9cc2"],
      pos(f, t, gt) { fallPos(f, t, gt, 15 + f.v * 11, 9 + f.q * 9, 10, 10); },
      shape(f, x, y, t) { const s = 1 + f.r * 0.6; sakura(f, x, y, t, 4.6 * s, 2.7 * s); } },
    // India: pétalos de caléndula, como los de las guirnaldas
    calendula: { n: 24, low: 12, a: 0.95, cols: ["#ff9a1f", "#ffc533"],
      pos(f, t, gt) { fallPos(f, t, gt, 12 + f.v * 9, 6 + f.q * 6, 8, 10); },
      shape(f, x, y, t) { const s = 1 + f.r * 0.5; petal(f, x, y, t, 3.4 * s, 2.9 * s); } },
    // China: hojas de ginkgo, doradas y en abanico
    ginkgo: { n: 16, low: 9, a: 1, cols: ["#f2c230", "#e5a91c"],
      pos(f, t, gt) { fallPos(f, t, gt, 13 + f.v * 9, 6 + f.q * 6, 16, 16); },
      shape(f, x, y, t) {
        const s = 0.9 + f.r * 0.5, R = 6.5 * s, a = -Math.PI / 2 + 0.5 * Math.sin(t * 0.8 + f.p) + (f.q - 0.5) * 1.2, ca = Math.cos(a), sa = Math.sin(a);
        ctx.moveTo(x, y); ctx.arc(x, y, R, a - 0.95, a - 0.08);
        ctx.lineTo(x + ca * R * 0.74, y + sa * R * 0.74); ctx.arc(x, y, R, a + 0.08, a + 0.95); ctx.closePath();
        // el rabito
        ctx.moveTo(x + sa * 0.7, y - ca * 0.7); ctx.lineTo(x - ca * 4 * s, y - sa * 4 * s); ctx.lineTo(x - sa * 0.7, y + ca * 0.7); ctx.closePath();
      } },
    // Francia: hojas de otoño de los plátanos de París
    otono: { n: 18, low: 10, a: 1, cols: ["#d9772b", "#b8552a", "#e3a43a"],
      pos(f, t, gt) { fallPos(f, t, gt, 13 + f.v * 9, 6 + f.q * 6, 16, 16); },
      shape(f, x, y, t) {
        const s = 0.9 + f.r * 0.5, L = 6 * s, w = 6.4 * s, a = f.p + 0.6 * Math.sin(t * 0.75 + f.p), ca = Math.cos(a), sa = Math.sin(a);
        ctx.moveTo(x + ca * L, y + sa * L);
        ctx.quadraticCurveTo(x - sa * w, y + ca * w, x - ca * L, y - sa * L);
        ctx.quadraticCurveTo(x + sa * w, y - ca * w, x + ca * L, y + sa * L);
      } },
    // Egipto: arena fina que pasa con el viento (y el aire un poco dorado)
    arena: { n: 60, low: 30, a: 0.75, cols: ["#ddb874", "#c79b50"], haze: true,
      pos(f, t, gt) { WP.x = wrapX(f.x * (LW + 20) - t * (30 + f.v * 38) - scroll * 0.2, LW + 20) - 10; WP.y = gt * (0.3 + 0.68 * f.y) + Math.sin(t * 0.6 + f.p) * 8; },
      shape(f, x, y) { const s = 1.5 + f.r * 1.5; ctx.rect(x, y, s, s); } },
    // México: mariposas monarca, solo de día
    monarca: { n: 6, low: 4, a: 1, day: true, cols: ["#f28c18"],
      pos(f, t, gt) { WP.x = wrapX(f.x * (LW + 80) - t * (12 + f.v * 10) - scroll * 0.16, LW + 80) - 40; WP.y = gt * (0.14 + 0.5 * f.y) + Math.sin(t * 0.45 + f.p) * 20; },
      // cada una se pinta entera: primero el contorno negro y encima el naranja, así no se ven los círculos por dentro
      paint(f, x, y, t, night) {
        const s = 1 + f.r * 0.3, w = 0.3 + 0.7 * Math.abs(Math.sin(t * 5 + f.p * 3)), dark = nightTint("#2a1a10", night);
        ctx.beginPath();
        for (const sd of NUMS_1) {
          const ux = x + sd * 4.6 * w * s, lx = x + sd * 3.2 * w * s;
          ctx.moveTo(ux + 4.6 * w * s, y - 2 * s); ctx.ellipse(ux, y - 2 * s, 4.6 * w * s, 3.8 * s, 0, 0, Math.PI * 2);
          ctx.moveTo(lx + 3.2 * w * s, y + 3 * s); ctx.ellipse(lx, y + 3 * s, 3.2 * w * s, 2.8 * s, 0, 0, Math.PI * 2);
        }
        ctx.strokeStyle = dark; ctx.lineWidth = 2.4; ctx.stroke();
        ctx.fillStyle = nightTint("#f28c18", night); ctx.fill();
        ctx.fillStyle = dark; ctx.beginPath(); ctx.ellipse(x, y + 0.5 * s, 1.1 * s, 4.6 * s, 0, 0, Math.PI * 2); ctx.fill();
      } },
  };
  // 0 = todo es del mismo país; 1 = lo del país que dejas (a la izquierda de la frontera); 2 = lo del nuevo
  let wxE = 0, wxWho = 0;
  function wxA(x) {
    if (!wxWho) return 1;
    const s = smooth(clamp((x - wxE + PLACE_BAND / 2) / PLACE_BAND, 0, 1));
    return wxWho === 1 ? 1 - s : s;
  }
  function wxDraw(T, m, base, night, t, gt) {
    if (T.paint) {
      for (let i = 0; i < m; i++) {
        const f = WX[i]; T.pos(f, t, gt); const a = wxA(WP.x);
        if (a <= 0.02) continue;
        ctx.globalAlpha = base * Math.min(1, a); T.paint(f, WP.x, WP.y, t, night);
      }
      ctx.globalAlpha = 1;
      return;
    }
    const nc = T.cols.length;
    if (T.stroke) { ctx.strokeStyle = nightTint(T.stroke, night); ctx.lineWidth = T.lw; }
    for (let k = 0; k < nc; k++) {
      ctx.fillStyle = nightTint(T.cols[k], night);
      // las que se ven enteras van todas en un solo trazo
      ctx.globalAlpha = base; ctx.beginPath();
      let n = 0, edge = 0;
      for (let i = k; i < m; i += nc) {
        const f = WX[i]; T.pos(f, t, gt); const a = wxA(WP.x);
        if (a >= 0.98) { T.shape(f, WP.x, WP.y, t); n++; } else if (a > 0.02) edge++;
      }
      if (n) { ctx.fill(); if (T.stroke) ctx.stroke(); }
      // las que están en la frontera, cada una con su transparencia
      if (edge) for (let i = k; i < m; i += nc) {
        const f = WX[i]; T.pos(f, t, gt); const a = wxA(WP.x);
        if (a >= 0.98 || a <= 0.02) continue;
        ctx.globalAlpha = base * a; ctx.beginPath(); T.shape(f, WP.x, WP.y, t); ctx.fill(); if (T.stroke) ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }
  // el aire dorado de Egipto, con la misma frontera suave
  function drawHaze(base, gt) {
    const C = "222,184,118", on = `rgba(${C},${(0.13 * base).toFixed(3)})`, off = `rgba(${C},0)`;
    if (!wxWho) ctx.fillStyle = on;
    else {
      const g = ctx.createLinearGradient(wxE - PLACE_BAND / 2, 0, wxE + PLACE_BAND / 2, 0);
      g.addColorStop(0, wxWho === 1 ? on : off); g.addColorStop(1, wxWho === 1 ? off : on);
      ctx.fillStyle = g;
    }
    ctx.fillRect(0, 0, LW, gt);
  }
  function drawWeather(pal) {
    if (calmOn) return;
    const to = weatherOf(placeTo), from = placeFrom !== placeTo ? weatherOf(placeFrom) : to;
    const e = from !== to ? MUNDO.groundEdge(scroll) : null;
    const t = worldT, gt = groundTop(), day = clamp(1 - pal.night * 1.4, 0, 1);
    for (let w = 1; w <= 2; w++) {
      if (w === 1 && (from === to || e == null)) continue; // sin frontera a la vista solo cuenta el país nuevo
      const kind = w === 1 ? from : to;
      if (!kind) continue;
      wxWho = from === to || e == null ? 0 : w; wxE = e || 0;
      const T = WTYPES[kind];
      let base = T.a;
      if (T.day) base *= day;
      if (w === 2 && from !== to) base *= clamp(placeT * 1.4 - 0.4, 0, 1); // el tiempo nuevo espera a que se vaya la ciudad vieja
      if (base < 0.03) continue;
      if (T.haze) drawHaze(1 - pal.night * 0.7, gt);
      wxDraw(T, lowQ ? T.low : T.n, base, pal.night * (kind === "nieve" ? 0.5 : 0.6), t, gt);
    }
    wxWho = 0;
  }
  // una tira de luces que da la vuelta al pilar; se pinta una vez y se repite como un papel pintado
  const XL_W = 66, XL_H = 58, XL_COLS = ["#ff4646", "#ffd23f", "#46d873", "#4aa8ff", "#ff6fd0"];
  const XL_T = [0.1, 0.3, 0.5, 0.7, 0.9];
  let xlTiles = null;
  function xmasTiles() {
    const S = canvas.width / LW;
    if (xlTiles && xlTiles.S === S) return xlTiles;
    xlTiles = { S, light: null, glow: null };
    const mk = () => { const cv = document.createElement("canvas"); cv.width = Math.ceil(XL_W * S); cv.height = Math.ceil(XL_H * S); const c = cv.getContext("2d"); c.scale(S, S); return [cv, c]; };
    const [lc, l] = mk(), [gc, g] = mk();
    // el cable: de arriba a la izquierda a abajo a la derecha, un poco caído
    const P0 = [2, 4], C = [32, 26], P2 = [64, 40];
    const at = (t) => [(1 - t) * (1 - t) * P0[0] + 2 * (1 - t) * t * C[0] + t * t * P2[0], (1 - t) * (1 - t) * P0[1] + 2 * (1 - t) * t * C[1] + t * t * P2[1]];
    l.strokeStyle = "#1f4a2a"; l.lineWidth = 1.3; l.lineCap = "round";
    l.beginPath(); l.moveTo(P0[0], P0[1]); l.quadraticCurveTo(C[0], C[1], P2[0], P2[1]); l.stroke();
    XL_T.forEach((t, i) => {
      const [bx, by] = at(t), col = XL_COLS[i];
      // halo (va aparte para que de noche se vea más)
      const rg = g.createRadialGradient(bx, by + 4, 0, bx, by + 4, 10);
      rg.addColorStop(0, col + "aa"); rg.addColorStop(1, col + "00");
      g.fillStyle = rg; g.fillRect(bx - 10, by - 6, 20, 20);
      // casquillo y bombilla
      l.fillStyle = "#2c3a2c"; l.fillRect(bx - 1.3, by - 0.5, 2.6, 2.4);
      l.fillStyle = col; l.beginPath(); l.ellipse(bx, by + 4.3, 2.4, 3.3, 0, 0, Math.PI * 2); l.fill();
      l.fillStyle = "rgba(255,255,255,0.75)"; l.beginPath(); l.arc(bx - 0.8, by + 3.2, 0.9, 0, Math.PI * 2); l.fill();
    });
    const pat = (cv) => { const p = mainCtx.createPattern(cv, "repeat"); return p && p.setTransform ? p : null; };
    xlTiles.light = pat(lc); xlTiles.glow = pat(gc);
    return xlTiles;
  }
  const XL_M = typeof DOMMatrix === "function" ? new DOMMatrix() : null;
  function xmasStrip(T, x, y0, y, h, a) {
    if (h <= 4) return;
    const S = T.S;
    XL_M.a = 1 / S; XL_M.d = 1 / S; XL_M.b = XL_M.c = 0; XL_M.e = x; XL_M.f = y0;
    if (a > 0.02) { T.glow.setTransform(XL_M); ctx.globalAlpha = a; ctx.fillStyle = T.glow; ctx.fillRect(x - 4, y, XL_W + 8, h); ctx.globalAlpha = 1; }
    T.light.setTransform(XL_M); ctx.fillStyle = T.light; ctx.fillRect(x + 5, y, XL_W - 10, h);
  }
  function drawXmasLights(x, top, bot, gt, n) {
    if (!XL_M) return;
    const T = xmasTiles();
    if (!T.light || !T.glow) return;
    const a = 0.2 + 0.8 * n, gap = CAP_H + FLAG_H + 6;
    xmasStrip(T, x, bot + gap, bot + gap, gt - bot - gap, a);          // abajo: desde la bandera hasta el suelo
    xmasStrip(T, x, top - gap, 0, top - gap, a);                       // arriba: desde la bandera hasta el cielo
  }

  // La columna de abajo cambia con el lugar (17/11/2026). Ocupa siempre lo mismo
  // (fuste + capitel), así que se choca igual: ciudad colonial, palmera en la playa,
  // tronco nevado en la montaña, chimenea encalada en el pueblo y trencadís en Barcelona.
  let trencadis = null;
  function trencadisCanvas() {
    if (trencadis) return trencadis;
    const W = COL_W * 2, H = 1900, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const c = cv.getContext("2d"), cols = ["#e63946", "#f4a261", "#e9c46a", "#2a9d8f", "#3d6fb6", "#ffffff", "#8ab17d", "#e76f51", "#6d597a", "#f1faee"];
    c.fillStyle = "#e9e1cf"; c.fillRect(0, 0, W, H);
    for (let y = 0; y < H; y += 18) for (let x = (y / 18) % 2 ? -9 : 0; x < W; x += 18) {
      c.fillStyle = cols[Math.floor(rnd() * cols.length)];
      c.beginPath();
      const p = 3;
      c.moveTo(x + p + rnd() * 3, y + p + rnd() * 3); c.lineTo(x + 18 - p - rnd() * 3, y + p + rnd() * 4);
      c.lineTo(x + 18 - p - rnd() * 2, y + 18 - p - rnd() * 3); c.lineTo(x + p + rnd() * 4, y + 18 - p - rnd() * 2);
      c.closePath(); c.fill();
    }
    return (trencadis = cv);
  }
  function drawBottomColumn(place, x, bot, gt) {
    const y0 = bot + CAP_H, h = gt - y0 + 2, w = COL_W + CAP_OUT * 2, cx = x - CAP_OUT;
    const flag = () => drawFlagBand(x + 1, y0, COL_W - 2, FLAG_H, colFlag || placeFlag());
    if (place === 1) {
      // playa: tronco de palmera con sus anillos y las hojas arriba con dos cocos
      const g = ctx.createLinearGradient(x, 0, x + COL_W, 0);
      g.addColorStop(0, "#8a5a32"); g.addColorStop(0.3, "#c48a52"); g.addColorStop(1, "#6e4424");
      ctx.fillStyle = g; ctx.fillRect(x, y0, COL_W, h); ctx.strokeStyle = "#3b2414"; ctx.lineWidth = 2; ctx.strokeRect(x, y0, COL_W, h);
      ctx.strokeStyle = "rgba(60,35,15,0.45)"; ctx.beginPath();
      for (let yy = y0 + 22; yy < gt; yy += 16) { ctx.moveTo(x + 2, yy); ctx.quadraticCurveTo(x + COL_W / 2, yy + 5, x + COL_W - 2, yy); }
      ctx.stroke();
      ctx.fillStyle = "#4f9a3a"; roundRect(cx, bot, w, CAP_H, 9); ctx.fill(); ctx.strokeStyle = "#2f5e1c"; ctx.stroke();
      ctx.strokeStyle = "#7cc25a"; ctx.lineWidth = 2; ctx.beginPath();
      for (let lx = cx + 8; lx < cx + w - 4; lx += 12) { ctx.moveTo(lx, bot + 4); ctx.lineTo(lx - 6, bot + CAP_H - 4); }
      ctx.stroke();
      ctx.fillStyle = "#6b4321"; ctx.strokeStyle = "#3b2414"; ctx.lineWidth = 1.5;
      for (const dx of [-7, 7]) { ctx.beginPath(); ctx.arc(x + COL_W / 2 + dx, bot + CAP_H / 2, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
      flag(); return;
    }
    if (place === 2) {
      // montaña: tronco oscuro con su corteza y un gorro de nieve
      const g = ctx.createLinearGradient(x, 0, x + COL_W, 0);
      g.addColorStop(0, "#4a3220"); g.addColorStop(0.35, "#8a6038"); g.addColorStop(1, "#3e2a18");
      ctx.fillStyle = g; ctx.fillRect(x, y0, COL_W, h); ctx.strokeStyle = "#2a1c10"; ctx.lineWidth = 2; ctx.strokeRect(x, y0, COL_W, h);
      ctx.strokeStyle = "rgba(30,18,8,0.5)"; ctx.lineWidth = 1.6; ctx.beginPath();
      for (const fx of [14, 30, 47]) { ctx.moveTo(x + fx, y0 + 14); for (let yy = y0 + 14; yy < gt; yy += 14) ctx.lineTo(x + fx + ((yy / 14) % 2 ? 2 : -2), yy + 14); }
      ctx.stroke();
      ctx.fillStyle = "#f7fbff"; roundRect(cx, bot, w, CAP_H, 11); ctx.fill(); ctx.strokeStyle = "#9fb6c8"; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = "#dbe9f3"; roundRect(cx + 4, bot + CAP_H - 8, w - 8, 5, 2.5); ctx.fill();
      flag(); return;
    }
    if (place === 3) {
      // pueblo blanco: chimenea encalada con una cenefa de azulejo y su tejadillo
      const g = ctx.createLinearGradient(x, 0, x + COL_W, 0);
      g.addColorStop(0, "#ddd6c6"); g.addColorStop(0.3, "#ffffff"); g.addColorStop(1, "#cdc5b3");
      ctx.fillStyle = g; ctx.fillRect(x, y0, COL_W, h); ctx.strokeStyle = "#a89f8c"; ctx.lineWidth = 2; ctx.strokeRect(x, y0, COL_W, h);
      ctx.fillStyle = "#2f6fb5"; ctx.fillRect(x + 1, y0 + FLAG_H + 10, COL_W - 2, 10);
      ctx.fillStyle = "#ffffff"; for (let dx = 6; dx < COL_W; dx += 10) { ctx.beginPath(); ctx.arc(x + dx, y0 + FLAG_H + 15, 2, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = "#c0603d"; roundRect(cx, bot, w, CAP_H, 6); ctx.fill(); ctx.strokeStyle = "#7e3a22"; ctx.lineWidth = 2; ctx.stroke();
      ctx.strokeStyle = "#8e4428"; ctx.lineWidth = 1.4; ctx.beginPath();
      for (let tx = cx + 6; tx < cx + w; tx += 10) { ctx.moveTo(tx - 5, bot + CAP_H - 3); ctx.arc(tx, bot + CAP_H - 3, 5, Math.PI, 0); }
      ctx.stroke();
      flag(); return;
    }
    if (place === 4) {
      // Barcelona: trencadís de Gaudí (el dibujo se hace una vez y se reutiliza)
      const tc = trencadisCanvas();
      ctx.drawImage(tc, 0, 0, tc.width, Math.min(tc.height, h * 2), x, y0, COL_W, Math.min(h, tc.height / 2));
      ctx.strokeStyle = "#3b2414"; ctx.lineWidth = 2; ctx.strokeRect(x, y0, COL_W, h);
      ctx.save(); roundRect(cx, bot, w, CAP_H, 9); ctx.clip();
      ctx.fillStyle = "#1f5f9e"; ctx.fillRect(cx, bot, w, CAP_H);
      ctx.globalAlpha = 0.55; ctx.drawImage(tc, 0, 600, tc.width, CAP_H * 2, cx, bot, w, CAP_H); ctx.globalAlpha = 1;
      ctx.restore();
      ctx.strokeStyle = "#3b2414"; ctx.lineWidth = 2; roundRect(cx, bot, w, CAP_H, 9); ctx.stroke();
      flag(); return;
    }
    // ciudad: la columna colonial de estuco de siempre
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#5e4630";
    ctx.fillStyle = columnGradient(x);
    ctx.fillRect(x, y0, COL_W, h);
    ctx.strokeRect(x, y0, COL_W, h);
    ctx.strokeStyle = "rgba(120,90,55,0.35)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (const fx of NUMS_2) { ctx.moveTo(x + fx, y0 + 10); ctx.lineTo(x + fx, gt); }
    ctx.stroke();
    drawCapital(x, bot, false);
  }

  // Tronco que cuelga, con pinchos a los lados y una corona de pinchos en la punta.
  // Ocupa justo lo mismo que la columna de antes (fuste + capitel), así que se choca igual.
  function drawSpikyBranch(c, x, top) {
    const end = top - CAP_H, seed = c.seed || (c.seed = 1 + Math.random() * 9);
    // tronco
    const g = ctx.createLinearGradient(x, 0, x + COL_W, 0);
    g.addColorStop(0, "#5a3519"); g.addColorStop(0.3, "#a8743f"); g.addColorStop(0.55, "#8a5a2e"); g.addColorStop(1, "#4a2a12");
    ctx.fillStyle = g; ctx.strokeStyle = "#3b2414"; ctx.lineWidth = 2;
    ctx.fillRect(x, -4, COL_W, end + 4); ctx.strokeRect(x, -4, COL_W, end + 4);
    // corteza: vetas onduladas y algún nudo
    ctx.strokeStyle = "rgba(50,28,10,0.45)"; ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (const fx of NUMS_3) {
      ctx.moveTo(x + fx, 0);
      for (let y = 0; y < end - 6; y += 12) ctx.lineTo(x + fx + Math.sin(y * 0.09 + fx + seed) * 2.2, y + 12);
    }
    ctx.stroke();
    for (let y = 40 + (seed * 13) % 50; y < end - 30; y += 95) {
      const kx = x + 18 + ((y * 7 + seed * 11) % 30);
      ctx.fillStyle = "#5a3519"; ctx.beginPath(); ctx.ellipse(kx, y, 5, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#3b2414"; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.fillStyle = "#3b2414"; ctx.beginPath(); ctx.ellipse(kx, y, 1.8, 3, 0, 0, Math.PI * 2); ctx.fill();
    }
    // pinchos pequeños a los lados (no salen más que el capitel de antes)
    ctx.fillStyle = "#efe2c4"; ctx.strokeStyle = "#3b2414"; ctx.lineWidth = 1.3;
    for (let y = 18 + (seed * 7) % 20; y < end - 10; y += 30) {
      for (const side of NUMS_4) {
        const yy = y + side * 15, bx = side ? x + COL_W : x, d = side ? CAP_OUT : -CAP_OUT;
        ctx.beginPath(); ctx.moveTo(bx, yy - 5); ctx.lineTo(bx + d, yy + 2); ctx.lineTo(bx, yy + 5); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
    }
    // hojitas que se mecen muy despacio
    for (let i = 0; i < 2; i++) {
      const ly = 30 + ((seed * 37 + i * 61) % Math.max(20, end - 70)), side = (i + Math.floor(seed)) % 2;
      if (ly > end - 30) continue;
      ctx.save();
      ctx.translate(side ? x + COL_W - 2 : x + 2, ly);
      ctx.rotate((side ? 0.5 : Math.PI - 0.5) + Math.sin(worldT * 1.3 + seed + i) * 0.12);
      ctx.fillStyle = "#5fa83a"; ctx.strokeStyle = "#2f5e1c"; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(9, -7, 20, 0); ctx.quadraticCurveTo(9, 7, 0, 0); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(2, 0); ctx.lineTo(17, 0); ctx.stroke();
      ctx.restore();
    }
    // bandera del sitio atada al tronco
    drawFlagBand(x + 1, end - FLAG_H - 4, COL_W - 2, FLAG_H, colFlag || placeFlag());
    // anillo de madera y corona de pinchos hacia abajo, en el sitio del capitel
    const w = COL_W + CAP_OUT * 2, cx = x - CAP_OUT;
    ctx.fillStyle = "#6b4321"; ctx.strokeStyle = "#3b2414"; ctx.lineWidth = 2;
    roundRect(cx, end, w, 8, 3); ctx.fill(); ctx.stroke();
    const n = 6, sw = w / n;
    for (let i = 0; i < n; i++) {
      const px = cx + i * sw;
      const sg = ctx.createLinearGradient(px, 0, px + sw, 0);
      sg.addColorStop(0, "#d9c9a6"); sg.addColorStop(0.4, "#fff8e8"); sg.addColorStop(1, "#b9a57e");
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.moveTo(px + 1, end + 7); ctx.lineTo(px + sw / 2, top); ctx.lineTo(px + sw - 1, end + 7); ctx.closePath();
      ctx.fill(); ctx.stroke();
    }
  }

  // Cada personaje tiene la bandera de su tierra (la del ranking por países)
  const FLAG_H = 12;
  const flagOf = (def) => def.flag || "ve";
  // 29/11/2026: las columnas llevan la bandera del sitio por el que se pasa, no la del personaje.
  // En la vuelta al mundo, la del país del tramo (en Brasil, la de Brasil); en la historia, la de
  // la tierra de cada capítulo. Cada columna guarda la suya al salir.
  const placeFlag = () => (level ? (WORLDS[level.w] || WORLDS[0]).flag : worldOn() ? MUNDO.ROUTE[placeTo].id : "ve");
  let colFlag = null;
  function drawFlagBand(x, y, w, h, f) {
    if (!FLAG_NAMES[f] && WORLD_SET.has(f)) { drawWorldBand(x, y, w, h, f); return; }
    const band = (c, y0, hh) => { ctx.fillStyle = c; ctx.fillRect(x, y + y0, w, hh); };
    const dot = (cx, cy, r, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill(); };
    const mx = x + w / 2, my = y + h / 2;
    if (f === "ec") { // Ecuador: amarillo el doble de ancho, azul y rojo, y el escudo
      band("#ffd100", 0, h / 2); band("#034ea2", h / 2, h / 4); band("#ed1c24", (h * 3) / 4, h / 4);
      dot(mx, my, 2.6, "#7a5a1e"); dot(mx, my - 0.6, 1.5, "#5fb0e8");
    } else if (f === "cat") { // senyera: cuatro barras rojas sobre amarillo
      band("#fcdd09", 0, h);
      for (let i = 0; i < 4; i++) band("#da121a", (h / 9) * (1 + i * 2), h / 9);
    } else if (f === "do") { // República Dominicana: cuarteles azul y rojo con cruz blanca
      const cw = 2.4, hw = (w - cw) / 2, hh = (h - cw) / 2;
      band("#ffffff", 0, h);
      ctx.fillStyle = "#002d62"; ctx.fillRect(x, y, hw, hh); ctx.fillRect(x + hw + cw, y + hh + cw, hw, hh);
      ctx.fillStyle = "#ce1126"; ctx.fillRect(x + hw + cw, y, hw, hh); ctx.fillRect(x, y + hh + cw, hw, hh);
      ctx.fillStyle = "#ffffff"; ctx.fillRect(mx - 3, my - 3, 6, 6);
      dot(mx, my, 1.8, "#2f8a3a");
    } else if (f === "hn") { // Honduras: azul, blanco y azul con cinco estrellas
      band("#00bce4", 0, h / 3); band("#ffffff", h / 3, h / 3); band("#00bce4", (h * 2) / 3, h / 3);
      for (const [dx, dy] of NUMS_5) dot(mx + dx, my + dy, 0.9, "#00bce4");
    } else { // Venezuela: amarillo, azul con el arco de estrellas, rojo
      band("#f7c600", 0, h / 3); band("#1d4fa3", h / 3, h / 3); band("#d52b1e", (h * 2) / 3, h / 3);
      for (let i = 0; i < 8; i++) {
        const a = Math.PI * (0.15 + (0.7 * i) / 7);
        dot(mx - Math.cos(a) * 7, my + 1.6 - Math.sin(a) * 2.6, 0.6, "#ffffff");
      }
    }
    ctx.strokeStyle = "rgba(60,40,20,0.35)"; ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  }

  function drawCapital(x, y, isTop) {
    const w = COL_W + CAP_OUT * 2, cx = x - CAP_OUT;
    const g = ctx.createLinearGradient(cx, 0, cx + w, 0);
    g.addColorStop(0, "#c9ad7c");
    g.addColorStop(0.25, "#fff7e4");
    g.addColorStop(1, "#9c7f52");
    ctx.fillStyle = g;
    roundRect(cx, y, w, CAP_H, 4);
    ctx.fill();
    ctx.strokeStyle = "#5e4630";
    ctx.lineWidth = 2;
    ctx.stroke();
    // bandera del sitio junto al fuste (03/11/2026; del sitio desde el 29/11/2026)
    drawFlagBand(x + 1, isTop ? y - FLAG_H : y + CAP_H, COL_W - 2, FLAG_H, colFlag || placeFlag());
    // moldura
    ctx.strokeStyle = "rgba(94,70,48,0.5)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx + 3, y + CAP_H / 2); ctx.lineTo(cx + w - 3, y + CAP_H / 2);
    ctx.stroke();
  }

  // Empanadilla venezolana: media luna de masa de maíz frita, dorada, con el
  // borde pellizcado y las burbujitas típicas de la fritura.
  function drawEmpanada(x, y, rot, size, glow) {
    ctx.save();
    ctx.translate(x, y);
    if (glow) {
      const h = ctx.createRadialGradient(0, 2, 6, 0, 2, 34);
      h.addColorStop(0, "rgba(255,240,180,0.55)");
      h.addColorStop(1, "rgba(255,240,180,0)");
      ctx.fillStyle = h;
      ctx.beginPath(); ctx.arc(0, 2, 34, 0, Math.PI * 2); ctx.fill();
    }
    ctx.rotate(Math.sin(rot * 0.5) * 0.15);
    ctx.scale(size || 1, size || 1);
    const R = 19, cy = 6;
    const body = new Path2D();
    body.arc(0, cy, R, Math.PI, 0);
    body.quadraticCurveTo(0, cy + 6, -R, cy);
    body.closePath();
    const g = ctx.createLinearGradient(0, cy - R, 0, cy + 5);
    g.addColorStop(0, "#f7c25a");
    g.addColorStop(0.55, "#eb9a2e");
    g.addColorStop(1, "#c96d16");
    ctx.fillStyle = g;
    ctx.fill(body);
    ctx.strokeStyle = "#7a3d08";
    ctx.lineWidth = 2;
    ctx.stroke(body);
    ctx.fillStyle = "rgba(255,230,160,0.35)";
    ctx.beginPath(); ctx.ellipse(-2, cy - 7, 9, 5, -0.15, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#b8600f";
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(0, cy, R - 4, Math.PI + 0.08, -0.08); ctx.stroke();
    ctx.strokeStyle = "#8a440a";
    ctx.lineWidth = 1.3;
    for (let i = 0; i <= 10; i++) {
      const t = Math.PI + (Math.PI * i) / 10, c = Math.cos(t), sn = Math.sin(t);
      ctx.beginPath(); ctx.moveTo(c * (R - 4), cy + sn * (R - 4)); ctx.lineTo(c * (R - 0.5), cy + sn * (R - 0.5)); ctx.stroke();
    }
    for (const [dx, dy, r] of NUMS_6) {
      ctx.fillStyle = "rgba(150,70,10,0.55)";
      ctx.beginPath(); ctx.arc(dx, cy + dy, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(255,240,190,0.7)";
      ctx.beginPath(); ctx.arc(dx - 0.5, cy + dy - 0.6, r * 0.45, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = "rgba(255,255,255,0.6)";
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(0, cy, R - 7, Math.PI + 0.55, Math.PI + 1.15); ctx.stroke();
    ctx.restore();
  }

  // la chica que sale en el hueco: halo dorado, estrellas y el cartel
  function drawGirlPickup(g, x, y, size, glow) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size || 1, size || 1);
    if (glow) {
      const h = ctx.createRadialGradient(0, 0, 6, 0, 0, 44);
      h.addColorStop(0, "rgba(255,226,120,0.75)"); h.addColorStop(1, "rgba(255,226,120,0)");
      ctx.fillStyle = h; ctx.beginPath(); ctx.arc(0, 0, 44, 0, Math.PI * 2); ctx.fill();
      for (let i = 0; i < 3; i++) {
        const a = worldT * 0.9 + i * 2.1;
        drawStar(Math.cos(a) * 30, Math.sin(a) * 26, 8, "#ffd23f");
      }
    }
    drawHuman(g, 0, 8, 0, worldT * 5, 0.78, "");
    if (glow) {
      ctx.fillStyle = "#1f7a6d"; ctx.strokeStyle = "#fff"; ctx.lineWidth = 2;
      roundRect(-51, -49, 102, 20, 10); ctx.fill(); ctx.stroke();
      text("AMIGA NUEVA", 0, -38.5, 12, "#fff");
    }
    ctx.restore();
  }
  function drawHeart(x, y, r, color) {
    ctx.fillStyle = color; ctx.strokeStyle = OL; ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, y + r);
    ctx.bezierCurveTo(x - r * 2, y - r * 0.3, x - r * 0.9, y - r * 1.8, x, y - r * 0.6);
    ctx.bezierCurveTo(x + r * 0.9, y - r * 1.8, x + r * 2, y - r * 0.3, x, y + r);
    ctx.fill(); ctx.stroke();
  }

  // ---------- Objetos especiales y comidas de Rim ----------
  const UVAS = [[9, 9], [15, 9], [12, 14], [18, 13], [15, 18.5]], CHUFAS = [[9.5, 18.5, 0.3], [15.5, 16.5, -0.5]];
  function drawFood(kind, x, y, rot, size, glow, girl) {
    if (kind === "empanada" || !kind) { drawEmpanada(x, y, rot, size, glow); return; }
    if (DISH_IX[kind] != null) { COMIDAS.draw(ctx, DISH_IX[kind], x, y, rot, size, glow); return; }
    if (kind === "dorada") { drawGolden(x, y, rot, size || 1); return; }
    if (kind === "novia") { drawGirlPickup(girl || previewGirl, x, y, size, glow); return; }
    const special = !!SPECIALS[kind];
    ctx.save();
    ctx.translate(x, y);
    if (glow) {
      const r = special ? 40 : 32;
      const h = ctx.createRadialGradient(0, 2, 6, 0, 2, r);
      h.addColorStop(0, special ? "rgba(255,226,120,0.75)" : "rgba(255,240,180,0.55)");
      h.addColorStop(1, "rgba(255,240,180,0)");
      ctx.fillStyle = h;
      ctx.beginPath(); ctx.arc(0, 2, r, 0, Math.PI * 2); ctx.fill();
      if (special) {
        // rayos de luz que giran despacio
        ctx.save();
        ctx.rotate(worldT * 0.8);
        ctx.fillStyle = "rgba(255,236,150,0.35)";
        for (let i = 0; i < 8; i++) {
          ctx.rotate(Math.PI / 4);
          ctx.beginPath(); ctx.moveTo(-3, 0); ctx.lineTo(3, 0); ctx.lineTo(0, 38); ctx.closePath(); ctx.fill();
        }
        ctx.restore();
      }
    }
    ctx.rotate(Math.sin(rot * 0.5) * 0.15);
    ctx.scale(size || 1, size || 1);
    ctx.lineJoin = "round"; ctx.lineCap = "round";
    ctx.strokeStyle = OL; ctx.lineWidth = 2;
    const shine = (x1, y1, x2, y2) => {
      ctx.strokeStyle = "rgba(255,255,255,0.55)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      ctx.strokeStyle = OL; ctx.lineWidth = 2;
    };
    // un vaso (de x1-x2 arriba a x3-x4 abajo) lleno de bebida, y una pajita de rayas
    const vaso = (x1, x2, x3, x4, y1, y2, claro, oscuro, borde) => {
      const g = ctx.createLinearGradient(x1, 0, x2, 0); g.addColorStop(0, claro); g.addColorStop(1, oscuro);
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x3, y2 - 2); ctx.quadraticCurveTo(x3, y2, x3 + 2.5, y2); ctx.lineTo(x4 - 2.5, y2); ctx.quadraticCurveTo(x4, y2, x4, y2 - 2); ctx.lineTo(x2, y1); ctx.closePath();
      ctx.fillStyle = g; ctx.fill(); ctx.stroke();
      ctx.fillStyle = borde; ctx.beginPath(); ctx.ellipse((x1 + x2) / 2, y1, (x2 - x1) / 2, 2.6, 0, 0, Math.PI); ctx.fill();
    };
    const pajita = (x1, y1, x2, y2, color) => {
      ctx.strokeStyle = OL; ctx.lineWidth = 5.5; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      ctx.strokeStyle = color; ctx.lineCap = "butt";
      for (let k = 0.45; k < 1; k += 0.18) { ctx.beginPath(); ctx.moveTo(lerp(x1, x2, k), lerp(y1, y2, k)); ctx.lineTo(lerp(x1, x2, k + 0.09), lerp(y1, y2, k + 0.09)); ctx.stroke(); }
      ctx.lineCap = "round"; ctx.strokeStyle = OL; ctx.lineWidth = 2;
    };
    switch (kind) {
      case "vino": {
        // mosto: vaso bajo con zumo de uva, pajita y un racimo al lado
        pajita(0, 4, 6, -23, "#5fae4a");
        vaso(-10, 9, -9, 7, -8, 20, "#8d3c86", "#5b1c58", "#b565aa");
        shine(-6, -1, -5, 15);
        ctx.fillStyle = "#4f9a45"; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(10, 5); ctx.quadraticCurveTo(13, -1, 19, 1); ctx.quadraticCurveTo(17, 7, 10, 5); ctx.closePath(); ctx.fill(); ctx.stroke();
        for (const [ux, uy] of UVAS) {
          ctx.fillStyle = "#7b2a6e"; ctx.beginPath(); ctx.arc(ux, uy, 3.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = "rgba(255,255,255,0.55)"; ctx.beginPath(); ctx.arc(ux - 1, uy - 1.1, 0.9, 0, Math.PI * 2); ctx.fill();
        }
        break;
      }
      case "tequila": {
        // horchata: vaso alto y blanco, con su pajita y un fartón mojado dentro
        pajita(-3, 4, -8, -24, "#e4572e");
        ctx.save(); ctx.translate(5, -10); ctx.rotate(0.3);
        ctx.fillStyle = "#e0a552"; roundRect(-4, -13, 8, 24, 4); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#fffaf0"; roundRect(-2, -11, 3.4, 14, 1.7); ctx.fill();
        ctx.restore();
        vaso(-9, 9, -7, 7, -9, 21, "#fffaf0", "#f0dfba", "#ffffff");
        shine(-5.5, -2, -4.5, 16);
        // chufas
        ctx.lineWidth = 1.4;
        for (const [ux, uy, ur] of CHUFAS) { ctx.fillStyle = "#a9713c"; ctx.beginPath(); ctx.ellipse(ux, uy, 3.8, 2.8, ur, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
        break;
      }
      case "camara": {
        ctx.fillStyle = "#2b2d33";
        roundRect(-8, -15, 13, 7, 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#2b2d33";
        roundRect(-18, -10, 36, 24, 5); ctx.fill();
        ctx.fillStyle = "#c7ccd4";
        ctx.fillRect(-17, -9, 34, 6);
        ctx.strokeStyle = OL; ctx.lineWidth = 2;
        roundRect(-18, -10, 36, 24, 5); ctx.stroke();
        ctx.fillStyle = "#fffbe0";
        roundRect(9, -8, 6, 4, 1); ctx.fill();
        ctx.fillStyle = "#d63a32";
        ctx.beginPath(); ctx.arc(-13, -12, 2.4, 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = 1.2; ctx.stroke();
        ctx.fillStyle = "#9aa3ad";
        ctx.beginPath(); ctx.arc(0, 3, 9, 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = 2; ctx.stroke();
        const lg = ctx.createRadialGradient(-2, 1, 1, 0, 3, 6.5);
        lg.addColorStop(0, "#5a7bb0"); lg.addColorStop(1, "#101a2c");
        ctx.fillStyle = lg;
        ctx.beginPath(); ctx.arc(0, 3, 6.3, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,0.8)";
        ctx.beginPath(); ctx.arc(-2.2, 0.8, 1.6, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case "patomaquet": {
        // rebanada de pan de payés con tomate y un chorrito de aceite
        ctx.fillStyle = "#c98a3e";
        ctx.beginPath(); ctx.ellipse(0, 2, 19, 14, -0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#f3dcaa";
        ctx.beginPath(); ctx.ellipse(0, 2, 15.5, 10.5, -0.1, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "rgba(214,58,50,0.85)";
        ctx.beginPath(); ctx.ellipse(-1, 1.5, 13, 8.5, -0.1, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#e85a4a";
        for (const [tx, ty, r] of NUMS_9) {
          ctx.beginPath(); ctx.arc(tx, ty, r, 0, Math.PI * 2); ctx.fill();
        }
        ctx.strokeStyle = "rgba(240,210,90,0.9)"; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(-10, -2); ctx.quadraticCurveTo(-2, 3, 9, -4); ctx.stroke();
        ctx.fillStyle = "#e9e3d6";
        for (const [sx, sy] of NUMS_10) ctx.fillRect(sx, sy, 1.2, 1.2);
        ctx.strokeStyle = OL; ctx.lineWidth = 2;
        break;
      }
      case "crema": {
        // crema catalana en su cazuelita de barro, con el azúcar quemado
        ctx.fillStyle = "#b5582c";
        ctx.beginPath(); ctx.moveTo(-20, -3); ctx.lineTo(20, -3); ctx.quadraticCurveTo(18, 14, 0, 15); ctx.quadraticCurveTo(-18, 14, -20, -3); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#c96a36";
        ctx.beginPath(); ctx.ellipse(0, -3, 20, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        const cg = ctx.createRadialGradient(-3, -5, 1, 0, -3, 16);
        cg.addColorStop(0, "#f2c66a"); cg.addColorStop(0.6, "#d98f2e"); cg.addColorStop(1, "#8a4a14");
        ctx.fillStyle = cg;
        ctx.beginPath(); ctx.ellipse(0, -3, 16.5, 5.2, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "rgba(90,40,10,0.55)";
        for (const [bx, by] of NUMS_11) { ctx.beginPath(); ctx.ellipse(bx, by, 2.2, 0.9, 0, 0, Math.PI * 2); ctx.fill(); }
        ctx.strokeStyle = "rgba(255,255,255,0.6)"; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(-6, -6); ctx.lineTo(-1, -6.5); ctx.stroke();
        // cucharita
        ctx.strokeStyle = OL; ctx.lineWidth = 2;
        ctx.fillStyle = "#d9dde3";
        ctx.save(); ctx.translate(13, -10); ctx.rotate(0.7);
        roundRect(-1.5, -12, 3, 13, 1.5); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(0, 2, 3.5, 4.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();
        break;
      }
      case "mangu": {
        // plato de mangú: puré de plátano con cebolla roja por encima, y un plátano al lado
        ctx.fillStyle = "#ffffff";
        ctx.beginPath(); ctx.ellipse(0, 8, 21, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#e9d27a";
        ctx.beginPath(); ctx.moveTo(-14, 7); ctx.quadraticCurveTo(-12, -9, 0, -10); ctx.quadraticCurveTo(12, -9, 14, 7); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.strokeStyle = "#b0397a"; ctx.lineWidth = 1.6;
        for (const [ox, oy] of NUMS_12) { ctx.beginPath(); ctx.ellipse(ox, oy, 3, 1.6, 0.3, 0, Math.PI * 2); ctx.stroke(); }
        ctx.strokeStyle = OL; ctx.lineWidth = 2;
        ctx.save(); ctx.translate(15, -9); ctx.rotate(-0.6);
        ctx.fillStyle = "#f2c94c";
        ctx.beginPath(); ctx.moveTo(-9, 0); ctx.quadraticCurveTo(0, 8, 9, 0); ctx.quadraticCurveTo(0, 4, -9, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#4a3a20"; ctx.fillRect(8, -1.5, 2.5, 2.5);
        ctx.restore();
        break;
      }
      case "biberon": {
        // biberón con leche, tetina y tapa azul
        ctx.fillStyle = "#f6c27a";
        ctx.beginPath(); ctx.moveTo(-3, -16); ctx.quadraticCurveTo(0, -24, 3, -16); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#5fb0e8";
        roundRect(-8, -17, 16, 6, 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "rgba(235,245,252,0.95)";
        roundRect(-8, -11, 16, 31, 5); ctx.fill();
        ctx.fillStyle = "#fffdf6";
        roundRect(-7, -2, 14, 21, 4); ctx.fill();
        ctx.strokeStyle = OL; ctx.lineWidth = 2;
        roundRect(-8, -11, 16, 31, 5); ctx.stroke();
        ctx.strokeStyle = "#5fb0e8"; ctx.lineWidth = 1.2;
        for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-8, -6 + i * 6); ctx.lineTo(-4, -6 + i * 6); ctx.stroke(); }
        ctx.fillStyle = "#ff8fb1";
        ctx.beginPath(); ctx.arc(2, 9, 2.2, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = OL; ctx.lineWidth = 2;
        shine(5, -7, 5, 15);
        break;
      }
      case "pescado": { // pescado entero, azul y plata
        ctx.rotate(-0.2);
        ctx.fillStyle = "#5f8fb0";
        ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(-20, -8); ctx.quadraticCurveTo(-16.5, 0, -20, 8); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-4, -6.4); ctx.quadraticCurveTo(1, -13, 6, -6.6); ctx.closePath(); ctx.fill(); ctx.stroke();
        const g = ctx.createLinearGradient(0, -9, 0, 9);
        g.addColorStop(0, "#5f8fb0"); g.addColorStop(0.55, "#a9cde0"); g.addColorStop(1, "#eef6f9");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(-12, 0); ctx.quadraticCurveTo(0, -12.5, 17, -1); ctx.quadraticCurveTo(19, 0, 17, 1.5); ctx.quadraticCurveTo(0, 11, -12, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(8, -5); ctx.quadraticCurveTo(5.8, 0, 8, 5); ctx.stroke(); ctx.lineWidth = 2;
        ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(12, -1.8, 2.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = OL; ctx.beginPath(); ctx.arc(12.5, -1.8, 1.1, 0, Math.PI * 2); ctx.fill();
        shine(-5, -4.5, 4, -6.5);
        break;
      }
      case "sardinas": { // lata abierta con tres sardinas en aceite
        ctx.rotate(-0.15);
        ctx.fillStyle = "#c9ced6";
        ctx.beginPath(); ctx.moveTo(-14, -6); ctx.quadraticCurveTo(-5, -14, 9, -12); ctx.lineTo(10, -8.5); ctx.quadraticCurveTo(-3, -10, -9, -5.5); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#d9dde3"; roundRect(-18, -7, 36, 19, 8); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#e8b33a"; roundRect(-15, -4.5, 30, 14, 6); ctx.fill();
        ctx.lineWidth = 1.3;
        for (const yy of [-1.4, 2.6, 6.6]) {
          ctx.fillStyle = "#9ab8cc"; ctx.beginPath(); ctx.ellipse(1, yy, 11.5, 2.1, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = "#6f93ab"; ctx.beginPath(); ctx.moveTo(-10, yy); ctx.lineTo(-14, yy - 2.4); ctx.lineTo(-14, yy + 2.4); ctx.closePath(); ctx.fill(); ctx.stroke();
        }
        ctx.lineWidth = 2;
        ctx.fillStyle = "#d63a32"; ctx.fillRect(-17.5, 9, 35, 2.4);
        shine(-12, -4, -4, -5.5);
        break;
      }
      case "gamba": { // gamba rosada en forma de C
        ctx.lineCap = "round";
        ctx.beginPath(); ctx.arc(0, 2, 11, Math.PI * 1.05, Math.PI * 2.15);
        ctx.strokeStyle = OL; ctx.lineWidth = 10.5; ctx.stroke();
        ctx.strokeStyle = "#f4845f"; ctx.lineWidth = 7.6; ctx.stroke();
        ctx.strokeStyle = "#ffb08a"; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(0, 2, 12.6, Math.PI * 1.2, Math.PI * 1.85); ctx.stroke();
        ctx.strokeStyle = "#c8553a"; ctx.lineWidth = 1.2; ctx.beginPath();
        for (let k = 0; k < 5; k++) { const a = Math.PI * (1.3 + k * 0.16); ctx.moveTo(Math.cos(a) * 8, 2 + Math.sin(a) * 8); ctx.lineTo(Math.cos(a) * 14, 2 + Math.sin(a) * 14); }
        ctx.stroke();
        ctx.strokeStyle = OL; ctx.lineWidth = 2;
        ctx.fillStyle = "#f4845f";
        ctx.beginPath(); ctx.moveTo(9, 6.5); ctx.lineTo(4, 14.5); ctx.lineTo(9.5, 12.5); ctx.lineTo(14, 15); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-12, -1); ctx.bezierCurveTo(-14, -10, -6, -14, -2, -17); ctx.moveTo(-11, -0.5); ctx.bezierCurveTo(-11, -8, -3, -9, 3, -12); ctx.stroke();
        ctx.lineWidth = 2;
        ctx.fillStyle = OL; ctx.beginPath(); ctx.arc(-9.5, -1.2, 1.3, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case "jamon": {
        ctx.rotate(-0.45);
        const g = ctx.createLinearGradient(0, -12, 0, 12);
        g.addColorStop(0, "#b8673a"); g.addColorStop(1, "#7a3a1c");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(-17, 0);
        ctx.bezierCurveTo(-17, -13, -1, -13, 7, -4.5);
        ctx.lineTo(13, -3); ctx.lineTo(13, 3); ctx.lineTo(7, 4.5);
        ctx.bezierCurveTo(-1, 13, -17, 13, -17, 0);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        // corte: carne roja con vetas de grasa
        ctx.fillStyle = "#d9505a";
        ctx.beginPath(); ctx.ellipse(-13, 0, 4.5, 9, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#fbe3d6"; ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.moveTo(-15, -5); ctx.quadraticCurveTo(-12, -2, -14, 2); ctx.moveTo(-12, 3); ctx.quadraticCurveTo(-11, 6, -13, 7); ctx.stroke();
        ctx.strokeStyle = OL; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(-13, 0, 4.5, 9, 0, 0, Math.PI * 2); ctx.stroke();
        // pezuña
        ctx.fillStyle = "#3b2414";
        roundRect(13, -3.5, 7, 7, 2); ctx.fill(); ctx.stroke();
        shine(-6, -7, 3, -4);
        break;
      }
      case "queso": {
        ctx.fillStyle = "#f6c443";
        ctx.beginPath(); ctx.moveTo(-16, 12); ctx.lineTo(-16, 2); ctx.lineTo(16, -8); ctx.lineTo(16, 12); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#ffe08a";
        ctx.beginPath(); ctx.moveTo(-16, 2); ctx.lineTo(16, -8); ctx.lineTo(11, -12); ctx.lineTo(-19, -1); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#d9a21b";
        for (const [hx2, hy2, r] of NUMS_13) {
          ctx.beginPath(); ctx.ellipse(hx2, hy2, r, r * 0.85, 0, 0, Math.PI * 2); ctx.fill();
        }
        break;
      }
      case "huevo": {
        ctx.fillStyle = "#fffdf6";
        ctx.beginPath();
        ctx.moveTo(-15, 0);
        ctx.bezierCurveTo(-17, -10, -5, -14, 2, -12);
        ctx.bezierCurveTo(12, -14, 18, -6, 15, 2);
        ctx.bezierCurveTo(17, 10, 6, 14, -2, 12);
        ctx.bezierCurveTo(-11, 13, -14, 7, -15, 0);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        const yg = ctx.createRadialGradient(0, -2, 1, 1, 0, 7);
        yg.addColorStop(0, "#ffe066"); yg.addColorStop(1, "#f59e0b");
        ctx.fillStyle = yg;
        ctx.beginPath(); ctx.arc(1, 0, 6.5, 0, Math.PI * 2); ctx.fill();
        ctx.lineWidth = 1.5; ctx.stroke();
        ctx.fillStyle = "rgba(255,255,255,0.75)";
        ctx.beginPath(); ctx.arc(-1.5, -2.5, 1.8, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case "salchicha": {
        ctx.lineWidth = 12;
        ctx.beginPath(); ctx.arc(0, 14, 16, Math.PI * 1.2, Math.PI * 1.8); ctx.stroke();
        ctx.strokeStyle = "#c8553d"; ctx.lineWidth = 8.5;
        ctx.beginPath(); ctx.arc(0, 14, 16, Math.PI * 1.2, Math.PI * 1.8); ctx.stroke();
        ctx.strokeStyle = "#ffd23f"; ctx.lineWidth = 1.8;
        ctx.beginPath();
        for (let i = 0; i <= 8; i++) {
          const a = Math.PI * (1.27 + i * 0.058), r = 16 + (i % 2 ? 1.6 : -1.6);
          ctx.lineTo(Math.cos(a) * r, 14 + Math.sin(a) * r);
        }
        ctx.stroke();
        break;
      }
      case "pollo": {
        ctx.rotate(-0.5);
        ctx.fillStyle = "#f6efe0";
        roundRect(5, -2.2, 10, 4.4, 2); ctx.fill(); ctx.stroke();
        for (const by of NUMS_14) { ctx.beginPath(); ctx.arc(16, by, 3.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
        const g = ctx.createRadialGradient(-6, -4, 2, -4, 0, 14);
        g.addColorStop(0, "#e9a050"); g.addColorStop(1, "#a85a1f");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.ellipse(-5, 0, 13, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        shine(-11, -5, -4, -7);
        break;
      }
      case "pizza": {
        ctx.fillStyle = "#ffd36b";
        ctx.beginPath(); ctx.moveTo(0, 16); ctx.lineTo(-14, -9); ctx.quadraticCurveTo(0, -15, 14, -9); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#d9963a";
        ctx.beginPath(); ctx.moveTo(-14, -9); ctx.quadraticCurveTo(0, -15, 14, -9); ctx.lineTo(13, -13); ctx.quadraticCurveTo(0, -19, -13, -13); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#c0392b";
        for (const [px2, py2] of NUMS_15) { ctx.beginPath(); ctx.arc(px2, py2, 3, 0, Math.PI * 2); ctx.fill(); }
        break;
      }
      case "hueso": {
        ctx.rotate(-0.3);
        ctx.fillStyle = "#f3ead6";
        ctx.beginPath();
        ctx.arc(-12, -4, 5, Math.PI * 0.5, Math.PI * 1.9);
        ctx.arc(12, -4, 5, Math.PI * 1.1, Math.PI * 2.5);
        ctx.arc(12, 4, 5, Math.PI * 1.5, Math.PI * 0.9);
        ctx.arc(-12, 4, 5, Math.PI * 0.1, Math.PI * 1.5);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        break;
      }
    }
    ctx.restore();
  }
  // el icono del contador: Rim cuenta comida, los demás empanadillas
  // 05/12/2026: la comida típica de cada país de la vuelta al mundo (comidas.js); en la historia, empanadillas
  const COMIDAS = window.ElsPanetsComidas || null;
  const DISHES = COMIDAS ? Array.from({ length: COMIDAS.count }, (_, i) => "pl_" + i) : [];
  const DISH_IX = Object.create(null);
  DISHES.forEach((k, i) => { DISH_IX[k] = i; });
  const plainFood = () => (DISHES.length && worldOn() ? DISHES[placeTo % DISHES.length] : "empanada");
  let dishSeen = Object.create(null); // la primera de cada país en la partida dice su nombre
  const counterFood = () => (selectedChar().kind === "dog" ? "jamon" : isCat(selectedChar()) ? "pescado" : plainFood());

  // ---------- Personaje: el presidente con traje ----------
  const OL = "#2a1c14", SKIN = "#f0a86a", SKIN_D = "#d98b4e", HAIR = "#f6cf4e", HAIR_D = "#d9a92a";

  function drawPlayer(px, py, rot, flapPh, skin, scale, mood) {
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(rot);
    ctx.scale(scale || 1, scale || 1);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    const sw = Math.sin(flapPh);
    const suitD = darken(skin.suit, 0.25);
    const trousers = skin.type === "golf" ? "#cbb88f" : darken(skin.suit, 0.15);

    // piernas
    for (const lx of NUMS_16) {
      ctx.strokeStyle = OL; ctx.lineWidth = 7.5;
      ctx.beginPath(); ctx.moveTo(lx, 12); ctx.lineTo(lx - 3, 22); ctx.stroke();
      ctx.strokeStyle = trousers; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.moveTo(lx, 12); ctx.lineTo(lx - 3, 22); ctx.stroke();
      ctx.fillStyle = "#1c1c22";
      ctx.beginPath(); ctx.ellipse(lx - 1.5, 23.5, 4.5, 2.6, 0, 0, Math.PI * 2); ctx.fill();
    }
    // brazo de atrás
    arm(-6, -1, -2.3 + sw * 0.9, suitD);
    // cuerpo
    const g = ctx.createLinearGradient(-12, -8, 12, 16);
    g.addColorStop(0, lighten(skin.suit, 0.2));
    g.addColorStop(1, darken(skin.suit, 0.15));
    ctx.fillStyle = g;
    roundRect(-12, -8, 24, 23, 8);
    ctx.fill();
    ctx.strokeStyle = OL; ctx.lineWidth = 2; ctx.stroke();
    // camisa y corbata / pajarita / polo
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.moveTo(-5, -8); ctx.lineTo(5, -8); ctx.lineTo(0, skin.type === "golf" ? -2 : 4); ctx.closePath(); ctx.fill();
    if (skin.type === "tuxedo") {
      ctx.fillStyle = "#111";
      ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(-6, -9); ctx.lineTo(-6, -3); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(6, -9); ctx.lineTo(6, -3); ctx.closePath(); ctx.fill();
    } else if (skin.type === "golf") {
      ctx.strokeStyle = skin.tie; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-6, -8); ctx.lineTo(-1, -3); ctx.moveTo(6, -8); ctx.lineTo(1, -3); ctx.stroke();
    } else {
      ctx.fillStyle = skin.tie;
      ctx.beginPath(); ctx.moveTo(-2, -7); ctx.lineTo(2, -7); ctx.lineTo(3, 6); ctx.lineTo(0, 9); ctx.lineTo(-3, 6); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = darken(skin.tie, 0.35); ctx.lineWidth = 1; ctx.stroke();
    }
    if (skin.type !== "golf") {
      ctx.strokeStyle = suitD; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(-5, -8); ctx.lineTo(-1, 5); ctx.moveTo(5, -8); ctx.lineTo(1, 5); ctx.stroke();
    }
    // brazo de delante
    arm(4, -1, -2.0 - sw * 0.9, skin.suit);

    // cabeza
    const hx = 3, hy = -19;
    ctx.fillStyle = SKIN;
    ctx.beginPath(); ctx.arc(hx, hy, 13, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = OL; ctx.lineWidth = 2; ctx.stroke();
    // oreja
    ctx.fillStyle = SKIN_D;
    ctx.beginPath(); ctx.ellipse(hx - 9, hy + 1, 3, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = OL; ctx.lineWidth = 1.5; ctx.stroke();
    // mejilla
    ctx.fillStyle = "rgba(235,90,80,0.35)";
    ctx.beginPath(); ctx.ellipse(hx + 6, hy + 5, 3.5, 2.2, 0, 0, Math.PI * 2); ctx.fill();
    // ojo
    if (mood === "dead") {
      ctx.strokeStyle = OL; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(hx + 4, hy - 4); ctx.lineTo(hx + 10, hy + 1); ctx.moveTo(hx + 10, hy - 4); ctx.lineTo(hx + 4, hy + 1); ctx.stroke();
    } else {
      ctx.fillStyle = "#fff";
      ctx.beginPath(); ctx.ellipse(hx + 7, hy - 1.5, 3.8, 4.4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = OL; ctx.lineWidth = 1.3; ctx.stroke();
      ctx.fillStyle = "#1d2a44";
      ctx.beginPath(); ctx.arc(hx + 8.3, hy - 1, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.beginPath(); ctx.arc(hx + 9, hy - 2, 0.8, 0, Math.PI * 2); ctx.fill();
    }
    // ceja
    ctx.strokeStyle = HAIR_D; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(hx + 3, hy - 7); ctx.lineTo(hx + 10, hy - 7.5); ctx.stroke();
    // nariz
    ctx.fillStyle = SKIN_D;
    ctx.beginPath(); ctx.ellipse(hx + 12.5, hy + 2, 2.6, 2.2, 0, 0, Math.PI * 2); ctx.fill();
    // boca: abierta al comer, sonrisa si no
    ctx.strokeStyle = OL; ctx.lineWidth = 1.6;
    if (player.eatT > 0 && mood !== "dead") {
      ctx.fillStyle = "#7a2020";
      ctx.beginPath(); ctx.ellipse(hx + 8, hy + 7, 3.4, 3, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (mood === "dead") {
      ctx.beginPath(); ctx.arc(hx + 8, hy + 9.5, 3, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.arc(hx + 7, hy + 4.5, 3.6, 0.25, Math.PI - 0.6); ctx.stroke();
    }
    // pelo rubio con tupé
    if (skin.type === "golf") {
      ctx.fillStyle = HAIR;
      ctx.beginPath(); ctx.ellipse(hx - 6, hy - 2, 5, 6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = skin.cap;
      ctx.beginPath(); ctx.arc(hx, hy - 4, 13.5, Math.PI * 1.02, Math.PI * 1.98); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = OL; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = darken(skin.cap, 0.2);
      ctx.beginPath(); ctx.ellipse(hx + 13, hy - 4.5, 9, 2.6, 0.08, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else {
      ctx.fillStyle = HAIR;
      ctx.beginPath();
      ctx.moveTo(hx - 12, hy + 2);
      ctx.quadraticCurveTo(hx - 15, hy - 12, hx - 2, hy - 15);
      ctx.quadraticCurveTo(hx + 12, hy - 19, hx + 17, hy - 9);
      ctx.quadraticCurveTo(hx + 9, hy - 11, hx + 3, hy - 8);
      ctx.quadraticCurveTo(hx - 4, hy - 6, hx - 7, hy + 1);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = OL; ctx.lineWidth = 2; ctx.stroke();
      ctx.strokeStyle = HAIR_D; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(hx - 6, hy - 11); ctx.quadraticCurveTo(hx + 4, hy - 15, hx + 12, hy - 12); ctx.stroke();
    }
    ctx.restore();

    function arm(sx, sy, ang, color) {
      const ex = sx + Math.cos(ang) * 13, ey = sy + Math.sin(ang) * 13;
      ctx.strokeStyle = OL; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.strokeStyle = color; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.fillStyle = SKIN;
      ctx.beginPath(); ctx.arc(ex, ey, 3.4, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = OL; ctx.lineWidth = 1.5; ctx.stroke();
    }
  }

  // ---------- Los personajes de la foto, con el mismo estilo ----------
  function drawChar(def, px, py, rot, flapPh, scale, mood) {
    if (def.kind === "human") drawHuman(def, px, py, rot, flapPh, scale, mood);
    else if (def.kind === "dog") drawDog(px, py, rot, flapPh, scale, mood, def);
    else if (def.kind === "critter") drawCritter(def, px, py, rot, flapPh, scale, mood);
    else if (def.kind === "famoso") {
      ctx.save(); ctx.translate(px, py); ctx.rotate(rot); ctx.scale(scale || 1, scale || 1);
      window.ElsPanetsFamosos.draw(ctx, def, flapPh, mood, worldT, ctx === mainCtx);
      ctx.restore();
    }
    else drawPlayer(px, py, rot, flapPh, currentSkin(), scale, mood);
  }

  // Personas de la foto: cuerpo de dibujo animado y cara de frente (un poco
  // girada hacia donde vuela) con los rasgos de cada uno: forma de la cara,
  // cejas, ojos, labios, barba y peinado.
  function drawHuman(d, px, py, rot, flapPh, scale, mood) {
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(rot);
    ctx.scale(scale || 1, scale || 1);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    const sw = Math.sin(flapPh);
    const hx = 3, hy = -22;
    const sway = Math.sin(flapPh * 0.5) * 1.2;
    const F = d.face, fx = hx + 1.5;
    const longHair = d.hairStyle === "longStraight" || d.hairStyle === "longWavy";

    // melena por detrás de la cabeza y los hombros
    if (longHair) {
      ctx.fillStyle = d.hairD;
      ctx.beginPath();
      ctx.moveTo(fx - F.rx - 4, hy - 2);
      ctx.quadraticCurveTo(fx - F.rx - 5, hy - F.ry - 4, fx, hy - F.ry - 4);
      ctx.quadraticCurveTo(fx + F.rx + 5, hy - F.ry - 4, fx + F.rx + 4, hy - 2);
      ctx.lineTo(fx + F.rx + 3 + sway, hy + 22);
      ctx.lineTo(fx - F.rx - 3 + sway, hy + 22);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = OL; ctx.lineWidth = 2; ctx.stroke();
    }
    // rastas largas por detrás, hasta los hombros (02/11/2026)
    if (d.hairStyle === "dreads") {
      ctx.strokeStyle = OL; ctx.lineWidth = 6.2;
      const locks = [];
      for (let i = 0; i < 9; i++) {
        const t = i / 8, x0 = fx - F.rx - 2 + t * (F.rx * 2 + 4);
        locks.push([x0, hy - F.ry + 2, x0 + (t - 0.5) * 6 + sway, hy + 16 + Math.abs(t - 0.5) * 2]);
      }
      for (const [a, b, c, e] of locks) { ctx.beginPath(); ctx.moveTo(a, b); ctx.quadraticCurveTo(a + (c - a) * 1.3, (b + e) / 2, c, e); ctx.stroke(); }
      ctx.strokeStyle = d.hairD; ctx.lineWidth = 3.8;
      for (const [a, b, c, e] of locks) { ctx.beginPath(); ctx.moveTo(a, b); ctx.quadraticCurveTo(a + (c - a) * 1.3, (b + e) / 2, c, e); ctx.stroke(); }
    }
    // coleta o moño, por detrás de la cabeza (01/11/2026)
    if (d.hairStyle === "ponytail" || d.hairStyle === "bun") {
      const top = hy - F.ry - 3.5, L = fx - F.rx;
      ctx.strokeStyle = OL; ctx.lineWidth = 2;
      if (d.hairStyle === "ponytail") {
        const tg = ctx.createLinearGradient(L, top, L - 10, hy + 14);
        tg.addColorStop(0, d.hair); tg.addColorStop(1, d.hairD);
        ctx.fillStyle = tg;
        ctx.beginPath();
        ctx.moveTo(L + 3, top + 2);
        ctx.quadraticCurveTo(L - 13, top + 1, L - 9 + sway, hy + 15);
        ctx.quadraticCurveTo(L - 4, hy + 5, L + 1, hy - 3);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = d.scrunchie || "#d63a32";
        ctx.beginPath(); ctx.ellipse(L, top + 4.5, 2.6, 3.4, 0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else {
        ctx.fillStyle = d.hair;
        ctx.beginPath(); ctx.arc(fx - 4, top - 2.5, 6.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = lighten(d.hair, 0.25); ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(fx - 4, top - 2.5, 3.5, 3.6, 5.6); ctx.stroke();
      }
    }

    // piernas (mallas o pantalón), calcetines y zapatillas
    for (const lx of NUMS_16) {
      ctx.strokeStyle = OL; ctx.lineWidth = 7.5;
      ctx.beginPath(); ctx.moveTo(lx, 12); ctx.lineTo(lx - 3, 22); ctx.stroke();
      ctx.strokeStyle = d.legs; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.moveTo(lx, 12); ctx.lineTo(lx - 3, 22); ctx.stroke();
      if (d.socks) {
        ctx.strokeStyle = d.socks; ctx.lineWidth = 4.5;
        ctx.beginPath(); ctx.moveTo(lx - 2.6, 20.6); ctx.lineTo(lx - 3, 22); ctx.stroke();
      }
      ctx.fillStyle = d.shoes;
      ctx.beginPath(); ctx.ellipse(lx - 1.5, 23.5, 4.8, 2.8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = OL; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.fillStyle = d.shoeSole;
      ctx.fillRect(lx - 6, 25, 9, 1.4);
    }

    const sleeve = d.top === "tank" ? 0 : d.top === "polo" || d.top === "tee" ? 0.45 : 1;
    const [tr, tg, tb] = hexToRgb(d.topColor);
    const lum = 0.3 * tr + 0.59 * tg + 0.11 * tb;
    const light = lum > 225;
    const topD = darken(d.topColor, light ? 0.12 : 0.3);
    const trim = lum < 50 ? lighten(d.topColor, 0.1) : darken(d.topColor, 0.2); // cuellos y costuras
    const reach = !!d.baby; // Pamela estira los brazos hacia el bebé
    humanArm(-6, -1, reach ? -0.55 + sw * 0.25 : -2.3 + sw * 0.9, topD, sleeve, false);

    // tronco
    const g = ctx.createLinearGradient(-12, -8, 12, 16);
    g.addColorStop(0, lighten(d.topColor, 0.15));
    g.addColorStop(1, darken(d.topColor, 0.12));
    ctx.strokeStyle = OL; ctx.lineWidth = 2;
    if (d.top === "tank") {
      ctx.fillStyle = d.skin;
      roundRect(-11, -8, 22, 12, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(-8, -8); ctx.lineTo(-5, -8); ctx.quadraticCurveTo(0, -1, 5, -8); ctx.lineTo(8, -8);
      ctx.lineTo(11, 0); ctx.lineTo(11, 12); ctx.quadraticCurveTo(11, 15, 8, 15);
      ctx.lineTo(-8, 15); ctx.quadraticCurveTo(-11, 15, -11, 12); ctx.lineTo(-11, 0); ctx.closePath();
      ctx.fill(); ctx.stroke();
      // el logo de la camiseta
      if (!d.noLogo) {
        ctx.strokeStyle = "#8b8f96"; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(3.5, 0.5); ctx.quadraticCurveTo(4.5, 2.5, 8, -0.5); ctx.stroke();
      }
    } else {
      ctx.fillStyle = g;
      roundRect(-12, -8, 24, 23, 8); ctx.fill(); ctx.stroke();
    }
    if (d.necklace) {
      // cadenita dorada
      ctx.strokeStyle = d.necklace; ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.moveTo(-4.5, -8); ctx.quadraticCurveTo(0, -1.5, 4.5, -8); ctx.stroke();
      ctx.fillStyle = d.necklace; ctx.beginPath(); ctx.arc(0, -4.3, 0.9, 0, Math.PI * 2); ctx.fill();
    }
    if (d.top === "tee") {
      // camiseta de pico
      ctx.fillStyle = d.skin;
      ctx.beginPath(); ctx.moveTo(-5.5, -8); ctx.lineTo(5.5, -8); ctx.lineTo(0, 1); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = darken(d.topColor, 0.35); ctx.lineWidth = 1.2; ctx.stroke();
    }
    if (d.top === "longsleeve") {
      // cuello alto con media cremallera
      ctx.fillStyle = light ? "#ffffff" : lighten(d.topColor, 0.12);
      ctx.beginPath(); ctx.moveTo(-5, -9); ctx.lineTo(5, -9); ctx.lineTo(4, -5); ctx.lineTo(-4, -5); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = light ? "#c9c9c4" : trim; ctx.lineWidth = 1; ctx.stroke();
      ctx.strokeStyle = light ? "#b5b5b0" : trim; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(0, 2); ctx.stroke();
      ctx.fillStyle = "#9a9a95"; ctx.fillRect(-1, 1, 2, 2.5);
    } else if (d.top === "polo") {
      ctx.fillStyle = lum < 50 ? "#2c2c31" : trim;
      ctx.beginPath(); ctx.moveTo(-6, -9); ctx.lineTo(0, -5); ctx.lineTo(-3, -1); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(6, -9); ctx.lineTo(0, -5); ctx.lineTo(3, -1); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = lum < 50 ? "#45454c" : darken(d.topColor, 0.3); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(0, -5); ctx.lineTo(0, 4); ctx.stroke();
      ctx.fillStyle = lum < 50 ? "#55555c" : darken(d.topColor, 0.35);
      for (const by of NUMS_17) { ctx.beginPath(); ctx.arc(0.8, by, 0.8, 0, Math.PI * 2); ctx.fill(); }
    } else if (d.top === "thriller") {
      // chaqueta roja de cuero con las uves negras en el pecho y los hombros, cremallera y cuello alto
      ctx.fillStyle = d.topColor;
      roundRect(-7, -11, 14, 6, 2); ctx.fill();
      ctx.strokeStyle = OL; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.save();
      roundRect(-12, -8, 24, 23, 8); ctx.clip();
      ctx.strokeStyle = "#141414"; ctx.lineWidth = 2;
      for (const off of NUMS_18) {
        ctx.beginPath(); ctx.moveTo(-12, -6 + off); ctx.lineTo(-1.5, 3 + off); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(12, -6 + off); ctx.lineTo(1.5, 3 + off); ctx.stroke();
      }
      ctx.restore();
      ctx.strokeStyle = "#e8e8e8"; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(0, 15); ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,0.28)";
      ctx.beginPath(); ctx.ellipse(-6, -2, 2.5, 5, -0.3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = darken(d.topColor, 0.25); ctx.fillRect(-11, 11, 22, 3.5);
    } else if (d.top === "jacket") {
      // chaqueta de cremallera con cuello alto, camiseta negra debajo y bolsillos
      ctx.fillStyle = lighten(d.topColor, 0.05);
      roundRect(-7, -11, 14, 6, 2); ctx.fill();
      ctx.strokeStyle = OL; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = "#121215";
      ctx.beginPath(); ctx.moveTo(-3, -11); ctx.lineTo(3, -11); ctx.lineTo(0, -7); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = lum < 50 ? "#55565e" : darken(d.topColor, 0.3); ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(0, -7); ctx.lineTo(0, 15); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-9, 6); ctx.lineTo(-4, 4); ctx.moveTo(9, 6); ctx.lineTo(4, 4); ctx.stroke();
      ctx.fillStyle = lum < 50 ? "#2c2d33" : darken(d.topColor, 0.15); ctx.fillRect(-11, 11, 22, 3.5);
    }

    humanArm(4, -1, reach ? -0.2 - sw * 0.25 : -2.0 - sw * 0.9, d.topColor, sleeve, !!(d.watch || d.band));

    // cuello
    ctx.fillStyle = d.skinD;
    roundRect(hx - 4, hy + F.ry - 7, 9, 9, 3); ctx.fill();

    // orejas (las melenas las tapan)
    if (!longHair) {
      for (const [ex, s] of [[fx - F.rx - 0.5, 1], [fx + F.rx + 0.3, 0.8]]) {
        ctx.fillStyle = d.skin;
        ctx.beginPath(); ctx.ellipse(ex, hy + 1, 2.8 * s, 4.2, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = OL; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.fillStyle = d.skinD;
        ctx.beginPath(); ctx.ellipse(ex, hy + 1, 1.2 * s, 2.3, 0, 0, Math.PI * 2); ctx.fill();
      }
    }

    // cara
    facePath(fx, hy, F.rx, F.ry, F.chin);
    const fg = ctx.createRadialGradient(fx + 3, hy - 3, 2, fx, hy, F.ry * 1.2);
    fg.addColorStop(0, lighten(d.skin, 0.12));
    fg.addColorStop(1, d.skin);
    ctx.fillStyle = fg;
    ctx.fill();
    ctx.strokeStyle = OL; ctx.lineWidth = 2; ctx.stroke();

    // barba recortada por la forma de la cara
    const cx = fx + 1.5; // centro de los rasgos (la cara mira un poco a la derecha)
    if (d.beard) {
      const B = d.beard;
      ctx.save();
      facePath(fx, hy, F.rx, F.ry, F.chin);
      ctx.clip();
      ctx.globalAlpha = B.alpha;
      ctx.fillStyle = B.color;
      ctx.beginPath();
      ctx.moveTo(fx - F.rx - 2, hy + B.top - 5);
      ctx.lineTo(fx - F.rx + 1.5, hy + B.top - 5);
      ctx.quadraticCurveTo(fx - F.rx + 2, hy + B.top + 3, cx - 5, hy + B.top + 3);
      ctx.quadraticCurveTo(cx, hy + B.top + 1.5, cx + 5, hy + B.top + 3);
      ctx.quadraticCurveTo(fx + F.rx - 2, hy + B.top + 3, fx + F.rx - 1.5, hy + B.top - 5);
      ctx.lineTo(fx + F.rx + 2, hy + B.top - 5);
      ctx.lineTo(fx + F.rx + 2, hy + F.ry + 2);
      ctx.lineTo(fx - F.rx - 2, hy + F.ry + 2);
      ctx.closePath();
      ctx.fill();
      // bigote
      ctx.beginPath(); ctx.ellipse(cx, hy + 7.3, 5.2, 1.9, 0, 0, Math.PI * 2); ctx.fill();
      // textura de pelo
      ctx.globalAlpha = 0.35;
      ctx.fillStyle = darken(B.color, 0.5);
      for (let i = 0; i < 18; i++) {
        const a = (i * 2.399) % (Math.PI * 2), r = 3 + (i * 7) % 9;
        ctx.fillRect(cx + Math.cos(a) * r - 0.4, hy + 11 + Math.sin(a) * r * 0.45, 0.8, 0.8);
      }
      ctx.restore();
      // el labio de abajo asoma por la barba
      ctx.fillStyle = darken(d.skin, 0.1);
      ctx.beginPath(); ctx.ellipse(cx, hy + 10.2, 3, 1.1, 0, 0, Math.PI * 2); ctx.fill();
    }

    // pecas
    if (d.freckles) {
      ctx.fillStyle = "rgba(170,95,60,0.55)";
      for (const [fx2, fy2] of NUMS_19) {
        ctx.beginPath(); ctx.arc(cx + fx2, hy + fy2, 0.45, 0, Math.PI * 2); ctx.fill();
      }
    }
    // colorete
    if (d.fem) {
      ctx.fillStyle = "rgba(235,110,110,0.25)";
      for (const bx of [cx - 7, cx + 7.5]) { ctx.beginPath(); ctx.ellipse(bx, hy + 4.5, 3, 1.8, 0, 0, Math.PI * 2); ctx.fill(); }
    }

    // ojos (el de la derecha, más cerca, un poco más grande)
    const ey = hy + 0.5;
    if (mood === "dead") {
      ctx.strokeStyle = OL; ctx.lineWidth = 1.8;
      for (const ex of [cx - 5, cx + 5]) {
        ctx.beginPath(); ctx.moveTo(ex - 2.2, ey - 2.2); ctx.lineTo(ex + 2.2, ey + 2.2); ctx.moveTo(ex + 2.2, ey - 2.2); ctx.lineTo(ex - 2.2, ey + 2.2); ctx.stroke();
      }
    } else if (worldT % 3.8 < 0.12) {
      // parpadeo de vez en cuando (05/11/2026)
      ctx.strokeStyle = OL; ctx.lineWidth = 1.5;
      for (const [ex, s] of [[cx - 5, 0.92], [cx + 5, 1]]) {
        const w = (d.fem ? 3.1 : 2.8) * s;
        ctx.beginPath(); ctx.moveTo(ex - w, ey); ctx.quadraticCurveTo(ex, ey + 1.6, ex + w, ey - 0.3); ctx.stroke();
      }
    } else {
      for (const [ex, s] of [[cx - 5, 0.92], [cx + 5, 1]]) {
        const w = (d.fem ? 3.1 : 2.8) * s, h = (d.fem ? 2.5 : 2.1) * s;
        ctx.fillStyle = "#fff";
        ctx.beginPath();
        ctx.moveTo(ex - w, ey);
        ctx.quadraticCurveTo(ex, ey - h * 1.6, ex + w, ey - 0.3);
        ctx.quadraticCurveTo(ex, ey + h * 1.1, ex - w, ey);
        ctx.closePath(); ctx.fill();
        ctx.save(); ctx.clip();
        ctx.fillStyle = d.eye;
        ctx.beginPath(); ctx.arc(ex + 0.5, ey - 0.2, 2 * s, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#120a06";
        ctx.beginPath(); ctx.arc(ex + 0.5, ey - 0.2, 1 * s, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#fff";
        ctx.beginPath(); ctx.arc(ex + 1.2, ey - 1, 0.6, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        // párpado de arriba (y pestañas en ellas)
        ctx.strokeStyle = OL; ctx.lineWidth = d.fem ? 1.5 : 1.2;
        ctx.beginPath(); ctx.moveTo(ex - w, ey); ctx.quadraticCurveTo(ex, ey - h * 1.6, ex + w, ey - 0.3); ctx.stroke();
        if (d.fem) {
          ctx.lineWidth = 1.1;
          ctx.beginPath(); ctx.moveTo(ex + w, ey - 0.3); ctx.lineTo(ex + w + 1.3, ey - 1.6); ctx.stroke();
        }
      }
    }

    // cejas
    const Br = d.brow;
    ctx.strokeStyle = Br.color; ctx.lineWidth = Br.w;
    for (const [bx, s] of [[cx - 5, -1], [cx + 5, 1]]) {
      ctx.beginPath();
      ctx.moveTo(bx - 3.2, ey - Br.y + (s < 0 ? 0.6 : 0.9));
      ctx.quadraticCurveTo(bx, ey - Br.y - Br.arch, bx + 3.4, ey - Br.y + (s < 0 ? 0.9 : 0.6));
      ctx.stroke();
    }

    // nariz vista un poco de lado
    ctx.strokeStyle = darken(d.skin, 0.22); ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(cx + 0.5, ey + 1);
    ctx.quadraticCurveTo(cx + 2.6, ey + 4.5, cx + 1.8, ey + d.nose);
    ctx.quadraticCurveTo(cx + 0.5, ey + d.nose + 0.8, cx - 1.2, ey + d.nose);
    ctx.stroke();

    // boca
    const my = hy + 9.3;
    if (player.eatT > 0 && mood !== "dead") {
      ctx.fillStyle = "#6e1d1d";
      ctx.beginPath(); ctx.ellipse(cx, my, 3, 2.6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = OL; ctx.lineWidth = 1.3; ctx.stroke();
    } else if (mood === "dead") {
      ctx.strokeStyle = OL; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(cx, my + 2.5, 2.8, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    } else if (d.smile === "teeth") {
      // sonrisa abierta enseñando los dientes
      ctx.fillStyle = d.lips;
      ctx.beginPath(); ctx.moveTo(cx - 4.2, my - 0.8); ctx.quadraticCurveTo(cx, my - 2.2, cx + 4.2, my - 0.8);
      ctx.quadraticCurveTo(cx, my + 4.2, cx - 4.2, my - 0.8); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.beginPath(); ctx.moveTo(cx - 3.3, my - 0.6); ctx.quadraticCurveTo(cx, my - 1.3, cx + 3.3, my - 0.6);
      ctx.quadraticCurveTo(cx, my + 1.6, cx - 3.3, my - 0.6); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = darken(d.lips, 0.35); ctx.lineWidth = 0.9;
      ctx.beginPath(); ctx.moveTo(cx - 4.2, my - 0.8); ctx.quadraticCurveTo(cx, my - 2.2, cx + 4.2, my - 0.8);
      ctx.quadraticCurveTo(cx, my + 4.2, cx - 4.2, my - 0.8); ctx.stroke();
    } else if (d.fem) {
      // labios cerrados con una sonrisa suave
      ctx.fillStyle = d.lips;
      ctx.beginPath(); ctx.moveTo(cx - 3.6, my); ctx.quadraticCurveTo(cx - 1.4, my - 1.8, cx, my - 1); ctx.quadraticCurveTo(cx + 1.4, my - 1.8, cx + 3.6, my);
      ctx.quadraticCurveTo(cx, my + 2.6, cx - 3.6, my); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = darken(d.lips, 0.35); ctx.lineWidth = 0.9;
      ctx.beginPath(); ctx.moveTo(cx - 3.8, my - 0.6); ctx.quadraticCurveTo(cx, my + 1.3, cx + 3.8, my - 0.6); ctx.stroke();
    } else {
      // sonrisa cerrada entre el bigote y la barba
      ctx.strokeStyle = "#4a2418"; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(cx - 3.2, my - 0.4); ctx.quadraticCurveTo(cx, my + (d.smile === "neutral" ? 0.6 : 1.4), cx + 3.2, my - 0.6); ctx.stroke();
    }

    // pelo por delante, y encima gafas y sombrero si los lleva
    drawHairFront();
    if (d.glasses && mood !== "dead") drawGlasses();
    if (d.hat) drawHat(d.hat);
    // el bebé va delante, un poco más alto, y ella detrás intentando cogerlo
    if (d.baby) { const ag = d.babyAge || 0; drawBaby(44 + ag * 2.5, -27 - ag * 1.5 + Math.sin(worldT * 2.4) * 2.5, flapPh, ag); }
    ctx.restore();

    function drawGlasses() {
      const L = fx - F.rx;
      ctx.strokeStyle = OL; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(cx - 8.6, ey - 1.4); ctx.lineTo(L - 0.5, ey - 2.2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx - 1.4, ey - 1.6); ctx.quadraticCurveTo(cx, ey - 2.6, cx + 1.4, ey - 1.6); ctx.stroke();
      for (const ex of [cx - 5, cx + 5]) {
        ctx.fillStyle = "#1b1c22";
        roundRect(ex - 3.9, ey - 2.8, 7.8, 5.4, 2.4); ctx.fill();
        ctx.strokeStyle = OL; ctx.lineWidth = 1; ctx.stroke();
        ctx.strokeStyle = "rgba(255,255,255,0.45)"; ctx.lineWidth = 0.9;
        ctx.beginPath(); ctx.moveTo(ex - 2.2, ey - 1.5); ctx.lineTo(ex - 0.6, ey - 1.5); ctx.stroke();
      }
    }

    function drawHat(h) {
      const top = hy - F.ry - 3.5, L = fx - F.rx, R = fx + F.rx;
      if (!OLD_HATS.includes(h.type)) { drawHeadwear(h, fx, top, F.rx); return; }
      const c = h.color;
      ctx.strokeStyle = OL; ctx.lineWidth = 1.8;
      if (h.type === "cap" || h.type === "beanie") {
        const by = hy - F.ry * 0.48; // donde acaba por delante, sobre las cejas
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.moveTo(L - 2, by);
        ctx.quadraticCurveTo(L - 2.5, top - (h.type === "beanie" ? 7 : 4), fx, top - (h.type === "beanie" ? 7 : 4));
        ctx.quadraticCurveTo(R + 2.5, top - (h.type === "beanie" ? 7 : 4), R + 2, by);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        if (h.type === "cap") {
          // visera hacia donde vuela
          ctx.fillStyle = darken(c, 0.18);
          ctx.beginPath();
          ctx.moveTo(R - 5, by - 1.2); ctx.quadraticCurveTo(R + 8, by - 2.5, R + 11, by + 1.5);
          ctx.quadraticCurveTo(R + 3, by + 2.8, R - 5, by + 1.2); ctx.closePath();
          ctx.fill(); ctx.stroke();
          ctx.strokeStyle = darken(c, 0.25); ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(fx, top - 4); ctx.quadraticCurveTo(fx + 3, by - 6, fx + 2, by); ctx.stroke();
          ctx.fillStyle = darken(c, 0.2);
          ctx.beginPath(); ctx.arc(fx, top - 4, 1.4, 0, Math.PI * 2); ctx.fill();
        } else {
          // gorro de lana: vuelta doblada y canalé
          ctx.fillStyle = darken(c, 0.08);
          roundRect(L - 2.5, by - 4.5, R - L + 5, 5, 2); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = darken(c, 0.2); ctx.lineWidth = 0.8;
          for (let x = L; x <= R; x += 2.5) { ctx.beginPath(); ctx.moveTo(x, by - 3.8); ctx.lineTo(x, by - 0.6); ctx.stroke(); }
          ctx.fillStyle = c; ctx.strokeStyle = OL; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.arc(fx, top - 8.5, 3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
      } else if (h.type === "beret") {
        ctx.fillStyle = c;
        ctx.beginPath(); ctx.ellipse(fx - 1.5, top + 0.5, F.rx + 3.5, 4.8, -0.18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = darken(c, 0.2);
        ctx.beginPath(); ctx.ellipse(fx - 1, top + 3.2, F.rx + 1, 1.6, -0.18, 0, Math.PI); ctx.fill();
        ctx.strokeStyle = OL; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(fx - 2.5, top - 4); ctx.lineTo(fx - 2, top - 6.5); ctx.stroke();
      } else if (h.type === "sunhat" || h.type === "sombrero") {
        const big = h.type === "sombrero";
        const brimY = top + (big ? 2 : 3.5), brimR = F.rx + (big ? 18 : 11);
        // ala de atrás, copa y ala de delante
        ctx.fillStyle = darken(c, 0.12);
        ctx.beginPath(); ctx.ellipse(fx, brimY, brimR, big ? 5 : 3.8, 0, Math.PI, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = c;
        const cw = big ? 8 : F.rx - 1, chh = big ? 14 : 8;
        ctx.beginPath();
        ctx.moveTo(fx - cw, brimY);
        ctx.quadraticCurveTo(fx - cw - 1, brimY - chh, fx, brimY - chh);
        ctx.quadraticCurveTo(fx + cw + 1, brimY - chh, fx + cw, brimY);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = big ? "#c0392b" : "#3b2a20";
        ctx.fillRect(fx - cw - 0.2, brimY - (big ? 4.5 : 3), cw * 2 + 0.4, big ? 3.2 : 2.2);
        if (big) {
          ctx.fillStyle = "#2e8b57";
          for (let x = fx - cw + 1.5; x < fx + cw - 1; x += 3.5) { ctx.beginPath(); ctx.arc(x, brimY - 2.9, 0.9, 0, Math.PI * 2); ctx.fill(); }
        }
        ctx.fillStyle = c;
        ctx.beginPath(); ctx.ellipse(fx, brimY, brimR, big ? 5 : 3.8, 0, 0, Math.PI); ctx.fill(); ctx.stroke();
        if (big) {
          ctx.strokeStyle = darken(c, 0.25); ctx.lineWidth = 1;
          ctx.beginPath(); ctx.ellipse(fx, brimY + 0.5, brimR - 3, 3.2, 0, 0.2, Math.PI - 0.2); ctx.stroke();
        }
      }
    }

    function drawHairFront() {
      ctx.strokeStyle = OL; ctx.lineWidth = 2;
      const top = hy - F.ry - 3.5, L = fx - F.rx, R = fx + F.rx;
      const px0 = fx + d.part; // raya del pelo
      if (longHair) {
        const wavy = d.hairStyle === "longWavy";
        const hg = ctx.createLinearGradient(L, top, R, hy + 20);
        hg.addColorStop(0, wavy ? lighten(d.hair, 0.2) : d.hair);
        hg.addColorStop(1, wavy ? darken(d.hair, 0.1) : d.hairD);
        ctx.fillStyle = hg;
        ctx.beginPath();
        // por fuera: de abajo a la izquierda, por encima de la cabeza, a abajo a la derecha
        ctx.moveTo(L - 2 + sway, hy + 20);
        if (wavy) {
          ctx.quadraticCurveTo(L - 6 + sway, hy + 20, L - 3.5, hy + 13);
          ctx.quadraticCurveTo(L - 7, hy + 5, L - 4, hy - 2);
        } else {
          ctx.quadraticCurveTo(L - 4.5 + sway, hy + 12, L - 4, hy - 2);
        }
        ctx.quadraticCurveTo(L - 4, top, px0 - 1, top - 0.5);
        ctx.quadraticCurveTo(R + (wavy ? 6 : 4), top, R + 4, hy - 2);
        if (wavy) {
          ctx.quadraticCurveTo(R + 7.5, hy + 5, R + 4, hy + 13);
          ctx.quadraticCurveTo(R + 6.5 + sway, hy + 20, R + 2 + sway, hy + 20);
        } else {
          ctx.quadraticCurveTo(R + 4.5 + sway, hy + 12, R + 2.5 + sway, hy + 20);
        }
        ctx.lineTo(R - 3 + sway, hy + 20.5);
        // por dentro: sube pegado a la cara hasta la raya y baja por el otro lado
        ctx.quadraticCurveTo(R - 1, hy + 14, R - 0.5, hy + 4);
        ctx.quadraticCurveTo(R - 0.5, top + 6, px0 + 1, top + 3.2);
        ctx.quadraticCurveTo(px0 - 1.5, top + 5, L + 2.5, hy - 3);
        ctx.quadraticCurveTo(L + 0.5, hy + 4, L + 1, hy + 14);
        ctx.quadraticCurveTo(L + 1.5 + sway, hy + 22, L + 3 + sway, hy + 20.5);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        // raíces más oscuras junto a la raya
        if (d.roots) {
          ctx.save();
          ctx.globalAlpha = 0.55;
          ctx.strokeStyle = d.roots; ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(px0 - 0.5, top + 0.5); ctx.quadraticCurveTo(L + 1, top + 2, L - 1, hy - 4);
          ctx.moveTo(px0 + 0.5, top + 0.5); ctx.quadraticCurveTo(R - 1, top + 2, R + 1, hy - 4);
          ctx.stroke();
          ctx.restore();
        }
        // mechones
        ctx.strokeStyle = wavy ? lighten(d.hair, 0.38) : lighten(d.hair, 0.18);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(px0 - 1, top + 1); ctx.quadraticCurveTo(L - 1, top + 3, L - 1.5, hy + 6);
        ctx.moveTo(px0 + 1, top + 1); ctx.quadraticCurveTo(R + 2, top + 3, R + 1.5, hy + 8);
        if (wavy) {
          ctx.moveTo(L - 2, hy + 10); ctx.quadraticCurveTo(L - 4.5, hy + 16, L - 1 + sway, hy + 17);
          ctx.moveTo(R + 2, hy + 10); ctx.quadraticCurveTo(R + 4.5, hy + 16, R + 1 + sway, hy + 17);
        } else {
          ctx.moveTo(L - 2, hy + 8); ctx.lineTo(L - 1 + sway, hy + 17);
          ctx.moveTo(R + 2, hy + 8); ctx.lineTo(R + 1 + sway, hy + 17);
        }
        ctx.stroke();
      } else if (d.hairStyle === "swept") {
        // pelo castaño peinado hacia atrás, raya al lado y un tupé que cae a la derecha
        ctx.fillStyle = d.hair;
        ctx.beginPath();
        ctx.moveTo(L - 0.5, hy + 1);
        ctx.quadraticCurveTo(L - 2.5, top - 1, px0 + 2, top - 2);
        ctx.quadraticCurveTo(R + 3.5, top - 1, R + 0.5, hy - 2);
        ctx.quadraticCurveTo(R - 1, hy - 6, R - 3, hy - 7.5);
        ctx.quadraticCurveTo(cx + 3, hy - 11.5, cx - 1, hy - 9.5);
        ctx.quadraticCurveTo(L + 3, hy - 9, L + 1.5, hy - 3);
        ctx.lineTo(L + 1, hy + 1);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.strokeStyle = lighten(d.hair, 0.22); ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(px0 - 2, top + 0.5); ctx.quadraticCurveTo(L - 0.5, top + 3, L + 0.5, hy - 3);
        ctx.moveTo(px0 + 1, top + 1); ctx.quadraticCurveTo(R, top + 2, R - 1, hy - 4);
        ctx.moveTo(px0 + 4, top + 3); ctx.quadraticCurveTo(cx + 6, hy - 10, R - 3, hy - 7);
        ctx.stroke();
        ctx.strokeStyle = d.hairD; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(px0, top); ctx.lineTo(px0 - 1, top + 4.5); ctx.stroke();
      } else if (d.hairStyle === "ponytail" || d.hairStyle === "bun") {
        // pelo recogido hacia atrás, pegado a la cabeza
        const hg = ctx.createLinearGradient(L, top, R, hy);
        hg.addColorStop(0, lighten(d.hair, 0.12)); hg.addColorStop(1, d.hair);
        ctx.fillStyle = hg;
        ctx.beginPath();
        ctx.moveTo(L - 1, hy + 2);
        ctx.quadraticCurveTo(L - 2.5, top - 1, fx, top - 1.5);
        ctx.quadraticCurveTo(R + 2.5, top - 1, R + 0.5, hy - 1);
        ctx.lineTo(R - 1.5, hy - 5);
        ctx.quadraticCurveTo(fx + 2, hy - 11, L + 2.5, hy - 6);
        ctx.lineTo(L + 0.8, hy + 2);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = lighten(d.hair, 0.3); ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(R - 2, hy - 6); ctx.quadraticCurveTo(fx + 2, top + 1, L + 1, top + 5);
        ctx.moveTo(R - 1, hy - 3); ctx.quadraticCurveTo(fx + 4, top + 3.5, L, hy - 4);
        ctx.stroke();
      } else if (d.hairStyle === "goldCurls") {
        // rizos apretados con volumen arriba, algunos caen por la frente, puntas doradas
        ctx.fillStyle = d.hair;
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.moveTo(L - 0.8, hy + 3);
        ctx.quadraticCurveTo(L - 1.6, top + 2, fx, top + 1.5);
        ctx.quadraticCurveTo(R + 1.6, top + 2, R + 0.8, hy + 1);
        ctx.lineTo(R - 1, hy + 1); ctx.lineTo(R - 1.2, hy - 6);
        ctx.quadraticCurveTo(fx + 2, hy - 9.5, L + 1.2, hy - 6);
        ctx.lineTo(L + 1, hy + 3); ctx.closePath(); ctx.fill();
        ctx.globalAlpha = 1;
        ctx.lineWidth = 1.5; ctx.stroke();
        // muchos rizos pequeños: poco alto, y abierto hacia los lados por encima de las orejas
        const curls = [];
        const cxh = fx, cyh = hy - 4, rxh = F.rx + 3.2, ryh = F.ry + 0.6;
        for (let row = 0; row < 5; row++) {
          const ry2 = ryh - row * 2.3;           // de fuera hacia dentro
          const n = 13 - row * 2;
          for (let i = 0; i < n; i++) {
            const ang = Math.PI * (1.04 + (0.92 * (i + (row % 2) * 0.5)) / (n - 0.5));
            const rx2 = rxh - row * 2.2;
            const x = cxh + Math.cos(ang) * rx2, y = cyh + Math.sin(ang) * ry2 * 0.82;
            if (y > hy - 1) continue;
            curls.push([x, y, 2.05 - row * 0.08, (i * 7 + row * 3) % 5]);
          }
        }
        // flequillo corto: unos pocos rizos sobre la frente
        for (let i = 0; i < 5; i++) curls.push([fx - 6 + i * 3.2, hy - 8.3 + (i % 2) * 0.8, 1.8, i]);
        ctx.fillStyle = d.hair; ctx.strokeStyle = OL; ctx.lineWidth = 1.1;
        for (const [x, y, r] of curls) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
        ctx.fillStyle = d.hair;
        for (const [x, y, r] of curls) { ctx.beginPath(); ctx.arc(x, y, r - 0.4, 0, Math.PI * 2); ctx.fill(); }
        // detalle: cada rizo con su vuelta de brillo y una sombra debajo
        curls.forEach(([x, y, r, v]) => {
          const a0 = 3.4 + v * 0.35;
          ctx.strokeStyle = lighten(d.hair, 0.3); ctx.lineWidth = 0.7;
          ctx.beginPath(); ctx.arc(x - 0.2, y - 0.2, r * 0.55, a0, a0 + 1.9); ctx.stroke();
          ctx.strokeStyle = "rgba(0,0,0,0.45)"; ctx.lineWidth = 0.6;
          ctx.beginPath(); ctx.arc(x, y + 0.2, r * 0.8, 0.3, 2.6); ctx.stroke();
        });
      } else if (d.hairStyle === "shortWavy") {
        // corto y ondulado: poco volumen arriba, lados rebajados
        ctx.fillStyle = d.hair;
        ctx.globalAlpha = 0.8;
        ctx.beginPath();
        ctx.moveTo(L - 0.8, hy + 2);
        ctx.quadraticCurveTo(L - 1.6, top + 2, fx, top + 1.5);
        ctx.quadraticCurveTo(R + 1.6, top + 2, R + 0.8, hy + 1);
        ctx.lineTo(R - 1, hy + 1); ctx.lineTo(R - 1.2, hy - 6);
        ctx.quadraticCurveTo(fx + 2, hy - 9.5, L + 1.2, hy - 6);
        ctx.lineTo(L + 1, hy + 2); ctx.closePath(); ctx.fill();
        ctx.globalAlpha = 1;
        ctx.lineWidth = 1.5; ctx.stroke();
        // arriba: ondas pequeñas siguiendo la forma de la cabeza
        ctx.lineWidth = 1.6;
        const ring = [];
        for (let k = 0; k <= 9; k++) {
          const ang = Math.PI * (1.1 + k * 0.0889);
          ring.push([fx + Math.cos(ang) * (F.rx - 0.5), hy - 3 + Math.sin(ang) * (F.ry + 0.3)]);
        }
        ctx.beginPath();
        ctx.moveTo(L + 1, hy - 4);
        for (const [x, y] of ring) ctx.lineTo(x, y);
        ctx.quadraticCurveTo(fx + 3, hy - 10, L + 1, hy - 4);
        ctx.fill();
        for (const [x, y] of ring) { ctx.beginPath(); ctx.arc(x, y, 2.7, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
        ctx.beginPath(); ctx.moveTo(L + 1.5, hy - 4.5); ctx.quadraticCurveTo(fx + 3, hy - 10.5, R - 1.5, hy - 5); ctx.stroke();
        ctx.strokeStyle = lighten(d.hair, 0.32); ctx.lineWidth = 0.9;
        for (const [x, y] of ring) { ctx.beginPath(); ctx.arc(x - 0.4, y - 0.4, 1.2, 3.4, 5.2); ctx.stroke(); }
        ctx.beginPath(); ctx.moveTo(fx - 6, top + 4);
        for (let x = fx - 6; x < fx + 6; x += 4) ctx.quadraticCurveTo(x + 2, top + 2.4, x + 4, top + 4);
        ctx.stroke();
      } else if (d.hairStyle === "dreads") {
        ctx.fillStyle = d.hair;
        ctx.beginPath();
        ctx.moveTo(L - 1.5, hy + 1);
        ctx.quadraticCurveTo(L - 3, top - 1.5, fx, top - 2);
        ctx.quadraticCurveTo(R + 3, top - 1.5, R + 1.5, hy);
        ctx.lineTo(R - 1.5, hy - 5);
        ctx.quadraticCurveTo(fx + 2, hy - 10.5, L + 1.5, hy - 5);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        // las rastas, saliendo de la coronilla y cayendo a los lados de la cara
        const strands = [[L + 1, -1, -3.5], [L + 4.5, 0.5, -2], [R - 4.5, 0.5, 2], [R - 1, -1, 3.5], [fx - 3, -0.5, -1], [fx + 3, -0.5, 1]];
        for (const [x0, dy, dx] of strands) {
          const side = Math.abs(dx) > 2.5, endY = side ? hy + 15 : hy - 6;
          for (const [w, c] of [[5.6, OL], [3.4, d.hair]]) {
            ctx.strokeStyle = c; ctx.lineWidth = w;
            ctx.beginPath(); ctx.moveTo(x0, top + 2 + dy);
            ctx.quadraticCurveTo(x0 + dx * 1.6, (top + endY) / 2, x0 + dx + (side ? sway : 0), endY); ctx.stroke();
          }
        }
        // anillitos de las rastas
        ctx.strokeStyle = lighten(d.hair, 0.28); ctx.lineWidth = 0.9;
        for (const [x0, dy, dx] of strands) {
          if (Math.abs(dx) <= 2.5) continue;
          for (let k = 1; k <= 3; k++) {
            const t = k / 4, yy = top + 2 + (hy + 15 - top - 2) * t, xx = x0 + dx * (2 * t * (1 - t) * 1.6 + t * t);
            ctx.beginPath(); ctx.moveTo(xx - 1.4, yy); ctx.lineTo(xx + 1.4, yy + 0.6); ctx.stroke();
          }
        }
      } else if (d.hairStyle === "curlyTop") {
        // lados cortos (degradado) y un montón de rizos arriba
        ctx.fillStyle = d.hair;
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.moveTo(L - 0.8, hy + 2);
        ctx.quadraticCurveTo(L - 1.6, top + 2, fx, top + 1.5);
        ctx.quadraticCurveTo(R + 1.6, top + 2, R + 0.8, hy + 1);
        ctx.lineTo(R - 1, hy + 1); ctx.lineTo(R - 1.2, hy - 6);
        ctx.quadraticCurveTo(fx + 2, hy - 9.5, L + 1.2, hy - 6);
        ctx.lineTo(L + 1, hy + 2); ctx.closePath(); ctx.fill();
        ctx.globalAlpha = 1;
        ctx.lineWidth = 1.6; ctx.stroke();
        ctx.lineWidth = 1.8;
        const curls = [[-8, -1], [-4, -3.5], [0.5, -4.5], [5, -3.5], [9, -1], [-6, 2], [-1.5, 0.5], [3, 0.5], [7.5, 2.5]];
        for (const [ox, oy] of curls) {
          ctx.beginPath(); ctx.arc(fx + ox, top + oy + 1, 3.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
        ctx.strokeStyle = lighten(d.hair, 0.35); ctx.lineWidth = 1;
        for (const [ox, oy] of curls) { ctx.beginPath(); ctx.arc(fx + ox - 0.5, top + oy + 0.5, 1.5, 3.4, 5.2); ctx.stroke(); }
      } else if (d.hairStyle === "curly") {
        // rizos: bolitas por todo el borde de la cabeza
        ctx.fillStyle = d.hair;
        ctx.beginPath();
        ctx.moveTo(L - 1, hy + 1);
        ctx.quadraticCurveTo(L - 2, top, fx, top);
        ctx.quadraticCurveTo(R + 2, top, R + 1, hy - 1);
        ctx.lineTo(R - 1.5, hy - 6);
        ctx.quadraticCurveTo(fx + 2, hy - 10, L + 2, hy - 5);
        ctx.closePath(); ctx.fill();
        for (let k = 0; k <= 8; k++) {
          const a = Math.PI * (0.92 + k * 0.145);
          const bx = fx + Math.cos(a) * (F.rx + 1.5), by = hy - 3 + Math.sin(a) * (F.ry + 0.5);
          ctx.beginPath(); ctx.arc(bx, by, 3.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
        ctx.strokeStyle = lighten(d.hair, 0.3); ctx.lineWidth = 1;
        for (let k = 1; k <= 7; k += 2) {
          const a = Math.PI * (0.92 + k * 0.145);
          const bx = fx + Math.cos(a) * (F.rx + 1.5), by = hy - 3 + Math.sin(a) * (F.ry + 0.5);
          ctx.beginPath(); ctx.arc(bx - 0.5, by - 0.5, 1.6, 3.4, 5.2); ctx.stroke();
        }
      } else {
        // rapado casi al cero con las entradas marcadas
        ctx.fillStyle = d.hair;
        ctx.globalAlpha = 0.92;
        ctx.beginPath();
        ctx.moveTo(L - 0.8, hy + 2);
        ctx.quadraticCurveTo(L - 1.6, top + 2, fx, top + 1.5);
        ctx.quadraticCurveTo(R + 1.6, top + 2, R + 0.8, hy + 1);
        ctx.lineTo(R - 1, hy + 1);
        ctx.lineTo(R - 1.2, hy - 6);
        ctx.quadraticCurveTo(cx + 5, hy - 8.5, cx + 3.5, top + 5.5);
        ctx.quadraticCurveTo(cx, top + 4.2, cx - 3.5, top + 5.5);
        ctx.quadraticCurveTo(cx - 6, hy - 8.5, L + 1.2, hy - 6);
        ctx.lineTo(L + 1, hy + 2);
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.lineWidth = 1.6; ctx.stroke();
      }
    }

    function humanArm(sx, sy, ang, color, sleeveFrac, watch) {
      const ex = sx + Math.cos(ang) * 13, ey = sy + Math.sin(ang) * 13;
      const mx = sx + (ex - sx) * sleeveFrac, my = sy + (ey - sy) * sleeveFrac;
      ctx.strokeStyle = OL; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.strokeStyle = d.skin; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
      if (sleeveFrac > 0) {
        ctx.strokeStyle = color; ctx.lineWidth = 5.5;
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(mx, my); ctx.stroke();
      }
      if (watch) {
        const wx = sx + (ex - sx) * 0.8, wy = sy + (ey - sy) * 0.8;
        ctx.fillStyle = d.watch || d.band;
        ctx.beginPath(); ctx.arc(wx, wy, d.watch ? 2.4 : 1.6, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = OL; ctx.lineWidth = 1; ctx.stroke();
      }
      ctx.fillStyle = d.skin;
      ctx.beginPath(); ctx.arc(ex, ey, 3.4, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = OL; ctx.lineWidth = 1.5; ctx.stroke();
    }
  }

  // El hijo de Pamela: crece un año con cada conjunto de ella (0, 1, 2 y 3 años).
  // De bebé: pelele y pañal; desde los 2: camiseta, pantalón corto y zapatillas.
  function drawBaby(x, y, ph, age) {
    age = age || 0;
    const k = Math.sin(ph), big = age >= 2;
    const grow = 1 + age * 0.13;               // más alto cada año
    const legL = 7 + age * 1.6, bodyH = 7.5 + age * 0.9, headR = 9 - age * 0.35;
    const cloth = big ? ["#8cc8f0", "#3fa66b", "#d63a32"][age - 1] || "#d63a32" : "#8cc8f0";
    const pants = big ? "#3a4a66" : cloth;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(0.15);
    ctx.scale(grow, grow);
    ctx.lineJoin = "round"; ctx.lineCap = "round";
    const SK = "#f3c9a6", HAIR = "#6a4329";
    // piernas que patalean (de mayor, con zapatillas)
    for (const [lx, a] of [[-4, 0.5 + k * 0.35], [2, 0.2 - k * 0.35]]) {
      const ex = lx - 3 + Math.cos(a + 1.6) * legL, ey = 8 + Math.sin(a + 1.6) * legL;
      ctx.strokeStyle = OL; ctx.lineWidth = 6.5;
      ctx.beginPath(); ctx.moveTo(lx, 8); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.strokeStyle = big ? SK : pants; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(lx, 8); ctx.lineTo(ex, ey); ctx.stroke();
      if (big) {
        // pantalón corto hasta media pierna
        const mx = lx + (ex - lx) * 0.45, my = 8 + (ey - 8) * 0.45;
        ctx.strokeStyle = pants; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(lx, 8); ctx.lineTo(mx, my); ctx.stroke();
        ctx.fillStyle = "#ffffff"; ctx.strokeStyle = OL; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.ellipse(ex + 1, ey + 0.5, 3.4, 2.2, 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else {
        ctx.fillStyle = SK; ctx.beginPath(); ctx.arc(ex, ey, 2.4, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = OL; ctx.lineWidth = 1.2; ctx.stroke();
      }
    }
    // cuerpo
    ctx.fillStyle = cloth; ctx.strokeStyle = OL; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.ellipse(0, 4, 8 - age * 0.3, bodyH, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (!big) {
      // pañal con su imperdible
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.ellipse(-0.5, 4 + bodyH - 2.5, 7, 3.5, 0, 0, Math.PI); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ffd23f"; ctx.beginPath(); ctx.arc(-6, 4 + bodyH - 3, 1.1, 0, Math.PI * 2); ctx.fill();
    } else {
      // camiseta con una estrella y el pantalón asomando
      ctx.fillStyle = pants;
      ctx.beginPath(); ctx.ellipse(0, 4 + bodyH - 2, 7, 3, 0, 0, Math.PI); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      for (let i = 0; i < 10; i++) { const r = i % 2 ? 1.2 : 2.8, an = -Math.PI / 2 + i * Math.PI / 5; ctx.lineTo(1 + Math.cos(an) * r, 3 + Math.sin(an) * r); }
      ctx.closePath(); ctx.fill();
    }
    // bracitos arriba
    for (const [sx, a] of [[-5, -2.4 + k * 0.3], [5, -0.8 - k * 0.3]]) {
      const L = 7 + age * 0.8, ex = sx + Math.cos(a) * L, ey = 1 + Math.sin(a) * L;
      ctx.strokeStyle = OL; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(sx, 1); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.strokeStyle = big ? SK : cloth; ctx.lineWidth = 3.6;
      ctx.beginPath(); ctx.moveTo(sx, 1); ctx.lineTo(ex, ey); ctx.stroke();
      if (big) { ctx.strokeStyle = cloth; ctx.lineWidth = 4.4; ctx.beginPath(); ctx.moveTo(sx, 1); ctx.lineTo(sx + (ex - sx) * 0.4, 1 + (ey - 1) * 0.4); ctx.stroke(); }
      ctx.fillStyle = SK; ctx.beginPath(); ctx.arc(ex, ey, 2.3, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = OL; ctx.lineWidth = 1.2; ctx.stroke();
    }
    // cabeza (algo menos grande cuanto mayor)
    const hy = -9 + age * 0.4;
    const g = ctx.createRadialGradient(2, hy - 2, 1, 0, hy, headR + 1);
    g.addColorStop(0, lighten(SK, 0.12)); g.addColorStop(1, SK);
    ctx.fillStyle = g; ctx.strokeStyle = OL; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(0, hy, headR, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = SK; ctx.beginPath(); ctx.ellipse(-headR + 0.4, hy + 1, 2, 2.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // pelo: un mechón de bebé; luego cada año un poco más
    ctx.strokeStyle = HAIR; ctx.fillStyle = HAIR;
    if (age === 0) {
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(0, hy - 9); ctx.quadraticCurveTo(4, hy - 13, 5, hy - 8.5); ctx.stroke();
    } else {
      ctx.save();
      ctx.beginPath(); ctx.arc(0, hy, headR, 0, Math.PI * 2); ctx.clip();
      // corte de niño: corto, pegado arriba, con las puntas de punta y la frente despejada
      const line = hy - headR + 3 + age * 0.6;
      ctx.beginPath();
      ctx.moveTo(-headR - 1, hy - 1);
      ctx.lineTo(-headR - 1, hy - headR - 1); ctx.lineTo(headR + 1, hy - headR - 1);
      ctx.lineTo(headR + 1, line - 2);
      ctx.quadraticCurveTo(2, line + 0.8, -headR + 2, line + 1.5);
      ctx.lineTo(-headR + 1, hy - 1);
      ctx.closePath(); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = OL; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(0, hy, headR, Math.PI * 1.02, Math.PI * 1.98); ctx.stroke();
      // pelillos de punta
      ctx.fillStyle = HAIR; ctx.strokeStyle = OL; ctx.lineWidth = 1.2;
      for (const [px, h] of [[-3, 2.2], [0.5, 2.8 + age * 0.3], [4, 2.2]]) {
        ctx.beginPath(); ctx.moveTo(px - 2, hy - headR + 0.8); ctx.lineTo(px + 0.8, hy - headR - h); ctx.lineTo(px + 2.4, hy - headR + 0.8); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
    }
    // carita: de bebé ojos cerrados de risa; de mayor, ojos abiertos
    ctx.strokeStyle = "#2a1c14"; ctx.fillStyle = "#2a1c14"; ctx.lineWidth = 1.4;
    const ey = hy - 0.5;
    if (age === 0) {
      ctx.beginPath(); ctx.arc(-1.5, ey, 1.6, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
      ctx.beginPath(); ctx.arc(4.5, ey, 1.6, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
    } else {
      for (const ex of NUMS_20) {
        ctx.beginPath(); ctx.arc(ex, ey, 1.4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(ex + 0.5, ey - 0.5, 0.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#2a1c14";
      }
    }
    ctx.fillStyle = age === 0 ? "rgba(240,120,120,0.45)" : "rgba(230,130,110,0.28)";
    ctx.beginPath(); ctx.arc(-3.5, ey + 3.5, 1.8, 0, Math.PI * 2); ctx.arc(7, ey + 3.5, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#8a2c2c";
    ctx.beginPath(); ctx.moveTo(-0.5, ey + 4); ctx.quadraticCurveTo(1.8, ey + 8, 4, ey + 4); ctx.closePath(); ctx.fill();
    if (age >= 1) {
      // dientecitos
      ctx.fillStyle = "#fff";
      ctx.fillRect(0.6, ey + 4, 1.1, age >= 2 ? 1.2 : 1); ctx.fillRect(1.9, ey + 4, 1.1, age >= 2 ? 1.2 : 1);
    }
    ctx.restore();
  }

  // Óvalo de cara: ancho en la frente y más estrecho en la barbilla
  function facePath(cx, cy, rx, ry, chin) {
    ctx.beginPath();
    ctx.moveTo(cx, cy - ry);
    ctx.bezierCurveTo(cx + rx * 1.08, cy - ry, cx + rx * 1.04, cy + ry * 0.2, cx + rx * 0.8, cy + ry * 0.6);
    ctx.quadraticCurveTo(cx + rx * chin, cy + ry, cx, cy + ry);
    ctx.quadraticCurveTo(cx - rx * chin, cy + ry, cx - rx * 0.8, cy + ry * 0.6);
    ctx.bezierCurveTo(cx - rx * 1.04, cy + ry * 0.2, cx - rx * 1.08, cy - ry, cx, cy - ry);
    ctx.closePath();
  }

  // Pastor alemán: rema con las patas, mueve las orejas y la cola
  const PERRO = ["#c98f4f", "#e2b277", "#2b211b"]; // pastor alemán
  function drawDog(px, py, rot, flapPh, scale, mood, d) {
    d = d || {};
    const [TAN, TAN_L, BLACK] = d.fur || PERRO;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(rot);
    ctx.scale(scale || 1, scale || 1);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    const sw = Math.sin(flapPh);
    const wag = Math.sin(worldT * 14) * 0.35;

    // cola peluda
    ctx.save();
    ctx.translate(-14, 2);
    ctx.rotate(-0.5 + wag);
    ctx.fillStyle = BLACK;
    ctx.beginPath(); ctx.ellipse(-9, 0, 11, 4.5, 0.2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = OL; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.fillStyle = TAN;
    ctx.beginPath(); ctx.ellipse(-17, 1.5, 3.5, 2.6, 0.2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // patas de atrás
    dogLeg(-9, 9, 1.9 + sw * 0.5, TAN);
    dogLeg(-4, 10, 1.7 - sw * 0.5, darken(TAN, 0.15));
    // pata delantera de atrás
    dogLeg(6, 8, 1.2 - sw * 0.9, darken(TAN, 0.15));

    // cuerpo con la manta negra en el lomo
    const g = ctx.createLinearGradient(0, -8, 0, 14);
    g.addColorStop(0, TAN_L); g.addColorStop(1, TAN);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(-2, 3, 16, 10, -0.05, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = OL; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = BLACK;
    ctx.beginPath();
    ctx.moveTo(-17, 1);
    ctx.quadraticCurveTo(-14, -8, -2, -7.5);
    ctx.quadraticCurveTo(9, -7, 12, -1);
    ctx.quadraticCurveTo(4, 3, -4, 3);
    ctx.quadraticCurveTo(-12, 4, -17, 1);
    ctx.closePath();
    ctx.fill();
    // pecho claro
    ctx.fillStyle = TAN_L;
    ctx.beginPath(); ctx.ellipse(9, 6, 5, 6, 0.3, 0, Math.PI * 2); ctx.fill();

    // pata delantera de delante
    dogLeg(9, 8, 1.0 + sw * 0.9, TAN);

    // cabeza
    const hx = 12, hy = -10;
    const earFlop = sw * 0.12;
    for (const [ex, tilt] of NUMS_21) {
      ctx.save();
      ctx.translate(hx + ex, hy - 6);
      ctx.rotate(tilt + earFlop);
      ctx.fillStyle = BLACK;
      ctx.beginPath(); ctx.moveTo(-5, 2); ctx.lineTo(0, -13); ctx.lineTo(5, 2); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = OL; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.fillStyle = "#d9a06a";
      ctx.beginPath(); ctx.moveTo(-2.5, 0); ctx.lineTo(0, -8); ctx.lineTo(2.5, 0); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = TAN;
    ctx.beginPath(); ctx.arc(hx, hy, 10.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = OL; ctx.lineWidth = 2; ctx.stroke();
    // frente oscura
    ctx.fillStyle = BLACK;
    ctx.beginPath(); ctx.ellipse(hx - 2, hy - 6, 7, 4, -0.2, Math.PI, Math.PI * 2.05); ctx.fill();
    // hocico negro
    ctx.fillStyle = TAN_L;
    ctx.beginPath(); ctx.ellipse(hx + 10, hy + 3, 8, 5.5, 0.05, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = OL; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = BLACK;
    ctx.beginPath(); ctx.ellipse(hx + 12, hy, 6.5, 3.2, 0.05, Math.PI, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(hx + 17, hy + 1, 3, 2.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.6)";
    ctx.beginPath(); ctx.arc(hx + 16.4, hy, 0.9, 0, Math.PI * 2); ctx.fill();
    // boca abierta y lengua (más fuera al comer)
    ctx.strokeStyle = OL; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(hx + 4, hy + 6); ctx.quadraticCurveTo(hx + 10, hy + 9, hx + 15, hy + 5); ctx.stroke();
    if (mood !== "dead") {
      const tl = player.eatT > 0 ? 9 : 6;
      ctx.fillStyle = "#ef6f8a";
      ctx.beginPath();
      ctx.moveTo(hx + 7, hy + 7);
      ctx.lineTo(hx + 7.5, hy + 7 + tl);
      ctx.quadraticCurveTo(hx + 10, hy + 10 + tl, hx + 12.5, hy + 7 + tl);
      ctx.lineTo(hx + 13, hy + 6.5);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#b8455e"; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(hx + 10, hy + 8); ctx.lineTo(hx + 10, hy + 5 + tl); ctx.stroke();
    }
    // ojo
    if (mood === "dead") {
      ctx.strokeStyle = OL; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(hx + 1, hy - 4); ctx.lineTo(hx + 6, hy + 0.5); ctx.moveTo(hx + 6, hy - 4); ctx.lineTo(hx + 1, hy + 0.5); ctx.stroke();
    } else {
      ctx.fillStyle = "#3b2414";
      ctx.beginPath(); ctx.ellipse(hx + 4, hy - 2, 2.4, 2.8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.beginPath(); ctx.arc(hx + 4.8, hy - 3, 0.9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = TAN_L;
      ctx.beginPath(); ctx.arc(hx + 3, hy - 6.2, 1.3, 0, Math.PI * 2); ctx.fill();
    }
    // complementos
    if (d.bandana) {
      ctx.fillStyle = d.bandana;
      ctx.beginPath(); ctx.moveTo(2, -2); ctx.quadraticCurveTo(9, 1, 17, -1); ctx.lineTo(9, 10); ctx.closePath();
      ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,0.85)";
      for (const [bx, by] of NUMS_22) { ctx.beginPath(); ctx.arc(bx, by, 0.9, 0, Math.PI * 2); ctx.fill(); }
    }
    if (d.collar) {
      ctx.strokeStyle = OL; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(3, -2); ctx.quadraticCurveTo(9, 2, 16, -1); ctx.stroke();
      ctx.strokeStyle = d.collar; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(3, -2); ctx.quadraticCurveTo(9, 2, 16, -1); ctx.stroke();
      ctx.fillStyle = "#f2c94c";
      ctx.beginPath(); ctx.arc(9.5, 4, 2.4, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = OL; ctx.lineWidth = 1.1; ctx.stroke();
    }
    if (d.glasses && mood !== "dead") {
      ctx.strokeStyle = OL; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(hx + 0.5, hy - 2.5); ctx.lineTo(hx - 6, hy - 3.5); ctx.stroke();
      ctx.fillStyle = "#1b1c22";
      roundRect(hx + 0.6, hy - 5.2, 7.6, 5.6, 2.4); ctx.fill();
      ctx.lineWidth = 1; ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,0.45)"; ctx.lineWidth = 0.9;
      ctx.beginPath(); ctx.moveTo(hx + 2, hy - 3.8); ctx.lineTo(hx + 3.8, hy - 3.8); ctx.stroke();
    }
    if (d.hat && d.hat.type !== "cap") drawHeadwear(d.hat, hx, hy - 10.5, 9.5);
    else if (d.hat) {
      const c = d.hat.color;
      ctx.fillStyle = c; ctx.strokeStyle = OL; ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(hx - 8, hy - 6);
      ctx.quadraticCurveTo(hx - 8, hy - 16, hx, hy - 16);
      ctx.quadraticCurveTo(hx + 8, hy - 16, hx + 8, hy - 6);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = darken(c, 0.18);
      ctx.beginPath(); ctx.moveTo(hx + 4, hy - 7); ctx.quadraticCurveTo(hx + 13, hy - 8, hx + 16, hy - 4.5);
      ctx.quadraticCurveTo(hx + 9, hy - 3.5, hx + 4, hy - 5); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.restore();

    function dogLeg(sx, sy, ang, color) {
      const ex = sx + Math.cos(ang) * 11, ey = sy + Math.sin(ang) * 11;
      ctx.strokeStyle = OL; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.strokeStyle = color; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.fillStyle = TAN_L;
      ctx.beginPath(); ctx.ellipse(ex, ey, 3.8, 3, ang, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = OL; ctx.lineWidth = 1.4; ctx.stroke();
    }
  }

  // ---------- Animales para «Crea tu personaje» (12/11/2026) ----------
  // Todos con el mismo cuerpo redondo que el pastor alemán: cabeza grande mirando a
  // la derecha y patitas que reman. Cada uno se desbloquea con un récord distinto.
  const SPECIES = {
    gato: { name: "Gato", art: "el gato", pts: 40, ear: "pointy", snout: "cat", tail: "thin",
      colors: [["#f0a04b", "#ffe2bf", "Naranja"], ["#9aa0a8", "#eceef1", "Gris"], ["#3a3a44", "#70707c", "Negro"], ["#f3efe6", "#ffffff", "Blanco"],
        // 05/12/2026: pelajes de varios colores (el 4.º dato es el dibujo; el 5.º, la muestra del creador)
        ["#b08a5a", "#f3e2c6", "Atigrado", "rayas", "linear-gradient(90deg,#b08a5a 0 22%,#5a3e26 0 36%,#b08a5a 0 58%,#5a3e26 0 72%,#b08a5a 0)"],
        ["#f0a04b", "#ffe2bf", "Naranja rayado", "rayas", "linear-gradient(90deg,#f0a04b 0 22%,#a85a1a 0 36%,#f0a04b 0 58%,#a85a1a 0 72%,#f0a04b 0)"],
        ["#f6f1e8", "#ffffff", "Tricolor", "tricolor", "conic-gradient(#f6f1e8 0 34%,#f0a04b 0 67%,#2e2e36 0)"],
        ["#3a2c28", "#5a4034", "Carey", "carey", "conic-gradient(#3a2c28 0 30%,#d9822b 0 45%,#3a2c28 0 70%,#e8a860 0 85%,#3a2c28 0)"],
        ["#2e2e36", "#ffffff", "Esmoquin", "esmoquin", "linear-gradient(180deg,#2e2e36 0 55%,#ffffff 0)"],
        ["#efe2c8", "#fbf4e6", "Siamés", "siames", "radial-gradient(#efe2c8 45%,#5a3e2e 0)"],
        ["#9aa0a8", "#ffffff", "Gris y blanco", "bicolor", "linear-gradient(90deg,#9aa0a8 0 50%,#ffffff 0)"],
        ["#ffffff", "#fdf2ff", "Arcoíris", "arcoiris", "conic-gradient(#ff6b9a,#ffb347,#ffe066,#7ad67a,#6ab7ff,#b07cff,#ff6b9a)"],
        // 05/12/2026: el de la foto de Isidro: blanco, gorro gris atigrado con franja blanca y mancha en el lomo
        ["#f6f4f0", "#ffffff", "Blanco y atigrado", "capagris", "linear-gradient(180deg,#6b6864 0 42%,#f6f4f0 0)"]] },
    conejo: { name: "Conejo", art: "el conejo", pts: 60, ear: "long", snout: "bunny", tail: "pom",
      colors: [["#f3efe9", "#ffffff", "Blanco"], ["#b58a63", "#efd9c0", "Marrón"], ["#9c9ca6", "#e3e3ea", "Gris"]] },
    oso: { name: "Oso", art: "el oso", pts: 75, ear: "round", snout: "bear", tail: "stub",
      colors: [["#8a5a34", "#d9b48c", "Pardo"], ["#f2f0ea", "#ffffff", "Polar"], ["#3b3030", "#8a6a5a", "Negro"]] },
    zorro: { name: "Zorro", art: "el zorro", pts: 90, ear: "pointy", earTip: "#3a2418", snout: "fox", tail: "fluffy",
      colors: [["#e8742c", "#fff3e6", "Rojo"], ["#e9eef2", "#ffffff", "Ártico"]] },
    cerdito: { name: "Cerdito", art: "el cerdito", pts: 110, ear: "pig", snout: "pig", tail: "curl",
      colors: [["#f7a8b8", "#ffd3dc", "Rosa"], ["#c9906c", "#e8c2a5", "Ibérico"]] },
    panda: { name: "Panda", art: "el panda", pts: 130, ear: "round", earColor: "#26262c", snout: "bear", tail: "stub", pattern: "panda", limbs: "#26262c",
      colors: [["#f5f5f2", "#ffffff", "Blanco y negro"]] },
    pinguino: { name: "Pingüino", art: "el pingüino", pts: 150, ear: "none", snout: "beak", tail: "none", flippers: true,
      colors: [["#2b2f3a", "#ffffff", "Clásico"], ["#4a6a8a", "#f0f4f8", "Azulado"]] },
    rana: { name: "Rana", art: "la rana", pts: 170, ear: "none", snout: "frog", tail: "none", eyesTop: true,
      colors: [["#6cbf4a", "#d8f0b0", "Verde"], ["#e0b030", "#fff0b0", "Dorada"], ["#4aa3d8", "#cdeaff", "Azul"]] },
    mono: { name: "Mono", art: "el mono", pts: 190, ear: "side", snout: "monkey", tail: "long",
      colors: [["#8a5a34", "#f0d0a8", "Marrón"], ["#4a4a50", "#e8d0b8", "Gris"]] },
    koala: { name: "Koala", art: "el koala", pts: 215, ear: "fluffy", snout: "koala", tail: "stub",
      colors: [["#9aa0a8", "#e8e8ec", "Gris"]] },
    leon: { name: "León", art: "el león", pts: 240, ear: "round", snout: "cat", tail: "tuft", mane: "lion",
      colors: [["#e0a848", "#fbe3b0", "Dorado"], ["#f2ead8", "#ffffff", "Blanco"]] },
    tigre: { name: "Tigre", art: "el tigre", pts: 270, ear: "round", snout: "cat", tail: "thin", stripes: true,
      colors: [["#f08a2c", "#fff4e6", "Naranja"], ["#f2f2f0", "#ffffff", "Blanco"]] },
    unicornio: { name: "Unicornio", art: "el unicornio", pts: 320, ear: "pointy", snout: "horse", tail: "rainbow", horn: true, wings: "feather", mane: "rainbow",
      colors: [["#ffffff", "#fdf2ff", "Blanco"], ["#ffd6ec", "#fff0f8", "Rosa"]] },
    dragon: { name: "Dragón", art: "el dragón", pts: 400, ear: "none", snout: "dragon", tail: "spiky", horns: true, wings: "bat", spikes: true,
      colors: [["#4caf50", "#d8f0a8", "Verde"], ["#d84a3a", "#ffd0a0", "Rojo"], ["#7a5ac8", "#e0d0ff", "Morado"]] },
    // 24/12/2026: el perro va el último para no mover los números de los ya creados; tiene su propio dibujo (drawDog)
    perro: { name: "Perro", art: "el perro", pts: 25, dog: true,
      colors: [["#c98f4f", "#e2b277", "Pastor alemán", null, "linear-gradient(90deg,#c98f4f 0 50%,#2b211b 0)", "#2b211b"], ["#e8c07a", "#f8e6bd", "Labrador", null, null, "#dcae62"], ["#4a4038", "#7a6a5c", "Negro", null, null, "#241d18"],
        ["#f3efe6", "#ffffff", "Blanco", null, null, "#ddd5c6"], ["#8a5a34", "#b98658", "Chocolate", null, null, "#5a3820"], ["#f3efe6", "#ffffff", "Blanco y marrón", null, "linear-gradient(90deg,#f3efe6 0 50%,#a8642e 0)", "#a8642e"]] },
  };
  const SPECIES_KEYS = Object.keys(SPECIES);
  const RAINBOW = ["#ff6b9a", "#ffb347", "#ffe066", "#7ad67a", "#6ab7ff", "#b07cff"];

  function drawCritter(d, px, py, rot, flapPh, scale, mood) {
    const S = SPECIES[d.species] || SPECIES.gato;
    const C1 = d.body || S.colors[0][0], C2 = d.belly || S.colors[0][1];
    // 05/12/2026: el gato, con pelajes de varios colores y su forma de ser
    const CAT = S === SPECIES.gato, coat = CAT ? d.coat || "" : "", POINT = "#5a3e2e";
    const LIMB = S.limbs || (coat === "siames" ? "#8a6a52" : C1), PAW = S.limbs ? "#3a3a42" : coat === "siames" ? POINT : C2, PINK = "#f6b3c3";
    const STRIPE = S.stripes ? "#2a1c14" : coat === "rayas" ? darken(C1, 0.42) : null;
    const TAILC = coat === "siames" ? POINT : coat === "tricolor" ? "#f0a04b" : coat === "arcoiris" ? "#b07cff" : C1;
    const GRIS = "#6b6864", GRIS_R = "#3d3a38"; // el gris atigrado del gato de la foto
    const EARC = coat === "capagris" ? [GRIS, GRIS] : coat === "tricolor" ? ["#f0a04b", "#2e2e36"] : coat === "siames" ? [POINT, POINT] : coat === "carey" ? [C1, "#d9822b"] : coat === "arcoiris" ? ["#ff6b9a", "#6ab7ff"] : [C1, C1];
    // mientras espera (inicio, Prepárate, el creador) se lame la pata de vez en cuando;
    // parpadea despacio, mueve una oreja y cierra los ojos de gusto al comer
    const bump = (t, len) => (t < len ? Math.sin((t / len) * Math.PI) : 0), ease = (x) => x * x * (3 - 2 * x);
    const idle = CAT && mood === "" && state !== STATE.PLAY && state !== STATE.DYING && state !== STATE.COUNT;
    const gt = worldT % 7.5, groom = !idle || gt > 2.4 ? 0 : gt < 0.45 ? ease(gt / 0.45) : gt > 1.95 ? ease((2.4 - gt) / 0.45) : 1;
    const happy = CAT && !idle && mood !== "dead" && player.eatT > 0;
    ctx.save();
    ctx.translate(px, py); ctx.rotate(rot || 0); ctx.scale(scale || 1, scale || 1);
    ctx.lineJoin = "round"; ctx.lineCap = "round";
    const sw = Math.sin(flapPh), wag = CAT ? Math.sin(worldT * 1.3) * 0.14 : Math.sin(worldT * 3 + 1) * 0.18;
    const hx = 12, hy = -9, HR = 11;
    const ink = (w) => { ctx.strokeStyle = OL; ctx.lineWidth = w || 2; ctx.stroke(); };
    const tri = (a, b, c, e, g, h) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, e); ctx.lineTo(g, h); ctx.closePath(); };
    const bodyTop = (x) => 3 - 10.5 * Math.sqrt(Math.max(0, 1 - ((x + 2) / 15) ** 2));

    // cola
    ctx.save(); ctx.translate(-15, 2); ctx.rotate(wag); tail(CAT ? "cat" : S.tail); ctx.restore();
    // ala de atrás
    if (S.wings) wing(-3, -4, -0.25 + sw * 0.5, true);
    // patas de atrás
    if (S.flippers) { pfoot(-7, 12); pfoot(-1, 13); }
    else { leg(-9, 9, 1.9 + sw * 0.5, darken(LIMB, 0.12)); leg(-3, 10, 1.7 - sw * 0.5, darken(LIMB, 0.15)); leg(6, 9, 1.2 - sw * 0.9, darken(LIMB, 0.15)); }
    // púas del dragón, asomando por el lomo
    if (S.spikes) {
      ctx.fillStyle = C2;
      for (let i = 0; i < 4; i++) { const sx = -13 + i * 5.5, by = bodyTop(sx); tri(sx - 3, by + 2.5, sx - 0.5, by - 6, sx + 3, by + 2.5); ctx.fill(); ink(1.3); }
    }
    // cuerpo y barriga
    const vol = (x, y, r) => { const g = ctx.createRadialGradient(x - r * 0.25, y - r * 0.5, r * 0.15, x, y, r * 1.15); g.addColorStop(0, lighten(C1, 0.22)); g.addColorStop(0.55, C1); g.addColorStop(1, darken(C1, 0.18)); return g; };
    ctx.fillStyle = vol(-2, 3, 15);
    ctx.beginPath(); ctx.ellipse(-2, 3, 15, 10.5, -0.05, 0, Math.PI * 2); ctx.fill(); ink();
    if (coat) coatPatches(true);
    ctx.fillStyle = C2;
    ctx.beginPath(); ctx.ellipse(3, 6.5, 9, 5.8, 0.15, 0, Math.PI * 2); ctx.fill();
    if (S.pattern === "panda") { ctx.fillStyle = "#26262c"; ctx.beginPath(); ctx.ellipse(5, -2.5, 7, 5.5, 0.3, 0, Math.PI * 2); ctx.fill(); }
    if (STRIPE) {
      ctx.strokeStyle = STRIPE; ctx.lineWidth = 2;
      for (const sx of NUMS_23) { const by = bodyTop(sx); ctx.beginPath(); ctx.moveTo(sx, by + 0.5); ctx.quadraticCurveTo(sx + 2.5, by + 4, sx, by + 8); ctx.stroke(); }
    }
    // pata y aleta de delante, y ala de delante
    if (S.flippers) flipper(5, 1, 0.5 + sw * 0.7); else if (!CAT) leg(9, 8, 1.0 + sw * 0.9, LIMB);
    if (S.wings) wing(0, -5, -0.45 + sw * 0.6, false);

    // melena o crin, por detrás de la cabeza
    if (S.mane === "lion") {
      ctx.fillStyle = darken(C1, 0.35);
      ctx.beginPath();
      for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2, r = i % 2 ? 13.5 : 16.5; ctx.lineTo(hx - 1.5 + Math.cos(a) * r, hy + Math.sin(a) * r); }
      ctx.closePath(); ctx.fill(); ink(1.6);
    }
    if (S.mane === "rainbow") {
      RAINBOW.forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(hx - 10 + i * 0.6, hy - 7 + i * 3.2, 6, 2.8, -0.5, 0, Math.PI * 2); ctx.fill(); });
    }
    ears(S.ear);
    // cabeza
    ctx.fillStyle = vol(hx, hy, HR);
    ctx.beginPath(); ctx.arc(hx, hy, HR, 0, Math.PI * 2); ctx.fill(); ink();
    if (coat) coatPatches(false);
    if (STRIPE) {
      ctx.strokeStyle = STRIPE; ctx.lineWidth = 1.8;
      for (const [x0, y0, x1, y1] of [[hx - 3, hy - 10.5, hx - 2, hy - 6], [hx + 1, hy - 11, hx + 1.5, hy - 7], [hx - 10, hy - 2, hx - 6, hy - 1]]) { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); }
    }
    if (S.pattern === "panda") {
      ctx.fillStyle = "#26262c";
      ctx.beginPath(); ctx.ellipse(hx + 1.2, hy - 1.5, 3.6, 4.6, -0.4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(hx + 7.4, hy - 2, 3.2, 4.2, 0.4, 0, Math.PI * 2); ctx.fill();
    }
    snout(S.snout);
    eyes();
    if (coat === "capagris") patch(hx + 9.8, hy + 6.9, 1.6, 0.95, 0, GRIS); // la manchita oscura de la barbilla
    if (CAT) { // la pata de delante: rema al volar y sube a la boca cuando se lame
      leg(9, 8, (1.0 + sw * 0.9) * (1 - groom) - 0.62 * groom, LIMB);
      if (groom > 0.6) {
        ctx.fillStyle = "#f28aa0"; ctx.beginPath(); ctx.ellipse(hx + 8.2 + Math.sin(worldT * 9) * 0.7, hy + 9.6, 1.7, 1.2, 0.4, 0, Math.PI * 2); ctx.fill(); ink(0.8);
      }
    }
    // cuerno y cuernos
    if (S.horn) {
      const g = ctx.createLinearGradient(hx, hy - 24, hx + 5, hy - 9);
      g.addColorStop(0, "#fff4b0"); g.addColorStop(1, "#e8b830");
      ctx.fillStyle = g; tri(hx - 1, hy - 9, hx + 5, hy - 25, hx + 5, hy - 9.5); ctx.fill(); ink(1.4);
      ctx.strokeStyle = "rgba(160,110,20,0.7)"; ctx.lineWidth = 0.9;
      for (const k of NUMS_24) { ctx.beginPath(); ctx.moveTo(hx - 1 + 6 * k * 0.9, hy - 9 - 16 * k); ctx.lineTo(hx + 5, hy - 9.5 - 15.5 * k + 1.2); ctx.stroke(); }
    }
    if (S.horns) {
      ctx.fillStyle = "#f3ead2";
      tri(hx - 6, hy - 8, hx - 9, hy - 17, hx - 2, hy - 9.5); ctx.fill(); ink(1.3);
      tri(hx + 1, hy - 10.5, hx, hy - 19, hx + 5.5, hy - 10); ctx.fill(); ink(1.3);
    }
    // complementos
    if (d.necklace || d.collar) {
      ctx.strokeStyle = OL; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.moveTo(4, 0); ctx.quadraticCurveTo(9, 3, 15, 1); ctx.stroke();
      ctx.strokeStyle = d.collar || d.necklace; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(4, 0); ctx.quadraticCurveTo(9, 3, 15, 1); ctx.stroke();
      ctx.fillStyle = "#f2c94c"; ctx.beginPath(); ctx.arc(9.5, 4.5, 2.2, 0, Math.PI * 2); ctx.fill(); ink(1);
    }
    const ey = S.eyesTop ? hy - 10 : hy - 2;
    if (d.glasses && mood !== "dead") {
      ctx.strokeStyle = OL; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(hx - 2, ey - 0.5); ctx.lineTo(hx - 9, ey - 1.5); ctx.stroke();
      for (const ex of [hx + 1.5, hx + 7.4]) { ctx.fillStyle = "#1b1c22"; roundRect(ex - 3.4, ey - 2.6, 6.8, 5, 2.2); ctx.fill(); ink(1); }
      ctx.beginPath(); ctx.moveTo(hx + 4.9, ey - 0.6); ctx.lineTo(hx + 4, ey - 0.6); ctx.stroke();
    }
    if (d.hat) drawHeadwear(d.hat, hx, hy - HR - (S.eyesTop ? 4 : 0), HR * 0.9);
    ctx.restore();

    function patch(x, y, rx, ry, a, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, a, 0, Math.PI * 2); ctx.fill(); }
    // manchas de cada pelaje, recortadas al cuerpo o a la cabeza (siempre en el mismo sitio)
    function coatPatches(body) {
      ctx.save(); ctx.beginPath();
      if (body) ctx.ellipse(-2, 3, 15, 10.5, -0.05, 0, Math.PI * 2); else ctx.arc(hx, hy, HR, 0, Math.PI * 2);
      ctx.clip();
      if (body) {
        if (coat === "tricolor") { patch(-8, -3, 8, 5.5, 0.2, "#f0a04b"); patch(5, -5, 5.5, 4, -0.2, "#2e2e36"); patch(-13, 6, 4, 3.5, 0, "#2e2e36"); }
        else if (coat === "carey") { patch(-9, -3, 4.5, 3, 0.3, "#d9822b"); patch(1, -4, 3.5, 2.4, -0.2, "#e8a860"); patch(-3, 3, 4, 2.6, 0.4, "#d9822b"); patch(-13, 5, 3, 2.2, 0, "#e8a860"); patch(8, 0, 3, 2.2, 0, "#d9822b"); }
        else if (coat === "arcoiris") RAINBOW.forEach((c, i) => patch(-15 + i * 5.4, -3 + (i % 2) * 3, 3.4, 5.6, 0.25, c));
        else if (coat === "siames") patch(-17, 1, 7, 11, 0, "#c9ab88");
        else if (coat === "bicolor" || coat === "esmoquin") patch(9, 5, 8, 8, 0.2, C2);
        else if (coat === "capagris") { // mancha atigrada encima del lomo, de los hombros a la grupa
          patch(-4, -5.5, 11.5, 6.8, -0.05, GRIS);
          ctx.save(); ctx.beginPath(); ctx.ellipse(-4, -5.5, 11.5, 6.8, -0.05, 0, Math.PI * 2); ctx.clip();
          ctx.strokeStyle = GRIS_R; ctx.lineWidth = 1.6;
          for (const sx of [-12, -7, -2, 3]) { const by = bodyTop(sx); ctx.beginPath(); ctx.moveTo(sx, by + 0.5); ctx.quadraticCurveTo(sx + 2.5, by + 3.5, sx + 0.5, by + 7); ctx.stroke(); }
          ctx.restore();
        }
      } else {
        if (coat === "tricolor") { patch(hx - 6, hy - 7, 7, 5.5, 0.3, "#f0a04b"); patch(hx + 6, hy - 9.5, 4.5, 3.4, -0.2, "#2e2e36"); }
        else if (coat === "carey") { patch(hx - 5, hy - 6, 4.5, 3.2, 0.4, "#d9822b"); patch(hx + 3, hy + 7, 4, 2.6, 0, "#e8a860"); patch(hx - 8, hy + 3, 3, 2.4, 0, "#d9822b"); }
        else if (coat === "arcoiris") { patch(hx - 6, hy - 7, 3.4, 2.6, 0.3, "#ff6b9a"); patch(hx + 1, hy - 9.5, 3, 2.2, 0, "#ffe066"); patch(hx - 8, hy + 3, 3, 2.4, 0, "#6ab7ff"); }
        else if (coat === "siames") patch(hx + 6.5, hy + 1.5, 8, 7.5, 0, "#8a6a52");
        else if (coat === "bicolor") patch(hx + 6, hy + 7, 9, 5.5, 0.1, C2);
        else if (coat === "esmoquin") { ctx.fillStyle = C2; ctx.beginPath(); ctx.moveTo(hx + 3.7, hy - 5); ctx.lineTo(hx + 5.1, hy - 5); ctx.lineTo(hx + 13, hy + 12); ctx.lineTo(hx - 3, hy + 12); ctx.closePath(); ctx.fill(); }
        else if (coat === "capagris") {
          // gorro gris que baja por detrás y rodea los ojos; la mejilla, el hocico y la barbilla, blancos
          ctx.fillStyle = GRIS; ctx.beginPath(); ctx.moveTo(hx - 12, hy + 6.5); ctx.quadraticCurveTo(hx - 2, hy + 5, hx + 2.6, hy + 2.2);
          ctx.quadraticCurveTo(hx + 7, hy + 0.2, hx + 12, hy + 0.8); ctx.lineTo(hx + 12, hy - 12); ctx.lineTo(hx - 12, hy - 12); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = GRIS_R; ctx.lineWidth = 1.5; ctx.beginPath();
          for (const [x0, y0, x1, y1] of [[hx - 1.5, hy - 10.8, hx - 0.8, hy - 6.5], [hx - 5.5, hy - 9.4, hx - 4, hy - 5], [hx - 9.5, hy - 5, hx - 6, hy - 3], [hx - 10.5, hy + 0.5, hx - 6.5, hy + 1.5], [hx + 8, hy - 10.6, hx + 7.4, hy - 6.6]]) { ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); }
          ctx.stroke();
          // franja blanca: estrecha arriba, entre las orejas, y se abre hacia el hocico
          ctx.fillStyle = C1; ctx.beginPath(); ctx.moveTo(hx + 3.3, hy - 12); ctx.lineTo(hx + 5.5, hy - 12); ctx.lineTo(hx + 5.1, hy - 3.6);
          ctx.quadraticCurveTo(hx + 6.4, hy + 0.6, hx + 11.5, hy + 1.4); ctx.lineTo(hx + 2.4, hy + 2.6); ctx.quadraticCurveTo(hx + 3.9, hy + 0.4, hx + 3.9, hy - 3.6); ctx.closePath(); ctx.fill();
        }
      }
      ctx.restore();
      ctx.beginPath();
      if (body) ctx.ellipse(-2, 3, 15, 10.5, -0.05, 0, Math.PI * 2); else ctx.arc(hx, hy, HR, 0, Math.PI * 2);
      ink();
    }
    function leg(sx, sy, ang, color) {
      const ex = sx + Math.cos(ang) * 10, ey2 = sy + Math.sin(ang) * 10;
      ctx.strokeStyle = OL; ctx.lineWidth = 7.5; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey2); ctx.stroke();
      ctx.strokeStyle = color; ctx.lineWidth = 4.6; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey2); ctx.stroke();
      ctx.fillStyle = PAW; ctx.beginPath(); ctx.ellipse(ex, ey2, 3.6, 2.8, ang, 0, Math.PI * 2); ctx.fill(); ink(1.3);
    }
    function pfoot(x, y) { ctx.fillStyle = "#f5a623"; ctx.beginPath(); ctx.ellipse(x, y, 4, 2.2, 0.2, 0, Math.PI * 2); ctx.fill(); ink(1.2); }
    function flipper(x, y, ang) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
      ctx.fillStyle = darken(C1, 0.1); ctx.beginPath(); ctx.ellipse(-2, 7, 3.6, 8, 0.2, 0, Math.PI * 2); ctx.fill(); ink(1.5);
      ctx.restore();
    }
    function wing(x, y, ang, back) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
      if (S.wings === "feather") {
        ctx.fillStyle = back ? "#ece6ff" : "#ffffff";
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-5, -15, -18, -18); ctx.quadraticCurveTo(-15, -13, -19, -10);
        ctx.quadraticCurveTo(-14, -7, -17, -3); ctx.quadraticCurveTo(-9, -2, 0, 0); ctx.fill(); ink(1.5);
        ctx.strokeStyle = "rgba(140,120,200,0.5)"; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(-4, -4); ctx.lineTo(-14, -12); ctx.moveTo(-4, -2); ctx.lineTo(-13, -5); ctx.stroke();
      } else {
        ctx.fillStyle = back ? darken(C1, 0.28) : darken(C1, 0.12);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-6, -17); ctx.lineTo(-20, -15); ctx.quadraticCurveTo(-16, -11, -19, -7);
        ctx.quadraticCurveTo(-13, -6, -14, -2); ctx.quadraticCurveTo(-7, -3, 0, 0); ctx.fill(); ink(1.5);
        ctx.strokeStyle = "rgba(0,0,0,0.3)"; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(-6, -17); ctx.lineTo(-12, -4); ctx.moveTo(-6, -17); ctx.lineTo(-17, -9); ctx.stroke();
      }
      ctx.restore();
    }
    function tail(t) {
      const rope = (draw, w, color) => { ctx.strokeStyle = OL; ctx.lineWidth = w + 2.4; draw(); ctx.stroke(); ctx.strokeStyle = color; ctx.lineWidth = w; draw(); ctx.stroke(); };
      if (t === "thin" || t === "tuft") {
        rope(() => { ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-11, 2, -12, -10); }, 3.2, C1);
        if (S.stripes) { ctx.strokeStyle = "#2a1c14"; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-6, -1); ctx.lineTo(-7, 2); ctx.moveTo(-10.5, -5); ctx.lineTo(-13, -4); ctx.stroke(); }
        if (t === "tuft") { ctx.fillStyle = darken(C1, 0.35); ctx.beginPath(); ctx.ellipse(-12, -12, 2.6, 3.6, 0.3, 0, Math.PI * 2); ctx.fill(); ink(1.2); }
      } else if (t === "cat") { // alta, en forma de interrogación; si se asusta, se le eriza
        const puff = mood === "dead";
        rope(() => { ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-9, 1, -10.5, -9); ctx.quadraticCurveTo(-11.5, -17, -5.5, -16.5); }, puff ? 7.4 : 3.4, TAILC);
        if (STRIPE) { ctx.strokeStyle = STRIPE; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-5.5, -1.6); ctx.lineTo(-6.4, 2.2); ctx.moveTo(-11.6, -6); ctx.lineTo(-8.4, -6.4); ctx.moveTo(-11.4, -12); ctx.lineTo(-8.6, -11.4); ctx.stroke(); }
        if (coat === "esmoquin" || coat === "bicolor") { ctx.fillStyle = C2; ctx.beginPath(); ctx.arc(-6, -16.6, puff ? 3.4 : 1.9, 0, Math.PI * 2); ctx.fill(); }
        if (puff) {
          ctx.strokeStyle = OL; ctx.lineWidth = 1.2;
          for (const [x, y, a] of [[-4, 1.4, 1.8], [-9.4, -2.6, 2.6], [-14.2, -9, 3.2], [-12.4, -17, 4], [-6.5, -21, 4.7]]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * 3.2, y + Math.sin(a) * 3.2); ctx.stroke(); }
        }
      } else if (t === "fluffy") {
        ctx.fillStyle = C1; ctx.beginPath(); ctx.ellipse(-9, -2, 11, 5, -0.4, 0, Math.PI * 2); ctx.fill(); ink(1.6);
        ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.ellipse(-17, -5.5, 3.6, 2.8, -0.4, 0, Math.PI * 2); ctx.fill();
      } else if (t === "pom") {
        ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(-1, -1, 5, 0, Math.PI * 2); ctx.fill(); ink(1.5);
      } else if (t === "stub") {
        ctx.fillStyle = LIMB; ctx.beginPath(); ctx.arc(0, -1, 3.6, 0, Math.PI * 2); ctx.fill(); ink(1.4);
      } else if (t === "curl") {
        rope(() => { ctx.beginPath(); ctx.moveTo(1, 0); ctx.bezierCurveTo(-6, -1, -7, -8, -3, -8); ctx.quadraticCurveTo(0, -7, -2, -4.5); }, 2, C1);
      } else if (t === "long") {
        rope(() => { ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-14, 4, -20, -8, -12, -14); ctx.quadraticCurveTo(-8, -17, -10, -11); }, 3, C1);
      } else if (t === "rainbow") {
        RAINBOW.forEach((c, i) => { ctx.strokeStyle = c; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(0, -2 + i * 0.8); ctx.quadraticCurveTo(-10, -6 + i * 1.6, -17, 2 + i * 1.8); ctx.stroke(); });
      } else if (t === "spiky") {
        ctx.fillStyle = C1;
        ctx.beginPath(); ctx.moveTo(1, -4); ctx.quadraticCurveTo(-12, -5, -21, 2); ctx.quadraticCurveTo(-12, 3, 1, 4); ctx.closePath(); ctx.fill(); ink(1.6);
        ctx.fillStyle = C2; tri(-21, 2, -27, -2, -25, 5); ctx.fill(); ink(1.3);
      }
    }
    function ears(t) {
      const at = (x, y, a, fn) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); fn(); ctx.restore(); };
      if (t === "pointy") {
        const twitch = CAT ? 0.32 * bump(worldT % 4.6, 0.32) : 0;
        for (const [x, y, a, k] of [[hx - 6, hy - 6, -0.35, 0], [hx + 3, hy - 8.5, 0.1 + twitch, 1]]) at(x, y, a, () => {
          ctx.fillStyle = EARC[k]; tri(-4.5, 2, 0, -11, 4.5, 2); ctx.fill(); ink(1.8);
          ctx.fillStyle = PINK; tri(-2, 0, 0, -6.5, 2, 0); ctx.fill();
          if (S.earTip) { ctx.fillStyle = S.earTip; tri(-2.3, -6.4, 0, -11, 2.3, -6.4); ctx.fill(); }
        });
      } else if (t === "long") {
        for (const [x, y, a] of [[hx - 5, hy - 8, -0.3 + sw * 0.06], [hx + 2, hy - 9, 0.1 - sw * 0.06]]) at(x, y, a, () => {
          ctx.fillStyle = C1; ctx.beginPath(); ctx.ellipse(0, -9, 3.6, 9.5, 0, 0, Math.PI * 2); ctx.fill(); ink(1.8);
          ctx.fillStyle = PINK; ctx.beginPath(); ctx.ellipse(0, -9, 1.7, 6.8, 0, 0, Math.PI * 2); ctx.fill();
        });
      } else if (t === "round" || t === "fluffy") {
        const big = t === "fluffy", r = big ? 7.2 : 4.6;
        for (const [x, y] of big ? [[hx - 9, hy - 6], [hx + 5, hy - 9.5]] : [[hx - 7, hy - 7.5], [hx + 4, hy - 9.5]]) {
          ctx.fillStyle = S.earColor || C1; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ink(1.8);
          ctx.fillStyle = S.earColor ? "#4a4a52" : C2; ctx.beginPath(); ctx.arc(x, y, r * 0.5, 0, Math.PI * 2); ctx.fill();
        }
      } else if (t === "side") {
        ctx.fillStyle = C1; ctx.beginPath(); ctx.arc(hx - 10, hy + 0.5, 4.8, 0, Math.PI * 2); ctx.fill(); ink(1.8);
        ctx.fillStyle = C2; ctx.beginPath(); ctx.arc(hx - 10, hy + 0.5, 2.6, 0, Math.PI * 2); ctx.fill();
      } else if (t === "pig") {
        for (const [x, y, a] of [[hx - 6, hy - 6.5, -0.7], [hx + 3, hy - 8.5, 0.45]]) at(x, y, a, () => {
          ctx.fillStyle = C1; tri(-4, 2, 0, -8.5, 4, 2); ctx.fill(); ink(1.6);
          ctx.fillStyle = darken(C1, 0.12); tri(-2, 0.5, 0, -4.5, 2, 0.5); ctx.fill();
        });
      }
    }
    function snout(t) {
      ctx.lineWidth = 1.2;
      if (t === "cat" || t === "bunny") {
        ctx.fillStyle = coat === "siames" ? "#6a4a38" : C2; ctx.beginPath(); ctx.ellipse(hx + 8, hy + 4, 5.5, 3.8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#f28aa0"; tri(hx + 9, hy + 1.4, hx + 12.6, hy + 1.4, hx + 10.8, hy + 3.6); ctx.fill();
        ctx.strokeStyle = OL; ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.moveTo(hx + 10.8, hy + 3.6); ctx.quadraticCurveTo(hx + 9.6, hy + 6.2, hx + 7.9, hy + 5);
        ctx.moveTo(hx + 10.8, hy + 3.6); ctx.quadraticCurveTo(hx + 12, hy + 6.2, hx + 13.5, hy + 5); ctx.stroke();
        if (t === "bunny") { ctx.fillStyle = "#fff"; ctx.fillRect(hx + 9.5, hy + 5.4, 2.6, 2.8); ctx.strokeRect(hx + 9.5, hy + 5.4, 2.6, 2.8); }
        else {
          ctx.strokeStyle = "rgba(42,28,20,0.55)"; ctx.lineWidth = 0.8;
          ctx.beginPath(); ctx.moveTo(hx + 13, hy + 3.2); ctx.lineTo(hx + 19.5, hy + 1.6); ctx.moveTo(hx + 13, hy + 4.2); ctx.lineTo(hx + 19.5, hy + 5); ctx.stroke();
        }
      } else if (t === "bear") {
        ctx.fillStyle = S.pattern === "panda" ? "#ffffff" : C2; ctx.beginPath(); ctx.ellipse(hx + 8.5, hy + 3.6, 6, 4.6, 0, 0, Math.PI * 2); ctx.fill(); ink(1.3);
        ctx.fillStyle = "#2a1c14"; ctx.beginPath(); ctx.ellipse(hx + 12, hy + 1.8, 2.6, 1.9, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = OL; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(hx + 12, hy + 3.6); ctx.quadraticCurveTo(hx + 10.5, hy + 6.4, hx + 8.5, hy + 5.6); ctx.stroke();
      } else if (t === "fox") {
        ctx.fillStyle = C1; ctx.beginPath(); ctx.moveTo(hx + 4, hy - 1.5); ctx.quadraticCurveTo(hx + 12, hy - 1, hx + 18.5, hy + 3);
        ctx.quadraticCurveTo(hx + 12, hy + 8, hx + 4, hy + 7.5); ctx.closePath(); ctx.fill(); ink(1.5);
        ctx.fillStyle = C2; ctx.beginPath(); ctx.moveTo(hx + 5, hy + 3.4); ctx.lineTo(hx + 17.5, hy + 3.6); ctx.quadraticCurveTo(hx + 12, hy + 7.4, hx + 5, hy + 7); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#2a1c14"; ctx.beginPath(); ctx.arc(hx + 18.2, hy + 3, 1.9, 0, Math.PI * 2); ctx.fill();
      } else if (t === "pig") {
        ctx.fillStyle = darken(C1, 0.06); ctx.beginPath(); ctx.ellipse(hx + 11.5, hy + 3, 3.4, 4.4, 0, 0, Math.PI * 2); ctx.fill(); ink(1.4);
        ctx.fillStyle = darken(C1, 0.45);
        for (const ny of [hy + 1.5, hy + 4.5]) { ctx.beginPath(); ctx.ellipse(hx + 12, ny, 0.9, 1.2, 0, 0, Math.PI * 2); ctx.fill(); }
        ctx.strokeStyle = OL; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(hx + 6, hy + 7); ctx.quadraticCurveTo(hx + 8, hy + 8.4, hx + 9.6, hy + 7); ctx.stroke();
      } else if (t === "beak") {
        ctx.fillStyle = C2; ctx.beginPath(); ctx.ellipse(hx + 5, hy + 2, 6.5, 7, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#f5a623"; tri(hx + 8.5, hy - 0.5, hx + 18, hy + 2.2, hx + 8.5, hy + 4.6); ctx.fill(); ink(1.3);
      } else if (t === "frog") {
        ctx.strokeStyle = OL; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(hx + 1, hy + 3); ctx.quadraticCurveTo(hx + 8, hy + 9.5, hx + 12.5, hy + 2.5); ctx.stroke();
        ctx.fillStyle = "rgba(240,110,130,0.45)"; ctx.beginPath(); ctx.ellipse(hx + 3, hy + 2, 2.2, 1.4, 0, 0, Math.PI * 2); ctx.fill();
      } else if (t === "monkey") {
        ctx.fillStyle = C2;
        ctx.beginPath(); ctx.ellipse(hx + 4, hy - 2.5, 4.4, 4, 0, 0, Math.PI * 2); ctx.ellipse(hx + 8.6, hy - 2.8, 4, 3.8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(hx + 7, hy + 3.5, 6.6, 4.8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#2a1c14";
        for (const nx of [hx + 9.6, hx + 11.4]) { ctx.beginPath(); ctx.arc(nx, hy + 2, 0.75, 0, Math.PI * 2); ctx.fill(); }
        ctx.strokeStyle = OL; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(hx + 5, hy + 5); ctx.quadraticCurveTo(hx + 8.5, hy + 7.6, hx + 12, hy + 4.8); ctx.stroke();
      } else if (t === "koala") {
        ctx.fillStyle = "#2a2a30"; ctx.beginPath(); ctx.ellipse(hx + 9.6, hy + 2.4, 3.2, 4.4, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = OL; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(hx + 6, hy + 7.4); ctx.quadraticCurveTo(hx + 8, hy + 8.6, hx + 10, hy + 7.4); ctx.stroke();
      } else if (t === "horse" || t === "dragon") {
        ctx.fillStyle = t === "horse" ? C2 : C1; ctx.beginPath(); ctx.ellipse(hx + 11, hy + 3.8, 7.4, 5, 0.05, 0, Math.PI * 2); ctx.fill(); ink(1.4);
        ctx.fillStyle = darken(t === "horse" ? C2 : C1, 0.45);
        ctx.beginPath(); ctx.ellipse(hx + 15.5, hy + 2.6, 1.1, 0.8, 0, 0, Math.PI * 2); ctx.fill();
        if (t === "dragon") { ctx.beginPath(); ctx.ellipse(hx + 13, hy + 2.2, 1, 0.7, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#fff"; tri(hx + 9, hy + 7.6, hx + 10.2, hy + 9.6, hx + 11.4, hy + 7.6); ctx.fill(); }
        ctx.strokeStyle = OL; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(hx + 7, hy + 6.6); ctx.quadraticCurveTo(hx + 11, hy + 8.4, hx + 15, hy + 6); ctx.stroke();
      }
    }
    function eyes() {
      const pos = S.eyesTop ? [[hx - 0.5, hy - 10, 2.4], [hx + 6.5, hy - 10.8, 2.6]] : [[hx + 1.5, hy - 2, 2.3], [hx + 7.4, hy - 2.4, 2.6]];
      if (S.eyesTop) for (const [x, y] of pos) { ctx.fillStyle = C1; ctx.beginPath(); ctx.arc(x, y, 4.4, 0, Math.PI * 2); ctx.fill(); ink(1.6); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x, y, 3.2, 0, Math.PI * 2); ctx.fill(); }
      if (CAT && mood !== "dead") { catEyes(pos); return; }
      const dark = S.pattern === "panda" ? "#ffffff" : "#2a1c14";
      if (mood === "dead") {
        ctx.strokeStyle = S.pattern === "panda" ? "#fff" : OL; ctx.lineWidth = 1.6;
        for (const [x, y] of pos) { ctx.beginPath(); ctx.moveTo(x - 2, y - 2); ctx.lineTo(x + 2, y + 2); ctx.moveTo(x + 2, y - 2); ctx.lineTo(x - 2, y + 2); ctx.stroke(); }
      } else if (worldT % 3.8 < 0.12) {
        ctx.strokeStyle = S.pattern === "panda" ? "#fff" : OL; ctx.lineWidth = 1.4;
        for (const [x, y, r] of pos) { ctx.beginPath(); ctx.moveTo(x - r, y); ctx.quadraticCurveTo(x, y + 1.4, x + r, y); ctx.stroke(); }
      } else {
        for (const [x, y, r] of pos) {
          ctx.fillStyle = S.pattern === "panda" ? "#1b1b20" : dark;
          if (S.pattern === "panda") { ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x, y, r * 0.9, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#1b1b20"; }
          ctx.beginPath(); ctx.ellipse(x + 0.3, y, r * (S.pattern === "panda" ? 0.6 : 1), r * (S.pattern === "panda" ? 0.7 : 1.15), 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x + 1, y - 1, 0.85, 0, Math.PI * 2); ctx.fill();
        }
      }
    }
    // ojos de gato: de color, con la pupila en rendija; el párpado baja despacio (el «beso de gato»),
    // se cierran al lamerse y hacen ^ ^ de gusto al comer
    function catEyes(pos) {
      const IRIS = coat === "capagris" ? "#c8a43c" : coat === "siames" || coat === "arcoiris" ? "#5aa9ff" : coat === "esmoquin" || coat === "carey" || C1 === "#3a3a44" ? "#f2c230" : "#8ccf4a";
      const LIDC = coat === "siames" ? "#8a6a52" : coat === "capagris" ? GRIS : C1;
      const LINE = coat === "siames" || C1 === "#3a3a44" || coat === "esmoquin" || coat === "carey" || coat === "capagris" ? "#f3ead8" : OL; // en los oscuros, la raya clara
      const lid = happy || groom > 0.5 ? 1 : 0.92 * bump(worldT % 6.5, 1.1);
      for (const [x, y, r] of pos) {
        const ry = r * 1.2;
        if (lid > 0.97) {
          ctx.strokeStyle = LINE; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.moveTo(x - r, y); ctx.quadraticCurveTo(x, y + (happy ? -2.2 : 1.6), x + r, y); ctx.stroke();
          continue;
        }
        ctx.fillStyle = IRIS; ctx.beginPath(); ctx.ellipse(x + 0.3, y, r, ry, 0, 0, Math.PI * 2); ctx.fill(); ink(1);
        ctx.fillStyle = "#1b1410"; ctx.beginPath(); ctx.ellipse(x + 0.5, y, r * 0.3, ry * 0.86, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x + 1.2, y - 1.2, 0.75, 0, Math.PI * 2); ctx.fill();
        if (lid > 0.02) {
          const ly = y - ry + 2 * ry * lid, hw = r * Math.sqrt(Math.max(0, 1 - ((ly - y) / ry) ** 2));
          ctx.save(); ctx.beginPath(); ctx.ellipse(x + 0.3, y, r + 0.4, ry + 0.4, 0, 0, Math.PI * 2); ctx.clip();
          ctx.fillStyle = LIDC; ctx.fillRect(x - r - 1, y - ry - 1, 2 * r + 2.6, ly - y + ry + 1);
          ctx.restore();
          ctx.strokeStyle = LINE; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(x + 0.3 - hw, ly); ctx.lineTo(x + 0.3 + hw, ly); ctx.stroke();
        }
      }
    }
  }

  // ---------- Gorros: los nuevos sirven para personas, el perro y los animales (12/11/2026) ----------
  const OLD_HATS = ["cap", "beanie", "beret", "sunhat", "sombrero"];
  // fx: centro de la cabeza; top: lo alto de la cabeza; rx: medio ancho de la cabeza
  function drawHeadwear(h, fx, top, rx) {
    const c = h.color || "#e63946", t = h.type, L = fx - rx, R = fx + rx;
    ctx.save();
    ctx.lineJoin = "round"; ctx.lineCap = "round"; ctx.strokeStyle = OL; ctx.lineWidth = 1.6;
    const ink = (w) => { ctx.strokeStyle = OL; ctx.lineWidth = w || 1.6; ctx.stroke(); };
    if (t === "cap" || t === "beanie") {
      const by = top + rx * 0.8, up = t === "beanie" ? 6 : 3;
      ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(L - 1.5, by); ctx.quadraticCurveTo(L - 2, top - up, fx, top - up); ctx.quadraticCurveTo(R + 2, top - up, R + 1.5, by); ctx.closePath(); ctx.fill(); ink();
      if (t === "cap") { ctx.fillStyle = darken(c, 0.18); ctx.beginPath(); ctx.moveTo(R - 5, by - 1.2); ctx.quadraticCurveTo(R + 7, by - 2.5, R + 10, by + 1.4); ctx.quadraticCurveTo(R + 3, by + 2.6, R - 5, by + 1.2); ctx.closePath(); ctx.fill(); ink(); }
      else { ctx.fillStyle = darken(c, 0.08); roundRect(L - 2, by - 4, R - L + 4, 4.6, 2); ctx.fill(); ink(); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(fx, top - 7.5, 2.8, 0, Math.PI * 2); ctx.fill(); ink(1.3); }
    } else if (t === "beret") {
      ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(fx - 1, top + 1.5, rx + 3, 4.4, -0.18, 0, Math.PI * 2); ctx.fill(); ink();
      ctx.beginPath(); ctx.moveTo(fx - 2, top - 2.5); ctx.lineTo(fx - 1.5, top - 5); ink(1.5);
    } else if (t === "sunhat" || t === "sombrero") {
      const big = t === "sombrero", brimY = top + (big ? 2.5 : 3.5), brimR = rx + (big ? 15 : 9), cw = big ? 7 : rx - 1, chh = big ? 12 : 7;
      ctx.fillStyle = darken(c, 0.12); ctx.beginPath(); ctx.ellipse(fx, brimY, brimR, big ? 4.5 : 3.4, 0, Math.PI, Math.PI * 2); ctx.fill(); ink();
      ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(fx - cw, brimY); ctx.quadraticCurveTo(fx - cw - 1, brimY - chh, fx, brimY - chh); ctx.quadraticCurveTo(fx + cw + 1, brimY - chh, fx + cw, brimY); ctx.closePath(); ctx.fill(); ink();
      ctx.fillStyle = big ? "#c0392b" : "#3b2a20"; ctx.fillRect(fx - cw, brimY - (big ? 4 : 2.8), cw * 2, big ? 3 : 2);
      ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(fx, brimY, brimR, big ? 4.5 : 3.4, 0, 0, Math.PI); ctx.fill(); ink();
    } else if (t === "corona") {
      const y = top + 3, w = rx * 0.95;
      const g = ctx.createLinearGradient(0, y - 11, 0, y); g.addColorStop(0, "#fff1a0"); g.addColorStop(1, "#e0a800");
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(fx - w, y); ctx.lineTo(fx - w, y - 8); ctx.lineTo(fx - w * 0.5, y - 4); ctx.lineTo(fx, y - 11.5);
      ctx.lineTo(fx + w * 0.5, y - 4); ctx.lineTo(fx + w, y - 8); ctx.lineTo(fx + w, y); ctx.closePath(); ctx.fill(); ink(1.5);
      for (const [gx, gc] of [[fx, "#e63946"], [fx - w * 0.62, "#3b82f6"], [fx + w * 0.62, "#2fa64a"]]) { ctx.fillStyle = gc; ctx.beginPath(); ctx.arc(gx, y - 2.6, 1.5, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = "#fff6c8"; for (const gx of [fx - w, fx, fx + w]) { ctx.beginPath(); ctx.arc(gx, gx === fx ? y - 11.5 : y - 8, 1.3, 0, Math.PI * 2); ctx.fill(); }
    } else if (t === "fiesta") {
      ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(fx - rx * 0.62, top + 3); ctx.lineTo(fx + 2, top - 15); ctx.lineTo(fx + rx * 0.62, top + 3); ctx.closePath(); ctx.fill(); ink();
      ctx.save(); ctx.clip(); ctx.strokeStyle = "#ffd23f"; ctx.lineWidth = 2.2;
      for (const k of NUMS_25) { ctx.beginPath(); ctx.moveTo(fx - rx, top + k + 2); ctx.lineTo(fx + rx, top + k - 4); ctx.stroke(); }
      ctx.restore();
      ctx.fillStyle = "#ffd23f"; ctx.beginPath(); ctx.arc(fx + 2, top - 15.5, 2.6, 0, Math.PI * 2); ctx.fill(); ink(1.2);
    } else if (t === "chistera") {
      const w = rx * 0.72;
      ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(fx, top + 2.5, rx + 4.5, 2.6, 0, 0, Math.PI * 2); ctx.fill(); ink();
      ctx.fillRect(fx - w, top - 14, w * 2, 16.5); ctx.strokeRect(fx - w, top - 14, w * 2, 16.5);
      ctx.fillStyle = "#c0392b"; ctx.fillRect(fx - w + 0.8, top - 2.5, w * 2 - 1.6, 3);
      ctx.fillStyle = lighten(c, 0.15); ctx.beginPath(); ctx.ellipse(fx, top - 14, w, 1.8, 0, 0, Math.PI * 2); ctx.fill(); ink(1.2);
    } else if (t === "vikingo") {
      for (const sd of NUMS_1) {
        ctx.fillStyle = "#f3ead2"; ctx.beginPath(); ctx.moveTo(fx + sd * rx * 0.75, top + 2); ctx.quadraticCurveTo(fx + sd * (rx + 7), top - 1, fx + sd * (rx + 6), top - 13);
        ctx.quadraticCurveTo(fx + sd * (rx + 2), top - 4, fx + sd * rx * 0.45, top - 1); ctx.closePath(); ctx.fill(); ink(1.4);
      }
      ctx.fillStyle = c; ctx.beginPath(); ctx.arc(fx, top + 5, rx + 1, Math.PI, 0); ctx.closePath(); ctx.fill(); ink();
      ctx.fillStyle = "#c9a227"; ctx.fillRect(L - 1, top + 2.5, R - L + 2, 3); ctx.strokeRect(L - 1, top + 2.5, R - L + 2, 3);
      ctx.fillRect(fx - 1.2, top - 5.5, 2.4, 8);
    } else if (t === "aureola") {
      ctx.strokeStyle = "rgba(120,80,0,0.6)"; ctx.lineWidth = 4.2; ctx.beginPath(); ctx.ellipse(fx, top - 6, rx * 0.85, 3, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "#ffe066"; ctx.lineWidth = 2.6; ctx.stroke();
    } else if (t === "cuernos") {
      for (const sd of NUMS_1) {
        const bx = fx + sd * rx * 0.5;
        ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(bx - 2.8, top + 3.5); ctx.quadraticCurveTo(bx + sd * 1.5, top - 2, bx + sd * 4, top - 7.5); ctx.quadraticCurveTo(bx + sd * 3.5, top, bx + 2.8, top + 3.5); ctx.closePath(); ctx.fill(); ink(1.3);
      }
    } else if (t === "cocinero") {
      ctx.fillStyle = "#ffffff";
      for (const [ox, oy, r] of [[-rx * 0.5, -6, 5], [rx * 0.5, -6, 5], [0, -9.5, 6]]) { ctx.beginPath(); ctx.arc(fx + ox, top + oy, r, 0, Math.PI * 2); ctx.fill(); ink(1.4); }
      roundRect(fx - rx * 0.78, top - 3, rx * 1.56, 6.5, 1.5); ctx.fill(); ink(1.4);
    } else if (t === "cascos") {
      ctx.strokeStyle = OL; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(fx, top + rx * 0.95, rx + 2, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
      ctx.strokeStyle = c; ctx.lineWidth = 2.2; ctx.stroke();
      ctx.fillStyle = c;
      for (const x of [L - 3.5, R - 1.5]) { roundRect(x, top + rx * 0.62, 5, 8.5, 2); ctx.fill(); ink(1.3); }
    } else if (t === "orejas") {
      ctx.strokeStyle = OL; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(fx, top + rx * 0.9, rx + 0.5, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
      for (const [x, a] of [[fx - rx * 0.55, -0.3], [fx + rx * 0.45, 0.2]]) {
        ctx.save(); ctx.translate(x, top + 1.5); ctx.rotate(a);
        ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-4, 1); ctx.lineTo(0, -8.5); ctx.lineTo(4, 1); ctx.closePath(); ctx.fill(); ink(1.4);
        ctx.fillStyle = "#ff9fb8"; ctx.beginPath(); ctx.moveTo(-1.8, 0); ctx.lineTo(0, -4.8); ctx.lineTo(1.8, 0); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
    } else if (t === "flor") {
      const x = fx - rx * 0.45, y = top + 2;
      ctx.fillStyle = c;
      for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; ctx.beginPath(); ctx.arc(x + Math.cos(a) * 3, y + Math.sin(a) * 3, 2.5, 0, Math.PI * 2); ctx.fill(); ink(1); }
      ctx.fillStyle = "#ffd23f"; ctx.beginPath(); ctx.arc(x, y, 2, 0, Math.PI * 2); ctx.fill(); ink(1);
    } else if (t === "pirata") {
      ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(L - 5, top + 4); ctx.quadraticCurveTo(L - 1, top - 11, fx, top - 9); ctx.quadraticCurveTo(R + 1, top - 11, R + 5, top + 4);
      ctx.quadraticCurveTo(fx, top - 1, L - 5, top + 4); ctx.closePath(); ctx.fill(); ink();
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(fx, top - 4, 2.3, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#fff"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(fx - 3, top - 0.5); ctx.lineTo(fx + 3, top - 2.5); ctx.moveTo(fx + 3, top - 0.5); ctx.lineTo(fx - 3, top - 2.5); ctx.stroke();
    } else if (t === "explorador") {
      // salacot: casco de explorador con ala, cinta marrón y botón arriba (05/12/2026)
      const by = top + 3.5;
      ctx.fillStyle = darken(c, 0.12); ctx.beginPath(); ctx.ellipse(fx, by, rx + 6.5, 3.4, 0, 0, Math.PI * 2); ctx.fill(); ink();
      ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(fx - rx - 0.5, by); ctx.bezierCurveTo(fx - rx, top - 13, fx + rx, top - 13, fx + rx + 0.5, by); ctx.closePath(); ctx.fill(); ink();
      ctx.fillStyle = "#6b4a2a"; ctx.fillRect(fx - rx + 0.3, by - 3.4, (rx - 0.3) * 2, 2.6);
      ctx.fillStyle = lighten(c, 0.25); ctx.beginPath(); ctx.ellipse(fx - rx * 0.35, top - 5, rx * 0.3, 1.6, -0.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = c; ctx.beginPath(); ctx.arc(fx, top - 9, 1.7, 0, Math.PI * 2); ctx.fill(); ink(1);
    } else if (t === "papanoel") {
      ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(L - 1, top + 3); ctx.quadraticCurveTo(fx - 1, top - 16, R + 6, top - 5); ctx.lineTo(R + 1, top + 3); ctx.closePath(); ctx.fill(); ink();
      ctx.fillStyle = "#ffffff"; roundRect(L - 2, top + 0.5, R - L + 4, 5, 2.5); ctx.fill(); ink(1.3);
      ctx.beginPath(); ctx.arc(R + 6, top - 5, 2.8, 0, Math.PI * 2); ctx.fill(); ink(1.3);
    }
    ctx.restore();
  }

  // ---------- Estela que deja el personaje al volar (12/11/2026) ----------
  // Las formas se apagan poco a poco; nada parpadea.
  const TRAIL_LIFE = 0.7;
  let trail = [], trailAcc = 0;
  function drawTrail() {
    const id = wear.estela && owned[wear.estela] ? wear.estela.slice(2) : null;
    if (!id || state === STATE.START || trail.length < 2) return;
    ctx.save();
    if (id === "arcoiris") {
      ctx.lineCap = "round";
      for (let i = 1; i < trail.length; i++) {
        const a = trail[i - 1], b = trail[i], age = clamp((worldT - b.t) / TRAIL_LIFE, 0, 1);
        ctx.globalAlpha = (1 - age) * 0.85;
        RAINBOW.forEach((c, k) => { ctx.strokeStyle = c; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(a.x, a.y - 6 + k * 2.4); ctx.lineTo(b.x, b.y - 6 + k * 2.4); ctx.stroke(); });
      }
    } else {
      for (let i = 0; i < trail.length - 1; i++) {
        const p = trail[i], age = clamp((worldT - p.t) / TRAIL_LIFE, 0, 1);
        ctx.globalAlpha = (1 - age) * 0.9;
        trailShape(id, p.x, p.y + Math.sin(p.t * 7) * 2.5, 1 - age * 0.45, p.t);
      }
    }
    ctx.restore();
  }
  function trailShape(id, x, y, s, seed) {
    ctx.lineJoin = "round"; ctx.lineCap = "round";
    if (id === "burbujas") {
      ctx.fillStyle = "rgba(190,230,255,0.35)"; ctx.strokeStyle = "#7cc4f0"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, 4 * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,0.8)"; ctx.beginPath(); ctx.arc(x - 1.4 * s, y - 1.4 * s, 1 * s, 0, Math.PI * 2); ctx.fill();
    } else if (id === "hojas") {
      ctx.save(); ctx.translate(x, y); ctx.rotate(seed * 3); ctx.fillStyle = "#6cbf4a"; ctx.strokeStyle = "#2f6e22"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.ellipse(0, 0, 5 * s, 2.4 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
    } else if (id === "corazones") {
      drawHeart(x, y, 3.6 * s, "#ff5c8a");
    } else if (id === "notas") {
      ctx.fillStyle = "#5a3fc0"; ctx.strokeStyle = "#5a3fc0"; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(x, y + 3 * s, 2.6 * s, 2 * s, -0.4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x + 2.3 * s, y + 2.5 * s); ctx.lineTo(x + 2.3 * s, y - 6 * s); ctx.lineTo(x + 5.5 * s, y - 4 * s); ctx.stroke();
    } else if (id === "estrellas") {
      ctx.fillStyle = "#ffd23f"; ctx.strokeStyle = "#b45309"; ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) { const r = (i % 2 ? 2.2 : 5) * s, a = -Math.PI / 2 + (i * Math.PI) / 5; ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
      ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (id === "copos") {
      for (const [col, lw] of [["#7cc4f0", 2.6], ["#ffffff", 1.3]]) for (let i = 0; i < 3; i++) { ctx.strokeStyle = col; ctx.lineWidth = lw; const a = (i * Math.PI) / 3; ctx.beginPath(); ctx.moveTo(x - Math.cos(a) * 4.5 * s, y - Math.sin(a) * 4.5 * s); ctx.lineTo(x + Math.cos(a) * 4.5 * s, y + Math.sin(a) * 4.5 * s); ctx.stroke(); }
    } else if (id === "fuego") {
      ctx.fillStyle = "rgba(255,120,30,0.75)"; ctx.beginPath(); ctx.arc(x, y, 5 * s, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(255,220,90,0.9)"; ctx.beginPath(); ctx.arc(x + 0.5, y + 0.5, 2.6 * s, 0, Math.PI * 2); ctx.fill();
    } else if (id === "panets") {
      drawEmpanada(x, y, seed * 2, 0.32 * s, false);
    }
  }

  // regalo pequeño para el botón de la caja
  function drawGift(x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.strokeStyle = OL; ctx.lineWidth = 1.8; ctx.lineJoin = "round";
    ctx.fillStyle = "#e63946"; roundRect(-9, -4, 18, 13, 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#ff5a67"; roundRect(-10.5, -8, 21, 5, 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#ffd23f"; ctx.fillRect(-2, -8, 4, 17); ctx.strokeRect(-2, -8, 4, 17);
    for (const sd of NUMS_1) { ctx.beginPath(); ctx.ellipse(sd * 4, -10.5, 4, 2.4, sd * 0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
    ctx.restore();
  }

  // dibujo pequeño de un premio de la caja (para la ruleta y «tus cosas»)
  function drawPrizeTo(cv, id) {
    const keep = ctx;
    ctx = cv.getContext("2d");
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    const k = cv.width / 64;
    ctx.scale(k, k);
    try {
      const kind = id.slice(0, 2), t = id.slice(2);
      if (kind === "g_") {
        drawHuman(Object.assign({}, CHARACTERS[0], { hat: HAT(t, HAT_COLORS[t] || "#e63946") }), 29, 66, 0, 1, 1.05, "");
      } else if (t === "arcoiris") {
        RAINBOW.forEach((c, i) => { ctx.strokeStyle = c; ctx.lineWidth = 3.6; ctx.beginPath(); ctx.arc(32, 50, 28 - i * 3.6, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); });
      } else {
        const keepT = worldT;
        for (let i = 0; i < 4; i++) { ctx.globalAlpha = 1 - i * 0.2; trailShape(t, 48 - i * 12, 26 + i * 5, 1.6 - i * 0.18, i * 1.3); }
        ctx.globalAlpha = 1;
        worldT = keepT;
      }
    } finally { ctx = keep; }
  }
  // empanadilla pequeña como imagen (para las ventanas)
  let foodImgUrl = null;
  function foodImg() {
    if (foodImgUrl) return foodImgUrl;
    const cv = document.createElement("canvas"); cv.width = cv.height = 48;
    const keep = ctx; ctx = cv.getContext("2d");
    try { ctx.scale(2, 2); drawEmpanada(12, 12, 0, 0.62, false); } finally { ctx = keep; }
    foodImgUrl = cv.toDataURL();
    return foodImgUrl;
  }
  // el regalo de Navidad del premio diario: caja roja con lazo dorado (04/12/2026)
  let giftImgUrl = null;
  function giftImg() {
    if (giftImgUrl) return giftImgUrl;
    const cv = document.createElement("canvas"); cv.width = cv.height = 96;
    const c = cv.getContext("2d"), ol = "#5a1a10";
    c.scale(2, 2); c.lineJoin = "round"; c.lineWidth = 2; c.strokeStyle = ol;
    const box = (x, y, w, h, f) => { c.fillStyle = f; c.beginPath(); c.rect(x, y, w, h); c.fill(); c.stroke(); };
    box(9, 22, 30, 21, "#d62828");                        // caja
    c.fillStyle = "rgba(0,0,0,0.15)"; c.fillRect(10, 23, 8, 19);
    box(6, 15, 36, 8, "#e63946");                         // tapa
    box(21, 15, 6, 28, "#ffd23f");                        // cinta
    c.fillStyle = "#ffd23f";                              // lazo
    for (const s of [-1, 1]) {
      c.beginPath(); c.moveTo(24, 15); c.bezierCurveTo(24 + s * 4, 4, 24 + s * 15, 5, 24 + s * 11, 14); c.closePath(); c.fill(); c.stroke();
    }
    c.beginPath(); c.arc(24, 14.5, 3, 0, Math.PI * 2); c.fill(); c.stroke();
    giftImgUrl = cv.toDataURL();
    return giftImgUrl;
  }

  // ---------- Interfaz ----------
  function button(b, label, main, size) {
    const t = main ? ["#ffd23f", "#f59e0b", "#b45309"] : ["#ffffff", "#e7edf5", "#8a98ad"];
    ctx.fillStyle = "rgba(0,0,0,0.25)";
    roundRect(b.x, b.y + 7, b.w, b.h, 18); ctx.fill();
    ctx.fillStyle = t[2];
    roundRect(b.x, b.y + 5, b.w, b.h, 18); ctx.fill();
    const g = ctx.createLinearGradient(0, b.y, 0, b.y + b.h);
    g.addColorStop(0, t[0]); g.addColorStop(1, t[1]);
    ctx.fillStyle = g;
    roundRect(b.x, b.y, b.w, b.h, 18); ctx.fill();
    ctx.strokeStyle = "#3b2414"; ctx.lineWidth = 3;
    roundRect(b.x, b.y, b.w, b.h + 5, 18); ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.35)";
    roundRect(b.x + 8, b.y + 5, b.w - 16, b.h * 0.32, 10); ctx.fill();
    text(label, b.x + b.w / 2, b.y + b.h / 2 + 2, size || (main ? (label.length > 9 ? 25 : 30) : 24), main ? "#fff" : "#3b4a63", main ? "#7c3a0a" : null, 6);
  }

  function roundIcon(b, draw) {
    ctx.fillStyle = "rgba(0,0,0,0.22)";
    ctx.beginPath(); ctx.arc(b.x, b.y + 3, b.r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#3b2414"; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.save(); ctx.translate(b.x, b.y); draw(); ctx.restore();
  }

  // la cuenta: una persona, con un punto verde si has iniciado sesión
  function iconCuenta() {
    ctx.fillStyle = "#3b2414";
    ctx.beginPath(); ctx.arc(0, -5, 6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-11, 12); ctx.quadraticCurveTo(-10, 2, 0, 2); ctx.quadraticCurveTo(10, 2, 11, 12); ctx.quadraticCurveTo(0, 15, -11, 12); ctx.fill();
    if (window.ElsPanetsCuenta && window.ElsPanetsCuenta.user()) {
      ctx.fillStyle = "#2fa64a"; ctx.strokeStyle = "#fff"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(14, -14, 6.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  }

  // rueda dentada de Ajustes
  function iconGear() {
    ctx.fillStyle = "#3b4a63";
    for (let i = 0; i < 8; i++) { ctx.save(); ctx.rotate((i * Math.PI) / 4); roundRect(-3, -13, 6, 8, 1.5); ctx.fill(); ctx.restore(); }
    ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2); ctx.fill();
  }
  // botón de pausa: pequeño y medio transparente, arriba a la izquierda (no tapa el marcador)
  function drawPauseButton(b) {
    ctx.fillStyle = "rgba(255,255,255,0.6)";
    ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(59,36,20,0.7)"; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = "#3b4a63";
    roundRect(b.x - 6, b.y - 7, 4.5, 14, 1.5); ctx.fill();
    roundRect(b.x + 1.5, b.y - 7, 4.5, 14, 1.5); ctx.fill();
  }

  function iconTrophy() {
    ctx.fillStyle = "#f5b301"; ctx.strokeStyle = "#7c4a03"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-8, -10); ctx.lineTo(8, -10); ctx.lineTo(7, -1); ctx.quadraticCurveTo(0, 7, -7, -1); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(-9, -5, 4, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
    ctx.beginPath(); ctx.arc(9, -5, 4, -Math.PI * 0.5, Math.PI * 0.5); ctx.stroke();
    ctx.fillRect(-2, 3, 4, 4);
    ctx.fillRect(-7, 7, 14, 4);
    ctx.strokeRect(-7, 7, 14, 4);
  }

  function card(x, y, w, h) {
    ctx.fillStyle = "rgba(0,0,0,0.25)";
    roundRect(x, y + 6, w, h, 22); ctx.fill();
    ctx.fillStyle = "#fff8ec";
    roundRect(x, y, w, h, 22); ctx.fill();
    ctx.strokeStyle = "#3b2414"; ctx.lineWidth = 3; ctx.stroke();
  }

  // una frase sobre el paisaje: siempre blanca y dentro de una píldora oscura, para que se lea en cualquier fondo
  function pildora(t, x, y, size, color, max, align) {
    const fs = fitSize(t, size < 20 ? Math.min(size, 18.9) : size, max || LW - 60); // hasta 20, con la letra de leer
    ctx.font = fontOf(fs);
    const w = ctx.measureText(t).width + fs * 1.5, h = fs * 1.85, x0 = align === "left" ? x : x - w / 2;
    ctx.fillStyle = "rgba(40,24,12,0.78)"; roundRect(x0, y - h / 2, w, h, h / 2); ctx.fill();
    text(t, x0 + w / 2, y + 1, fs, color || "#fff");
  }
  // la mano que toca: la punta del dedo está en (x, y); f va de 0 (toca) a 1
  function mano(x, y, s, f) {
    const pr = 0.5 + 0.5 * Math.cos(f * Math.PI * 2); // 1 apretando, 0 levantada
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = "round"; ctx.lineCap = "round";
    // las ondas salen de la punta del dedo al tocar
    for (const d of [0, 0.22]) {
      const k = f - d; if (k <= 0 || k > 0.75) continue;
      ctx.globalAlpha = 1 - k / 0.75; ctx.strokeStyle = "#fff"; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, 9 + k * 44, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "#3b2414"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(0, 0, 12 + k * 44, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.translate((1 - pr) * 8, (1 - pr) * 13); ctx.rotate(-0.28);
    ctx.strokeStyle = "#3b2414"; ctx.lineWidth = 3.4;
    ctx.fillStyle = "#ff8a3c"; roundRect(-13, 60, 44, 20, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#fff"; ctx.beginPath();
    ctx.moveTo(-7.5, 8); ctx.quadraticCurveTo(-7.5, -1, 0, -1); ctx.quadraticCurveTo(7.5, -1, 7.5, 8); ctx.lineTo(7.5, 28);
    ctx.quadraticCurveTo(12, 23, 17, 27); ctx.quadraticCurveTo(19, 29, 19, 32); ctx.quadraticCurveTo(24, 28, 28, 33); ctx.quadraticCurveTo(29.5, 35, 29.5, 38);
    ctx.quadraticCurveTo(35, 36, 36.5, 42); ctx.lineTo(34, 56); ctx.quadraticCurveTo(32, 66, 24, 66); ctx.lineTo(0, 66); ctx.quadraticCurveTo(-7, 66, -11, 59);
    ctx.lineTo(-21, 43); ctx.quadraticCurveTo(-24, 36, -18, 34.5); ctx.quadraticCurveTo(-13, 34, -7.5, 42); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(7.5, 28); ctx.lineTo(7.5, 41); ctx.moveTo(19, 32); ctx.lineTo(18.5, 43); ctx.moveTo(29.5, 38); ctx.lineTo(28.5, 46); ctx.stroke();
    ctx.fillStyle = "rgba(255,170,150,0.55)"; ctx.beginPath(); ctx.ellipse(0, 5.5, 4, 4.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.lineCap = "butt"; ctx.restore();
  }
  function saltar(b) {
    ctx.fillStyle = "rgba(40,24,12,0.72)"; roundRect(b.x, b.y, b.w, b.h, b.h / 2); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.75)"; ctx.lineWidth = 2; ctx.stroke();
    text("Saltar", b.x + b.w / 2 - 7, b.y + b.h / 2 + 1, 17, "#fff");
    const x = b.x + b.w - 18, y = b.y + b.h / 2; ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.moveTo(x - 4, y - 5.5); ctx.lineTo(x + 4, y); ctx.lineTo(x - 4, y + 5.5); ctx.closePath(); ctx.fill();
  }
  // en la salida el personaje da un saltito cada vez que el dedo toca (solo el dibujo: no cambia de dónde se sale)
  let brinco = 0;
  const DEDO_S = 1.25; // cada cuánto toca el dedo
  const dedoF = () => (stateT / DEDO_S) % 1;
  const saltito = () => { const f = dedoF(); return f < 0.72 ? Math.sin((f / 0.72) * Math.PI) * 26 : 0; };
  // las primeras partidas, un dedo pequeño sobre el suelo recuerda qué hacer cuando empieza a caer
  let ayudaA = 0;
  function ayudaDedo() {
    const toca = state === STATE.PLAY && !raceOn() && best < 8 && score < 12 && player.vy > 120;
    ayudaA += ((toca ? 1 : 0) - ayudaA) * (toca ? 0.22 : 0.08);
    if (ayudaA < 0.03) return;
    ctx.save(); ctx.globalAlpha = ayudaA;
    pildora("¡Toca!", LW / 2 - 14, groundTop() + 50, 21, "#ffd23f");
    ctx.restore();
    if (ayudaA > 0.5) mano(LW / 2 + 50, groundTop() + 32, 0.6, (worldT * 1.6) % 1);
  }

  // La letra del juego va dentro del juego (fonts/). El inicio espera a que esté lista
  // para no pintar el título con otra letra y cambiarlo después.
  let fontReady = !(document.fonts && document.fonts.load), fontAt = 0;
  if (!fontReady) {
    const ok = () => { if (!fontReady) { fontReady = true; fontAt = worldT; } };
    Promise.all([document.fonts.load("64px 'Lilita One'", "ELS PANETS"), document.fonts.load("800 16px 'Nunito'", "Els Panets")]).then(ok, ok);
    setTimeout(ok, 3000);
  }
  function title(y) {
    const bob = Math.sin(worldT * 2) * 3;
    ctx.save();
    ctx.globalAlpha = clamp((worldT - fontAt) / 0.3, 0, 1); // entra con un fundido suave
    ctx.translate(LW / 2, y + bob);
    ctx.rotate(-0.04);
    ctx.font = fontOf(64);
    ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
    ctx.fillStyle = "rgba(0,0,0,0.25)";
    ctx.fillText("ELS PANETS", 0, 7);
    ctx.strokeStyle = "#5a2a06"; ctx.lineWidth = 12;
    ctx.strokeText("ELS PANETS", 0, 0);
    const g = ctx.createLinearGradient(0, -28, 0, 28);
    g.addColorStop(0, "#fff3b0"); g.addColorStop(0.45, "#ffc93c"); g.addColorStop(1, "#f08a24");
    ctx.fillStyle = g;
    ctx.fillText("ELS PANETS", 0, 0);
    if (xmas) text("¡Feliz Navidad!", 0, -46, 20, "#d62828", "#ffffff", 5);
    ctx.restore();
  }

  function drawLock(x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.fillStyle = "#fff"; ctx.strokeStyle = "#3b2414"; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(0, -4, 6, Math.PI, 0); ctx.stroke();
    roundRect(-9, -4, 18, 14, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#3b2414";
    ctx.beginPath(); ctx.arc(0, 2, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  let dailyShown = "";
  // letra que se encoge lo justo para caber en un ancho
  function fitSize(t, size, max) {
    const mide = (s) => { ctx.font = fontOf(s); return Math.min(s, (s * max) / Math.max(1, ctx.measureText(t).width)); };
    const s = mide(size);
    return size >= 19 && s < 19 ? mide(18.9) : s; // al encoger cambia de letra: se mide otra vez
  }
  // el regalo del día, arriba en medio, mientras no se haya cogido
  const giftReady = () => { if (best <= 0) return false; const st = dailyState(); return !st.claimed || st.sinRed; };
  function openGift() { if (window.ElsPanetsUI && window.ElsPanetsUI.openDaily) window.ElsPanetsUI.openDaily(); }
  function drawStart() {
    if (viewIndex >= shownCount()) viewChar(0); // lo denegaron mientras lo mirabas
    const u = ui();
    const def = CHARACTERS[viewIndex], open = charUnlocked(viewIndex);
    const cst = def.custom ? customState() : null;
    if (!fontReady) return;
    title(u.titleY);
    // personaje que se mira, en grande y con su ropa. Con un gorro alto baja un poco (16/11/2026).
    const small = u.charY - u.titleY < 125 ? 0.86 : 1; // pantalla corta: sitio para la frase
    const look = open ? worn(def) : dressed(def), tall = look.hat && !OLD_HATS.includes(look.hat.type) ? 8 : 0;
    ctx.globalAlpha = open ? 1 : 0.35;
    if (def.premium) drawChar(look, player.x, player.y + 10, 0, player.flap, 1.24 * small);
    else drawChar(look, player.x, player.y + tall, 0, player.flap, 1.5 * small);
    ctx.globalAlpha = 1;
    pildora(def.premium ? def.story || "" : "¡Recupera la comida de la gran fiesta!", LW / 2, u.titleY + 47, 16.5, "#fff", 350);
    if (!open) drawLock(player.x, player.y - 6, 1.6);
    if (cuantos() > 1) { roundIcon(u.prev, chevLeft); roundIcon(u.next, chevRight); }
    // debajo, su nombre; si no es un famoso, es un botón para crear o cambiar el tuyo
    const etq = def.premium ? (open ? niceName(def.name) : "★ Premium · " + def.price) : def.custom && cst === "aprobado" ? niceName(def.name) + " · Cambiar" : customShown() ? "El gris · Cambiar el tuyo" : "Crea tu personaje";
    if (def.premium) pildora(etq, LW / 2, u.crea.y + 17, 17, open ? "#fff" : "#ffd23f", 200);
    else {
      const b = u.crea, fs = fitSize(etq, 17, b.w - 52);
      ctx.fillStyle = "rgba(0,0,0,0.22)"; roundRect(b.x, b.y + 4, b.w, b.h, 17); ctx.fill();
      ctx.fillStyle = "#fff8e6"; roundRect(b.x, b.y, b.w, b.h, 17); ctx.fill(); ctx.strokeStyle = "#3b2414"; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.font = fontOf(fs); const tw = ctx.measureText(etq).width;
      text(etq, LW / 2 + 11, b.y + 18, fs, "#3b2414");
      ctx.save(); ctx.translate(LW / 2 - tw / 2 - 5, b.y + 17); iconLapiz(); ctx.restore();
      const nv = newFriends(); if (nv) aviso(b.x + b.w - 6, b.y + 3, String(nv));
    }

    const nuevo = novato();
    const pulse = !calmOn ? 1 + Math.sin(worldT * 3) * 0.018 : 1;
    ctx.save();
    ctx.translate(LW / 2, u.play.y + u.play.h / 2); ctx.scale(pulse, pulse); ctx.translate(-LW / 2, -(u.play.y + u.play.h / 2));
    if (open) botonDoble(u.play, "JUGAR", nuevo ? "Toca aquí para empezar" : MUNDO ? "Vuelta al mundo · " + bonito(MUNDO.ROUTE[startPlace()].name) : "Vuelo sin fin", true, 32);
    else button(u.play, def.premium ? "CONSEGUIR" : "CREAR", true);
    ctx.restore();
    // quien abre el juego por primera vez solo ve lo importante: un botón y un dedo que lo señala
    if (nuevo) { mano(LW / 2 + 106, u.play.y + 60, 1, (worldT * 0.8) % 1); return; }

    // la historia, debajo de jugar (17/11/2026)
    const cap = WORLDS.findIndex((_, w) => !worldDone(w));
    botonDoble(u.hist, "HISTORIA", (cap < 0 ? "¡Completa!" : "Capítulo " + (cap + 1) + " · " + WORLDS[cap].name) + " · ★ " + totalStars() + "/" + WORLDS.length * LEVELS_PER_WORLD * 3, false, 24);
    if (!visto.intro) aviso(u.hist.x + u.hist.w - 8, u.hist.y + 4, "!");
    // cuatro botones grandes: personajes, tienda, misiones y carreras (17/11/2026)
    menuButton(u.mPers, "Personajes", () => drawCharIcon(selectedChar()), 0);
    menuButton(u.mShop, "Tienda", () => drawGift(0, 0, 1.25), shopNews() ? "!" : 0, hucha);
    const pend = window.ElsPanetsProgreso ? window.ElsPanetsProgreso.pending() : 0;
    menuButton(u.mMis, "Misiones", () => { ctx.scale(1.15, 1.15); iconMissions(); }, pend ? String(pend) : 0);
    menuButton(u.mRetos, "Carreras", iconRace, 0);
    // mejor puntuación
    const by = u.mPers.y + u.mPers.h + 36;
    ctx.fillStyle = "rgba(40,24,12,0.55)";
    roundRect(LW / 2 - 100, by - 18, 200, 36, 18); ctx.fill();
    ctx.save(); ctx.translate(LW / 2 - 78, by + 1); ctx.scale(0.8, 0.8); iconTrophy(); ctx.restore();
    text("Tu récord: " + best, LW / 2 + 12, by + 1, fitSize("Tu récord: " + best, 18, 146), "#fff");
    // el premio diario sale solo, una vez, al entrar
    if (giftReady()) {
      roundIcon(u.regalo, () => drawGift(0, 1, 0.62));
      if (dailyShown !== todayKey() && worldT > 1.2 && stateT > 0.6 && window.ElsPanetsUI && !window.ElsPanetsUI.isOpen()) { dailyShown = todayKey(); openGift(); }
    }
  }

  // sin partidas y sin haber aprendido a volar: es la primera vez que abre el juego
  const novato = () => best === 0 && store.get(TUTORIAL_KEY, null) === null;
  // un botón con una línea debajo que dice qué hace
  function botonDoble(b, label, sub, main, size) {
    button(b, "", main);
    const y = b.y + b.h / 2;
    text(label, LW / 2, y - 8, size, main ? "#fff" : "#2f3d55", main ? "#7c3a0a" : null, 6);
    text(sub, LW / 2, y + (main ? 19 : 15), fitSize(sub, main ? 16 : 15, b.w - 24), main ? "#5a2a06" : "#43536e");
  }
  // el globito rojo con un número
  function aviso(x, y, t) {
    ctx.fillStyle = "#d63a32"; ctx.beginPath(); ctx.arc(x, y, 10, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.stroke();
    text(t, x, y + 1, 14, "#fff");
  }
  function iconLapiz() {
    ctx.save(); ctx.rotate(0.7); ctx.strokeStyle = "#3b2414"; ctx.lineWidth = 1.6; ctx.lineJoin = "round";
    ctx.fillStyle = "#ffb21c"; ctx.fillRect(-3.4, -9, 6.8, 13); ctx.strokeRect(-3.4, -9, 6.8, 13);
    ctx.fillStyle = "#ff8fb1"; ctx.fillRect(-3.4, -12, 6.8, 3.4); ctx.strokeRect(-3.4, -12, 6.8, 3.4);
    ctx.fillStyle = "#f6dcb4"; ctx.beginPath(); ctx.moveTo(-3.4, 4); ctx.lineTo(3.4, 4); ctx.lineTo(0, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  // botón grande del inicio: tarjeta clara con su dibujo, su nombre y, si hace falta, un aviso
  // el aviso de la tienda: solo hasta que se entra (y otra vez cuando se vuelve a juntar para una caja)
  const SHOP_SEEN = "elsPanetsTiendaVista";
  let shopSeen = store.get(SHOP_SEEN, "") === "1";
  function seeShop(v) { if (shopSeen !== v) { shopSeen = v; store.set(SHOP_SEEN, v ? "1" : "0"); } }
  // cosas nuevas para tu personaje que aún no has visto (se borra al abrir Personajes)
  const FR_SEEN_KEY = "elsPanetsAmigosVistos";
  let frSeen = store.get(FR_SEEN_KEY, null) === null ? best : Number(store.get(FR_SEEN_KEY, 0)) || 0;
  if (store.get(FR_SEEN_KEY, null) === null) store.set(FR_SEEN_KEY, best);
  const newFriends = () => (best <= frSeen ? 0 : OBJETOS.filter((o) => o.pts > frSeen && o.pts <= best).length + SPECIES_KEYS.filter((k) => SPECIES[k].pts > frSeen && SPECIES[k].pts <= best).length);
  function seeFriends() { if (frSeen !== best) { frSeen = best; store.set(FR_SEEN_KEY, best); } }
  function shopNews() { if (hucha < BOX_COST) { seeShop(false); return false; } return !shopSeen && !boxComplete(); }
  function menuButton(b, label, icon, badge, coins) {
    ctx.fillStyle = "rgba(0,0,0,0.22)"; roundRect(b.x, b.y + 5, b.w, b.h, 18); ctx.fill();
    const g = ctx.createLinearGradient(0, b.y, 0, b.y + b.h);
    g.addColorStop(0, "#fffaf0"); g.addColorStop(1, "#f3e3c3");
    ctx.fillStyle = g; roundRect(b.x, b.y, b.w, b.h, 18); ctx.fill();
    ctx.strokeStyle = "#3b2414"; ctx.lineWidth = 3; ctx.stroke();
    ctx.save(); ctx.translate(b.x + b.w / 2 - (coins != null ? 16 : 0), b.y + 32); icon(); ctx.restore();
    text(label, b.x + b.w / 2, b.y + b.h - 13, fitSize(label, 15.5, b.w - 10), "#3b2414");
    if (coins != null) {
      ctx.fillStyle = "rgba(40,24,12,0.7)"; roundRect(b.x + b.w - 51, b.y + 6, 46, 20, 10); ctx.fill();
      text(String(coins), b.x + b.w - 28, b.y + 16.5, fitSize(String(coins), 14.5, 40), "#ffe7a3");
    }
    if (badge) aviso(b.x + b.w - 6, b.y + 4, badge);
  }
  // icono de retos: dos espadas cruzadas con «VS»
  function iconClose() {
    ctx.strokeStyle = OL; ctx.lineWidth = 3.4; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-5, -5); ctx.lineTo(5, 5); ctx.moveTo(5, -5); ctx.lineTo(-5, 5); ctx.stroke();
  }
  // bandera de cuadros, para las carreras
  function iconRace() {
    ctx.save(); ctx.rotate(-0.12);
    ctx.strokeStyle = OL; ctx.lineWidth = 3.4; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-16, -19); ctx.lineTo(-16, 21); ctx.stroke();
    const w = 8, h = 7;
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { ctx.fillStyle = (r + c) % 2 ? "#fff" : "#2a1c14"; ctx.fillRect(-14 + c * w, -19 + r * h, w + 0.4, h + 0.4); }
    ctx.lineWidth = 2; ctx.strokeRect(-14, -19, w * 4, h * 3);
    ctx.restore();
  }
  function iconVersus() {
    ctx.save();
    for (const sd of [-1, 1]) {
      ctx.save(); ctx.rotate(sd * 0.75);
      ctx.fillStyle = "#d9dde3"; ctx.strokeStyle = OL; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-3, -20); ctx.lineTo(0, -25); ctx.lineTo(3, -20); ctx.lineTo(3, 6); ctx.lineTo(-3, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#b45309"; ctx.fillRect(-8, 6, 16, 4); ctx.strokeRect(-8, 6, 16, 4); ctx.fillRect(-2, 10, 4, 9);
      ctx.restore();
    }
    ctx.restore();
    text("VS", 0, 3, 17, "#ffd23f", "#5a2a06", 5);
  }
  // el personaje elegido en pequeño, para el botón de personajes
  function drawCharIcon(def) {
    const look = dressed(def);
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = "#cfe9f6"; ctx.fillRect(-26, -26, 52, 52);
    if (def.kind === "dog") drawDog(-8, 8, 0, 1, 1, "", look);
    else if (look.kind === "critter") drawCritter(look, -7, 6, 0, 1, 1, "");
    else drawChar(look, -3, 22, 0, 1, 1.1, "");
    ctx.restore();
    ctx.strokeStyle = "#3b2414"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.stroke();
  }

  function chevron(dir) {
    ctx.strokeStyle = "#3b4a63"; ctx.lineWidth = 4; ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.beginPath(); ctx.moveTo(-3 * dir, -8); ctx.lineTo(5 * dir, 0); ctx.lineTo(-3 * dir, 8); ctx.stroke();
  }
  const chevLeft = () => chevron(-1), chevRight = () => chevron(1);

  // las flechas de «si tocas, sube» y «si no, cae»
  function flechaVuelo(x, y, arriba, a) {
    if (a < 0.03) return;
    ctx.save(); ctx.globalAlpha = Math.min(1, a); ctx.translate(x, y); ctx.scale(0.78, arriba ? 0.78 : -0.78); ctx.lineJoin = "round";
    ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(18, -3); ctx.lineTo(7, -3); ctx.lineTo(7, 20); ctx.lineTo(-7, 20); ctx.lineTo(-7, -3); ctx.lineTo(-18, -3); ctx.closePath();
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 7; ctx.stroke();
    ctx.strokeStyle = "#3b2414"; ctx.lineWidth = 2.5; ctx.fillStyle = arriba ? "#37c25b" : "#ff5a4a"; ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  // el dedo que toca y el personaje que da un saltito a la vez: así se entiende sin leer
  function dedoQueToca(grande) {
    const f = dedoF(), sube = f < 0.36 ? 1 - Math.abs(f - 0.18) / 0.18 : 0, baja = f > 0.4 && f < 0.86 ? 1 - Math.abs(f - 0.63) / 0.23 : 0;
    flechaVuelo(player.x + 46, player.y - 16, true, sube * 1.6);
    if (grande) flechaVuelo(player.x + 46, player.y + 2, false, baja * 1.6);
    mano(LW / 2 + 52, player.y - 6, grande ? 1.2 : 0.95, f);
  }
  function drawReady() {
    const nuevo = best < 15; // hasta que se le dé bien, con todas las letras
    const ry = Math.max(LH * 0.17, 104 + topPad);
    if (level) {
      // la historia: capítulo, nombre del nivel y qué hay que hacer
      const W = WORLDS[level.w], g = goalTexts(level);
      pildora("Capítulo " + (level.w + 1) + " · " + W.name, LW / 2, ry - 44, 16);
      text(W.niveles[level.n], LW / 2, ry, fitSize(W.niveles[level.n], 40, 370), "#ffd23f", "#3b2414", 10);
      const cy = LH * 0.6;
      card(LW / 2 - 158, cy, 316, 122);
      text("Consigue las tres estrellas", LW / 2, cy + 20, 15.5, "#764a20");
      g.forEach((t, i) => { drawStar(LW / 2 - 134, cy + 46 + i * 28, 10, levelDid(level.w, level.n, i + 1) ? "#ffd23f" : "#e6d8bd"); text(t, LW / 2 - 116, cy + 47 + i * 28, fitSize(t, 16, 264), "#3b2414", null, 0, "left"); });
      pildora("Toca para volar", LW / 2, ry + 40, 18);
      dedoQueToca(false);
      return;
    }
    text(nuevo ? "¡TOCA PARA VOLAR!" : "¡PREPÁRATE!", LW / 2, ry, nuevo ? 39 : 44, "#ffd23f", "#3b2414", 10);
    pildora(nuevo ? "Si no tocas, se cae" : "Toca para empezar", LW / 2, ry + 44, 19);
    dedoQueToca(nuevo);
    // lo que vale la comida, en una sola línea
    const sp = selectedChar().special, y = LH * 0.64, w = sp ? 292 : 150;
    ctx.fillStyle = "rgba(40,24,12,0.72)"; roundRect(LW / 2 - w / 2, y - 23, w, 46, 23); ctx.fill();
    const x1 = sp ? LW / 2 - 116 : LW / 2 - 40;
    drawFood(counterFood(), x1, y, 0, 0.82, false); text("+3", x1 + 46, y + 1, 24, "#fff");
    if (sp) {
      ctx.fillStyle = "rgba(255,255,255,0.3)"; ctx.fillRect(LW / 2 - 40, y - 14, 1.5, 28);
      drawFood(sp, LW / 2 - 10, y, 0, 0.72, false); text("+5", LW / 2 + 34, y + 1, 24, "#ffd23f"); text("cada " + specialEvery(selectedChar()), LW / 2 + 94, y + 1, 16.5, "#fff");
    }
  }

  function drawScoreHud() {
    const s = 1 + scorePop * 0.25;
    ctx.save();
    ctx.translate(LW / 2, 74);
    ctx.scale(s, s);
    text(String(score), 0, 0, 60, "#fff", "#2a1c14", 9);
    ctx.restore();
    // contador de empanadillas y reloj del día en el mismo cartel
    ctx.fillStyle = "rgba(40,24,12,0.5)";
    roundRect(LW / 2 - 74, 112, 148, 30, 15); ctx.fill();
    drawFood(counterFood(), LW / 2 - 52, 124, 0, 0.62);
    text("x " + eaten, LW / 2 - 18, 128, 19, "#fff");
    ctx.fillStyle = "rgba(255,255,255,0.35)"; ctx.fillRect(LW / 2 + 9, 118, 1.5, 18);
    text(clockText(hourFor(eaten)), LW / 2 + 42, 128, 19, "#ffe7a3");
    // racha de empanadillas seguidas, a la derecha del cartel
    if (combo >= 5) text("RACHA " + combo, LW / 2 + 116, 128, 16, "#ffe066", "#3b2414", 4);
    // 21/11/2026: cuánto falta para el siguiente lugar (cada 40 puntos)
    if (!level && state !== STATE.READY) {
      const k = legK();
      ctx.fillStyle = "rgba(40,24,12,0.4)"; roundRect(LW / 2 - 60, 146, 120, 5, 2.5); ctx.fill();
      ctx.fillStyle = "rgba(255,231,163,0.9)"; roundRect(LW / 2 - 60, 146, Math.max(5, 120 * k), 5, 2.5); ctx.fill();
    }
  }

  const MEDALS = [
    { min: 100, name: "DIAMANTE", c: ["#e0f7ff", "#7fd3f0", "#2a8bb5"] },
    { min: 50, name: "ORO", c: ["#fff3a8", "#f5c400", "#a87700"] },
    { min: 25, name: "PLATA", c: ["#ffffff", "#c9d1db", "#7b8796"] },
    { min: 10, name: "BRONCE", c: ["#ffd9b0", "#d98a46", "#8a4e1c"] },
  ];

  function drawMedal(x, y, m, appear) {
    const s = easeOut(appear);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    if (!m) {
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = "#cdbb9c"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, 36, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      text("Llega", 0, -8, 15.5, "#6b5228");
      text("a 10", 0, 11, 15.5, "#6b5228");
      ctx.restore();
      return;
    }
    // cintas
    ctx.fillStyle = "#1d4fa3";
    ctx.beginPath(); ctx.moveTo(-18, 20); ctx.lineTo(-26, 50); ctx.lineTo(-14, 44); ctx.lineTo(-6, 54); ctx.lineTo(0, 26); ctx.fill();
    ctx.fillStyle = "#d52b1e";
    ctx.beginPath(); ctx.moveTo(18, 20); ctx.lineTo(26, 50); ctx.lineTo(14, 44); ctx.lineTo(6, 54); ctx.lineTo(0, 26); ctx.fill();
    const g = ctx.createRadialGradient(-10, -12, 4, 0, 0, 38);
    g.addColorStop(0, m.c[0]); g.addColorStop(0.6, m.c[1]); g.addColorStop(1, m.c[2]);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, 36, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = m.c[2]; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 28, 0, Math.PI * 2); ctx.strokeStyle = "rgba(255,255,255,0.55)"; ctx.lineWidth = 2; ctx.stroke();
    // estrella
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 7 : 16, a = -Math.PI / 2 + (i * Math.PI) / 5;
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  // barra del nivel arriba: cuánto falta para la meta
  function drawLevelHud() {
    const L = level, x0 = LW / 2 - 90, y0 = 16, w = 180, f = clamp(L.passed / L.len, 0, 1);
    ctx.fillStyle = "rgba(40,24,12,0.55)"; roundRect(x0 - 6, y0 - 8, w + 12, 26, 13); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.25)"; roundRect(x0, y0, w, 10, 5); ctx.fill();
    ctx.fillStyle = "#ffd23f"; if (f > 0) { roundRect(x0, y0, Math.max(10, w * f), 10, 5); ctx.fill(); }
    text((L.w + 1) + "-" + (L.n + 1), x0 - 24, y0 + 6, 15.5, "#fff", "#3b2414", 4);
    text("Meta", x0 + w + 28, y0 + 6, 15.5, "#fff", "#3b2414", 4);
    if (L.boss && state === STATE.PLAY) drawGull(LW - 62, lerp(LH * 0.3, LH * 0.42, 0.5 + Math.sin(worldT * 0.9) * 0.5), 1, worldT || 0.01, true);
  }
  // la gaviota. t: el reloj de sus alas (0: posada, con las alas recogidas); carga: lleva la bandeja; dir: -1 mira a la izquierda
  function drawGull(x, y, s, t, carga, dir) {
    ctx.save(); ctx.translate(x, y); ctx.scale((dir || 1) * s, s);
    const posada = !t, fl = posada ? 0 : Math.sin(t * 9) * 0.5;
    ctx.strokeStyle = OL; ctx.lineWidth = 2; ctx.lineJoin = "round";
    if (posada) {
      ctx.strokeStyle = "#e08a1c"; ctx.lineWidth = 2.4; ctx.lineCap = "round";
      for (const px of [-2, 4]) { ctx.beginPath(); ctx.moveTo(px, 7); ctx.lineTo(px, 17); ctx.lineTo(px + 5, 17.5); ctx.stroke(); }
      ctx.lineCap = "butt"; ctx.strokeStyle = OL; ctx.lineWidth = 2;
    } else {
      ctx.fillStyle = "#cfd6de";
      ctx.beginPath(); ctx.moveTo(-4, -4); ctx.quadraticCurveTo(-14, -18 - fl * 14, -26, -12 - fl * 16); ctx.quadraticCurveTo(-16, -6, -4, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = "#dfe4ea"; ctx.beginPath(); ctx.moveTo(-10, -4); ctx.lineTo(-23, -3); ctx.lineTo(-20, 3); ctx.lineTo(-10, 5); ctx.closePath(); ctx.fill(); ctx.stroke(); // cola
    ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.ellipse(0, 0, 14, 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(10, -7, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#f5a623"; ctx.beginPath(); ctx.moveTo(15, -9.5); ctx.quadraticCurveTo(22, -9, 25, -4); ctx.lineTo(15, -4); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = OL; ctx.beginPath(); ctx.arc(12, -9, 1.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(12.5, -9.6, 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#cfd6de";
    if (posada) { ctx.beginPath(); ctx.moveTo(4, -4); ctx.quadraticCurveTo(-4, -8, -17, 0); ctx.quadraticCurveTo(-6, 7, 4, 3); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    else { ctx.beginPath(); ctx.moveTo(-2, -4); ctx.quadraticCurveTo(4, -20 + fl * 12, -8, -24 + fl * 14); ctx.quadraticCurveTo(-6, -10, -2, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    if (carga) { // la bandeja con comida colgando del pico
      ctx.strokeStyle = "#8a6038"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(20, -5); ctx.lineTo(16, 12); ctx.stroke();
      ctx.fillStyle = "#c9ced6"; ctx.strokeStyle = OL; ctx.lineWidth = 1.5; roundRect(4, 12, 26, 5, 2); ctx.fill(); ctx.stroke();
      drawEmpanada(12, 9, 0, 0.3, false); drawEmpanada(22, 9, 0, 0.3, false);
    }
    ctx.restore();
  }
  // fin de un nivel de la historia: estrellas, objetivos y premio
  function drawLevelOver() {
    const u = ui(), t = stateT, R = levelResult, L = R.L;
    const slide = (1 - easeOut(t / 0.45)) * (LH * 0.6);
    ctx.save(); ctx.translate(0, slide);
    text(R.win ? (L.boss ? "¡PLATO RECUPERADO!" : "¡NIVEL SUPERADO!") : R.hasta >= L.len / 2 ? "¡CASI LO TIENES!" : "¡OTRA VEZ!", LW / 2, u.overCard.y - 42, R.win && L.boss ? 28 : 34, "#ffd23f", "#5a2a06", 9);
    const c = u.overCard;
    card(c.x, c.y, c.w, c.h);
    text((L.n + 1) + ". " + WORLDS[L.w].niveles[L.n], LW / 2, c.y + 26, 17, "#764a20");
    for (let i = 0; i < 3; i++) {
      const on = i < R.stars, a = clamp((t - 0.4 - i * 0.25) / 0.25, 0, 1);
      ctx.save(); ctx.translate(LW / 2 + (i - 1) * 62, c.y + 70 - (i === 1 ? 8 : 0)); ctx.scale(0.6 + 0.4 * easeOut(on ? a : 1), 0.6 + 0.4 * easeOut(on ? a : 1));
      drawStar(0, 0, 24, on && a > 0 ? "#ffd23f" : "#d9cdb4");
      ctx.restore();
    }
    const ok = [R.win, R.foodOk, R.specOk];
    R.goals.forEach((g, i) => {
      const y = c.y + 124 + i * 28;
      text(ok[i] ? "✓" : "✗", c.x + 26, y, 18, ok[i] ? (R.win ? "#1f7d36" : "#78633e") : "#c0392b"); // sin llegar a la meta, conseguido pero apagado
      text(g, c.x + 44, y, fitSize(g, 16, c.w - 58), "#3b2414", null, 0, "left");
    });
    if (!R.win) { const m = "Llegaste a " + R.hasta + " de " + L.len + (R.foodOk || R.specOk ? ". ¡Acaba y te cuenta!" : ""); text(m, LW / 2, c.y + c.h - 16, fitSize(m, 16, c.w - 30), "#8a4a00"); }
    if (R.reward) text("+" + R.reward + " panets en tu hucha", LW / 2, c.y + c.h - 16, 16, "#b45309");
    const nx = R.win ? nextLevelOf(L) : null;
    const ready = worldT >= pressLockUntil;
    ctx.globalAlpha = ready ? 1 : 0.6;
    button(u.again, nx ? "SIGUIENTE" : "REPETIR", true);
    button(u.home, "MAPA", false);
    ctx.globalAlpha = 1;
    ctx.restore();
  }
  function drawStar(x, y, r, color) {
    ctx.fillStyle = color; ctx.strokeStyle = "#7a5600"; ctx.lineWidth = 2.5; ctx.lineJoin = "round";
    ctx.beginPath();
    for (let i = 0; i < 10; i++) { const rr = i % 2 ? r * 0.45 : r, a = -Math.PI / 2 + (i * Math.PI) / 5; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  function drawOver() {
    if (raceOn()) { text("¡META!", LW / 2, LH * 0.3, 64, "#ffd23f", "#5a2a06", 12); return; }
    if (levelResult) { drawLevelOver(); return; }
    const u = ui(), t = stateT;
    const slide = (1 - easeOut(t / 0.45)) * (LH * 0.6);
    ctx.save();
    ctx.translate(0, slide);
    text("¡FIN DE LA PARTIDA!", LW / 2, u.overCard.y - 42, 36, "#ffd23f", "#5a2a06", 9);
    const c = u.overCard;
    card(c.x, c.y, c.w, c.h);
    const m = MEDALS.find((md) => score >= md.min);
    text("Medalla", c.x + 70, c.y + 30, 16.5, "#764a20");
    drawMedal(c.x + 70, c.y + 96, m, clamp((t - 0.5) / 0.35, 0, 1));
    if (m) text(niceName(m.name), c.x + 70, c.y + 164, 17, "#764a20");
    if (m && t > 0.5 && !medalPlayed) { medalPlayed = true; snd.medal(); }

    const shown = Math.round(score * clamp((t - 0.3) / 0.6, 0, 1));
    text("Puntos", c.x + 228, c.y + 30, 16.5, "#764a20");
    text(String(shown), c.x + 228, c.y + 66, 44, "#3b2414");
    text("Tu récord", c.x + 228, c.y + 108, 16.5, "#764a20");
    text(String(best), c.x + 228, c.y + 140, 32, "#3b2414");
    if (newBest && t > 0.9) {
      ctx.save();
      ctx.translate(c.x + 290, c.y + 104);
      ctx.rotate(0.25);
      ctx.fillStyle = "#d63a32";
      roundRect(-30, -12, 60, 24, 8); ctx.fill();
      text("¡NUEVO!", 0, 1, 14, "#fff");
      ctx.restore();
    }
    // empanadillas comidas
    ctx.fillStyle = "#f3e6cf";
    roundRect(c.x + 20, c.y + 186, c.w - 40, 38, 14); ctx.fill();
    drawFood(counterFood(), c.x + 52, c.y + 202, 0, 0.75);
    const gana = runEarned + runFly, food = "+" + gana + (gana === 1 ? " panet" : " panets") + "  ·  Tienes " + hucha;
    text(food, c.x + 78, c.y + 206, fitSize(food, 18.5, 212), "#3b2414", null, 0, "left");

    const ready = worldT >= pressLockUntil;
    ctx.globalAlpha = ready ? 1 : 0.6;
    button(u.again, "OTRA VEZ", true);
    button(u.home, "INICIO", false);
    if (runMode !== "turnos") button(u.share, "RETAR A UN AMIGO", false, 18);
    ctx.globalAlpha = 1;
    // «¡casi!» y el ranking de los amigos
    let my = u.again.y + (runMode !== "turnos" ? 146 : 90);
    ctx.globalAlpha = clamp((t - 1) / 0.4, 0, 1);
    for (const m of overMsgs) {
      const fs = fitSize(m.txt, 16.5, LW - (m.face ? 90 : 46));
      ctx.font = fontOf(fs);
      const w = Math.min(LW - 16, ctx.measureText(m.txt).width + (m.face ? 74 : 30)), hh = m.bar != null ? 42 : m.face ? 44 : 28;
      if (my + hh - 14 > LH - 8) break; // lo que no cabe en una pantalla corta, no se pinta a medias
      ctx.fillStyle = "rgba(40,24,12,0.6)";
      roundRect(LW / 2 - w / 2, my - 14, w, hh, 14); ctx.fill();
      if (m.face) { ctx.save(); ctx.translate(LW / 2 - w / 2 + 24, my + 8); ctx.scale(0.68, 0.68); drawCharIcon(m.face); ctx.restore(); }
      text(m.txt, LW / 2 + (m.face ? 20 : 0), my + (m.face ? 9 : 1), fs, m.color || "#fff");
      // 21/11/2026: cuánto falta, en una barra (tu récord hacia la meta)
      if (m.bar != null) {
        const bw = Math.min(w - 40, 240), bx = LW / 2 - bw / 2;
        ctx.fillStyle = "rgba(255,255,255,0.25)"; roundRect(bx, my + 13, bw, 7, 3.5); ctx.fill();
        ctx.fillStyle = "#ffd23f"; roundRect(bx, my + 13, Math.max(7, bw * m.bar), 7, 3.5); ctx.fill();
      }
      my += hh + 6;
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  function drawPause() {
    const u = ui();
    ctx.fillStyle = "rgba(10,14,30,0.55)";
    ctx.fillRect(0, 0, LW, LH);
    text("PAUSA", LW / 2, LH * 0.4 - 10, 56, "#fff", "#2a1c14", 10);
    button(u.resume, "SEGUIR", true);
    button(u.pauseHome, "INICIO", false, 20);
    roundIcon(u.gear, iconGear);
  }
  // 21/11/2026: sombra en el suelo, más pequeña y clara cuanto más alto vuela
  // sombra de cada pilar sobre el césped y la acera, hacia la derecha
  function drawPillarShadows(pal) {
    if (!cols.length) return;
    const y = groundTop();
    ctx.fillStyle = "rgba(30,20,10," + (0.22 * (1 - pal.night * 0.6)).toFixed(3) + ")";
    ctx.beginPath();
    for (const c of cols) { ctx.moveTo(c.x - 4, y + 1); ctx.lineTo(c.x + COL_W + 4, y + 1); ctx.lineTo(c.x + COL_W + 22, y + 26); ctx.lineTo(c.x + 16, y + 26); ctx.closePath(); }
    ctx.fill();
  }
  // al amanecer y al atardecer, un velo cálido sobre las casas y el suelo (sube y baja con la hora)
  function drawGoldenHour(pal) {
    const w = Math.max(0, 1 - Math.abs(pal.hour - 19) / 1.6, 1 - Math.abs(pal.hour - 6.8) / 1.1);
    if (w <= 0.02 || lowQ) return;
    const y = groundTop() - 210, g = ctx.createLinearGradient(0, y, 0, LH);
    g.addColorStop(0, "rgba(255,140,70,0)"); g.addColorStop(0.45, "rgba(255,132,66," + 0.13 * w + ")"); g.addColorStop(1, "rgba(200,80,70," + 0.13 * w + ")");
    ctx.fillStyle = g; ctx.fillRect(0, y, LW, LH - y);
  }
  // farolas cada dos columnas, detrás de los pilares; se encienden poco a poco y su luz está quieta
  function drawLamps(pal) {
    const gt = groundTop(), n = pal.night, a = clamp((n - 0.25) / 0.35, 0, 1), e = worldOn() ? MUNDO.groundEdge(scroll) : null;
    for (let x = 118 - (scroll % 472); x < LW + 30; x += 472) {
      if (x < -50) continue;
      const G = groundOf(e != null && x < e ? placeFrom : placeTo);
      if (G.t === 1 || G === PLACES[1] || G === PLACES[2]) continue; // ni en la playa ni en la montaña
      if (a > 0) {
        const g = ctx.createRadialGradient(x + 13, gt - 62, 2, x + 13, gt - 62, 40);
        g.addColorStop(0, "rgba(255,214,130," + 0.5 * a + ")"); g.addColorStop(1, "rgba(255,214,130,0)");
        ctx.fillStyle = g; ctx.fillRect(x - 27, gt - 102, 80, 80);
      }
      const hierro = nightTint("#3f4650", n);
      ctx.strokeStyle = hierro; ctx.lineWidth = 2.6; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(x, gt + 1); ctx.lineTo(x, gt - 62); ctx.quadraticCurveTo(x, gt - 71, x + 12, gt - 70); ctx.stroke(); ctx.lineCap = "butt";
      ctx.fillStyle = hierro; ctx.fillRect(x - 3, gt - 4, 6, 5);
      ctx.fillStyle = rgb(lerpArr([232, 236, 238], [255, 226, 150], a)); ctx.beginPath(); ctx.ellipse(x + 13, gt - 66, 5, 4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = nightTint("#3b2414", n); ctx.lineWidth = 1.2; ctx.stroke();
    }
  }
  function drawPlayerShadow() {
    const gt = groundTop(), h = clamp((gt - player.y) / (gt * 0.8), 0, 1);
    ctx.fillStyle = "rgba(30,20,10," + (0.2 * (1 - h * 0.7)).toFixed(3) + ")";
    ctx.beginPath();
    ctx.ellipse(player.x, gt + 6, 20 * (1 - h * 0.45) * miniK, 4.5 * (1 - h * 0.3), 0, 0, Math.PI * 2);
    ctx.fill();
  }
  function drawSeguir() {
    const u = ui(), left = clamp(1 - stateT / SEGUIR_SECS, 0, 1);
    ctx.fillStyle = "rgba(10,14,30,0.5)";
    ctx.fillRect(0, 0, LW, LH);
    text("¿SEGUIR?", LW / 2, LH * 0.27, 54, "#ffd23f", "#5a2a06", 10);
    text("Una vez por partida", LW / 2, LH * 0.27 + 46, 19, "#fff", "#2a1c14", 5);
    ctx.globalAlpha = stateT > 0.9 ? 1 : 0.55;
    button(u.segYes, "", true);
    // «SEGUIR» a la izquierda y el precio a la derecha, sin pisarse
    const b = u.segYes;
    text("SEGUIR", b.x + b.w / 2 - 30, b.y + b.h / 2 + 2, 30, "#fff", "#7c3a0a", 6);
    drawFood(counterFood(), b.x + b.w - 62, b.y + b.h / 2, 0, 0.62);
    text(String(SEGUIR_COST), b.x + b.w - 30, b.y + b.h / 2 + 2, 22, "#3b2414");
    // tiempo que queda: una barra que se vacía despacio
    ctx.fillStyle = "rgba(255,255,255,0.3)";
    roundRect(b.x + 10, b.y + b.h + 10, b.w - 20, 8, 4); ctx.fill();
    ctx.fillStyle = "#ffd23f";
    roundRect(b.x + 10, b.y + b.h + 10, Math.max(8, (b.w - 20) * left), 8, 4); ctx.fill();
    button(u.segNo, "NO, GRACIAS", false, 18);
    ctx.globalAlpha = 1;
    text("Tienes " + (eaten - START_EATEN) + (eaten - START_EATEN === 1 ? " bocado" : " bocados") + " de esta partida", LW / 2, u.segNo.y + u.segNo.h + 30, 16, "#fff", "#2a1c14", 4);
  }
  // cuenta «3, 2, 1» al volver de la pausa: cada número entra y se va con un fundido
  function drawCount() {
    const i = Math.min(2, Math.floor(stateT / COUNT_STEP)), f = (stateT - i * COUNT_STEP) / COUNT_STEP;
    ctx.fillStyle = "rgba(10,14,30,0.3)";
    ctx.fillRect(0, 0, LW, LH);
    ctx.save();
    ctx.globalAlpha = Math.min(clamp(f / 0.2, 0, 1), clamp((1 - f) / 0.3, 0, 1));
    ctx.translate(LW / 2, LH * 0.4);
    const s = 1.08 - 0.08 * easeOut(f);
    ctx.scale(s, s);
    text(String(3 - i), 0, 0, 96, "#fff", "#2a1c14", 12);
    ctx.restore();
    text("Prepárate…", LW / 2, LH * 0.4 + 74, 22, "#fff", "#2a1c14", 5);
  }

  // ---------- Bucle de dibujo ----------
  function render() {
    const inRun = state === STATE.PLAY || state === STATE.DYING || state === STATE.OVER || state === STATE.NAME || state === STATE.PAUSE || state === STATE.COUNT || escena || state === STATE.SEGUIR;
    const pal = palette(inRun ? skyHour : START_SKY);
    prepareWipe(pal);
    drawSky(pal);
    if (!lowQ) drawClouds(pal);
    drawScenery(pal);
    if (worldOn()) drawWeather(pal); else if (xmas) drawXmasSnow(pal);
    if (!lowQ && !calmOn) drawLamps(pal);
    for (let i = 0; i < cols.length; i++) drawColumn(cols[i], pal.night);
    for (let i = 0; i < cols.length; i++) {
      const c = cols[i];
      if (!c.food || c.eaten) continue;
      const fp = foodPos(c);
      if (isPower(c.kind)) drawPower(c.kind.slice(2), fp.x, fp.y, 1, true);
      else drawFood(c.kind, fp.x, fp.y, c.bob, 1, true, c.girl);
    }
    for (let i = 0; i < bites.length; i++) {
      const b = bites[i], bp = bitePos(b);
      drawFood(b.kind, bp.x, bp.y + Math.sin(worldT * 3 + b.ph) * 3, 0, 0.62, true);
    }
    drawGround(pal);
    drawPillarShadows(pal);
    if (state !== STATE.START && !escena) drawPlayerShadow();
    drawGoldenHour(pal);

    for (const pt of particles) {
      ctx.globalAlpha = clamp(pt.life / 0.5, 0, 1);
      if (pt.aro) {
        const k = clamp(1 - pt.life / pt.max, 0, 1);
        ctx.globalAlpha = (1 - k) * 0.5; ctx.strokeStyle = pt.color; ctx.lineWidth = 5 * (1 - k) + 1;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r + 24 * (1 - (1 - k) * (1 - k)), 0, Math.PI * 2); ctx.stroke();
        continue;
      }
      ctx.fillStyle = pt.color; ctx.beginPath();
      if (pt.w) { // miga: un trocito de cuatro lados con su contorno
        const c = Math.cos(pt.a) * pt.r, s = Math.sin(pt.a) * pt.r;
        ctx.moveTo(pt.x - c, pt.y - s); ctx.lineTo(pt.x + s * 0.8, pt.y - c * 0.8); ctx.lineTo(pt.x + c, pt.y + s); ctx.lineTo(pt.x - s * 0.8, pt.y + c * 0.8); ctx.closePath();
        ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 0.9; ctx.stroke();
      } else { ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill(); }
    }
    ctx.globalAlpha = 1;

    drawTrail();
    drawGhost();
    if (state !== STATE.START && !escena) {
      const dead = state === STATE.DYING || state === STATE.OVER || state === STATE.NAME || state === STATE.SEGUIR;
      // con el mini se encoge alrededor del centro del cuerpo
      const k = miniK, cy = player.y - 5 - brinco;
      if (girlfriend && selectedChar().special === "novia") {
        drawHuman(girlfriend, player.x - 33 * k, cy + (7 + Math.sin(worldT * 2.2) * 1.5) * k, player.rot, player.flap + 0.6, PLAYER_SCALE * 0.92 * k, dead ? "dead" : "");
      }
      drawChar(worn(selectedChar()), player.x, cy + 5 * k, player.rot, player.flap, PLAYER_SCALE * k, dead ? "dead" : "");
      if (!dead && (shield || shieldSafe > 0)) drawShieldBubble(player.x + 1, cy, 30 * k, shield ? 1 : shieldSafe / 1.3);
    }
    if (photoPending) takePhoto();
    for (const f of floaters) {
      ctx.globalAlpha = clamp(1 - f.t / 0.9, 0, 1);
      text(f.txt, f.x, f.y - f.t * 40, f.size || 26, f.color || "#ffd23f", "#5a2a06", 6);
    }
    ctx.globalAlpha = 1;

    if (state === STATE.START) drawStart();
    else if (state === STATE.READY) { if (raceOn()) drawRaceReady(); else drawReady(); }
    else if (state === STATE.TUTO) tutorial.pinta();
    else if (state === STATE.CUENTO) cuento.pinta();
    else if (state === STATE.PLAY || state === STATE.DYING) { if (raceOn()) lowered(drawRaceHud); else { lowered(drawScoreHud); lowered(drawPowerHud); } lowered(drawPlaceBanner); if (level) lowered(drawLevelHud); ayudaDedo(); }
    else if (state === STATE.OVER) drawOver();
    else if (state === STATE.PAUSE) { lowered(drawScoreHud); drawPause(); }
    else if (state === STATE.COUNT) { lowered(drawScoreHud); lowered(drawPowerHud); drawCount(); }
    else if (state === STATE.SEGUIR) { lowered(drawScoreHud); drawSeguir(); }

    drawPhoto();
    // «Reducir destellos» (de serie): un velo claro y suave en lugar del destello blanco
    if (flashT > 0) {
      ctx.fillStyle = softFlash ? `rgba(255,255,255,${(flashT * flashT * 0.14).toFixed(3)})` : `rgba(255,255,255,${flashT * 0.45})`;
      ctx.fillRect(0, 0, LW, LH);
    }
    if (camFlash > 0) {
      const a = Math.min(1, camFlash);
      ctx.fillStyle = softFlash ? `rgba(255,255,255,${(a * a * 0.2).toFixed(3)})` : `rgba(255,255,255,${a})`;
      ctx.fillRect(0, 0, LW, LH);
    }
    const u = ui();
    if (state === STATE.PLAY) { if (raceOn()) roundIcon(Object.assign({}, u.pause, { r: 15 }), iconClose); else drawPauseButton(u.pause); }
    const nv = state === STATE.START && novato();
    if (state === STATE.START && fontReady) {
      roundIcon(u.gear, iconGear); roundIcon(u.cuenta, iconCuenta);
      pie(u.gear, "Ajustes"); pie(u.cuenta, "Cuenta");
      if (MUNDO && !nv) {
        pie(u.pass, "Pasaporte");
        roundIcon(u.pass, iconPassport);
        if (pass.nuevos) { // sellos nuevos que aún no has mirado
          ctx.fillStyle = "#d63a32"; ctx.beginPath(); ctx.arc(u.pass.x + 16, u.pass.y - 15, 9, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.stroke();
          text(String(pass.nuevos), u.pass.x + 16, u.pass.y - 14, 13, "#fff");
        }
      }
    }
    if ((state === STATE.START && fontReady && !nv) || (state === STATE.OVER && !raceOn())) {
      roundIcon(u.rank, iconTrophy); pie(u.rank, "Ranking");
      const sem = window.ElsPanetsSemana ? window.ElsPanetsSemana.aviso() : 0; // premio de la semana o alguien que quiere competir
      if (sem) {
        ctx.fillStyle = "#d63a32"; ctx.beginPath(); ctx.arc(u.rank.x + 16, u.rank.y - 15, 9, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.stroke();
        text(String(sem), u.rank.x + 16, u.rank.y - 14, 13, "#fff");
      }
      // misiones y logros, con un aviso rojo si hay algo que cobrar
      const pend = state === STATE.OVER && window.ElsPanetsProgreso ? window.ElsPanetsProgreso.pending() : 0;
      if (state === STATE.OVER) { roundIcon(u.misiones, iconMissions); pie(u.misiones, "Misiones"); }
      if (pend) {
        ctx.fillStyle = "#d63a32"; ctx.beginPath(); ctx.arc(u.misiones.x + 16, u.misiones.y - 15, 9, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.stroke();
        text(String(pend), u.misiones.x + 16, u.misiones.y - 14, 13, "#fff");
      }
    }
  }
  // el nombre de un icono, debajo
  function pie(b, t) { text(t, b.x, b.y + b.r + 10, 12.5, "#fff", "#3b2414", 4); }
  // icono de misiones: hoja con dos casillas marcadas
  function iconMissions() {
    ctx.fillStyle = "#fffaf0"; ctx.strokeStyle = OL; ctx.lineWidth = 2;
    roundRect(-9, -11, 18, 22, 3); ctx.fill(); ctx.stroke();
    ctx.lineWidth = 2; ctx.lineCap = "round";
    for (const y of [-5, 1, 7]) {
      ctx.strokeStyle = "#cdbb9c"; ctx.beginPath(); ctx.moveTo(-1, y); ctx.lineTo(6, y); ctx.stroke();
    }
    ctx.strokeStyle = "#2fa64a"; ctx.lineWidth = 2.2;
    for (const y of [-5, 1]) { ctx.beginPath(); ctx.moveTo(-7, y); ctx.lineTo(-5.2, y + 1.8); ctx.lineTo(-2.6, y - 2); ctx.stroke(); }
    ctx.strokeStyle = "#cdbb9c"; ctx.lineWidth = 1.5; ctx.strokeRect(-7, 5, 4, 4);
  }

  // ---------- Dibujo de los poderes ----------
  // empanadilla dorada: la normal teñida de oro (se pinta una vez y se guarda) y un halo quieto
  let goldCv = null;
  function drawGolden(x, y, rot, size) {
    if (!goldCv) {
      goldCv = document.createElement("canvas"); goldCv.width = goldCv.height = 96;
      const keep = ctx; ctx = goldCv.getContext("2d");
      try {
        ctx.scale(2, 2); drawEmpanada(24, 24, 0, 1, false);
        ctx.globalCompositeOperation = "source-atop";
        const g = ctx.createLinearGradient(0, 4, 0, 44);
        g.addColorStop(0, "rgba(255,240,150,0.75)"); g.addColorStop(0.5, "rgba(245,196,0,0.6)"); g.addColorStop(1, "rgba(184,120,0,0.65)");
        ctx.fillStyle = g; ctx.fillRect(0, 0, 48, 48);
      } finally { ctx = keep; }
    }
    ctx.save();
    ctx.translate(x, y);
    const h = ctx.createRadialGradient(0, 0, 6, 0, 0, 30 * size);
    h.addColorStop(0, "rgba(255,225,90,0.55)"); h.addColorStop(1, "rgba(255,225,90,0)");
    ctx.fillStyle = h; ctx.beginPath(); ctx.arc(0, 0, 30 * size, 0, Math.PI * 2); ctx.fill();
    ctx.rotate(rot || 0);
    ctx.drawImage(goldCv, -26 * size, -26 * size, 52 * size, 52 * size);
    ctx.restore();
  }

  function drawPower(k, x, y, s, glow) {
    const P = POWERS[k];
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    if (glow) {
      const h = ctx.createRadialGradient(0, 0, 8, 0, 0, 30);
      h.addColorStop(0, `rgba(${P.halo},0.6)`); h.addColorStop(1, `rgba(${P.halo},0)`);
      ctx.fillStyle = h;
      ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2); ctx.fill();
    }
    const base = { iman: "#fff3e6", escudo: "#e3f6ff", doble: "#ffd23f", mini: "#d6f5da", paraguas: "#efe3ff", lenta: "#e3f0ff", corazon: "#ffe3ea", lluvia: "#fff1d6" }[k];
    const g = ctx.createRadialGradient(-5, -6, 2, 0, 0, 17);
    g.addColorStop(0, "#ffffff"); g.addColorStop(0.5, base); g.addColorStop(1, darken(base, 0.18));
    ctx.fillStyle = g; ctx.strokeStyle = OL; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.lineCap = "butt";
    if (k === "iman") {
      // imán en U rojo con las puntas plateadas
      ctx.strokeStyle = OL; ctx.lineWidth = 9;
      ctx.beginPath(); ctx.moveTo(-6, -9); ctx.lineTo(-6, 0); ctx.arc(0, 0, 6, Math.PI, 0, true); ctx.lineTo(6, -9); ctx.stroke();
      ctx.strokeStyle = "#e63946"; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(-6, -4); ctx.lineTo(-6, 0); ctx.arc(0, 0, 6, Math.PI, 0, true); ctx.lineTo(6, -4); ctx.stroke();
      ctx.strokeStyle = "#e3e7ec";
      ctx.beginPath(); ctx.moveTo(-6, -8.5); ctx.lineTo(-6, -4); ctx.moveTo(6, -8.5); ctx.lineTo(6, -4); ctx.stroke();
    } else if (k === "escudo") {
      ctx.fillStyle = "#2a8bb5"; ctx.strokeStyle = OL; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -10); ctx.lineTo(8.5, -7); ctx.quadraticCurveTo(9, 5, 0, 11); ctx.quadraticCurveTo(-9, 5, -8.5, -7);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,0.75)";
      ctx.beginPath(); ctx.moveTo(0, -7); ctx.lineTo(5.5, -5); ctx.quadraticCurveTo(5.5, 3, 0, 7); ctx.closePath(); ctx.fill();
    } else if (k === "doble") {
      text("x2", 0, 1, 15, "#fff", "#8a5a06", 4);
    } else if (k === "paraguas") {
      ctx.fillStyle = "#9b5de5"; ctx.strokeStyle = OL; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-10, 0); ctx.quadraticCurveTo(-10, -11, 0, -11); ctx.quadraticCurveTo(10, -11, 10, 0);
      ctx.quadraticCurveTo(7, -3, 3.3, 0); ctx.quadraticCurveTo(0, -3, -3.3, 0); ctx.quadraticCurveTo(-7, -3, -10, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.lineCap = "round"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, -1); ctx.lineTo(0, 8); ctx.quadraticCurveTo(0, 11, -3, 10); ctx.stroke();
    } else if (k === "lenta") {
      ctx.fillStyle = "#ffffff"; ctx.strokeStyle = "#2a6fb5"; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(0, 1, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = OL; ctx.lineWidth = 2; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(0, 1); ctx.lineTo(0, -5); ctx.moveTo(0, 1); ctx.lineTo(4, 3); ctx.stroke();
      ctx.fillStyle = "#2a6fb5"; ctx.fillRect(-2.5, -11, 5, 3);
    } else if (k === "corazon") {
      drawHeart(0, 1, 7.5, "#ff4d6d");
    } else if (k === "lluvia") {
      for (const [ex, ey] of [[-6, -4], [6, -4], [0, 5]]) drawEmpanada(ex, ey, 0, 0.3, false);
    } else {
      // mini: cuatro flechas hacia el centro
      ctx.fillStyle = "#2fa64a"; ctx.strokeStyle = OL; ctx.lineWidth = 1.5;
      for (let i = 0; i < 4; i++) {
        ctx.save(); ctx.rotate(Math.PI / 4 + i * Math.PI / 2);
        ctx.beginPath(); ctx.moveTo(0, -3); ctx.lineTo(4, -9); ctx.lineTo(-4, -9); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = "#2fa64a";
      ctx.beginPath(); ctx.arc(0, 0, 2.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  // burbuja del escudo: quieta y suave (sin parpadeo); al romperse se desvanece
  function drawShieldBubble(x, y, r, a) {
    ctx.save();
    const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r);
    g.addColorStop(0, `rgba(255,255,255,${0.35 * a})`);
    g.addColorStop(0.7, `rgba(130,210,255,${0.12 * a})`);
    g.addColorStop(1, `rgba(90,190,250,${0.4 * a})`);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = `rgba(200,240,255,${0.85 * a})`; ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  // poderes activos debajo del contador, con un anillo que se vacía
  const HUD_POWERS = ["escudo", "corazon", "iman", "doble", "mini", "paraguas", "lenta", "lluvia"];
  const hudOn = (k) => (k === "escudo" ? shield : k === "corazon" ? lives > 0 : powerOn(k));
  function drawPowerHud() {
    let n = 0, i = 0;
    for (const k of HUD_POWERS) if (hudOn(k)) n++;
    if (!n) return;
    for (const k of HUD_POWERS) {
      if (!hudOn(k)) continue;
      const f = k === "escudo" || k === "corazon" ? 1 : powerT[k] / powerTime(k);
      const x = LW / 2 + (i++ - (n - 1) / 2) * 40, y = 176;
      ctx.fillStyle = "rgba(40,24,12,0.45)";
      ctx.beginPath(); ctx.arc(x, y, 17, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.lineCap = "round";
      ctx.beginPath(); ctx.arc(x, y, 17, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * f); ctx.stroke();
      drawPower(k, x, y, 0.8, false);
      if (k === "corazon" && lives > 1) text("x" + lives, x + 15, y + 14, 13, "#fff", "#3b2414", 3);
    }
  }

  // cartel del lugar nuevo: aparece y se va despacio
  function drawPlaceBanner() {
    if (placeBanner <= 0) return;
    const t = 3.2 - placeBanner;
    const a = Math.min(clamp(t / 0.4, 0, 1), clamp(placeBanner / 0.6, 0, 1));
    ctx.save();
    ctx.globalAlpha = a;
    // 29/11/2026: etiqueta pequeña de una línea bajo el marcador (antes un cartel grande en medio)
    const busy = raceOn() || HUD_POWERS.some(hudOn); // si hay poderes o rival, debajo de ellos
    const y = (busy ? 214 : 170) + (1 - easeOut(t / 0.4)) * 5;
    const P = placeDef(placeTo), sea = worldOn() && P.sea && placeFrom !== placeTo;
    // 05/12/2026: si es la primera vez que llegas, el pasaporte se lleva el sello (en dorado)
    const s = stampBanner ? "¡Sello nuevo! · " + P.name + " · +" + STAMP_PANETS : (sea ? "Rumbo a " : "") + P.name + (P.city ? " · " + P.city : "");
    const fs = fitSize(s, 15, 340);
    ctx.font = fontOf(fs);
    const w = ctx.measureText(s).width + 22;
    ctx.fillStyle = "rgba(40,24,12,0.75)";
    roundRect(LW / 2 - w / 2, y - 11, w, 22, 11); ctx.fill();
    text(s, LW / 2, y + 1, fs, stampBanner ? "#ffd23f" : "#fff");
    ctx.restore();
  }

  // ---------- Pasaporte: el sello de cada país y el icono del inicio (05/12/2026) ----------
  const INKS = ["#c0392b", "#1f5fae", "#2f8a3e", "#7b3fa0", "#b8641c"];
  // pinta el sello del país i en un lienzo (has: si ya lo tienes)
  function drawStampTo(cv, i, has) {
    const keep = ctx, k = cv.getContext("2d"), r = MUNDO && MUNDO.ROUTE[i];
    if (!r) return;
    k.setTransform(1, 0, 0, 1, 0, 0); k.clearRect(0, 0, cv.width, cv.height);
    ctx = k;
    try {
      const z = cv.width / 120; ctx.scale(z, z); ctx.translate(60, 60);
      if (!has) {
        ctx.setLineDash([6, 5]); ctx.strokeStyle = "#c9b89a"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(0, 0, 50, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
        text("?", 0, 4, 44, "#c9b89a");
        return;
      }
      const ink = INKS[i % INKS.length];
      ctx.rotate(((i * 37) % 9 - 4) * 0.04); // cada sello, un poco torcido (siempre igual)
      ctx.fillStyle = "rgba(255,255,255,0.6)"; ctx.beginPath(); ctx.arc(0, 0, 54, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = ink; ctx.lineWidth = 4.5; ctx.stroke();
      ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(0, 0, 47, 0, Math.PI * 2); ctx.stroke();
      ctx.save(); ctx.translate(-22, -40); ctx.scale(44 / (COL_W - 2), 1); drawFlagBand(0, 0, COL_W - 2, FLAG_H, r.id); ctx.restore();
      ctx.strokeStyle = ink; ctx.lineWidth = 1.2; ctx.strokeRect(-22, -40, 44, FLAG_H);
      if (COMIDAS) COMIDAS.draw(ctx, i, 0, -9, 0, 1.0, false);
      ctx.fillStyle = ink; roundRect(-46, 10, 92, 19, 6); ctx.fill();
      const nm = r.name.toUpperCase();
      ctx.font = fontOf(14);
      text(nm, 0, 20.5, Math.min(14, (14 * 84) / Math.max(1, ctx.measureText(nm).width)), "#fff");
      const d = String(pass.s[r.id] || "").split("-");
      if (d.length === 3) text(d[2] + "·" + d[1] + "·" + d[0].slice(2), 0, 37, 11, ink);
    } finally { ctx = keep; }
  }
  // el pasaporte cerrado: tapas granates con el globo dorado
  function iconPassport() {
    ctx.fillStyle = "#7a1f2b"; ctx.strokeStyle = "#3b2414"; ctx.lineWidth = 1.6;
    roundRect(-8.5, -11, 17, 22, 2.5); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "#ffd23f"; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.arc(0, -1.5, 4.8, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, -1.5, 2, 4.8, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-4.8, -1.5); ctx.lineTo(4.8, -1.5); ctx.stroke();
    ctx.fillStyle = "#ffd23f"; ctx.fillRect(-4, 6, 8, 1.4);
  }

  // Copia un cuadrado de la pantalla alrededor del personaje (lo que tiene delante)
  function takePhoto() {
    photoPending = false;
    const k = canvas.width / LW, side = 260;
    const sx = clamp(player.x - 70, 0, LW - side), sy = clamp(player.y - side / 2, 0, LH - side);
    const pc = photoCv.getContext("2d");
    pc.drawImage(canvas, sx * k, sy * k, side * k, side * k, 0, 0, photoCv.width, photoCv.height);
    photoStamp = clockText(skyHour);
    photoT = 0;
    try { emit("foto", { img: photoCv.toDataURL("image/jpeg", 0.78), hora: photoStamp, lugar: placeDef(placeTo).name }); } catch (e) {}
    camFlash = 1.15; // un poco más de 1: el blanco total dura un instante
  }

  // La foto: sale grande en el centro, se queda un momento y vuela a la esquina
  function drawPhoto() {
    if (photoT < 0) return;
    const t = photoT;
    const fly = smooth(clamp((t - 0.55) / 0.45, 0, 1));
    const pop = t < 0.14 ? lerp(0.82, 0.62, easeOut(t / 0.14)) : 0.62;
    const s = lerp(pop, 0.16, fly);
    const x = lerp(LW / 2, LW - 44, fly), y = lerp(LH * 0.4, 172, fly);
    const rot = lerp(-0.06, 0.18, fly);
    const W = LW * s, pad = W * 0.06, foot = W * 0.2, H = W + foot;
    ctx.save();
    ctx.globalAlpha = 1 - clamp((t - 1.15) / 0.35, 0, 1);
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = "rgba(0,0,0,0.3)";
    roundRect(-W / 2 + 4, -H / 2 + 6, W, H, 4); ctx.fill();
    ctx.fillStyle = "#fffdf7";
    roundRect(-W / 2, -H / 2, W, H, 4); ctx.fill();
    ctx.strokeStyle = "#d9cdb4"; ctx.lineWidth = 1; ctx.stroke();
    const iw = W - pad * 2;
    ctx.drawImage(photoCv, -iw / 2, -H / 2 + pad, iw, iw);
    // al principio la foto se «revela»: sale de un blanco que se aclara
    const dev = 1 - clamp(t / 0.5, 0, 1);
    if (dev > 0) { ctx.fillStyle = `rgba(255,253,247,${dev * 0.85})`; ctx.fillRect(-iw / 2, -H / 2 + pad, iw, iw); }
    if (W > 90) text((selectedChar().name ? niceName(selectedChar().name) + " · " : "") + photoStamp, 0, H / 2 - foot / 2 - pad * 0.2, W * 0.075, "#7a5a3a");
    ctx.restore();
  }

  // Para revisar los personajes en grande: ?hoja
  const SHEET = QS.has("hoja");
  function drawSheet() {
    ctx.fillStyle = "#9fd6ea"; ctx.fillRect(0, 0, LW, LH);
    // ?hoja=comidas: la comida típica de los quince países, en grande y en pequeño
    if (QS.get("hoja") === "comidas" && MUNDO && COMIDAS) {
      const rh = Math.floor(LH / 5);
      MUNDO.ROUTE.forEach((r, i) => {
        const cx = (i % 3) * 133 + 66, cy = Math.floor(i / 3) * rh + rh / 2 - 8;
        COMIDAS.draw(ctx, i, cx - 14, cy, 0, 1.6, false);
        COMIDAS.draw(ctx, i, cx + 46, cy + 10, 0, 0.62, true);
        text(COMIDAS.name(i) + " · " + r.id.toUpperCase(), cx, cy + 46, 13, "#3b2414");
      });
      return;
    }
    // ?hoja=pilares: los pilares de los quince países de la vuelta al mundo
    if (QS.get("hoja") === "pilares" && MUNDO && window.ElsPanetsPilares) {
      const ch = Math.floor(LH / 3), k = canvas.width / LW;
      MUNDO.ROUTE.forEach((r, i) => {
        const cx = (i % 5) * 80, cy = Math.floor(i / 5) * ch;
        ctx.save(); ctx.beginPath(); ctx.rect(cx, cy, 80, ch); ctx.clip(); ctx.translate(cx, cy);
        ctx.fillStyle = i % 2 ? "#a8dcef" : "#9fd6ea"; ctx.fillRect(0, 0, 80, ch);
        ctx.fillStyle = "#7cc25a"; ctx.fillRect(0, ch - 14, 80, 14);
        const top = 70, bot = 150;
        window.ElsPanetsPilares.draw(ctx, i, 7, top, bot, ch - 14, k, 0);
        drawFlagBand(8, bot + CAP_H, COL_W - 2, FLAG_H, r.id); drawFlagBand(8, top - CAP_H - FLAG_H, COL_W - 2, FLAG_H, r.id);
        ctx.restore();
        text(r.name.length > 12 ? r.id.toUpperCase() : r.name, cx + 40, cy + 110, 10, "#3b2414");
      });
      return;
    }
    // ?hoja=banderas: las cinco banderas de las columnas, en grande
    if (QS.get("hoja") === "banderas") {
      ["ve", "ec", "cat", "do", "hn"].forEach((f, i) => {
        ctx.save(); ctx.translate(40, 40 + i * 90); ctx.scale(4.5, 4.5);
        drawFlagBand(0, 0, COL_W - 2, FLAG_H, f); ctx.restore();
      });
      return;
    }
    // ?hoja=ropa: los 4 conjuntos de cada uno y, abajo, los objetos y comidas
    if (QS.get("hoja") === "ropa") {
      CHARACTERS.forEach((c, r) => {
        for (let i = 0; i < 4; i++) drawChar(dressed(c, i), 60 + i * 92, 50 + r * 72, 0, 1, 1.25, "");
      });
      ["vino", "tequila", "camara", "jamon", "queso", "huevo", "salchicha", "pollo", "pizza", "hueso", "pescado", "sardinas", "gamba"].forEach((k, i) => {
        drawFood(k, 26 + (i % 7) * 58, LH - 110 + Math.floor(i / 7) * 60, 0, 1, false);
      });
      return;
    }
    // ?hoja=edades: Pamela con su hijo de 0, 1, 2 y 3 años (uno por conjunto)
    if (QS.get("hoja") === "edades") {
      const p = CHARACTERS.find((c) => c.id === "pamela");
      for (let i = 0; i < 4; i++) {
        const x = 55 + (i % 2) * 190, y = 190 + Math.floor(i / 2) * 300;
        drawChar(Object.assign({}, dressed(p, i), { babyAge: i }), x, y, 0, player.flap, 2.0, "");
        text(i === 0 ? "BEBÉ" : i + (i === 1 ? " AÑO" : " AÑOS"), x + 60, y + 80, 20, "#3b2414");
      }
      return;
    }
    // ?hoja=maykel,pamela: solo esos, en grande
    const only = (QS.get("hoja") || "").split(",").filter(Boolean);
    if (only.length) {
      only.map((id) => CHARACTERS.find((c) => c.id === id)).filter(Boolean).forEach((c, i) => {
        const y = 200 + i * 290;
        drawChar(c, c.baby ? 150 : 190, y, 0, player.flap, 3.6, "");
        text(c.name, LW / 2, y + 120, 22, "#3b2414");
      });
      return;
    }
    CHARACTERS.forEach((c, i) => {
      const x = 100 + (i % 2) * 200, y = 130 + Math.floor(i / 2) * 230;
      drawChar(c, x, y, 0, player.flap, 3.3, "");
      text(c.name, x, y + 108, 16, "#3b2414");
    });
  }

  // Para probar sin jugar (solo en el ordenador): ?prueba deja tocar la partida desde la consola
  if (LOCAL && QS.has("prueba")) {
    window.elsPanetsPrueba = {
      // las cinco columnas de abajo, una por lugar, en una imagen
      columnas: () => {
        const cv = document.createElement("canvas"); cv.width = 5 * 90 * 2; cv.height = 300 * 2;
        const keep = ctx; ctx = cv.getContext("2d");
        try { ctx.scale(2, 2); ctx.fillStyle = "#9fd3ee"; ctx.fillRect(0, 0, 450, 300); for (let i = 0; i < 5; i++) drawBottomColumn(i, 12 + i * 90, 80, 300); }
        finally { ctx = keep; }
        return cv.toDataURL();
      },
      // salta a un lugar sin la transición (para mirarlo)
      verLugar: (i) => { placeFrom = placeTo = i; placeT = 1; if (worldOn()) MUNDO.reset(i); },
      // la próxima empanadilla que venga, dorada
      dorada: () => { const c = cols.find((c) => c.food && !c.eaten && !isPower(c.kind) && c.x > player.x); if (c) c.kind = "dorada"; return !!c; },
      // dibuja una comida o un poder aparte y devuelve la imagen (para mirarla)
      pintar: (kind, power) => {
        const cv = document.createElement("canvas"); cv.width = cv.height = 160;
        const keep = ctx; ctx = cv.getContext("2d");
        try { ctx.scale(2, 2); if (power) drawPower(kind, 40, 40, 1.6, true); else drawFood(kind, 40, 40, 0, 1.6, true); } finally { ctx = keep; }
        return cv.toDataURL();
      },
      curva: (s) => ({ velocidad: Math.round(speedAt(s)), hueco: Math.round(gapAt(s)), respiro: restAt(s) }),
      cuadro: (ms) => frame(ms / 1000),            // un cuadro entero, para medir tiempos
      interno: (code) => eval(code),               // acceso a lo de dentro, para las mediciones
      nombre: (n) => nameProblem(n),
      caja: () => ({ pity, odds: boxOdds(), completa: boxComplete(), seguroEn: boxSureIn() }),
      pendiente: () => ({ pendiente: store.get(PENDING_KEY, null), enviar: CAN_SEND, prueba: TEST_RUN }),
      especial: (k) => collectSpecial(k, player.x + 40, player.y),
      sumarComida: (n) => { eaten += n; },          // para probar «¿Seguir?»
      comer: () => { const c = cols.find((c) => c.food && !c.eaten && c.x > player.x); if (c) { player.y = LH * 0.4; player.vy = -200; c.x = player.x - COL_W / 2; c.gapY = player.y - 5 - c.gap / 2; } },
      estado: () => ({ state, score, eaten, pendingSpecial, photoT, kinds: cols.map((c) => c.kind) }),
      volar: () => { player.y = LH * 0.4; player.vy = -200; },
      sombra: () => ({ n: ghost && ghost.length, runT, rec: ghostRec.length, on: !!adminConfig().sombra }),
      poder: (k) => collectPower(k, player.x + 30, player.y),
      lugar: (i) => { placeFrom = placeTo; placeTo = i; placeT = 0; placeBanner = 3.2; if (worldOn()) MUNDO.cross(i, scroll); },
      poderes: () => ({ powerT, shield, shieldSafe, miniK, placeTo, placeT }),
      hucha: (n) => addHucha(n),
      diarioOtraVez: (ayer) => store.set(DAILY_KEY, ayer ? JSON.stringify({ last: dayStr(new Date(Date.now() - 864e5)), streak: ayer }) : "{}"),
      ranking: () => ({ rankCache, overMsgs }),
    };
  }

  let last = 0, acc = 0;
  let lastDraw = 0;
  function loop(t) {
    requestAnimationFrame(loop);
    // ahorro de batería: se pinta una imagen de cada dos (unas 30 por segundo)
    if (saveOn && t - lastDraw < 30) return;
    lastDraw = t;
    frame(t / 1000);
  }
  function frame(now) {
    let dt = last ? Math.max(0, now - last) : 0;
    last = now;
    // mientras sale la foto, el juego va casi parado (como un instante congelado)
    const slow = photoT >= 0 && photoT < 0.55 ? 0.12 : 1;
    if (photoT >= 0) { photoT += Math.min(dt, 0.1); if (photoT > 1.5) photoT = -1; }
    camFlash = Math.max(0, camFlash - Math.min(dt, 0.1) * (softFlash ? 1.8 : 3.2));
    acc += Math.min(dt, 0.25) * slow;
    let n = 0;
    while (acc >= STEP && n < 40) { update(STEP); acc -= STEP; n++; }
    if (escena) skyHour = cuento.hora(); else skyHour += (hourFor(eaten) - skyHour) * Math.min(1, dt * 1.2);
    if (state !== STATE.READY) brinco *= Math.max(0, 1 - dt * 7);
    if (n === 40) acc = 0;
    if (SHEET) drawSheet(); else render();
  }
  requestAnimationFrame(loop);

  // ---------- Lo que usan las ventanas de crear personaje y del admin (extras.js) ----------
  const CREATOR = {
    sexo: [["chico", "Chico"], ["chica", "Chica"]],
    piel: GIRL_SKINS.concat([["#6e4428", "#55321c"]]),
    peinadoChico: [["swept", "De lado"], ["buzz", "Rapado"], ["goldCurls", "Rizos cortos"], ["shortWavy", "Ondulado"], ["curlyTop", "Rizos arriba"], ["curly", "Rizos"], ["dreads", "Rastas"]],
    peinadoChica: [["longStraight", "Largo liso"], ["longWavy", "Largo ondulado"], ["ponytail", "Coleta"], ["bun", "Moño"], ["curly", "Rizos"]],
    pelo: GIRL_HAIRS.concat([["#9a9a9a", "#6f6f6f"]]),
    ojos: [["#2a1a10", "Oscuros"], ["#4a2c18", "Marrones"], ["#6b6a3e", "Miel"], ["#3f9a5a", "Verdes"], ["#2f6fa8", "Azules"]],
    barba: [["no", "Sin barba"], ["corta", "Barba corta"], ["larga", "Barba poblada"]],
    ropa: [["tee", "Camiseta"], ["tank", "Tirantes"], ["longsleeve", "Manga larga"], ["jacket", "Chaqueta"], ["polo", "Polo"], ["thriller", "Thriller"]],
    color: GIRL_COLORS,
    pantalon: ["#3a4a66", "#1d1e23", "#e9e3d6", "#8e9198", "#5b7fae", "#3a1c2e", "#b50f29"],
    extra: [["no", "Nada"], ["gafas", "Gafas"], ["cap", "Gorra"], ["beret", "Boina"], ["sunhat", "Pamela"], ["sombrero", "Sombrero mexicano"], ["collar", "Collar"]],
    // las cinco de siempre primero (para no cambiar los ya enviados) y después todo el mundo por orden
    bandera: Object.keys(FLAG_NAMES).map((f) => [f, FLAG_NAMES[f]]).concat(
      WORLD_CODES.concat(Object.keys(SUB_FLAGS)).filter((f) => !FLAG_NAMES[f]).map((f) => [f, flagName(f)]).sort((a, b) => a[1].localeCompare(b[1], "es"))),
  };
  // 12/11/2026: animales, más gorros y colores de pelo; algunos se desbloquean con tu récord.
  // (Lo nuevo va al final de cada lista para no cambiar los personajes ya enviados.)
  CREATOR.tipo = [["persona", "Persona"]].concat(SPECIES_KEYS.map((k) => [k, SPECIES[k].name]));
  CREATOR.pelajes = (t) => (t > 0 ? SPECIES[SPECIES_KEYS[Math.min(SPECIES_KEYS.length, t) - 1]].colors : []);
  CREATOR.pelo = CREATOR.pelo.concat([["#ff8fc8", "#d9609c"], ["#5aa9ff", "#2f6fd6"], ["#7ad67a", "#3f9a4a"], ["#b07cff", "#7a4ad8"], ["#ff5a3a", "#c8321a"], ["#f4f4f8", "#c8c8d4"]]);
  CREATOR.ojos = CREATOR.ojos.concat([["#7a8a96", "Grises"], ["#8a5ac8", "Violetas"]]);
  CREATOR.pantalon = CREATOR.pantalon.concat(["#2e8b57", "#9b5de5", "#f28c28"]);
  CREATOR.extra = CREATOR.extra.concat([["beanie", "Gorro de lana"], ["flor", "Flor"], ["fiesta", "Gorro de fiesta"], ["cascos", "Cascos"], ["orejas", "Orejas de gato"],
    ["cocinero", "Gorro de cocinero"], ["chistera", "Chistera"], ["pirata", "Sombrero pirata"], ["vikingo", "Casco vikingo"], ["cuernos", "Cuernos"], ["aureola", "Aureola"]]);
  CREATOR.locks = {
    tipo: [0].concat(SPECIES_KEYS.map((k) => SPECIES[k].pts)),
    pelo: [0, 0, 0, 0, 0, 0, 0, 0, 20, 35, 50, 65, 80, 100],
    extra: [0, 0, 0, 0, 0, 0, 0, 0, 15, 25, 40, 55, 70, 90, 110, 140, 170, 200],
  };
  CREATOR.lockOf = (k, i) => (CREATOR.locks[k] && CREATOR.locks[k][i]) || 0;
  CREATOR.best = () => best;
  function applyExtra(look, extra, color) {
    if (extra === "gafas") look.glasses = true;
    else if (extra === "collar") look.necklace = "#d9b45a";
    else if (extra !== "no") look.hat = HAT(extra, HAT_COLORS[extra] || (extra === "sombrero" ? "#e9c46a" : extra === "beret" ? "#2a2a2e" : color));
  }
  // ---------- Los objetos y detalles de los personajes de antes, ahora para cualquiera (24/12/2026) ----------
  // Cada objeto sale cada 15 bocados y vale +5. Se consigue con el récord o acabando su capítulo de la historia.
  // (Las listas de siempre solo crecen por el final: los personajes ya creados no cambian.)
  CREATOR.piel = CREATOR.piel.concat([["#a8704c", "#8a5636"], ["#e8b48e", "#cc936a"], ["#c4c4c4", "#a6a6a6"]]);
  CREATOR.peinadoChico = CREATOR.peinadoChico.concat([["longWavy", "Melena"], ["ponytail", "Coleta"], ["bun", "Moño"]]);
  CREATOR.peinadoChica = CREATOR.peinadoChica.concat([["shortWavy", "Corto"], ["dreads", "Rastas"], ["buzz", "Rapado"]]);
  CREATOR.pelo = CREATOR.pelo.concat([["#3a2a22", "#22170f"], ["#6a4329", "#3f2617"], ["#c4a06a", "#6e5236"]]);
  CREATOR.color = CREATOR.color.concat(["#c8102e", "#f29bb8", "#3f6b55", "#8e8e8e", "#27407a"]);
  CREATOR.pantalon = CREATOR.pantalon.concat(["#ffffff", "#707070"]);
  CREATOR.boca = [["", "Normal"], ["teeth", "Sonrisa grande"], ["soft", "Sonrisa suave"], ["neutral", "Serio"]];
  CREATOR.cara = [["no", "Nada"], ["pecas", "Pecas"], ["raices", "Raíces oscuras"], ["las2", "Pecas y raíces"]];
  CREATOR.zapatos = [["#f4f4f4", "#d0d0d0"], ["#202126", "#e5e5e5"], ["#5d3d27", "#3a2617"], ["#c9a27a", "#8a6a4a"], ["#e63946", "#8a1f28"], ["#2f6fb5", "#1d4a7c"], ["#5c5c5c", "#4a4a4a"]];
  CREATOR.gafas = [["no", "Sin gafas"], ["sol", "De sol"]];
  CREATOR.cuello = [["no", "Nada"], ["#d9b45a", "Dorado"], ["#e6e9ee", "Plateado"], ["#d63a32", "Rojo"], ["#2f6fd6", "Azul"]];
  CREATOR.muneca = [["no", "Nada"], ["#e8e8e8", "Reloj claro"], ["#222222", "Reloj negro"], ["#8a5a34", "Pulsera"]];
  CREATOR.acomp = [["no", "Nadie"], ["0", "Un bebé"], ["2", "Un niño"]];
  CREATOR.objeto = [["no", "Ninguno"]].concat(OBJETOS.map((o) => [o.id, o.name]));
  // lo que hace falta para cada objeto; null si ya lo tienes
  CREATOR.objLock = (i) => { const o = OBJETOS[i - 1]; return !o || objOpen(o) ? null : { pts: o.pts, cap: o.w >= 0 ? o.w + 1 : 0 }; };
  // de lo elegido (un índice por opción) al dibujo del personaje
  function buildLook(sel) {
    const chica = sel.sexo === 1, at = (a, i) => a[Math.max(0, Math.min(a.length - 1, i | 0))];
    if ((sel.tipo | 0) > 0) {
      const key = SPECIES_KEYS[Math.min(SPECIES_KEYS.length, sel.tipo | 0) - 1], S = SPECIES[key];
      const [body, belly, , coat, , lomo] = at(S.colors, sel.pelaje);
      const look = { kind: S.dog ? "dog" : "critter", species: key, body, belly, flag: at(CREATOR.bandera, sel.bandera)[0] };
      if (coat) look.coat = coat;
      if (S.dog) look.fur = [body, belly, lomo];
      applyExtra(look, at(CREATOR.extra, sel.extra)[0], "#e63946");
      if (look.necklace && S.dog) look.collar = look.necklace;
      if (sel.cuello > 0) look.collar = at(CREATOR.cuello, sel.cuello)[0];
      if (sel.gafas > 0) look.glasses = true;
      if (sel.objeto > 0) look.special = at(CREATOR.objeto, sel.objeto)[0];
      return look;
    }
    const [skin, skinD] = at(CREATOR.piel, sel.piel), [hair, hairD] = at(CREATOR.pelo, sel.pelo);
    const color = at(CREATOR.color, sel.color), extra = at(CREATOR.extra, sel.extra)[0], barba = at(CREATOR.barba, sel.barba)[0];
    const look = {
      fem: chica, skin, skinD, hair, hairD, part: chica ? -2 : -3,
      hairStyle: at(chica ? CREATOR.peinadoChica : CREATOR.peinadoChico, sel.peinado)[0],
      face: chica ? { rx: 11.2, ry: 13.8, chin: 0.46 } : { rx: 11.4, ry: 15, chin: 0.55 },
      eye: at(CREATOR.ojos, sel.ojos)[0], nose: chica ? 4.9 : 5.5,
      lips: chica ? "#c9776d" : "#b0705c", smile: chica ? "teeth" : "closed",
      brow: { color: darken(hair, 0.3), w: chica ? 1.6 : 2.2, y: 4.4, arch: chica ? 1.4 : 0.7 },
      top: at(CREATOR.ropa, sel.ropa)[0], topColor: color, noLogo: true,
      legs: at(CREATOR.pantalon, sel.pantalon), shoes: at(CREATOR.zapatos, sel.zapatos)[0], shoeSole: at(CREATOR.zapatos, sel.zapatos)[1], scrunchie: color,
      flag: at(CREATOR.bandera, sel.bandera)[0],
    };
    if (!chica && barba !== "no") look.beard = { color: darken(hair, 0.1), alpha: barba === "larga" ? 0.95 : 0.8, top: barba === "larga" ? 3.5 : 5 };
    applyExtra(look, extra, color);
    if (sel.boca > 0) look.smile = at(CREATOR.boca, sel.boca)[0];
    const cara = at(CREATOR.cara, sel.cara)[0];
    if (cara === "pecas" || cara === "las2") look.freckles = true;
    if (cara === "raices" || cara === "las2") look.roots = darken(hair, 0.42);
    if (sel.gafas > 0) look.glasses = true;
    if (sel.cuello > 0) look.necklace = at(CREATOR.cuello, sel.cuello)[0];
    if (sel.muneca > 0) look[sel.muneca === 3 ? "band" : "watch"] = at(CREATOR.muneca, sel.muneca)[0];
    if (sel.acomp > 0) { look.baby = true; look.babyAge = Number(at(CREATOR.acomp, sel.acomp)[0]); }
    if (sel.objeto > 0) look.special = at(CREATOR.objeto, sel.objeto)[0];
    return look;
  }
  // pinta un personaje (look) en un canvas cualquiera
  function drawLookTo(cv, look, scale) {
    const keep = ctx;
    ctx = cv.getContext("2d");
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    const k = cv.width / 120, h = cv.height / k;
    ctx.scale(k, k);
    // tamaño pensado para que quepan los gorros altos y los pies (12/11/2026)
    const def = Object.assign({}, CUSTOM_BASE, look || {});
    try {
      if (def.kind === "critter") drawCritter(def, 60, h * 0.61, 0, worldT * 6, 1.65, "");
      else if (def.kind === "dog") drawDog(58, h * 0.6, 0, worldT * 6, 1.55, "", def);
      else if (def.baby) drawChar(def, 48, h * 0.72, 0, worldT * 6, 1.05, "");
      else drawChar(def, 57, h * 0.66, 0, worldT * 6, 1.3, "");
    }
    finally { ctx = keep; }
  }
  window.ElsPanets = {
    CREATOR, buildLook, drawLookTo, flagImg, FLAG_NAMES, flagName, flagsReady: () => flagsReady,
    playerInfo: () => ({ name: store.get(NAME_KEY, ""), char: selectedChar().id, flag: flagOf(selectedChar()) }),
    // guarda el personaje y, si se pide, lo deja elegido para jugar
    setCustom: (d, pick) => { applyCustom(d); if (pick && customState() === "aprobado") viewChar(CHARACTERS.indexOf(customDef)); },
    // caja, hucha y premio diario (12/11/2026)
    PRIZES, RARITY, BOX_COST, PITY_EVERY, DAILY,
    hucha: () => hucha, owned: () => owned, wear: () => wear, setWear, rollBox, randomPrize,
    boxOdds, boxComplete, boxSureIn,
    dailyState, claimDaily, drawPrizeTo, foodImg,
    xmas: () => xmas, xmasBigDay, giftImg, xmasGift: () => !!wear.navAviso, // Navidad (04/12/2026)
    // pasaporte (05/12/2026)
    passInfo: () => ({ s: pass.s, count: passCount(), total: MUNDO ? MUNDO.ROUTE.length : 0, lleno: !!pass.lleno, nuevos: pass.nuevos || 0 }),
    passSeen: () => { if (pass.nuevos) { pass.nuevos = 0; store.set(PASS_KEY, JSON.stringify(pass)); } },
    route: () => (MUNDO ? MUNDO.ROUTE : []), drawStampTo, STAMP_PANETS, PASS_PANETS, dishName: (i) => (COMIDAS ? COMIDAS.name(i) : ""),
    // misiones, logros, tienda de mejoras (17/11/2026)
    // comprobar vuelos (23/12/2026)
    vale, limpia, mirar, cleanName, CORTE, TOPE,
    prueba: () => readJSON(PROOF_KEY),
    // la cuenta va a cambiar lo guardado: desde aquí no se escribe nada más
    quieto: () => { quieto = true; }, parado: () => quieto,
    on: (ev, f) => (listeners[ev] = listeners[ev] || []).push(f),
    addHucha: (n) => { if (n > 0) addHucha(n); },
    best: () => best,
    openRanking: showLeaderboard,
    POWERS, UPGRADABLE, UPGRADE_COSTS, START_COSTS,
    upgrades: () => upgrades, buyUpgrade, buyStartPower, startPower: () => store.get(START_KEY, ""),
    drawPowerTo: (cv, k) => {
      const keep = ctx; ctx = cv.getContext("2d");
      try { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); const z = cv.width / 40; ctx.scale(z, z); drawPower(k, 20, 20, 1, false); }
      finally { ctx = keep; }
    },
    objetos: () => OBJETOS.map((o) => Object.assign({ open: objOpen(o) }, o)),
    // zona Premium (23/11/2026)
    famosos: () => FAMOSOS.map((f) => ({ id: f.id, name: f.name, rar: f.rar, price: f.price, story: f.story, own: !!famOwned[f.id], i: CHARACTERS.indexOf(f) })),
    FAM_RARITY: (window.ElsPanetsFamosos && window.ElsPanetsFamosos.RARITY) || [],
    buyFamoso,
    hasCustom: () => customState() === "aprobado",
    // retos (17/11/2026)
    todayKey, dailySeed, startMode, runMode: () => runMode,
    // carrera en línea (23/12/2026)
    startRace, raceFeed, RACE_SECS, RACE_M,
    raceState: () => (raceOn() ? { playing: state === STATE.PLAY, over: race.over, t: raceTime(), d: race.d, y: player.y - raceOff(), crashes: race.crashes, pos: race.pos } : null),
    // la clasificación final: yo y los demás, con lo último que se sabe de cada uno
    raceTable: () => { if (!race) return []; raceRank(race.d); return race.list.map((q) => ({ id: q.id, name: q.name, d: q.d, bot: !!(q.r && q.r.bot), me: !q.r, sin: !!(q.r && !q.r.bot && q.r.fin == null) })); },
    raceMark: () => (race ? { d: race.d, nuevo: race.newBest, antes: race.prevBest } : null),
    raceDone: (pos, n) => emit("carreraPuesto", { pos, n }),
    raceLeave: () => { if (runMode === "carrera") goHome(); },
    // tu aspecto, para que los demás te vean igual: personaje y ropa, o los números del que te has creado
    raceMe: () => { const c = selectedChar(), q = c.custom && customChar && customChar.look && customChar.look._sel; return { c: c.custom ? "propio" : c.id + ":" + (outfitIndex(c) || 0), sel: q ? SEL_KEYS.map((k) => q[k] | 0).join(".") : "" }; },
    drawRacerTo: (cv, r) => { const S = r.me ? raceMe() : { look: raceLook(r), spr: [] }, im = raceSprite(S, 1), k = cv.getContext("2d"), z = cv.width * 1.3; k.clearRect(0, 0, cv.width, cv.height); k.drawImage(im, (cv.width - z) / 2, (cv.height - z) / 2 - z * 0.02, z, z); },
    goHome: () => { if (state === STATE.OVER || state === STATE.START) goHome(); },
    // historia (17/11/2026)
    WORLDS, LEVELS_PER_WORLD,
    // ver otra vez una o varias escenas del cuento; al acabar, «fin»
    verCuento: (ids, fin) => {
      if (!cuento || (state !== STATE.START && state !== STATE.OVER)) return false;
      const cola = [].concat(ids); goHome();
      const sig = () => { if (cola.length) verEscena(cola.shift(), sig); else { goHome(); if (fin) fin(); } };
      sig(); return true;
    },
    vecino: (id) => (cuento && cuento.VECINOS[id] ? cuento.VECINOS[id] : null),
    story: () => story, levelDid, levelMarked, levelStars, levelOpen, worldDone, totalStars,
    levelInfo: (w, n) => { const L = makeLevel(w, n); return { w, n, boss: L.boss, len: L.len, goals: goalTexts(L), name: WORLDS[w].niveles[n] }; },
    startLevel: (w, n) => { if (state !== STATE.START && state !== STATE.OVER) return false; return startLevel(w, n); },
    charIndexOf: (id) => CHARACTERS.findIndex((c) => c.id === id && !c.viejo),
    // pantalla de personajes (17/11/2026)
    charList: () => CHARACTERS.slice(0, shownCount()).map((c, i) => (c.viejo ? null : {
      i, id: c.id, custom: !!c.custom, gris: c.id === "gris", open: charUnlocked(i), unlock: c.unlock || 0, premium: !!c.premium, price: c.price || 0, rar: c.rar || 0,
      name: c.custom ? (c.name || "TU PERSONAJE") : (c.name || "EL GRIS"),
      story: c.custom ? "Tu personaje, hecho por ti." : c.story || "El de siempre: gris y sin prisas.",
      power: c.special ? "Cada " + SPECIAL_EVERY + " bocados sale su objeto: " + (OBJETOS.find((o) => o.id === c.special) || { name: "" }).name + ", +5 puntos" : "",
      special: c.special || null, flag: flagName(flagOf(c)), ability: ABILITIES[c.id] || "",
    })).filter(Boolean),
    current: () => charIndex,
    pickChar: (i) => { viewChar(i); return charIndex === i; },
    customFree: () => customState() !== "aprobado",
    customData: () => customChar,
    drawCharTo: (cv, i, k) => {
      const def = CHARACTERS[i] && CHARACTERS[i].viejo ? CHARACTERS[0] : CHARACTERS[i]; if (!def) return;
      const look = k == null ? (charUnlocked(i) ? worn(def) : dressed(def)) : dressed(def, k);
      const keep = ctx; ctx = cv.getContext("2d");
      try {
        ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
        const z = cv.width / 120, h = cv.height / z; ctx.scale(z, z);
        if (def.kind === "dog") drawDog(58, h * 0.6, 0, worldT * 6, 1.55, "", look);
        else if (look.baby) drawChar(look, 48, h * 0.72, 0, worldT * 6, 1.05, "");
        else if (look.kind === "critter") drawCritter(look, 60, h * 0.61, 0, worldT * 6, 1.65, "");
        else if (def.premium) drawChar(look, 54, h * (def.tall ? 0.75 : 0.71), 0, worldT * 6, def.tall ? 1.02 : 1.26, ""); // caben sus sombreros altos
        else drawChar(look, 57, h * 0.66, 0, worldT * 6, 1.3, "");
      } finally { ctx = keep; }
    },
    drawFoodTo: (cv, kind) => {
      const keep = ctx; ctx = cv.getContext("2d");
      try { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); const z = cv.width / 40; ctx.scale(z, z); drawFood(kind, 20, 20, 0, 0.8, false); }
      finally { ctx = keep; }
    },
    charName: (id) => { const c = CHARACTERS.find((x) => x.id === id && !x.viejo); return !c ? "" : c.custom ? (c.name ? niceName(c.name) : "Tu personaje") : c.name ? niceName(c.name) : "El gris"; },
    sfx: (n) => { try { if (snd[n]) snd[n](); } catch (e) {} },
    // Ajustes (16/11/2026)
    VERSION: 59,
    settings: () => ({ volMusica: musicOn ? Math.round(musicVol * 100) : 0, volEfectos: sfxOn ? Math.round(sfxVol * 100) : 0, ahorro: saveOn, calma: calmOn, musica: musicOn, efectos: sfxOn, vibracion: vibraOn, destellos: softFlash, calidadBaja: lowQ, descanso: restOn, nombre: store.get(NAME_KEY, "") || "", mejor: best }),
    setMusic: (on) => { setMusic(on); if (on) startMusic(); },
    setSfx,
    setVibra: (on) => { vibraOn = on; store.set(VIBRA_KEY, on ? "1" : "0"); if (on) vibrate(20); },
    setFlash: (on) => { softFlash = on; store.set(FLASH_KEY, on ? "1" : "0"); },
    setMusicVol, setSfxVol,
    setSave: (on) => { saveOn = on; store.set(SAVE_KEY, on ? "1" : "0"); },
    setCalm: (on) => { calmOn = on; store.set(CALM_KEY, on ? "1" : "0"); },
    // vuelve a los ajustes de fábrica (la partida, el récord y los premios no se tocan)
    resetSettings: () => {
      setMusicVol(1); setSfxVol(1);
      vibraOn = true; store.set(VIBRA_KEY, "1");
      softFlash = true; store.set(FLASH_KEY, "1");
      restOn = true; store.set(REST_KEY, "1");
      saveOn = false; store.set(SAVE_KEY, "0");
      calmOn = false; store.set(CALM_KEY, "0");
      if (lowQ) { lowQ = false; store.set(QUALITY_KEY, "alta"); resize(); }
    },
    setRest: (on) => { restOn = on; store.set(REST_KEY, on ? "1" : "0"); },
    setQuality: (low) => { lowQ = low; store.set(QUALITY_KEY, low ? "baja" : "alta"); resize(); },
    nameProblem, setPlayerName,
    // vuelve a enseñar el tutorial: ahora mismo si se está en el inicio, o en la próxima partida
    replayTutorial: () => { if (state === STATE.START && tutorial) { resetRun(); tutorial.empieza(); setState(STATE.TUTO); } else store.del(TUTORIAL_KEY); },
    // borra todo lo que el juego guarda en este móvil (claves nuevas y antiguas)
    eraseLocal: () => {
      try {
        const keys = [];
        for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && (k.startsWith("elsPanets") || k.startsWith("tacoSuitFlap"))) keys.push(k); }
        for (const k of keys) localStorage.removeItem(k);
      } catch (e) {}
      quieto = true; // si no, las misiones se volvían a guardar solas
    },
  };

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
  }
})();
