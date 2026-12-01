"use client";

import { useEffect } from "react";

// Registra el service worker (public/service-worker.js) solo en producción.
// En desarrollo lo quita, junto con sus cachés, para que no muestre versiones viejas
// de las páginas mientras se programa. Para probarlo: npm run build && npm start.
export function RegistrarServiceWorker() {
  useEffect(() => {
    // Los navegadores solo permiten service workers en sitios seguros: HTTPS o localhost.
    // Por ejemplo, en http://192.168.x.x no existe y la tienda no funciona sin conexión.
    if (!("serviceWorker" in navigator)) {
      if (!window.isSecureContext) {
        console.warn(
          "Service worker desactivado: esta dirección no es segura (usa HTTPS o http://localhost). " +
            "Sin conexión, la tienda no se podrá ver.",
        );
      }
      return;
    }

    if (process.env.NODE_ENV !== "production") {
      navigator.serviceWorker.getRegistrations().then((registros) => registros.forEach((r) => r.unregister()));
      caches.keys().then((nombres) => nombres.filter((n) => n.startsWith("bm-")).forEach((n) => caches.delete(n)));
      return;
    }

    navigator.serviceWorker
      .register("/service-worker.js", { scope: "/", updateViaCache: "none" })
      .catch((error) => console.error("No se pudo registrar el service worker:", error));
  }, []);

  return null;
}

const CLAVE_USUARIO = "bytemarket-usuario-sw";

// Las páginas guardadas sin conexión llevan el menú del usuario (su nombre). Si el usuario
// cambió desde la última vez (inició o cerró sesión), se pide al service worker que las vuelva
// a descargar, para que sin internet no se vea la cuenta anterior.
export function avisarUsuarioActual(idUsuario) {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
  const actual = idUsuario ?? "visitante";
  if (localStorage.getItem(CLAVE_USUARIO) === actual) return;
  navigator.serviceWorker.ready
    .then((registro) => {
      registro.active?.postMessage({ tipo: "usuario-cambio" });
      localStorage.setItem(CLAVE_USUARIO, actual);
    })
    .catch(() => {});
}
