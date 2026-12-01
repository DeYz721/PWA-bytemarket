import Link from "next/link";

// Paginación con enlaces: "Mostrando 9–16 de 67 productos" + Anterior, números y Siguiente.
// crearUrl(numero) devuelve la dirección de cada página (conservando los filtros).
export function Paginacion({ pagina, totalPaginas, total, porPagina, crearUrl, className = "mt-5" }) {
  const primero = Math.min((pagina - 1) * porPagina + 1, total);
  const ultimo = Math.min(pagina * porPagina, total);
  const base = "flex h-9 min-w-9 items-center justify-center rounded-lg border px-3 text-sm font-medium";
  const normal = `${base} border-foreground/25 text-foreground/80 hover:border-marca-500 hover:text-marca-400`;
  const deshabilitado = `${base} cursor-not-allowed border-foreground/10 text-foreground/30`;

  return (
    <div className={`${className} flex flex-wrap items-center justify-between gap-4`}>
      <p className="text-sm text-foreground/60">
        Mostrando {primero}–{ultimo} de {total} productos
      </p>
      {totalPaginas > 1 && (
        <nav aria-label="Páginas" className="flex flex-wrap items-center gap-2">
          {pagina > 1 ? (
            <Link href={crearUrl(pagina - 1)} className={normal}>Anterior</Link>
          ) : (
            <span className={deshabilitado}>Anterior</span>
          )}
          {Array.from({ length: totalPaginas }, (_, i) => i + 1).map((n) => (
            <Link
              key={n}
              href={crearUrl(n)}
              aria-current={n === pagina ? "page" : undefined}
              className={n === pagina ? `${base} border-marca-700 bg-marca-700 text-white` : normal}
            >
              {n}
            </Link>
          ))}
          {pagina < totalPaginas ? (
            <Link href={crearUrl(pagina + 1)} className={normal}>Siguiente</Link>
          ) : (
            <span className={deshabilitado}>Siguiente</span>
          )}
        </nav>
      )}
    </div>
  );
}
