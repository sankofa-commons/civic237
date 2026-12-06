export const OFFLINE_CACHE_NAME = "civic237-offline-v1";
export const LAST_CHECK_STORAGE_KEY = "civic237_last_update_check";
export const CACHED_ROUTES = ["/", "/lists/", "/assembly/", "/status/"];

export async function registerOfflineServiceWorker(): Promise<boolean> {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
    return false;
  }
  try {
    await navigator.serviceWorker.register("/sw.js", { scope: "/" });
    return true;
  } catch {
    return false;
  }
}

export async function checkOfflineCacheReady(): Promise<boolean> {
  if (typeof window === "undefined" || !("caches" in window)) {
    return false;
  }
  try {
    const cache = await window.caches.open(OFFLINE_CACHE_NAME);
    const matches = await Promise.all(
      CACHED_ROUTES.map((route) => cache.match(route)),
    );
    return matches.every(Boolean);
  } catch {
    return false;
  }
}

export async function syncOfflineBundle(): Promise<{ ok: boolean }> {
  if (typeof window === "undefined") {
    return { ok: false };
  }

  await registerOfflineServiceWorker();

  const probe = await fetch(`/?_cv=${Date.now()}`, { cache: "no-store" });
  if (!probe.ok) {
    return { ok: false };
  }

  if (!("caches" in window)) {
    return { ok: true };
  }

  const cache = await window.caches.open(OFFLINE_CACHE_NAME);
  const assetUrls = new Set<string>(["/icon.svg"]);

  for (const route of CACHED_ROUTES) {
    const res = await fetch(route, { cache: "no-store" });
    if (!res.ok) {
      return { ok: false };
    }
    const html = await res.clone().text();
    await cache.put(route, res);

    const matches = html.match(/\/_next\/static\/[^"'\s<>]+\.(?:js|css)/g);
    if (matches) {
      for (const assetPath of matches) {
        assetUrls.add(assetPath);
      }
    }
  }

  await Promise.all(
    Array.from(assetUrls).map(async (assetUrl) => {
      const existing = await cache.match(assetUrl);
      if (!existing) {
        await cache.add(assetUrl);
      }
    }),
  );

  return { ok: true };
}
