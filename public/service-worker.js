// Service worker de ByteMarket.
// Sin internet permite ver el inicio, el catálogo, algunas fichas de producto y el
// configurador completo (sus productos vienen dentro de la página guardada).
//
// Solo se registra en producción (npm run build && npm start) y en sitios seguros
// (HTTPS o localhost); ver src/components/service-worker/RegistrarServiceWorker.js.
// Al cambiar este archivo, sube VERSION para que se borren las cachés anteriores.

const VERSION = "v3";
const CACHE_PAGINAS = `bm-paginas-${VERSION}`;
const CACHE_ESTATICOS = `bm-estaticos-${VERSION}`;
const CACHE_IMAGENES = `bm-imagenes-${VERSION}`;
const CACHES_ACTUALES = [CACHE_PAGINAS, CACHE_ESTATICOS, CACHE_IMAGENES];

// Páginas que se guardan al instalar
const PAGINAS = ["/", "/catalogo", "/configurador", "/ofertas", "/guias", "/carrito", "/offline"];
// De estas páginas se toman las fichas de producto que también se guardan
const PAGINAS_CON_PRODUCTOS = ["/", "/catalogo"];
const MAX_PRODUCTOS = 12;
// Ancho máximo de las fotos que se guardan al instalar (las demás se guardan al verlas)
const ANCHO_IMAGEN = 1200;
// Límite de entradas por caché, para que no crezca sin fin (las páginas principales no se borran)
const MAX_PAGINAS_GUARDADAS = 60;
const MAX_IMAGENES_GUARDADAS = 150;

// Rutas personales o privadas: nunca se guardan
const SIN_CACHE = /^\/(admin|login|registro|perfil|api)(\/|$)/;

const esHtml = (respuesta) =>
  respuesta.ok && (respuesta.headers.get("content-type") || "").includes("text/html");

// Guardar en caché nunca debe romper la respuesta: si falla (por ejemplo, almacenamiento lleno),
// solo se avisa en la consola y la página se sigue mostrando desde la red
async function guardar(nombreCache, clave, respuesta, maximo) {
  try {
    const cache = await caches.open(nombreCache);
    await cache.put(clave, respuesta);
    if (maximo) await recortar(cache, maximo);
  } catch (error) {
    console.warn("[service worker] No se pudo guardar en caché:", error);
  }
}

// Borra las entradas más antiguas cuando se pasa del máximo
async function recortar(cache, maximo) {
  const claves = await cache.keys();
  const borrables = claves.filter((clave) => !PAGINAS.includes(new URL(clave.url).pathname + new URL(clave.url).search));
  const sobran = claves.length - maximo;
  for (const clave of borrables.slice(0, Math.max(0, sobran))) await cache.delete(clave);
}

// ---------- instalación: guarda las páginas principales y lo que necesitan ----------

self.addEventListener("install", (evento) => {
  self.skipWaiting();
  evento.waitUntil(precargar());
});

