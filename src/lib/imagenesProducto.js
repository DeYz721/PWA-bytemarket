// Fotos de /public para cada producto, según su nombre en Supabase.
// La lista se genera con `npm run imagenes` (ver scripts/imagenes-productos.mjs).
import imagenes from "./imagenesProductos.json";

// La URL guardada desde el panel de administración tiene prioridad
export function imagenProducto(producto) {
  if (producto.url_imagen) return producto.url_imagen;
  const ruta = imagenes[producto.nombre];
  return ruta ? encodeURI(ruta) : null;
}
