import Link from "next/link";
import { Cpu, House, LayoutGrid, WifiOff } from "lucide-react";

export const metadata = { title: "Sin conexión | ByteMarket" };

// La muestra el service worker cuando no hay internet y la página pedida no está guardada
export default function OfflinePage() {
  const enlaces = [
    { href: "/", texto: "Inicio", icono: House },
    { href: "/catalogo", texto: "Catálogo", icono: LayoutGrid },
    { href: "/configurador", texto: "Configurador", icono: Cpu },
  ];

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-6 py-16 text-center">
      <WifiOff size={44} strokeWidth={1.5} className="mb-4 text-zinc-500" />
      <h1 className="text-2xl font-bold">Sin conexión</h1>
      <p className="mt-2 text-zinc-400">
        Esta página no está guardada en tu dispositivo. Mientras vuelve el internet, puedes usar estas secciones:
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {enlaces.map(({ href, texto, icono: Icono }) => (
          <Link
            key={href}
            href={href}
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-700 px-4 py-2.5 font-semibold text-zinc-200 transition hover:border-marca-500 hover:text-marca-400"
          >
            <Icono size={18} /> {texto}
          </Link>
        ))}
      </div>
    </div>
  );
}