async function precargar() {
  const cache = await caches.open(CACHE_PAGINAS);
  const estaticos = new Set();
  const imagenes = [];
  const productos = new Set();
  const guardadas = new Set();

  async function guardarPagina(ruta) {
    try {
      const respuesta = await fetch(ruta, { credentials: "same-origin", cache: "no-store" });
      if (!esHtml(respuesta)) return;
      const html = await respuesta.clone().text();
      await cache.put(ruta, respuesta);
      guardadas.add(ruta);

      // Archivos de Next (JS, CSS, fuentes) que la página necesita para funcionar
      for (const archivo of html.match(/\/_next\/static\/[^"'\s\\()<>]+/g) ?? []) estaticos.add(archivo);
      // Fotos optimizadas que aparecen en la página
      for (const foto of html.match(/\/_next\/image\?[^"'\s\\<>]+/g) ?? []) imagenes.push(foto.replace(/&amp;/g, "&"));
      if (PAGINAS_CON_PRODUCTOS.includes(ruta)) {
        for (const enlace of html.match(/\/producto\?id=[0-9a-f-]{36}/g) ?? []) productos.add(enlace);
      }
    } catch {
      // Sin red o con error: se intentará de nuevo cuando el usuario visite la página
    }
  }

  await Promise.all(PAGINAS.map(guardarPagina));
  await Promise.all([...productos].slice(0, MAX_PRODUCTOS).map(guardarPagina));
  await Promise.all([
    guardarVarios(CACHE_ESTATICOS, [...estaticos]),
    guardarVarios(CACHE_IMAGENES, elegirImagenes(imagenes)),
  ]);
  return guardadas;
}

async function guardarVarios(nombreCache, rutas) {
  const cache = await caches.open(nombreCache);
  await Promise.allSettled(
    rutas.map(async (ruta) => {
      if (await cache.match(ruta)) return;
      const respuesta = await fetch(ruta);
      if (respuesta.ok) await cache.put(ruta, respuesta);
    }),
  );
}

// De cada foto, el navegador ofrece varios anchos: se guarda solo uno por foto
function elegirImagenes(rutas) {
  const porFoto = new Map();
  for (const ruta of rutas) {
    const parametros = new URL(ruta, self.location.origin).searchParams;
    const foto = parametros.get("url");
    const ancho = Number(parametros.get("w"));
    if (!foto || !ancho) continue;
    const actual = porFoto.get(foto);
    const cabe = ancho <= ANCHO_IMAGEN;
    const mejor =
      !actual ||
      (cabe && (actual.ancho > ANCHO_IMAGEN || ancho > actual.ancho)) ||
      (!cabe && actual.ancho > ANCHO_IMAGEN && ancho < actual.ancho);
    if (mejor) porFoto.set(foto, { ruta, ancho });
  }
  return [...porFoto.values()].map(({ ruta }) => ruta);
}

// ---------- activación: borra cachés de versiones anteriores ----------

self.addEventListener("activate", (evento) => {
  evento.waitUntil(
    (async () => {
      for (const nombre of await caches.keys()) {
        if (nombre.startsWith("bm-") && !CACHES_ACTUALES.includes(nombre)) await caches.delete(nombre);
      }
      await self.clients.claim();
    })(),
  );
});

// ---------- cambio de usuario ----------
// Las páginas llevan el menú del usuario (su nombre) dentro del HTML. Cuando la tienda avisa que
// cambió el usuario (inicio o cierre de sesión), se vuelven a descargar con la sesión actual y se
// borran las demás páginas guardadas, para que sin conexión no se vea la cuenta anterior.
self.addEventListener("message", (evento) => {
  if (evento.data?.tipo !== "usuario-cambio") return;
  evento.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_PAGINAS);
      const anteriores = await cache.keys();
      const guardadas = await precargar();
      // Sin red no se pudo actualizar nada: se conserva lo que había
      if (!guardadas.has("/offline")) return;
      for (const clave of anteriores) {
        const url = new URL(clave.url);
        if (!guardadas.has(url.pathname + url.search)) await cache.delete(clave);
      }
    })(),
  );
});

// ---------- peticiones ----------

self.addEventListener("fetch", (evento) => {
  const { request } = evento;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return; // Supabase y otros sitios van directo
  if (SIN_CACHE.test(url.pathname) || url.pathname === "/service-worker.js") return;

  // Datos de las navegaciones internas de Next (RSC). No se guardan: sin red fallan,
  // Next recarga la página completa y esa carga sí se responde desde la caché.
  if (request.headers.get("RSC") || url.searchParams.has("_rsc")) return;

  if (url.pathname.startsWith("/_next/static/")) {
    evento.respondWith(primeroCache(evento, CACHE_ESTATICOS));
  } else if (url.pathname === "/_next/image") {
    evento.respondWith(imagen(evento));
  } else if (request.mode === "navigate") {
    evento.respondWith(pagina(evento));
  } else {
    evento.respondWith(primeroRed(evento, CACHE_ESTATICOS));
  }
});

// Páginas: primero la red (para ver precios y existencias al día); sin red, la copia guardada
async function pagina(evento) {
  const { request } = evento;
  let respuesta = null;
  try {
    respuesta = await fetch(request);
  } catch {
    // sin red
  }
  if (respuesta) {
    if (esHtml(respuesta)) evento.waitUntil(guardar(CACHE_PAGINAS, request.url, respuesta.clone(), MAX_PAGINAS_GUARDADAS));
    return respuesta;
  }

  // Sin red: la copia guardada
  const cache = await caches.open(CACHE_PAGINAS);
  const url = new URL(request.url);
  const guardada =
    (await cache.match(request.url, { ignoreVary: true })) ||
    // /catalogo?cat=gpu sin guardar: se muestra /catalogo (las fichas de producto no, cada una es distinta)
    (url.pathname !== "/producto" && (await cache.match(url.pathname, { ignoreVary: true }))) ||
    (await cache.match("/offline", { ignoreVary: true }));
  return guardada || Response.error();
}

// Archivos con nombre único por versión (JS, CSS, fuentes): nunca cambian
async function primeroCache(evento, nombreCache) {
  const { request } = evento;
  const guardada = await caches.match(request, { cacheName: nombreCache });
  if (guardada) return guardada;
  const respuesta = await fetch(request);
  if (respuesta.status === 200) evento.waitUntil(guardar(nombreCache, request, respuesta.clone()));
  return respuesta;
}

// Fotos optimizadas: si falta el ancho pedido, sirve cualquier otro ancho guardado de la misma foto
async function imagen(evento) {
  const { request } = evento;
  const cache = await caches.open(CACHE_IMAGENES);
  const guardada = await cache.match(request);
  if (guardada) return guardada;
  let respuesta = null;
  try {
    respuesta = await fetch(request);
  } catch {
    // sin red: se busca otro ancho de la misma foto
  }
  if (respuesta) {
    if (respuesta.status === 200) evento.waitUntil(guardar(CACHE_IMAGENES, request, respuesta.clone(), MAX_IMAGENES_GUARDADAS));
    return respuesta;
  }

  // Sin red: cualquier otro ancho guardado de la misma foto
  const foto = new URL(request.url).searchParams.get("url");
  for (const clave of await cache.keys()) {
    if (new URL(clave.url).searchParams.get("url") === foto) return cache.match(clave);
  }
  return Response.error();
}

// Lo demás (manifest, íconos, imágenes de public/): red primero, copia guardada sin red
async function primeroRed(evento, nombreCache) {
  const { request } = evento;
  let respuesta = null;
  try {
    respuesta = await fetch(request);
  } catch {
    return (await caches.match(request, { cacheName: nombreCache })) || Response.error();
  }
  // 206 (archivo en partes) no se puede guardar en la caché: solo se guardan respuestas 200
  if (respuesta.status === 200) evento.waitUntil(guardar(nombreCache, request, respuesta.clone()));
  return respuesta;
}
