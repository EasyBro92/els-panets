const CACHE = "els-panets-v58";
const FILES = [
  "./",
  "./index.html",
  "./reloj.js",
  "./progreso.js",
  "./personajes.js",
  "./historia.js",
  "./retos.js",
  "./semana.js",
  "./directo.js",
  "./qrcode.js",
  "./style.css",
  "./calle.js",
  "./mundo.js",
  "./pilares.js",
  "./comidas.js",
  "./famosos.js",
  "./premium.js",
  "./cuenta.js",
  "./musica.js",
  "./tutorial.js",
  "./cuento.js",
  "./game.js",
  "./extras.js",
  "./firebase-leaderboard.js",
  "./manifest.json",
  "./icons/icon.svg",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./fonts/LilitaOne-latin.woff2",
  "./fonts/Nunito-latin.woff2",
  "./fonts/LilitaOne-latin-ext.woff2",
  "./fonts/TwemojiCountryFlags.woff2",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Red primero (para recibir actualizaciones del juego al instante),
// con la caché como respaldo cuando no hay conexión.
self.addEventListener("fetch", (e) => {
  // solo lo propio y de lectura (el ranking va directo a internet)
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        const clone = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, clone));
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});
