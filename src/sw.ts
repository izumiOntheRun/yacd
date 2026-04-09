/// <reference lib="webworker" />
/* eslint-disable no-restricted-globals */

declare const self: ServiceWorkerGlobalScope & { __WB_MANIFEST: Array<unknown> };

async function clearAllCaches() {
  const cacheNames = await caches.keys();
  await Promise.all(cacheNames.map((cacheName) => caches.delete(cacheName)));
}

void self.__WB_MANIFEST;

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(clearAllCaches());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    await clearAllCaches();
    await self.clients.claim();

    const windows = await self.clients.matchAll({ type: 'window' });
    await Promise.all(windows.map(async (client) => {
      try {
        await client.navigate(client.url);
      } catch (error) {
        console.warn('Failed to refresh yacd client after service worker cleanup.', error);
      }
    }));

    await self.registration.unregister();
  })());
});
