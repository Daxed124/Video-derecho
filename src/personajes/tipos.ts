// Estándar de modelos — tipos compartidos
export type Punto = [number, number];

export type EstiloPelo =
  | "formal" | "formalCorto" | "canoso" | "rapado" | "chongo"
  | "largo" | "corto" | "coleta" | "rizado" | "calvo";

export type TipoRopa =
  | "traje" | "trajeSastre" | "sudadera" | "toga" | "sueter" | "bata"
  | "blusa" | "polo" | "uniforme" | "camisa" | "playera";

export type Accesorio =
  | "maletin" | "mazo" | "libros" | "lupa" | "carpeta" | "sobres"
  | "mochila" | "gorra" | "barba";

export type Lentes = "ninguno" | "redondos" | "cuadrados";

export type NombrePose =
  | "parado" | "explicando" | "senalando" | "juramento" | "pensando"
  | "defendiendo" | "manosJuntas" | "sosteniendo" | "mazo" | "mostrar";

export type NombreCara =
  | "neutral" | "feliz" | "alegre" | "enfocado" | "enojado" | "triste"
  | "sorprendido" | "pensativo" | "nervioso" | "cuestionador";

export interface FichaPersonaje {
  id: string;
  nombre: string;
  rol: string;
  piel: string;
  pelo: { estilo: EstiloPelo; color: string };
  ropa: { tipo: TipoRopa; color: string; pantalon: string; detalle?: string };
  lentes: Lentes;
  accesorios: Accesorio[];
  poseBase: NombrePose;
  caraBase: NombreCara;
}
