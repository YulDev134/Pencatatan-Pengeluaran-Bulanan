
const CACHE_NAME = "catatan-keuangan-v1";

const APP_FILES = [
    "./",
    "./index.html",
    "./style.css",
    "./app.js",
    "./manifest.json"
];

// Install Service Worker
self.addEventListener("install", (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => cache.addAll(APP_FILES))
            .then(() => self.skipWaiting())
    );
});

// Activate Service Worker
self.addEventListener("activate", (event) => {
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames
                    .filter((name) => name !== CACHE_NAME)
                    .map((name) => caches.delete(name))
            );
        }).then(() => self.clients.claim())
    );
});

// Mengambil file aplikasi
self.addEventListener("fetch", (event) => {

    const request = event.request;

    // Hanya menangani permintaan GET
    if (request.method !== "GET") return;

    const url = new URL(request.url);

    // Jangan cache permintaan Supabase/API
    if (url.origin !== self.location.origin) return;

    event.respondWith(
        fetch(request)
            .then((response) => {

                if (response.ok) {
                    const copy = response.clone();

                    caches.open(CACHE_NAME)
                        .then((cache) => {
                            cache.put(request, copy);
                        });
                }

                return response;
            })
            .catch(async () => {
                const cached = await caches.match(request);

                if (cached) return cached;

                if (request.mode === "navigate") {
                    return caches.match("./index.html");
                }

                return new Response("File tidak tersedia saat offline", {
                    status: 503
                });
            })
    );
});



