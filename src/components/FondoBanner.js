import Image from "next/image";

// Foto de fondo de los encabezados de página. Pasa por el optimizador de Next,
// que entrega una versión del tamaño de la pantalla en lugar del archivo original.
// La sección que la contiene necesita las clases "relative isolate overflow-hidden".
export function FondoBanner() {
  return (
    <Image
      src="/banner_pag1.jpg"
      alt=""
      fill
      sizes="100vw"
      loading="eager"
      fetchPriority="high"
      className="-z-10 object-cover"
    />
  );
}
