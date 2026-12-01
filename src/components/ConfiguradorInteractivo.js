"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Check, CircleAlert, RotateCcw, ShoppingBag } from "lucide-react";
import { formatoPrecio } from "@/lib/formato";
import { ImagenProducto } from "@/components/ImagenProducto";
import { iconoCategoria } from "@/lib/iconosCategoria";

// La tarjeta madre va primero: las demás piezas se filtran según ella
const slots = [
  { tipo: "motherboard", label: "Tarjeta madre", icono: "tarjetas-madre", categorias: ["tarjetas-madre", "motherboard"] },
  { tipo: "cpu", label: "Procesador", icono: "procesadores", categorias: ["procesadores"] },
  { tipo: "gpu", label: "Tarjeta gráfica", icono: "gpu", categorias: ["gpu", "tarjetas-graficas"] },
  { tipo: "ram", label: "Memoria RAM", icono: "ram", categorias: ["ram", "memorias-ram"] },
  { tipo: "storage", label: "Almacenamiento", icono: "almacenamiento", categorias: ["almacenamiento", "storage"] },
  { tipo: "psu", label: "Fuente de poder", icono: "fuentes", categorias: ["fuentes", "fuentes-de-poder", "psu"] },
  { tipo: "case", label: "Gabinete", icono: "gabinetes", categorias: ["gabinetes", "case"] },
];

function tipoDeProducto(producto) {
  const tipo = producto.compatibilidad?.component_type;
  if (slots.some((slot) => slot.tipo === tipo)) return tipo;
  return slots.find((slot) => slot.categorias.includes(producto.categorias?.identificador_url))?.tipo;
}

function valorDe(producto, clave) {
  const valor = producto?.compatibilidad?.[clave];
  if (Array.isArray(valor)) return valor.map(String);
  return valor == null || valor === "" ? [] : [String(valor)];
}

// Junta los valores de varias claves; "DDR4/DDR5" cuenta como dos valores
function valoresDe(producto, ...claves) {
  return claves
    .flatMap((clave) => valorDe(producto, clave))
    .flatMap((valor) => valor.split("/"))
    .map((valor) => valor.trim())
    .filter(Boolean);
}

// Si a alguno de los dos le falta el dato, no se puede descartar la pieza
function coinciden(valoresA, valoresB) {
  return !valoresA.length || !valoresB.length || valoresA.some((valor) => valoresB.includes(valor));
}

// Piezas que dependen de la tarjeta madre; las demás (GPU, almacenamiento, fuente) se muestran todas
const reglasTarjetaMadre = {
  cpu: (cpu, placa) =>
    coinciden(valoresDe(cpu, "socket"), valoresDe(placa, "socket")) &&
    coinciden(valoresDe(cpu, "memory_type"), valoresDe(placa, "memory_type", "memory_types")),
  ram: (ram, placa) => coinciden(valoresDe(ram, "memory_type"), valoresDe(placa, "memory_type", "memory_types")),
  case: (gabinete, placa) =>
    coinciden(valoresDe(placa, "form_factor", "motherboard_form_factor"), valoresDe(gabinete, "motherboard_form_factors")),
};

function esCompatible(tipo, producto, placa) {
  const regla = reglasTarjetaMadre[tipo];
  return !placa || !regla || regla(producto, placa);
}

function revisarCompatibilidad(seleccion) {
  const problemas = [];
  const cpu = seleccion.cpu;
  const motherboard = seleccion.motherboard;
  const ram = seleccion.ram;
  const psu = seleccion.psu;
  const gpu = seleccion.gpu;
  const gabinete = seleccion.case;

  const socketCpu = valorDe(cpu, "socket");
  const socketMotherboard = valorDe(motherboard, "socket");
  if (socketCpu.length && socketMotherboard.length && !socketCpu.some((socket) => socketMotherboard.includes(socket))) {
    problemas.push(`El socket del procesador (${socketCpu.join(", ")}) no coincide con el de la tarjeta madre (${socketMotherboard.join(", ")}).`);
  }

  const tipoRam = valorDe(ram, "memory_type");
  const tipoRamMotherboard = [...valorDe(motherboard, "memory_type"), ...valorDe(motherboard, "memory_types")];
  if (tipoRam.length && tipoRamMotherboard.length && !tipoRam.some((tipo) => tipoRamMotherboard.includes(tipo))) {
    problemas.push(`El tipo de memoria RAM (${tipoRam.join(", ")}) no coincide con la tarjeta madre.`);
  }

  const formatoMotherboard = [...valorDe(motherboard, "form_factor"), ...valorDe(motherboard, "motherboard_form_factor")];
  const formatosGabinete = valorDe(gabinete, "motherboard_form_factors");
  if (formatoMotherboard.length && formatosGabinete.length && !formatoMotherboard.some((formato) => formatosGabinete.includes(formato))) {
    problemas.push("El formato de la tarjeta madre no está contemplado por el gabinete.");
  }

  const potenciaFuente = Number(valorDe(psu, "wattage")[0]);
  const consumoEstimado = Number(valorDe(cpu, "tdp_watts")[0] || 0) + Number(valorDe(gpu, "tdp_watts")[0] || 0) + 100;
  if (psu && potenciaFuente && (cpu || gpu) && consumoEstimado > potenciaFuente) {
    problemas.push(`La fuente (${potenciaFuente} W) podría ser insuficiente para el consumo estimado de ${consumoEstimado} W.`);
  }

  return problemas;
}

