"use client";

import { useSyncExternalStore } from "react";
import { WifiOff } from "lucide-react";

function suscribir(avisar) {
  window.addEventListener("online", avisar);
  window.addEventListener("offline", avisar);
  return () => {
    window.removeEventListener("online", avisar);
    window.removeEventListener("offline", avisar);
  };
}

// Aviso fijo mientras el navegador no tiene conexión
export function AvisoSinConexion() {
  const sinConexion = useSyncExternalStore(suscribir, () => !navigator.onLine, () => false);
  if (!sinConexion) return null;

  return (
    <div
      role="status"
      className="fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-xl items-start gap-3 rounded-xl border border-amber-900 bg-zinc-950/90 p-4 text-sm text-amber-100 shadow-2xl shadow-black/50 backdrop-blur-xl"
    >
      <WifiOff size={18} className="mt-0.5 shrink-0 text-amber-300" aria-hidden="true" />
      <p>
        <strong className="font-semibold text-amber-200">Sin conexión.</strong> Estás viendo la versión guardada de la
        tienda: el catálogo, algunos productos y el configurador funcionan; precios y existencias pueden no estar al día.
      </p>
    </div>
  );
}
