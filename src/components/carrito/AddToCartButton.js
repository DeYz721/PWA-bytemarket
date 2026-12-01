"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Heart, ShoppingCart } from "lucide-react";
import { useCart } from "@/components/carrito/CartProvider";

export function AddToCartButton({ producto }) {
  const { agregar, cargando, error, sinSesion, limpiarError } = useCart();
  const [agregado, setAgregado] = useState(false);
  const [ocupado, setOcupado] = useState(false);

  async function agregarProducto() {
    setOcupado(true);
    setAgregado(false);
    limpiarError();
    const resultado = await agregar(producto);
    setAgregado(resultado);
    setOcupado(false);
  }

  return (
    <div className="mb-8">
      <div className="flex gap-3">
        <button
          type="button"
          onClick={agregarProducto}
          disabled={cargando || ocupado || Number(producto.existencias) < 1}
          className="flex-1 rounded-lg bg-marca-700 py-3 font-semibold text-white transition-colors hover:bg-marca-600 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span className="inline-flex items-center justify-center gap-2">
            {agregado ? <Check size={18} /> : <ShoppingCart size={18} />}
            {cargando ? "Cargando carrito…" : ocupado ? "Agregando…" : agregado ? "Agregado al carrito" : "Agregar al carrito"}
          </span>
        </button>
        <button aria-label="Agregar a favoritos" className="rounded-lg border border-zinc-700 px-4 py-3 text-zinc-300 transition-colors hover:border-marca-500 hover:text-marca-400">
          <Heart size={18} />
        </button>
      </div>
      {agregado && (
        <Link href="/carrito" className="mt-2 inline-block text-sm font-medium text-marca-400 hover:text-marca-300">
          Ver carrito
        </Link>
      )}
      {agregado && sinSesion && (
        <p className="mt-2 text-sm text-amber-200">
          Se guardó en este navegador. <Link href="/login" className="font-semibold text-amber-300 hover:underline">Inicia sesión</Link> para sincronizar tu carrito con tu cuenta.
        </p>
      )}
      {error && <p role="status" className="mt-2 text-sm text-amber-300">{error}</p>}
    </div>
  );
}
