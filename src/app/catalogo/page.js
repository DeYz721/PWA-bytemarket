import { Suspense } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatoPrecio } from "@/lib/formato";
import { ImagenProducto } from "@/components/ImagenProducto";
import { IconoCategoria } from "@/lib/iconosCategoria";
import { Paginacion } from "@/components/Paginacion";

const POR_PAGINA = 8;

// Dirección del catálogo conservando la categoría elegida
function urlCatalogo({ cat, pagina }) {
  const params = new URLSearchParams();
  if (cat) params.set("cat", cat);
  if (pagina > 1) params.set("pagina", String(pagina));
  const consulta = params.toString();
  return consulta ? `/catalogo?${consulta}` : "/catalogo";
}

export default function CatalogoPage({ searchParams }) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      {/* Encabezado */}
      <h1 className="text-3xl font-bold mb-2">Catálogo</h1>
      <p className="text-zinc-400 mb-8">Explora todos nuestros componentes de hardware.</p>

      <Suspense fallback={<CargandoProductos />}>
        <ListaProductos searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

// Lee categorías y productos desde Supabase
async function ListaProductos({ searchParams }) {
  const { cat, pagina: paginaTexto } = await searchParams;
  const pagina = Math.max(1, Number.parseInt(paginaTexto, 10) || 1);
  const desde = (pagina - 1) * POR_PAGINA;
  const supabase = await createClient();

  const { data: categorias } = await supabase
    .from("categorias")
    .select("nombre, identificador_url")
    .eq("activo", true)
    .order("nombre");

  let consulta = supabase
    .from("productos")
    .select("id, nombre, precio, precio_anterior, existencias, emoji, url_imagen, categorias!inner(nombre, identificador_url)", { count: "exact" })
    .eq("activo", true)
    .order("nombre")
    .range(desde, desde + POR_PAGINA - 1);

  if (cat) {
    consulta = consulta.eq("categorias.identificador_url", cat);
  }

  const { data: productos, count, error: errorConsulta } = await consulta;
  // Supabase responde PGRST103 cuando se pide una página más allá del final
  const fueraDeRango = errorConsulta?.code === "PGRST103";
  const error = fueraDeRango ? null : errorConsulta;
  const total = count ?? 0;
  const totalPaginas = Math.max(1, Math.ceil(total / POR_PAGINA));

  return (
    <>
      {/* Filtros */}
      <div className="flex flex-wrap gap-2 mb-8">
        <FiltroCategoria href="/catalogo" activo={!cat} nombre="Todos" />
        {(categorias ?? []).map((c) => (
          <FiltroCategoria
            key={c.identificador_url}
            href={`/catalogo?cat=${c.identificador_url}`}
            activo={cat === c.identificador_url}
            nombre={c.nombre}
          />
        ))}
      </div>

      {error && (
        <p className="rounded-lg border border-red-900 bg-red-950/50 text-red-200 p-4">
          No se pudieron cargar los productos. Revisa tu conexión e inténtalo de nuevo.
        </p>
      )}

      {fueraDeRango && (
        <p className="text-center py-16 text-zinc-500">
          Esta página no existe. <Link href={urlCatalogo({ cat })} className="text-marca-400 hover:underline">Ir a la primera página</Link>
        </p>
      )}

      {!error && !fueraDeRango && productos.length === 0 && (
        <p className="text-center py-16 text-zinc-500">No hay productos en esta categoría.</p>
      )}

      {/* Grid de productos */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {(productos ?? []).map((prod) => (
          <Link
            key={prod.id}
            href={`/producto?id=${prod.id}`}
            className="group rounded-xl border border-zinc-800 bg-zinc-900 p-5 hover:border-marca-500 transition-colors"
          >
            <div className="flex items-center justify-center h-28 bg-zinc-800 rounded-lg mb-4 text-marca-400">
              <ImagenProducto producto={prod} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"><IconoCategoria identificador={prod.categorias.identificador_url} size={44} strokeWidth={1.3} /></ImagenProducto>
            </div>
            <span className="text-xs font-medium text-marca-400 uppercase">{prod.categorias.nombre}</span>
            <h3 className="font-semibold text-white mt-1">{prod.nombre}</h3>
            <div className="flex items-baseline gap-2 mt-3">
              <p className="text-lg font-bold text-marca-400">{formatoPrecio.format(prod.precio)}</p>
              {prod.precio_anterior && (
                <p className="text-sm text-zinc-500 line-through">{formatoPrecio.format(prod.precio_anterior)}</p>
              )}
            </div>
            <p className="text-xs text-zinc-500 mt-1">
              {prod.existencias > 0 ? `${prod.existencias} disponibles` : "Agotado"}
            </p>
          </Link>
        ))}
      </div>

      {total > 0 && (
        <Paginacion
          className="mt-8"
          pagina={pagina}
          totalPaginas={totalPaginas}
          total={total}
          porPagina={POR_PAGINA}
          crearUrl={(n) => urlCatalogo({ cat, pagina: n })}
        />
      )}
    </>
  );
}

function FiltroCategoria({ href, activo, nombre }) {
  return (
    <Link
      href={href}
      className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
        activo
          ? "bg-marca-700 text-white border-marca-700"
          : "border-zinc-700 text-zinc-300 hover:border-marca-500 hover:text-marca-400"
      }`}
    >
      {nombre}
    </Link>
  );
}

function CargandoProductos() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} className="animate-pulse rounded-xl border border-zinc-800 bg-zinc-900 p-5">
          <div className="h-28 bg-zinc-800 rounded-lg mb-4" />
          <div className="h-3 w-1/3 bg-zinc-800 rounded mb-2" />
          <div className="h-4 w-4/5 bg-zinc-800 rounded mb-3" />
          <div className="h-5 w-1/2 bg-zinc-800 rounded" />
        </div>
      ))}
    </div>
  );
}
