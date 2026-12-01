"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Inicio de sesión único: el administrador va al panel y el cliente a la tienda
export async function iniciarSesion(estadoPrevio, formData) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Escribe tu correo y tu contraseña." };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: "Correo o contraseña incorrectos." };

  const { data: esAdmin } = await supabase.rpc("is_admin");
  revalidatePath("/", "layout"); // actualiza el encabezado con el usuario
  redirect(esAdmin ? "/admin" : "/");
}

// Mensajes para los errores de registro más comunes de Supabase
const erroresRegistro = {
  user_already_exists: "Ya existe una cuenta con ese correo. Inicia sesión.",
  email_exists: "Ya existe una cuenta con ese correo. Inicia sesión.",
  weak_password: "La contraseña es muy débil. Usa al menos 8 caracteres combinando letras y números.",
  email_address_invalid: "Ese correo no es válido.",
  over_email_send_rate_limit: "Se enviaron demasiados correos. Espera unos minutos e inténtalo de nuevo.",
  over_request_rate_limit: "Demasiados intentos. Espera unos minutos e inténtalo de nuevo.",
  signup_disabled: "El registro de cuentas está desactivado por ahora.",
  email_provider_disabled: "El registro con correo está desactivado por ahora.",
};

// Registro de clientes. El perfil (rol "customer") lo crea la base de datos
// con el disparador handle_new_user, usando el nombre de full_name.
export async function registrarse(estadoPrevio, formData) {
  const nombre = String(formData.get("nombre") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const confirmar = String(formData.get("confirmar") ?? "");

  if (!nombre || !email || !password) return { error: "Completa tu nombre, correo y contraseña." };
  if (password.length < 8) return { error: "La contraseña debe tener al menos 8 caracteres." };
  if (password !== confirmar) return { error: "Las contraseñas no coinciden." };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: nombre } },
  });
  if (error) return { error: erroresRegistro[error.code] ?? "No se pudo crear la cuenta. Inténtalo de nuevo." };

  // Sin sesión: el proyecto pide confirmar el correo antes de entrar
  if (!data.session) return { confirmar: true, email };

  revalidatePath("/", "layout"); // actualiza el encabezado con el usuario
  redirect("/");
}

export async function cerrarSesion() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/");
}
