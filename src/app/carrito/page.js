"use client";

import Link from "next/link";
import { Info, Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import { useCart } from "@/components/carrito/CartProvider";
import { iconoCategoria } from "@/lib/iconosCategoria";
import { formatoPrecio } from "@/lib/formato";
import { FondoBanner } from "@/components/FondoBanner";
import { ImagenProducto } from "@/components/ImagenProducto";

export default function CarritoPage() {
  const { items, cargando, error, sinSesion, subtotal, cantidadTotal, cambiarCantidad, quitar } = useCart();
  const envio = items.length ? 149 : 0;

  return (
    <div className="min-h-[60vh] bg-black text-white">
      <section className="relative isolate overflow-hidden px-6 py-12 sm:py-16">
        <FondoBanner />
        <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/65 to-black/30" />
        <div className="relative z-10 mx-auto max-w-7xl">
          <p className="text-sm font-medium tracking-widest text-marca-200">BYTEMARKET</p>
          <h1 className="mt-3 text-3xl font-bold sm:text-4xl">Carrito de compras</h1>
          <p className="mt-2 text-marca-50/80">Revisa tus componentes y actualiza las cantidades antes de continuar.</p>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-8 px-6 py-10 sm:py-14 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {error && <p role="status" className="rounded-xl border border-amber-900 bg-amber-950/40 p-4 text-sm text-amber-200">{error}</p>}
          {sinSesion && !cargando && (
            <p className="flex items-start gap-3 rounded-xl border border-amber-900 bg-amber-950/40 p-4 text-sm text-amber-100">
              <Info size={18} className="mt-0.5 shrink-0 text-amber-300" aria-hidden="true" />
              <span>
                Tu carrito se guarda solo en este navegador. Para sincronizarlo con tu cuenta y verlo en otros dispositivos,{" "}
                <Link href="/login" className="font-semibold text-amber-300 underline-offset-2 hover:underline">inicia sesión</Link> o{" "}
                <Link href="/registro" className="font-semibold text-amber-300 underline-offset-2 hover:underline">crea una cuenta</Link>.
              </span>
            </p>
          )}

          {cargando ? (
            <div className="animate-pulse space-y-4">
              {[1, 2].map((item) => <div key={item} className="h-28 rounded-xl bg-zinc-900" />)}
            </div>
          ) : items.length ? items.map(({ producto, cantidad }) => {
            const IconoCategoria = iconoCategoria(producto.categorias?.identificador_url);
            return (
              <article key={producto.id} className="flex flex-wrap items-center gap-4 rounded-xl border border-zinc-800 bg-zinc-900 p-4 sm:flex-nowrap sm:p-5">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-zinc-800 text-marca-400">
                  <ImagenProducto producto={producto} sizes="64px" className="p-1">
                    <IconoCategoria size={34} strokeWidth={1.5} />
                  </ImagenProducto>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium uppercase tracking-wide text-marca-400">{producto.categorias?.nombre ?? "Componente"}</p>
                  <h2 className="mt-1 font-semibold text-white">{producto.nombre}</h2>
                  <p className="mt-1 text-sm text-zinc-400">{formatoPrecio.format(producto.precio)} c/u · {producto.existencias} disponibles</p>
                </div>
                <div className="flex items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-950 p-1">
                  <button type="button" onClick={() => cambiarCantidad(producto.id, cantidad - 1)} aria-label={`Disminuir cantidad de ${producto.nombre}`} className="rounded p-1.5 text-zinc-300 hover:bg-zinc-800 hover:text-white">
                    <Minus size={16} />
                  </button>
                  <span className="min-w-7 text-center text-sm font-semibold">{cantidad}</span>
                  <button type="button" onClick={() => cambiarCantidad(producto.id, cantidad + 1)} aria-label={`Aumentar cantidad de ${producto.nombre}`} disabled={cantidad >= producto.existencias} className="rounded p-1.5 text-zinc-300 hover:bg-zinc-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-40">
                    <Plus size={16} />
                  </button>
                </div>
                <div className="flex min-w-24 items-center justify-end gap-3 sm:flex-col sm:items-end">
                  <span className="font-bold text-marca-400">{formatoPrecio.format(producto.precio * cantidad)}</span>
                  <button type="button" onClick={() => quitar(producto.id)} className="inline-flex items-center gap-1 text-xs text-red-400 hover:text-red-300">
                    <Trash2 size={14} /> Quitar
                  </button>
                </div>
              </article>
            );
          }) : !cargando ? (
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900 px-6 py-14 text-center">
              <ShoppingCart size={46} strokeWidth={1.3} className="mx-auto mb-4 text-marca-400" />
              <h2 className="text-xl font-semibold">Tu carrito está vacío</h2>
              <p className="mt-2 text-zinc-400">Explora el catálogo y agrega los componentes que buscas.</p>
              <Link href="/catalogo" className="mt-6 inline-flex rounded-lg bg-marca-700 px-5 py-3 font-semibold text-white transition hover:bg-marca-600">Ir al catálogo</Link>
            </div>
          ) : null}
        </div>

        <aside className="h-fit rounded-2xl border border-zinc-800 bg-zinc-900 p-6 lg:sticky lg:top-24">
          <h2 className="text-xl font-bold">Resumen de compra</h2>
          <div className="mt-5 space-y-3 text-sm">
            <div className="flex justify-between text-zinc-400">
              <span>Productos ({cantidadTotal})</span><span>{formatoPrecio.format(subtotal)}</span>
            </div>
            <div className="flex justify-between text-zinc-400">
              <span>Envío estimado</span><span>{envio ? formatoPrecio.format(envio) : "—"}</span>
            </div>
            <div className="flex justify-between border-t border-zinc-800 pt-4 text-lg font-bold">
              <span>Total estimado</span><span className="text-marca-400">{formatoPrecio.format(subtotal + envio)}</span>
            </div>
          </div>
          <button type="button" disabled className="mt-6 w-full cursor-not-allowed rounded-lg bg-zinc-700 py-3 font-semibold text-zinc-400" title="El proceso de pago aún no está habilitado">
            Pago próximamente
          </button>
          {!cargando && (
            <p className="mt-3 text-center text-xs leading-relaxed text-zinc-400">
              {sinSesion
                ? "Tu carrito se guarda solo en este navegador. Inicia sesión para guardarlo en tu cuenta."
                : "Tu carrito está guardado en tu cuenta: lo verás en cualquier dispositivo donde inicies sesión."}
            </p>
          )}
          <Link href="/catalogo" className="mt-4 block text-center text-sm font-medium text-marca-400 hover:text-marca-300">Seguir comprando</Link>
        </aside>
      </section>
    </div>
  );
}
