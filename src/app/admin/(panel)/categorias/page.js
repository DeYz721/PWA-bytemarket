import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { IconoCategoria } from "@/lib/iconosCategoria";
import { FormularioAdmin } from "@/components/admin/FormularioAdmin";
import { BotonBorrar } from "@/components/admin/BotonBorrar";
import { Campo, Casilla } from "@/components/admin/Campos";
import { guardarCategoria, borrarCategoria } from "../acciones";

// El panel depende de la sesión del administrador: puede esperar al servidor al navegar
export const instant = false;

export default async function CategoriasAdminPage({ searchParams }) {
  const { editar } = await searchParams;
  const { supabase } = await requireAdmin();
  const { data: categorias } = await supabase
    .from("categorias")
    .select("id, nombre, identificador_url, activo, productos(count)")
    .order("nombre");

  const editando = (categorias ?? []).find((c) => c.id === editar);

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <div>
        <h1 className="mb-6 text-2xl font-bold">Categorías</h1>
        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white text-gray-900">
          <table className="w-full min-w-[520px] text-sm">
            <thead className="bg-gray-50 text-left text-xs uppercase text-gray-500">
              <tr>
                <th className="px-4 py-3">Categoría</th>
                <th className="px-4 py-3">Identificador</th>
                <th className="px-4 py-3 text-right">Productos</th>
                <th className="px-4 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {(categorias ?? []).map((c) => (
                <tr key={c.id} className={c.id === editar ? "bg-marca-50" : "hover:bg-gray-50"}>
                  <td className="px-4 py-3 font-medium">
                    <IconoCategoria identificador={c.identificador_url} size={16} className="mr-2 inline -translate-y-px text-marca-700" />{c.nombre}
                    {!c.activo && <span className="ml-2 rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-500">Oculta</span>}
                  </td>
                  <td className="px-4 py-3 text-gray-500">{c.identificador_url}</td>
                  <td className="px-4 py-3 text-right">{c.productos?.[0]?.count ?? 0}</td>
                  <td className="space-x-4 px-4 py-3 text-right">
                    <Link href={`/admin/categorias?editar=${c.id}`} className="font-medium text-marca-700 hover:underline">Editar</Link>
                    <BotonBorrar accion={borrarCategoria} id={c.id} nombre={c.nombre} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div>
        <h2 className="mb-6 text-2xl font-bold">{editando ? "Editar categoría" : "Nueva categoría"}</h2>
        <FormularioAdmin
          key={editando?.id ?? "nueva"}
          accion={guardarCategoria}
          id={editando?.id}
          cancelarHref={editando ? "/admin/categorias" : undefined}
        >
          <Campo etiqueta="Nombre *" name="nombre" required defaultValue={editando?.nombre} />
          <Campo
            etiqueta="Identificador para la URL"
            name="identificador_url"
            defaultValue={editando?.identificador_url}
            ayuda="Si lo dejas vacío se genera del nombre. Ej. tarjetas-madre"
          />
          <Casilla etiqueta="Activa (visible en la tienda)" name="activo" defaultChecked={editando?.activo ?? true} />
        </FormularioAdmin>
      </div>
    </div>
  );
}
