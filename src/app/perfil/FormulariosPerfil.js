"use client";

import { useActionState, useState } from "react";
import { MapPin, Pencil, Plus, Trash2 } from "lucide-react";
import { actualizarNombre, agregarDireccion, eliminarDireccion } from "./acciones";

const claseCampo =
  "mt-1 w-full rounded-lg border border-white/15 bg-zinc-950/70 px-3 py-2 text-sm font-normal text-white focus:border-marca-500 focus:outline-none";
const claseBoton =
  "flex w-full items-center justify-center gap-2 rounded-lg border border-zinc-800 py-2 text-sm font-medium transition-colors hover:border-marca-500";

// Nombre del cliente con botón para editarlo
export function EditarNombre({ nombre, children }) {
  const [editando, setEditando] = useState(false);
  // Al guardar bien, se cierra el formulario
  const [estado, accion, enviando] = useActionState(async (previo, datos) => {
    const resultado = await actualizarNombre(previo, datos);
    if (resultado?.ok) setEditando(false);
    return resultado;
  }, null);

  if (!editando) {
    return (
      <>
        <h2 className="text-xl font-bold">{nombre || "Sin nombre"}</h2>
        {estado?.ok && <p className="mt-1 text-xs text-marca-400">Nombre actualizado.</p>}
        {children}
        <button type="button" onClick={() => setEditando(true)} className={`${claseBoton} mt-6`}>
          <Pencil size={15} /> Editar perfil
        </button>
      </>
    );
  }

  return (
    <form action={accion} className="mt-2 space-y-3 text-left">
      <label className="block text-sm font-medium">
        Nombre completo
        <input name="nombre" defaultValue={nombre} required minLength={2} maxLength={80} autoComplete="name" className={claseCampo} autoFocus />
      </label>
      {estado?.error && <p className="text-sm text-red-400">{estado.error}</p>}
      <div className="flex gap-2">
        <button type="submit" disabled={enviando} className="flex-1 rounded-lg bg-marca-600 py-2 text-sm font-semibold text-white hover:bg-marca-500 disabled:opacity-60">
          {enviando ? "Guardando…" : "Guardar"}
        </button>
        <button type="button" onClick={() => setEditando(false)} className="flex-1 rounded-lg border border-zinc-700 py-2 text-sm font-medium hover:border-zinc-500">
          Cancelar
        </button>
      </div>
    </form>
  );
}

// Lista de direcciones del cliente, con alta y baja
export function Direcciones({ direcciones }) {
  const [abierto, setAbierto] = useState(false);
  const [agregando, setAgregando] = useState(direcciones.length === 0);
  const [estado, accion, enviando] = useActionState(async (previo, datos) => {
    const resultado = await agregarDireccion(previo, datos);
    if (resultado?.ok) setAgregando(false);
    return resultado;
  }, null);

  return (
    <div className="text-left">
      <button type="button" onClick={() => setAbierto((valor) => !valor)} className={claseBoton} aria-expanded={abierto}>
        <MapPin size={15} /> Direcciones ({direcciones.length})
      </button>

      {abierto && (
        <div className="mt-3 space-y-3">
          {direcciones.map((direccion) => (
            <div key={direccion.id} className="flex items-start justify-between gap-3 rounded-lg border border-zinc-800 bg-zinc-950/50 p-3 text-sm">
              <div className="text-zinc-300">
                <p className="font-semibold text-white">{direccion.nombre_destinatario}</p>
                <p>{direccion.direccion_linea_1}{direccion.colonia ? `, ${direccion.colonia}` : ""}</p>
                <p>{direccion.ciudad}, {direccion.estado}, C.P. {direccion.codigo_postal}</p>
                {direccion.telefono && <p className="text-zinc-500">Tel. {direccion.telefono}</p>}
              </div>
              <form action={eliminarDireccion}>
                <input type="hidden" name="id" value={direccion.id} />
                <button type="submit" className="rounded p-1 text-zinc-500 hover:text-red-400" aria-label="Eliminar dirección" title="Eliminar dirección">
                  <Trash2 size={16} />
                </button>
              </form>
            </div>
          ))}

          {direcciones.length === 0 && !agregando && <p className="text-sm text-zinc-500">Aún no tienes direcciones guardadas.</p>}

          {agregando ? (
            <form action={accion} className="space-y-2 rounded-lg border border-zinc-800 p-3">
              <Campo nombre="nombre_destinatario" etiqueta="Quién recibe" requerido autoComplete="name" />
              <Campo nombre="direccion_linea_1" etiqueta="Calle y número" requerido autoComplete="address-line1" />
              <Campo nombre="colonia" etiqueta="Colonia" />
              <div className="grid grid-cols-2 gap-2">
                <Campo nombre="ciudad" etiqueta="Ciudad" requerido autoComplete="address-level2" />
                <Campo nombre="estado" etiqueta="Estado" requerido autoComplete="address-level1" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Campo nombre="codigo_postal" etiqueta="Código postal" requerido autoComplete="postal-code" inputMode="numeric" pattern="\d{5}" maxLength={5} />
                <Campo nombre="telefono" etiqueta="Teléfono" autoComplete="tel" type="tel" />
              </div>
              {estado?.error && <p className="text-sm text-red-400">{estado.error}</p>}
              <div className="flex gap-2 pt-1">
                <button type="submit" disabled={enviando} className="flex-1 rounded-lg bg-marca-600 py-2 text-sm font-semibold text-white hover:bg-marca-500 disabled:opacity-60">
                  {enviando ? "Guardando…" : "Guardar dirección"}
                </button>
                <button type="button" onClick={() => setAgregando(false)} className="rounded-lg border border-zinc-700 px-3 py-2 text-sm hover:border-zinc-500">
                  Cancelar
                </button>
              </div>
            </form>
          ) : (
            <button type="button" onClick={() => setAgregando(true)} className="flex items-center gap-1.5 text-sm font-medium text-marca-400 hover:text-marca-300">
              <Plus size={15} /> Agregar dirección
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function Campo({ nombre, etiqueta, requerido = false, ...resto }) {
  return (
    <label className="block text-xs font-medium text-zinc-300">
      {etiqueta}
      {requerido && <span className="text-red-400"> *</span>}
      <input name={nombre} required={requerido} className={claseCampo} {...resto} />
    </label>
  );
}
