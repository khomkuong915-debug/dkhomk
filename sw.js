const CACHE_NAME = "dkhomk-v3";

const FILES_TO_CACHE = [
    "./",
    "./index.html",
    "./manifest.json"
];

self.addEventListener("install", event => {
    event.waitUntil(
        caches.open(CACHE_NAME).then(cache => {
            return cache.addAll(FILES_TO_CACHE);
        })
    );
    self.skipWaiting();
});

self.addEventListener("activate", event => {
    event.waitUntil(
        caches.keys().then(keys => Promise.all(
            keys.filter(key => key !== CACHE_NAME)
                .map(key => caches.delete(key))
        ))
    );
    self.clients.claim();
});

self.addEventListener("fetch", event => {
    if (event.request.method !== "GET") return;

    if (event.request.mode === "navigate") {
        event.respondWith(
            fetch(event.request).catch(function() {
                return caches.match("./index.html");
            })
        );
        return;
    }

    event.respondWith(
        fetch(event.request).then(function(response) {
            if (response.ok) {
                var copy = response.clone();
                caches.open(CACHE_NAME).then(function(cache) {
                    cache.put(event.request, copy);
                });
            }
            return response;
        }).catch(function() {
            return caches.match(event.request);
        })
    );
});
