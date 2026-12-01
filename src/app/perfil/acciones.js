"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Devuelve el cliente de Supabase y el usuario; sin sesión, manda al login
async function usuarioActual() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return { supabase, user };
}

// Cambia el nombre del cliente. La base de datos solo deja editar nombre_completo
// (el rol está protegido por permisos y por el disparador proteger_rol).
export async function actualizarNombre(estadoPrevio, formData) {
  const nombre = String(formData.get("nombre") ?? "").trim();
  if (nombre.length < 2) return { error: "Escribe tu nombre (al menos 2 letras)." };
  if (nombre.length > 80) return { error: "El nombre es demasiado largo (máximo 80 caracteres)." };

  const { supabase, user } = await usuarioActual();
  const { error } = await supabase.from("perfiles").update({ nombre_completo: nombre }).eq("id", user.id);
  if (error) {
    console.error("No se pudo actualizar el perfil:", error);
    return { error: "No se pudo guardar tu nombre. Inténtalo de nuevo." };
  }

  revalidatePath("/", "layout"); // el encabezado también muestra el nombre
  return { ok: true };
}

const CAMPOS_DIRECCION = {
  nombre_destinatario: { etiqueta: "nombre de quien recibe", obligatorio: true, max: 80 },
  telefono: { etiqueta: "teléfono", obligatorio: false, max: 20 },
  direccion_linea_1: { etiqueta: "calle y número", obligatorio: true, max: 120 },
  colonia: { etiqueta: "colonia", obligatorio: false, max: 80 },
  ciudad: { etiqueta: "ciudad", obligatorio: true, max: 80 },
  estado: { etiqueta: "estado", obligatorio: true, max: 80 },
  codigo_postal: { etiqueta: "código postal", obligatorio: true, max: 10 },
};

export async function agregarDireccion(estadoPrevio, formData) {
  const datos = {};
  for (const [campo, regla] of Object.entries(CAMPOS_DIRECCION)) {
    const valor = String(formData.get(campo) ?? "").trim();
    if (regla.obligatorio && !valor) return { error: `Falta el ${regla.etiqueta}.` };
    if (valor.length > regla.max) return { error: `El ${regla.etiqueta} es demasiado largo.` };
    datos[campo] = valor || null;
  }
  if (!/^\d{5}$/.test(datos.codigo_postal)) return { error: "El código postal debe tener 5 dígitos." };
  if (datos.telefono && !/^[\d\s+()-]{7,20}$/.test(datos.telefono)) return { error: "El teléfono no es válido." };

  const { supabase, user } = await usuarioActual();
  const { error } = await supabase.from("direcciones").insert({ ...datos, id_usuario: user.id });
  if (error) {
    console.error("No se pudo guardar la dirección:", error);
    return { error: "No se pudo guardar la dirección. Inténtalo de nuevo." };
  }

  revalidatePath("/perfil");
  return { ok: true };
}

export async function eliminarDireccion(formData) {
  const id = String(formData.get("id") ?? "");
  const { supabase, user } = await usuarioActual();
  // Además de la regla de seguridad de la base, se filtra por el dueño
  const { error } = await supabase.from("direcciones").delete().eq("id", id).eq("id_usuario", user.id);
  if (error) console.error("No se pudo eliminar la dirección:", error);
  revalidatePath("/perfil");
}
