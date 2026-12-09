/**
 * Ruta de los archivos de `public/` (logos, imágenes) para los escenarios.
 * Fuera de Remotion devuelve la ruta tal cual; en Remotion, remotion/Root.tsx la conecta a `staticFile`.
 */
let resolver: (p: string) => string = (p) => p;
export const rutaPublica = (p: string) => resolver(p);
export const fijarRutaPublica = (fn: (p: string) => string) => {
  resolver = fn;
};
