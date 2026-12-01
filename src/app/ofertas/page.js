import { Suspense } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatoPrecio } from "@/lib/formato";
import { ImagenProducto } from "@/components/ImagenProducto";
import { IconoCategoria } from "@/lib/iconosCategoria";

export default function OfertasPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      {/* Banner */}
      <div className="rounded-2xl border border-zinc-800 bg-gradient-to-r from-marca-950 via-zinc-900 to-zinc-900 p-8 sm:p-12 text-center mb-10">
        <h1 className="text-3xl sm:text-4xl font-extrabold mb-2">Ofertas de la semana</h1>
        <p className="text-zinc-300 text-lg">Descuentos exclusivos en componentes seleccionados.</p>
      </div>

      <Suspense fallback={<CargandoOfertas />}>
        <ListaOfertas />
      </Suspense>
    </div>
  );
}

// Promociones vigentes desde Supabase (las reglas RLS ya filtran las activas)
async function ListaOfertas() {
  const supabase = await createClient();
  const { data: ofertas, error } = await supabase
    .from("promociones")
    .select("id, precio_oferta, productos(id, nombre, precio, precio_anterior, emoji, url_imagen, categorias(identificador_url))")
    .eq("activo", true);

  if (error) {
    return <p className="rounded-lg border border-red-900 bg-red-950/50 text-red-200 p-4">No se pudieron cargar las ofertas.</p>;
  }

  if (ofertas.length === 0) {
    return <p className="text-center py-16 text-zinc-500">Por ahora no hay ofertas activas.</p>;
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {ofertas.map(({ id, precio_oferta, productos: prod }) => {
        const antes = prod.precio_anterior ?? prod.precio;
        const descuento = Math.round((1 - precio_oferta / antes) * 100);
        return (
          <Link
            key={id}
            href={`/producto?id=${prod.id}`}
            className="group relative rounded-xl border border-zinc-800 bg-zinc-900 p-5 hover:border-marca-500 transition-colors"
          >
            {/* Badge descuento */}
            {descuento > 0 && (
              <span className="absolute top-3 right-3 z-10 rounded-full bg-red-500 text-white text-xs font-bold px-2 py-0.5">
                -{descuento}%
              </span>
            )}

            <div className="flex items-center justify-center h-28 bg-zinc-800 rounded-lg mb-4 text-marca-400">
              <ImagenProducto producto={prod} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"><IconoCategoria identificador={prod.categorias?.identificador_url} size={44} strokeWidth={1.3} /></ImagenProducto>
            </div>
            <h3 className="font-semibold text-white">{prod.nombre}</h3>
            <div className="flex items-center gap-2 mt-2">
              <span className="text-lg font-bold text-marca-400">{formatoPrecio.format(precio_oferta)}</span>
              {antes > precio_oferta && (
                <span className="text-sm text-zinc-500 line-through">{formatoPrecio.format(antes)}</span>
              )}
            </div>
          </Link>
        );
      })}
    </div>
  );
}

function CargandoOfertas() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {Array.from({ length: 4 }, (_, i) => (
        <div key={i} className="animate-pulse h-52 rounded-xl bg-zinc-800" />
      ))}
    </div>
  );
}

