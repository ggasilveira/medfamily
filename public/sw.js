// Service worker do MedFamily: guarda o app em cache para funcionar offline.
// Altere a versão para descartar o cache antigo depois de mudanças grandes.
const CACHE = 'medfamily-v1'

const SHELL = [
  './',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  './icons/favicon-64.png',
  './assets/pill-amoxicilina.jpg',
  './assets/pill-bromoprida.jpg',
  './assets/box-amoxicilina.jpg',
  './assets/box-bromoprida.png',
  './assets/box-pantoprazol.png',
  './assets/box-loratadina.png',
]

/** Busca a página inicial e guarda também os arquivos JS/CSS que ela referencia. */
async function precache() {
  const cache = await caches.open(CACHE)
  await cache.addAll(SHELL)
  const html = await (await fetch('./', { cache: 'no-store' })).text()
  const built = [...html.matchAll(/(?:src|href)="(\.\/assets\/[^"]+)"/g)].map((match) => match[1])
  await cache.addAll(built)
}

self.addEventListener('install', (event) => {
  event.waitUntil(precache().then(() => self.skipWaiting()))
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return

  // Páginas: tenta a rede primeiro (para receber atualizações) e usa o cache offline.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone()
          caches.open(CACHE).then((cache) => cache.put('./', copy))
          return response
        })
        .catch(() => caches.match('./')),
    )
    return
  }

  // Demais arquivos: responde do cache e atualiza em segundo plano.
  event.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const cached = await cache.match(request)
      const network = fetch(request)
        .then((response) => {
          if (response.ok) cache.put(request, response.clone())
          return response
        })
        .catch(() => cached)
      return cached ?? network
    }),
  )
})
