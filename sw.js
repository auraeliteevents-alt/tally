// A basic service worker to make the app installable.
// It doesn't do any caching yet, but it satisfies the PWA criteria.

self.addEventListener('install', (event) => {
  console.log('Service worker installing...');
  // You can add pre-caching logic here in the future.
});

self.addEventListener('fetch', (event) => {
  // For now, just pass the request through to the network.
  event.respondWith(fetch(event.request));
});
