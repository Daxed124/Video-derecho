// Estilo de animación de todas las plantillas.
//  "clasica": la de siempre (cámara fija, sacudida que bambolea, parpadeo cada 3.2 s).
//  "viva":    cámara que respira (acercamiento lento, empujón en palabras clave, se frena en los golpes),
//             sacudida seca de 7 cuadros que cambia de lado cada cuadro, parpadeo irregular de 4 cuadros.
// Medidas tomadas del estudio de movimiento de shorts animados (pasos 0.5–2.3 s, sacudida ~4 px a 1080).
export type EstiloAnimacion = "clasica" | "viva";

/** Cambiar aquí cambia todos los videos. Las pruebas lo cambian por escena con `usarAnimacion`. */
export const ANIMACION: { estilo: EstiloAnimacion } = { estilo: "viva" };

export const usarAnimacion = (estilo: EstiloAnimacion) => {
  ANIMACION.estilo = estilo;
};
export const animacionViva = () => ANIMACION.estilo === "viva";
