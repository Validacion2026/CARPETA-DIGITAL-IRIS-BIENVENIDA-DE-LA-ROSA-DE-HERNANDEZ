const CACHE_NAME = 'carpeta-virtual-v1'; // Súbelo en +1 cuando hagas cambios grandes

const ARCHIVOS_OFFLINE = [
  './',
  './index.html',
  './manifest.json',
  './fondo-carnet.png',
  './cedula.jpg',
  './pasaporte.jpg',
  './vouchers.pdf',
  './contrarecibos.pdf',
  './contratos.pdf',
  './nda.pdf',
  './cis.pdf',
  './w8.pdf',
  './ddr.pdf'
];

self.addEventListener('install', event => {
  self.skipWaiting(); // Obliga a tomar el control sin esperar a que cierren la app
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return Promise.all(
        ARCHIVOS_OFFLINE.map(url => {
          return cache.add(url).catch(err => console.log('Omitido:', url));
        })
      );
    })
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => {
      return Promise.all(
        keys.map(key => {
          if (key !== CACHE_NAME) return caches.delete(key); // Borra memorias viejas
        })
      );
    }).then(() => self.clients.claim()) // Toma el control inmediato de todas las pantallas abiertas
  );
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || !event.request.url.startsWith(self.location.origin)) {
    return;
  }

  // Si hay internet, siempre trae la copia más fresca saltándose la caché HTTP (cache: 'no-store')
  event.respondWith(
    fetch(event.request, { cache: 'no-store' })
      .then(response => {
        if (response && response.status === 200) {
          const responseClone = response.clone();
          caches.open(CACHE_NAME).then(cache => {
            cache.put(event.request, responseClone);
          });
        }
        return response;
      })
      .catch(() => caches.match(event.request, { ignoreSearch: true })) // Si no hay internet, usa la copia guardada
  );
});
