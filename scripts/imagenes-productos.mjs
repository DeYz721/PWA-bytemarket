// Conecta las fotos de public/ con los productos de Supabase.
//
// Uso:  npm run imagenes
//
// 1. Guarda la foto en la carpeta de su categoría (public/procesador, public/ram, ...)
//    con el MISMO nombre que el producto, por ejemplo:
//      public/procesador/AMD Ryzen 7 9800X3D.jpg
//    Mayúsculas, espacios y signos no importan: "amd-ryzen-7-9800x3d.png" también sirve.
// 2. Ejecuta `npm run imagenes`. Se actualiza src/lib/imagenesProductos.json
//    y se muestra qué productos siguen sin foto y dónde va cada una.
//
// Formatos: .jpg, .jpeg, .png, .webp, .avif

import fs from "node:fs";
import path from "node:path";

const raiz = path.resolve(import.meta.dirname, "..");
const publico = path.join(raiz, "public");
const salida = path.join(raiz, "src", "lib", "imagenesProductos.json");

// Carpeta de public/ para cada categoría (identificador_url en Supabase)
const carpetas = {
  procesadores: "procesador",
  "tarjetas-madre": "tarjetaMadre",
  gpu: "tarjetaGrafica",
  ram: "ram",
  almacenamiento: "almacenamiento",
  fuentes: "fuentePoder",
  gabinetes: "gabinete",
  enfriamiento: "enfriamiento",
};

const extensiones = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif"]);

// "AMD Ryzen 7 9800X3D" y "amd-ryzen-7-9800x3d" quedan iguales
const normalizar = (texto) =>
  texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\+/g, "plus").replace(/[^a-z0-9]/g, "");

// Lee .env.local (si existe) y luego .env, sin pisar variables ya definidas
function leerEntorno() {
  for (const archivo of [".env.local", ".env"]) {
    const ruta = path.join(raiz, archivo);
    if (!fs.existsSync(ruta)) continue;
    for (const linea of fs.readFileSync(ruta, "utf8").split(/\r?\n/)) {
      const coincide = linea.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (coincide && !(coincide[1] in process.env)) process.env[coincide[1]] = coincide[2].replace(/^["']|["']$/g, "");
    }
  }
}

leerEntorno();
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const clave = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
if (!url || !clave) {
  console.error("Faltan NEXT_PUBLIC_SUPABASE_URL o NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY en .env");
  process.exit(1);
}

// Productos visibles en la tienda
const respuesta = await fetch(`${url}/rest/v1/productos?select=nombre,categorias(identificador_url)&order=nombre`, {
  headers: { apikey: clave, Authorization: `Bearer ${clave}` },
});
if (!respuesta.ok) {
  console.error(`No se pudieron leer los productos de Supabase (HTTP ${respuesta.status}).`);
  process.exit(1);
}
const productos = await respuesta.json();

// Fotos que hay en las carpetas de categoría
const fotos = new Map();
for (const carpeta of new Set(Object.values(carpetas))) {
  const ruta = path.join(publico, carpeta);
  if (!fs.existsSync(ruta)) continue;
  for (const archivo of fs.readdirSync(ruta)) {
    const extension = path.extname(archivo).toLowerCase();
    if (!extensiones.has(extension)) continue;
    const clave = normalizar(path.basename(archivo, path.extname(archivo)));
    if (fotos.has(clave)) console.warn(`Aviso: "${carpeta}/${archivo}" repite el nombre de "${fotos.get(clave)}"; se usa la primera.`);
    else fotos.set(clave, `/${carpeta}/${archivo}`);
  }
}

const imagenes = {};
const faltan = {};
for (const { nombre, categorias } of productos) {
  const foto = fotos.get(normalizar(nombre));
  if (foto) {
    imagenes[nombre] = foto;
    fotos.delete(normalizar(nombre));
  } else {
    const carpeta = carpetas[categorias?.identificador_url] ?? "(sin carpeta)";
    (faltan[carpeta] ??= []).push(nombre);
  }
}

fs.writeFileSync(salida, JSON.stringify(imagenes, null, 2) + "\n");

console.log(`Fotos conectadas: ${Object.keys(imagenes).length} de ${productos.length} productos.`);
if (fotos.size) {
  console.log("\nFotos que no coinciden con ningún producto (revisa el nombre del archivo):");
  for (const ruta of fotos.values()) console.log(`  public${ruta}`);
}
if (Object.keys(faltan).length) {
  console.log("\nProductos sin foto (guarda el archivo con este nombre en la carpeta indicada):");
  for (const [carpeta, nombres] of Object.entries(faltan).sort()) {
    console.log(`\n  public/${carpeta}/`);
    for (const nombre of nombres) console.log(`    ${nombre}.jpg`);
  }
}
