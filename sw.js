// sw.js - the "service worker": a helper that keeps a copy of the app on the phone
// so it still opens with no signal.

const CACHE = "snapfix";

// the files to keep a copy of
const FILES = [
    "./",
    "./index.html",
    "./maintenance.html",
    "./styles.css",
    "./app.js",
    "./maintenance.js",
    "./manifest.json",
    "./icon-192.png",
    "./icon-512.png"
];

// 1. when the app is first opened: save a copy of every file
self.addEventListener("install", function(event) {
    event.waitUntil(
        caches.open(CACHE).then(function(cache) {
            return cache.addAll(FILES);
        })
    );
});

// 2. every time the app asks for a file:
//    - give the saved copy straight away (fast, works with no signal)
//    - and, if there is signal, quietly fetch the newest version for next time
self.addEventListener("fetch", function(event) {
    if (event.request.method !== "GET") {
        return;
    }
    if (!event.request.url.startsWith(self.location.origin)) {
        return;
    }
    event.respondWith(
        caches.open(CACHE).then(function(cache) {
            return cache.match(event.request).then(function(saved) {
                const fresh = fetch(event.request).then(function(response) {
                    if (response.ok) {
                        cache.put(event.request, response.clone());
                    }
                    return response;
                }).catch(function() {
                    return saved;
                });
                return saved || fresh;
            });
        })
    );
});
