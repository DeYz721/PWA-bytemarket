"use client";

import Link from "next/link";
import { useActionState, startTransition } from "react";
import { MailCheck } from "lucide-react";
import { registrarse } from "@/app/login/acciones";

const estiloCampo =
  "mt-1 w-full rounded-lg border border-white/15 bg-zinc-950/70 px-3 py-2 font-normal text-white focus:border-marca-500 focus:outline-none";

export function FormularioRegistro() {
  const [estado, accion, enviando] = useActionState(registrarse, null);

  // onSubmit evita que se borre lo escrito si hay un error; action es el respaldo
  // si se envía antes de que la página termine de cargar (por POST, nunca en la URL).
  function alEnviar(evento) {
    evento.preventDefault();
    const datos = new FormData(evento.currentTarget);
    startTransition(() => accion(datos));
  }

  // Si el proyecto pide confirmar el correo, la cuenta queda creada pero sin sesión
  if (estado?.confirmar) {
    return (
      <div role="status" className="space-y-4 text-center">
        <MailCheck size={32} strokeWidth={1.5} className="mx-auto text-marca-400" />
        <p className="text-sm text-zinc-200">
          Te enviamos un correo a <strong className="text-white">{estado.email}</strong>. Abre el enlace para confirmar tu cuenta y luego inicia sesión.
        </p>
        <Link href="/login" className="inline-block w-full rounded-lg bg-marca-700 py-2.5 font-semibold text-white hover:bg-marca-600">
          Ir a iniciar sesión
        </Link>
      </div>
    );
  }

  return (
    <form action={accion} onSubmit={alEnviar} className="space-y-4">
      <label className="block text-sm font-medium">
        Nombre
        <input name="nombre" type="text" required autoComplete="name" maxLength={80} className={estiloCampo} />
      </label>
      <label className="block text-sm font-medium">
        Correo
        <input name="email" type="email" required autoComplete="email" className={estiloCampo} />
      </label>
      <label className="block text-sm font-medium">
        Contraseña
        <input name="password" type="password" required minLength={8} autoComplete="new-password" className={estiloCampo} />
        <span className="mt-1 block text-xs font-normal text-zinc-400">Al menos 8 caracteres.</span>
      </label>
      <label className="block text-sm font-medium">
        Confirmar contraseña
        <input name="confirmar" type="password" required minLength={8} autoComplete="new-password" className={estiloCampo} />
      </label>

      {estado?.error && (
        <p role="alert" className="rounded-lg border border-red-900 bg-red-950/60 p-3 text-sm text-red-200">{estado.error}</p>
      )}

      <button
        type="submit"
        disabled={enviando}
        className="w-full rounded-lg bg-marca-700 py-2.5 font-semibold text-white hover:bg-marca-600 disabled:opacity-60"
      >
        {enviando ? "Creando cuenta…" : "Crear cuenta"}
      </button>
    </form>
  );
}
