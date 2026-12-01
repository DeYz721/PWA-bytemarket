
import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { Cpu, ArrowRight, ShoppingCart } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { formatoPrecio } from "@/lib/formato";
import { FondoBanner } from "@/components/FondoBanner";
import { ImagenProducto } from "@/components/ImagenProducto";
import { iconoCategoria } from "@/lib/iconosCategoria";

export default function HomePage() {
  return (
    <div className="bg-black text-white">

      {/* Banner: la foto se extiende hacia arriba, por detrás del encabezado translúcido */}
      <section className="relative isolate flex min-h-[78svh] items-center justify-center px-6 py-24 text-center">
        <div className="absolute inset-x-0 -top-40 bottom-0 -z-10 overflow-hidden" aria-hidden="true">
          <FondoBanner />
          {/* Oscurece la foto sin teñirla: más fuerte detrás del texto y al final, para unirse con la sección siguiente */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.6)_0%,rgba(0,0,0,0.25)_65%)]" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black" />
        </div>

        <div className="relative z-10 [text-shadow:0_2px_16px_rgba(0,0,0,0.55)]">
          <p className="text-sm font-medium tracking-widest text-marca-300">
            BIENVENIDO A BYTEMARKET
          </p>

          <h1 className="mx-auto mt-4 max-w-3xl text-4xl font-bold tracking-tight sm:text-6xl">
            Construye la PC que siempre imaginaste
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-lg text-zinc-100">
            Encuentra componentes de calidad y arma tu equipo
            con ayuda de nuestro configurador inteligente.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              href="/catalogo"
              className="rounded-lg bg-marca-700 px-6 py-3 font-semibold text-white [text-shadow:none] hover:bg-marca-600">
              Ver catálogo
            </Link>

            <Link
              href="/configurador"
              className="rounded-lg border border-white/70 bg-white/10 px-6 py-3 font-semibold backdrop-blur-md hover:bg-white/20">
              Armar mi PC
            </Link>
          </div>
        </div>
      </section>

      {/* Categorías */}
      <section className="mx-auto max-w-7xl px-6 py-16">
        <h2 className="mb-10 text-center text-3xl font-bold sm:text-4xl">
          Explora por categoría
        </h2>

        <Suspense fallback={<CargandoTarjetas cantidad={7} alto="h-28" />}>
          <Categorias />
        </Suspense>
      </section>

      {/* Productos destacados */}
      <section className="bg-zinc-950 px-6 py-16">
        <div className="mx-auto max-w-7xl">
          <h2 className="mb-10 text-center text-3xl font-bold sm:text-4xl">
            Productos destacados
          </h2>

          <Suspense fallback={<CargandoTarjetas cantidad={4} alto="h-64" />}>
            <ProductosDestacados />
          </Suspense>

          <div className="mt-8 text-center">
            <Link
              href="/catalogo"
              className="inline-flex items-center gap-2 text-sm font-semibold text-marca-400 hover:text-marca-300"
            >
              Ver todos los productos <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>

      {/* Configurador */}
      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="relative isolate overflow-hidden rounded-2xl border border-white/10 px-8 py-16 text-center [text-shadow:0_2px_14px_rgba(0,0,0,0.6)] sm:py-20">
          <Image
            src="/banner_configurador.jpg"
            alt=""
            fill
            sizes="(min-width: 1280px) 1232px, 100vw"
            className="-z-10 object-cover"
          />
          {/* Oscurece el centro, donde va el texto, y deja ver la PC a los lados */}
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.78)_0%,rgba(0,0,0,0.45)_70%,rgba(0,0,0,0.3)_100%)]" />
          <Cpu
            size={36}
            strokeWidth={1.5}
            className="mx-auto mb-4 text-marca-300"
          />

          <h2 className="text-2xl font-bold sm:text-3xl">
            ¿No sabes qué componentes elegir?
          </h2>

          <p className="mx-auto my-4 max-w-xl text-zinc-100">
            Utiliza nuestro configurador para elegir las piezas
            y verificar su compatibilidad.
          </p>

          <Link
            href="/configurador"
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3 font-semibold text-marca-900 [text-shadow:none] hover:bg-gray-100"
          >
            Ir al configurador <ArrowRight size={18} />
          </Link>
        </div>
      </section>

    </div>
  );
}

// Categorías activas desde Supabase
async function Categorias() {
  const supabase = await createClient();
  const { data: categorias } = await supabase
    .from("categorias")
    .select("nombre, identificador_url")
    .eq("activo", true)
    .order("nombre");

  return (
    <div className="flex flex-wrap justify-center gap-4">
      {(categorias ?? []).map((cat) => {
        const Icono = iconoCategoria(cat.identificador_url);
        return (
          <Link
            key={cat.identificador_url}
            href={`/catalogo?cat=${cat.identificador_url}`}
            className="group w-[calc(50%-0.5rem)] rounded-xl border border-zinc-800 bg-zinc-900 p-6 text-center transition hover:-translate-y-1 hover:border-marca-500 sm:w-40 lg:w-[calc((100%-7rem)/8)] lg:px-3"
          >
            <Icono
              size={32}
              strokeWidth={1.5}
              className="mx-auto mb-4 text-marca-400"
            />
            <p className="text-sm font-semibold">
              {cat.nombre}
            </p>
          </Link>
        );
      })}
    </div>
  );
}

// Productos marcados como destacados en Supabase
async function ProductosDestacados() {
  const supabase = await createClient();
  const { data: productos, error } = await supabase
    .from("productos")
    .select("id, nombre, precio, url_imagen, categorias(identificador_url)")
    .eq("activo", true)
    .eq("destacado", true)
    .order("nombre")
    .limit(4);

  if (error) {
    return <p className="text-center text-red-400">No se pudieron cargar los productos destacados.</p>;
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {productos.map((prod) => {
        const Icono = iconoCategoria(prod.categorias?.identificador_url);
        return (
          <Link
            key={prod.id}
            href={`/producto?id=${prod.id}`}
            className="group overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900 transition hover:border-marca-500 hover:shadow-lg"
          >
            <div className="flex h-40 items-center justify-center bg-zinc-800">
              <ImagenProducto producto={prod} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw">
                <Icono
                  size={65}
                  strokeWidth={1}
                  className="text-marca-400 transition group-hover:scale-110"
                />
              </ImagenProducto>
            </div>

            <div className="p-5">
              <h3 className="font-semibold">{prod.nombre}</h3>
              <div className="mt-4 flex items-center justify-between">
                <span className="text-xl font-bold text-marca-400">
                  {formatoPrecio.format(prod.precio)}
                </span>
                <ShoppingCart size={19} className="text-gray-400" />
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}

function CargandoTarjetas({ cantidad, alto }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
      {Array.from({ length: cantidad }, (_, i) => (
        <div key={i} className={`animate-pulse rounded-xl bg-zinc-900 ${alto}`} />
      ))}
    </div>
  );
}