export function ConfiguradorInteractivo({ productos }) {
  const [seleccion, setSeleccion] = useState({});
  const [aviso, setAviso] = useState("");
  const productosPorTipo = useMemo(() => {
    const porTipo = Object.fromEntries(slots.map(({ tipo }) => [tipo, []]));
    for (const producto of productos) {
      const tipo = tipoDeProducto(producto);
      if (tipo && porTipo[tipo]) porTipo[tipo].push(producto);
    }
    return porTipo;
  }, [productos]);

  const placa = seleccion.motherboard;
  const opcionesPorTipo = useMemo(
    () => Object.fromEntries(
      slots.map(({ tipo }) => [tipo, productosPorTipo[tipo].filter((producto) => esCompatible(tipo, producto, placa))]),
    ),
    [productosPorTipo, placa],
  );

  const cantidad = Object.keys(seleccion).length;
  const total = Object.values(seleccion).reduce((suma, producto) => suma + Number(producto.precio), 0);
  const problemas = revisarCompatibilidad(seleccion);
  const porcentaje = Math.round((cantidad / slots.length) * 100);

  function cambiarSeleccion(tipo, id) {
    const producto = (productosPorTipo[tipo] ?? []).find((opcion) => opcion.id === id);
    const nueva = { ...seleccion };
    if (producto) nueva[tipo] = producto;
    else delete nueva[tipo];

    // Al cambiar o quitar la tarjeta madre se descartan las piezas que ya no encajan
    const quitadas = [];
    if (tipo === "motherboard") {
      for (const [otroTipo, pieza] of Object.entries(nueva)) {
        if (otroTipo === "motherboard") continue;
        if (!producto || !esCompatible(otroTipo, pieza, producto)) {
          quitadas.push(pieza.nombre);
          delete nueva[otroTipo];
        }
      }
    }

    setSeleccion(nueva);
    if (!quitadas.length) setAviso("");
    else if (producto) setAviso(`Se quitó ${quitadas.join(", ")} porque no es compatible con la tarjeta madre elegida.`);
    else setAviso("Quitaste la tarjeta madre, así que se reinició la selección de las demás piezas.");
  }

  function limpiar() {
    setSeleccion({});
    setAviso("");
  }

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      <div className="space-y-4 lg:col-span-2">
        {aviso && (
          <p role="status" className="flex items-start gap-2 rounded-xl border border-amber-900 bg-amber-950/40 p-4 text-sm text-amber-200">
            <CircleAlert size={17} className="mt-0.5 shrink-0" /> {aviso}
          </p>
        )}
        {slots.map((slot, indice) => {
          const opciones = opcionesPorTipo[slot.tipo] ?? [];
          const totalCategoria = productosPorTipo[slot.tipo]?.length ?? 0;
          const filtrada = Boolean(placa && reglasTarjetaMadre[slot.tipo]);
          const bloqueado = slot.tipo !== "motherboard" && !placa;
          const producto = seleccion[slot.tipo];
          const IconoCategoria = iconoCategoria(slot.icono);

          let disponibles = `${opciones.length} disponibles`;
          if (bloqueado) disponibles = "Elige primero la tarjeta madre";
          else if (filtrada) disponibles = `${opciones.length} compatibles de ${totalCategoria}`;

          let textoVacio = `Seleccionar ${slot.label.toLowerCase()}`;
          if (bloqueado) textoVacio = "Primero elige la tarjeta madre";
          else if (!opciones.length) textoVacio = filtrada ? "No hay opciones compatibles con esta tarjeta madre" : "No hay productos disponibles en esta categoría";

          return (
            <section key={slot.tipo} className={`rounded-xl border border-zinc-800 bg-zinc-900 p-5 transition sm:p-6 ${bloqueado ? "opacity-60" : "hover:border-emerald-700"}`}>
              <div className="flex items-start gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-zinc-800 text-emerald-400">
                  {producto ? (
                    <ImagenProducto producto={producto} sizes="48px" className="p-1">
                      <IconoCategoria size={26} strokeWidth={1.7} />
                    </ImagenProducto>
                  ) : (
                    <IconoCategoria size={26} strokeWidth={1.7} />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold tracking-wide text-emerald-400">PIEZA {String(indice + 1).padStart(2, "0")}</span>
                    <span className="text-xs text-zinc-500">{disponibles}</span>
                  </div>
                  <h3 className="mt-1 text-lg font-semibold text-white">{slot.label}</h3>
                  {slot.tipo === "motherboard" && !placa && (
                    <p className="mt-1 text-sm text-zinc-400">Empieza aquí: las demás piezas se filtran según la tarjeta madre que elijas.</p>
                  )}
                  <select
                    aria-label={`Elegir ${slot.label}`}
                    value={producto?.id ?? ""}
                    onChange={(evento) => cambiarSeleccion(slot.tipo, evento.target.value)}
                    disabled={bloqueado}
                    className="mt-3 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-3 text-sm text-white outline-none transition focus:border-emerald-500 disabled:cursor-not-allowed sm:max-w-xl"
                  >
                    <option value="">{textoVacio}</option>
                    {opciones.map((opcion) => (
                      <option key={opcion.id} value={opcion.id}>
                        {opcion.nombre} — {formatoPrecio.format(opcion.precio)}
                      </option>
                    ))}
                  </select>
                  {producto && (
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm text-zinc-400">{producto.existencias} en existencia · {producto.nombre}</p>
                      <Link href={`/producto?id=${producto.id}`} className="text-sm font-medium text-emerald-400 hover:text-emerald-300">Ver detalle</Link>
                    </div>
                  )}
                </div>
                {producto && <Check aria-label="Seleccionado" size={20} className="mt-1 shrink-0 text-emerald-400" />}
              </div>
            </section>
          );
        })}
      </div>

      <aside className="h-fit rounded-2xl border border-zinc-800 bg-zinc-900 p-6 lg:sticky lg:top-24">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">Resumen del equipo</h2>
          <button type="button" onClick={limpiar} disabled={!cantidad} className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 transition hover:text-white disabled:cursor-not-allowed disabled:opacity-40">
            <RotateCcw size={14} /> Limpiar
          </button>
        </div>

        <div className="mt-5">
          <div className="mb-2 flex justify-between text-sm text-zinc-400">
            <span>{cantidad} de {slots.length} piezas</span><span>{porcentaje}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-zinc-800">
            <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${porcentaje}%` }} />
          </div>
        </div>

        <div className={`mt-5 rounded-xl border p-4 text-sm ${problemas.length ? "border-amber-900 bg-amber-950/40 text-amber-200" : "border-emerald-900 bg-emerald-950/40 text-emerald-200"}`}>
          <p className="flex items-center gap-2 font-semibold">
            {problemas.length ? <CircleAlert size={17} /> : <Check size={17} />}
            {problemas.length ? "Revisa la compatibilidad" : cantidad ? "Sin conflictos detectados" : "Listo para comenzar"}
          </p>
          {problemas.length ? (
            <ul className="mt-2 list-disc space-y-1 pl-5 text-xs leading-relaxed">{problemas.map((problema) => <li key={problema}>{problema}</li>)}</ul>
          ) : (
            <p className="mt-1 text-xs leading-relaxed opacity-80">
              {cantidad ? "La revisión usa los datos de compatibilidad registrados para los componentes." : "Selecciona tus componentes para ver el total y revisar sus datos de compatibilidad."}
            </p>
          )}
        </div>

        <div className="mt-5 space-y-2 border-t border-zinc-800 pt-4">
          {Object.entries(seleccion).map(([tipo, producto]) => (
            <div key={tipo} className="flex justify-between gap-3 text-sm">
              <span className="truncate text-zinc-400">{producto.nombre}</span>
              <span className="shrink-0 text-zinc-200">{formatoPrecio.format(producto.precio)}</span>
            </div>
          ))}
          {!cantidad && <p className="text-sm text-zinc-500">Aún no has elegido componentes.</p>}
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-zinc-800 pt-4">
          <span className="font-semibold">Total estimado</span>
          <span className="text-xl font-extrabold text-emerald-400">{formatoPrecio.format(total)}</span>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-zinc-500">El total se calcula con los precios actuales del catálogo; el resumen todavía no se guarda como pedido.</p>
        <Link href="/catalogo" className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 py-3 font-semibold text-white transition hover:bg-emerald-600">
          <ShoppingBag size={18} /> Seguir explorando
        </Link>
      </aside>
    </div>
  );
}
