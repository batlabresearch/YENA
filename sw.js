// Keeps the market page on the device so it opens without internet. Written by tools/pack.py; V changes whenever a file changes.
const V = 'helper-market-9abc5caf40';
const FILES = ["./", "common.css", "fonts/en.ttf", "fonts/names.woff", "icon-192.png", "icon-512.png", "index.html", "js/build.js", "js/friends.js", "js/goods.js", "js/hold.js", "js/kids.js", "js/lights.js", "js/main.js", "js/market.js", "js/santa.js", "js/sfx.js", "js/sign.js", "js/stalls.js", "js/town.js", "js/vendor/three.js", "manifest.json", "pics/dino.mp4", "pics/dino.webp", "pics/face/ankylosaurus.webp", "pics/face/blue.webp", "pics/face/brachiosaurus.webp", "pics/face/butterfly.webp", "pics/face/clown.webp", "pics/face/dolphin.webp", "pics/face/earth.webp", "pics/face/green.webp", "pics/face/indigo.webp", "pics/face/jupiter.webp", "pics/face/lobster.webp", "pics/face/mars.webp", "pics/face/mercury.webp", "pics/face/neptune.webp", "pics/face/orange.webp", "pics/face/pachycephalosaurus.webp", "pics/face/parasaurolophus.webp", "pics/face/parrot.webp", "pics/face/purple.webp", "pics/face/red.webp", "pics/face/saturn.webp", "pics/face/seahorse.webp", "pics/face/snail.webp", "pics/face/spinosaurus.webp", "pics/face/stegosaurus.webp", "pics/face/tang.webp", "pics/face/triceratops.webp", "pics/face/turtle.webp", "pics/face/tyrannosaurus.webp", "pics/face/uranus.webp", "pics/face/velociraptor.webp", "pics/face/venus.webp", "pics/face/yellow.webp", "pics/ocean.mp4", "pics/ocean.webp", "pics/planet.mp4", "pics/planet.webp", "pics/rainbow.mp4", "pics/rainbow.webp", "style.css"];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('helper-market-') && n !== V).map(n => caches.delete(n)))).then(() => self.clients.claim())));
/** Films are asked for in pieces: cut the piece out of the kept file. */
async function piece(r, range) {
  const b = await r.blob(), m = /bytes=(\d*)-(\d*)/.exec(range), a = m[1] ? +m[1] : b.size - +m[2], z = m[1] && m[2] ? Math.min(+m[2], b.size - 1) : b.size - 1;
  return new Response(b.slice(a, z + 1), { status: 206, headers: { 'Content-Type': r.headers.get('Content-Type') ?? 'video/mp4', 'Content-Range': `bytes ${a}-${z}/${b.size}`, 'Content-Length': z - a + 1, 'Accept-Ranges': 'bytes' } });
}
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return; const range = e.request.headers.get('range');
  e.respondWith(caches.open(V).then(c => c.match(e.request.url, { ignoreSearch: true })).then(r => !r ? fetch(e.request) : range ? piece(r, range) : r));
});
