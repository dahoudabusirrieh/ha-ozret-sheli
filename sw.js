// העוזרת שלי — service worker for Web Push (iOS 16.4+ home-screen PWA)
self.addEventListener("install", (e) => { self.skipWaiting(); });
self.addEventListener("activate", (e) => { e.waitUntil(self.clients.claim()); });

self.addEventListener("push", (event) => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch (e) {
    data = { body: event.data ? event.data.text() : "" };
  }
  const title = data.title || "העוזרת שלי 🌸";
  const options = {
    body: data.body || "יש לך תזכורת",
    icon: "icon.svg",
    badge: "icon.svg",
    tag: data.tag || "ha-ozret-reminder",
    renotify: true,
    // Alarm pushes: stay on screen + strong vibration where the OS honors it
    // (Android yes; iOS ignores vibrate/requireInteraction and uses its own
    // notification sound/vibration from phone settings).
    ...(data.alarm ? {
      requireInteraction: true,
      vibrate: [500, 200, 500, 200, 800],
    } : {}),
    dir: "rtl",
    lang: "he",
    data: { url: data.url || "./" },
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || "./";
  event.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const w of wins) { if ("focus" in w) { w.navigate(url); return w.focus(); } }
    return self.clients.openWindow(url);
  })());
});
