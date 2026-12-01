import Link from "next/link";
import { UserRoundPlus } from "lucide-react";
import { TarjetaAcceso } from "@/components/TarjetaAcceso";
import { FormularioRegistro } from "./FormularioRegistro";

export const metadata = { title: "Crear cuenta | ByteMarket" };

export default function RegistroPage() {
  return (
    <TarjetaAcceso
      icono={UserRoundPlus}
      titulo="Crear cuenta"
      descripcion="Guarda tu carrito y tus pedidos en ByteMarket."
    >
      <FormularioRegistro />
      <p className="mt-6 text-center text-sm text-zinc-300">
        ¿Ya tienes cuenta?{" "}
        <Link href="/login" className="font-semibold text-marca-400 hover:text-marca-300 hover:underline">
          Inicia sesión
        </Link>
      </p>
    </TarjetaAcceso>
  );
}
