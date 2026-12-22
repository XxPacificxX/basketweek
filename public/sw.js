// Keeps the site working in stores with poor signal. Pages come from the network first, so updates show
// right away. Built files have a content hash in their names, so a saved copy never goes stale.
const CACHE = 'basketweek-2';
const PAGES = ['/', '/plan/', '/recipes/', '/shopping/'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      for (const page of PAGES) {
        const response = await fetch(page);
        if (!response.ok) continue;
        await cache.put(page, response.clone());
        const files = (await response.text()).match(/\/(?:_astro|brand)\/[\w.@-]+/g) ?? [];
        await Promise.allSettled([...new Set(files)].map((file) => cache.add(file)));
      }
      // Scripts load other scripts, so follow their imports too.
      const seen = new Set();
      let queue = (await cache.keys()).map((r) => new URL(r.url).pathname).filter((p) => p.endsWith('.js'));
      while (queue.length) {
        const file = queue.pop();
        if (seen.has(file)) continue;
        seen.add(file);
        if (!(await cache.match(file))) await cache.add(file).catch(() => {});
        const text = (await (await cache.match(file))?.text()) ?? '';
        queue.push(...[...text.matchAll(/["']\.\/([\w.@-]+\.js)["']/g)].map((m) => `/_astro/${m[1]}`));
      }
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', (event) =>
  event.waitUntil(
    (async () => {
      const old = (await caches.keys()).filter((name) => name.startsWith('basketweek-') && name !== CACHE);
      await Promise.all(old.map((name) => caches.delete(name)));
      await self.clients.claim();
    })(),
  ),
);

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== location.origin) return;
  const isPage = request.mode === 'navigate';
  const key = isPage && !url.pathname.endsWith('/') ? `${url.pathname}/` : url.pathname;
  const fromNetwork = async () => {
    const response = await fetch(request);
    if (response.ok) {
      const copy = response.clone();
      event.waitUntil(caches.open(CACHE).then((cache) => cache.put(key, copy)));
    }
    return response;
  };
  event.respondWith(
    url.pathname.startsWith('/_astro/')
      ? caches.match(key).then((saved) => saved ?? fromNetwork())
      : fromNetwork().catch(async () => (await caches.match(key)) ?? Response.error()),
  );
});
