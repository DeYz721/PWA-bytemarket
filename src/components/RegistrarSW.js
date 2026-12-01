"use client";

import { useEffect } from "react";

// Registra el service worker (public/sw.js) solo en producción.
// En desarrollo lo quita, junto con sus cachés, para que no muestre versiones viejas
// de las páginas mientras se programa. Para probarlo: npm run build && npm start.
export function RegistrarSW() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;

    if (process.env.NODE_ENV !== "production") {
      navigator.serviceWorker.getRegistrations().then((registros) => registros.forEach((r) => r.unregister()));
      caches.keys().then((nombres) => nombres.filter((n) => n.startsWith("bm-")).forEach((n) => caches.delete(n)));
      return;
    }

    navigator.serviceWorker
      .register("/sw.js", { scope: "/", updateViaCache: "none" })
      .catch((error) => console.error("No se pudo registrar el service worker:", error));
  }, []);

  return null;
}
