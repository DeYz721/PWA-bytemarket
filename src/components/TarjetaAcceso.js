import Image from "next/image";

// Fondo con foto y recuadro translúcido para iniciar sesión y crear cuenta
export function TarjetaAcceso({ icono: Icono, titulo, descripcion, children }) {
  return (
    <section className="relative isolate flex min-h-[calc(100svh-4.5rem)] items-center justify-center px-4 py-16">
      {/* La foto se extiende hacia arriba, por detrás del encabezado translúcido */}
      <div className="absolute inset-x-0 -top-40 bottom-0 -z-10 overflow-hidden" aria-hidden="true">
        <Image
          src="/fondo_login.jpg"
          alt=""
          fill
          sizes="100vw"
          loading="eager"
          fetchPriority="high"
          className="object-cover object-[65%_center]"
        />
        <div className="absolute inset-0 bg-black/45" />
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-b from-transparent to-background" />
      </div>

      <div className="w-full max-w-sm rounded-2xl border border-white/15 bg-zinc-950/55 p-8 shadow-2xl shadow-black/50 backdrop-blur-xl backdrop-saturate-150">
        <Icono size={36} strokeWidth={1.5} className="mx-auto mb-3 text-marca-400" />
        <h1 className="mb-1 text-center text-2xl font-bold">{titulo}</h1>
        <p className="mb-6 text-center text-sm text-zinc-300">{descripcion}</p>
        {children}
      </div>
    </section>
  );
}
