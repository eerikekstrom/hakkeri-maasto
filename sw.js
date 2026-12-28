// Käytössä vain https-osoitteessa: tallentaa sivun puhelimeen, jotta se toimii ilman verkkoa.
// Tallennettu kopio ensin, jotta heikko verkko metsässä ei jumita avausta. Uusi versio haetaan taustalla ja näkyy seuraavalla avauksella.
const VARASTO = 'hakkeri-maasto-1', SIVU = './';

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VARASTO).then((c) => c.add(new Request(SIVU, { cache: 'no-cache' }))));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (e) => {
  if (e.request.mode !== 'navigate') return;
  e.respondWith(caches.open(VARASTO).then(async (c) => {
    const kopio = await c.match(SIVU);
    const uusi = fetch(SIVU, { cache: 'no-cache' }).then(async (r) => { if (r.ok) await c.put(SIVU, r.clone()); return r; });
    if (!kopio) return uusi;
    e.waitUntil(uusi.catch(() => {}));
    return kopio;
  }));
});
