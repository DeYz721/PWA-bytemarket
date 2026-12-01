import Link from "next/link";
import { UserRound } from "lucide-react";
import { TarjetaAcceso } from "@/components/TarjetaAcceso";
import { FormularioLogin } from "./FormularioLogin";

export const metadata = { title: "Iniciar sesión | ByteMarket" };

export default function LoginPage() {
  return (
    <TarjetaAcceso icono={UserRound} titulo="Iniciar sesión" descripcion="Entra con tu cuenta de ByteMarket.">
      <FormularioLogin />
      <p className="mt-6 text-center text-sm text-zinc-300">
        ¿No tienes cuenta?{" "}
        <Link href="/registro" className="font-semibold text-marca-400 hover:text-marca-300 hover:underline">
          Crea una aquí
        </Link>
      </p>
    </TarjetaAcceso>
  );
}
