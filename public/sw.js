// Service worker simples: permite abrir o app offline depois da primeira visita.
const CACHE = 'central-pessoal-v2';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon.svg', './icon-192.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    // O endereço é dividido com outros apps da mesma conta: só apaga as caixas do MyKhaos (C42).
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('central-pessoal-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  // Pacotes de estudo mudam sem trocar de nome: sempre da rede.
  if (/\/estudos\/[^/]+\.json$/.test(new URL(req.url).pathname)) return;

  // Nome e ícone do app: rede primeiro, senão o celular nunca vê a troca (E92).
  if (/\/(manifest\.webmanifest|icon[^/]*\.(svg|png))$/.test(new URL(req.url).pathname)) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req, { ignoreVary: true })),
    );
    return;
  }

  // Páginas: rede primeiro (para pegar atualizações), cache se estiver offline.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put('./index.html', copy));
          return res;
        })
        .catch(() => caches.match('./index.html')),
    );
    return;
  }

  // Arquivos estáticos (nomes com hash): cache primeiro. `ignoreVary`: vale também o que `src/offline.ts` guardou.
  event.respondWith(
    caches.match(req, { ignoreVary: true }).then(
      (hit) =>
        hit ||
        fetch(req).then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        }),
    ),
  );
});
