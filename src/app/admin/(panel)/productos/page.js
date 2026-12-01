import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { formatoPrecio } from "@/lib/formato";
import { BotonBorrar } from "@/components/admin/BotonBorrar";
import { Paginacion } from "@/components/Paginacion";
import { borrarProducto } from "../acciones";

// El panel depende de la sesión del administrador: puede esperar al servidor al navegar
export const instant = false;

const POR_PAGINA = 10;

// Arma la URL de la lista conservando el filtro de categoría
function urlLista({ cat, pagina }) {
  const params = new URLSearchParams();
  if (cat) params.set("cat", cat);
  if (pagina > 1) params.set("pagina", String(pagina));
  const consulta = params.toString();
  return consulta ? `/admin/productos?${consulta}` : "/admin/productos";
}

export default async function ProductosAdminPage({ searchParams }) {
  const { cat, pagina: paginaTexto } = await searchParams;
  const { supabase } = await requireAdmin();

  // Categorías con su número de productos, para las pestañas de filtro
  const { data: categorias } = await supabase
    .from("categorias")
    .select("id, nombre, identificador_url, productos(count)")
    .order("nombre");

  const categoriaActual = (categorias ?? []).find((c) => c.identificador_url === cat);
  const totalGeneral = (categorias ?? []).reduce((suma, c) => suma + (c.productos?.[0]?.count ?? 0), 0);

  const paginaPedida = Math.max(1, Number.parseInt(paginaTexto, 10) || 1);
  const desde = (paginaPedida - 1) * POR_PAGINA;

  let consulta = supabase
    .from("productos")
    .select("id, nombre, precio, existencias, emoji, activo, destacado, categorias(nombre)", { count: "exact" })
    .order("nombre")
    .range(desde, desde + POR_PAGINA - 1);
  if (categoriaActual) consulta = consulta.eq("id_categoria", categoriaActual.id);

  const { data: productos, count, error: errorConsulta } = await consulta;
  // Supabase responde PGRST103 cuando se pide una página más allá del final
  const fueraDeRango = errorConsulta?.code === "PGRST103";
  const error = fueraDeRango ? null : errorConsulta;

  const total = count ?? 0;
  const totalPaginas = Math.max(1, Math.ceil(total / POR_PAGINA));
  const filtro = categoriaActual?.identificador_url;

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Productos</h1>
        <Link href="/admin/productos/nuevo" className="rounded-lg bg-marca-700 px-4 py-2 text-sm font-semibold text-white hover:bg-marca-800">
          + Agregar producto
        </Link>
      </div>

      {/* Filtro por categoría */}
      <nav aria-label="Filtrar por categoría" className="mb-5 flex flex-wrap gap-2">
        <PestanaCategoria href={urlLista({})} activa={!categoriaActual} nombre="Todas" cantidad={totalGeneral} />
        {(categorias ?? []).map((c) => (
          <PestanaCategoria
            key={c.id}
            href={urlLista({ cat: c.identificador_url })}
            activa={categoriaActual?.id === c.id}
            nombre={c.nombre}
            cantidad={c.productos?.[0]?.count ?? 0}
          />
        ))}
      </nav>

      {error && <p className="mb-4 rounded-lg bg-red-50 p-3 text-red-700">No se pudieron cargar los productos.</p>}

      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white text-gray-900">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="bg-gray-50 text-left text-xs uppercase text-gray-500">
            <tr>
              <th className="px-4 py-3">Producto</th>
              <th className="px-4 py-3">Categoría</th>
              <th className="px-4 py-3 text-right">Precio</th>
              <th className="px-4 py-3 text-right">Existencias</th>
              <th className="px-4 py-3">Estado</th>
              <th className="px-4 py-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {(productos ?? []).map((p) => (
              <tr key={p.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-medium">{p.nombre}</td>
                <td className="px-4 py-3 text-gray-500">{p.categorias?.nombre}</td>
                <td className="px-4 py-3 text-right">{formatoPrecio.format(p.precio)}</td>
                <td className={`px-4 py-3 text-right ${p.existencias <= 5 ? "font-semibold text-orange-600" : ""}`}>{p.existencias}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${p.activo ? "bg-marca-100 text-marca-700" : "bg-gray-100 text-gray-500"}`}>
                    {p.activo ? "Activo" : "Oculto"}
                  </span>
                  {p.destacado && <span className="ml-1 rounded-full bg-yellow-100 px-2 py-0.5 text-xs font-semibold text-yellow-700">Destacado</span>}
                </td>
                <td className="space-x-4 px-4 py-3 text-right">
                  <Link href={`/admin/productos/${p.id}`} className="text-sm font-medium text-marca-700 hover:underline">Editar</Link>
                  <BotonBorrar accion={borrarProducto} id={p.id} nombre={p.nombre} />
                </td>
              </tr>
            ))}
            {!error && !productos?.length && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-gray-400">
                  {fueraDeRango ? (
                    <>Esta página no existe. <Link href={urlLista({ cat: filtro })} className="text-marca-700 hover:underline">Ir a la primera página</Link></>
                  ) : (
                    "No hay productos en esta categoría."
                  )}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {total > 0 && (
        <Paginacion
          pagina={paginaPedida}
          totalPaginas={totalPaginas}
          total={total}
          porPagina={POR_PAGINA}
          crearUrl={(n) => urlLista({ cat: filtro, pagina: n })}
        />
      )}
    </div>
  );
}

function PestanaCategoria({ href, activa, nombre, cantidad }) {
  return (
    <Link
      href={href}
      aria-current={activa ? "page" : undefined}
      className={`rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
        activa
          ? "border-marca-700 bg-marca-700 text-white"
          : "border-foreground/25 text-foreground/80 hover:border-marca-500 hover:text-marca-500"
      }`}
    >
      {nombre} <span className={activa ? "text-marca-100" : "text-foreground/50"}>({cantidad})</span>
    </Link>
  );
}
