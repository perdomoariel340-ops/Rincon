// Service worker de Nuestro rinconcito.
// - HTML y manifest: siempre busca la versión nueva en internet (si no hay, usa la guardada).
// - Música e imágenes: se guardan en el celular y suenan sin internet.
// Si cambias o borras canciones/imágenes, sube el número de VERSION para limpiar lo viejo.
const VERSION = 'rinconcito-v1';
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'logo.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'];
const AUDIO = Array.from({length: 7}, (_, i) => `cancion-${i + 1}.mp3`);

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(VERSION);
    await c.addAll(CORE);
    await Promise.allSettled(AUDIO.map(u => c.add(u)));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== VERSION) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  const fresh = req.mode === 'navigate' || /\.(html|webmanifest)$/.test(url.pathname) || url.pathname.endsWith('/');
  e.respondWith(fresh ? networkFirst(req) : cacheFirst(req));
});

async function networkFirst(req) {
  const c = await caches.open(VERSION);
  try {
    const res = await fetch(req, {cache: 'no-cache'});
    if (res.ok) c.put(req, res.clone());
    return res;
  } catch (_) {
    return (await c.match(req, {ignoreSearch: true})) || (await c.match('index.html')) || Response.error();
  }
}

async function cacheFirst(req) {
  const c = await caches.open(VERSION);
  let res = await c.match(req.url);
  if (!res) {
    try {
      const net = await fetch(req.url);
      if (!net.ok) return net;
      c.put(req.url, net.clone());
      res = net;
    } catch (_) { return Response.error(); }
  }
  return req.headers.has('range') ? rangeResponse(req, res) : res;
}

// El audio pide trozos (Range); hay que contestar con 206 para que se pueda adelantar/atrasar.
async function rangeResponse(req, res) {
  const buf = await res.arrayBuffer();
  const size = buf.byteLength;
  const m = /bytes=(\d*)-(\d*)/.exec(req.headers.get('range')) || [];
  let start = m[1] ? parseInt(m[1], 10) : 0;
  let end = m[2] ? parseInt(m[2], 10) : size - 1;
  if (!m[1] && m[2]) { start = Math.max(0, size - parseInt(m[2], 10)); end = size - 1; }
  end = Math.min(end, size - 1);
  return new Response(buf.slice(start, end + 1), {
    status: 206, statusText: 'Partial Content',
    headers: {
      'Content-Type': res.headers.get('Content-Type') || 'audio/mpeg',
      'Content-Range': `bytes ${start}-${end}/${size}`,
      'Content-Length': String(end - start + 1),
      'Accept-Ranges': 'bytes'
    }
  });
}
