import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LogOut, Package, UserRound } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { cerrarSesion } from "@/app/login/acciones";
import { formatoPrecio } from "@/lib/formato";
import { EditarNombre, Direcciones } from "./FormulariosPerfil";

export const metadata = { title: "Mi perfil | ByteMarket" };

// Estados de pedido de la base de datos (en inglés) -> texto y color para el cliente
const ESTADOS = {
  pending: { texto: "Pendiente", clase: "bg-zinc-800 text-zinc-300 ring-zinc-700" },
  processing: { texto: "En preparación", clase: "bg-sky-950 text-sky-300 ring-sky-900" },
  shipped: { texto: "En camino", clase: "bg-yellow-950 text-yellow-300 ring-yellow-900" },
  delivered: { texto: "Entregado", clase: "bg-marca-950 text-marca-300 ring-marca-900" },
  cancelled: { texto: "Cancelado", clase: "bg-red-950 text-red-300 ring-red-900" },
};

const fechaCorta = new Intl.DateTimeFormat("es-MX", { day: "2-digit", month: "2-digit", year: "numeric" });
const mesYAnio = new Intl.DateTimeFormat("es-MX", { month: "long", year: "numeric" });

export default function PerfilPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="mb-8 text-3xl font-bold">Mi Perfil</h1>
      {/* Los datos dependen de la sesión: se leen dentro de Suspense */}
      <Suspense fallback={<p className="text-zinc-500">Cargando tu perfil…</p>}>
        <ContenidoPerfil />
      </Suspense>
    </div>
  );
}

async function ContenidoPerfil() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [{ data: perfil }, { data: pedidos, error: errorPedidos }, { data: direcciones }] = await Promise.all([
    supabase.from("perfiles").select("nombre_completo, creado_en").eq("id", user.id).maybeSingle(),
    supabase
      .from("pedidos")
      .select("id, numero_pedido, estado, total, realizado_en, articulos_pedido(nombre_producto, cantidad)")
      .eq("id_usuario", user.id)
      .order("realizado_en", { ascending: false }),
    supabase
      .from("direcciones")
      .select("id, nombre_destinatario, telefono, direccion_linea_1, colonia, ciudad, estado, codigo_postal")
      .eq("id_usuario", user.id),
  ]);
  if (errorPedidos) console.error("No se pudieron cargar los pedidos:", errorPedidos);

  const alta = new Date(perfil?.creado_en ?? user.created_at);
  const miembroDesde = mesYAnio.format(alta).replace(/^\p{L}/u, (letra) => letra.toUpperCase());

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
      {/* Tarjeta de perfil */}
      <div className="h-fit rounded-xl border border-zinc-800 bg-zinc-900 p-6 text-center">
        <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-marca-950 text-marca-400 ring-1 ring-marca-900">
          <UserRound size={38} strokeWidth={1.5} />
        </div>
        <EditarNombre nombre={perfil?.nombre_completo ?? ""}>
          <p className="break-all text-sm text-zinc-400">{user.email}</p>
          <p className="mt-1 text-xs text-zinc-500">Miembro desde {miembroDesde}</p>
        </EditarNombre>

        <div className="mt-6 space-y-2">
          <Direcciones direcciones={direcciones ?? []} />
          <form action={cerrarSesion}>
            <button type="submit" className="flex w-full items-center justify-center gap-2 rounded-lg border border-red-900 py-2 text-sm font-medium text-red-400 transition-colors hover:bg-red-950/40">
              <LogOut size={15} /> Cerrar sesión
            </button>
          </form>
        </div>
      </div>

      {/* Historial de pedidos */}
      <div className="lg:col-span-2">
        <h2 className="mb-4 text-lg font-bold">Historial de Pedidos</h2>
        {errorPedidos ? (
          <p className="rounded-xl border border-zinc-800 bg-zinc-900 p-5 text-sm text-zinc-400">
            No se pudieron cargar tus pedidos. Recarga la página para intentarlo de nuevo.
          </p>
        ) : pedidos?.length ? (
          <div className="space-y-4">
            {pedidos.map((pedido) => {
              const estado = ESTADOS[pedido.estado] ?? ESTADOS.pending;
              const articulos = pedido.articulos_pedido ?? [];
              const piezas = articulos.reduce((suma, articulo) => suma + articulo.cantidad, 0);
              return (
                <details key={pedido.id} className="group rounded-xl border border-zinc-800 bg-zinc-900 p-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4">
                    <div>
                      <p className="font-semibold text-white">Pedido #{pedido.numero_pedido}</p>
                      <p className="text-sm text-zinc-500">
                        {fechaCorta.format(new Date(pedido.realizado_en))} · {piezas} {piezas === 1 ? "producto" : "productos"}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-white">{formatoPrecio.format(pedido.total)}</p>
                      <span className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${estado.clase}`}>
                        {estado.texto}
                      </span>
                    </div>
                  </summary>
                  <ul className="mt-4 space-y-1 border-t border-zinc-800 pt-3 text-sm text-zinc-300">
                    {articulos.map((articulo, indice) => (
                      <li key={indice} className="flex justify-between gap-4">
                        <span>{articulo.nombre_producto}</span>
                        <span className="text-zinc-500">×{articulo.cantidad}</span>
                      </li>
                    ))}
                  </ul>
                </details>
              );
            })}
          </div>
        ) : (
          <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-8 text-center">
            <Package size={32} strokeWidth={1.5} className="mx-auto text-zinc-600" />
            <p className="mt-3 font-medium">Aún no tienes pedidos</p>
            <p className="mt-1 text-sm text-zinc-500">Cuando hagas una compra, aparecerá aquí.</p>
            <Link href="/catalogo" className="mt-4 inline-block text-sm font-medium text-marca-400 hover:text-marca-300">
              Ver catálogo
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
