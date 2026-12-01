// Estilo "dibujado" (prueba): mismos personajes, acabado más de caricatura a mano.
// Todo se hace con filtros SVG sobre el personaje, sin tocar ropa, caras ni pelos:
//  1) contorno ciruela muy oscuro en vez de negro puro,
//  2) contorno grueso-delgado: más grueso del lado de la sombra y hacia el piso,
//  3) sombra suave en media luna en cabeza y torso (volumen sin dejar de ser 2D).
// La luz viene de arriba a la izquierda de la PANTALLA: con `espejo` se usa el filtro invertido.
import React from "react";

export type EstiloPersonaje = "clasico" | "dibujado";

export const TINTA_DIBUJADO = "#241726";
const SOMBRA_LUNA = "#3B2A5C";

const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255);

/** Tabla que lleva los tonos casi negros (el contorno #111) a la tinta ciruela y deja igual el resto. */
const tablaTinta = (canal: number) => {
  const n = 32;
  return Array.from({ length: n + 1 }, (_, i) => (i <= 2 ? canal : i / n).toFixed(4)).join(" ");
};

const id = (base: string, espejo: boolean) => `${base}-${espejo ? "e" : "n"}`;
export const idTinta = (espejo: boolean) => id("dib-tinta", espejo);
export const idLuna = (espejo: boolean) => id("dib-luna", espejo);

/** Definiciones de los filtros. Se ponen dentro de cada personaje (ids iguales = mismo contenido). */
export const FiltrosDibujado: React.FC<{ espejo: boolean }> = ({ espejo }) => {
  // dentro del grupo volteado, "derecha de pantalla" es x negativa
  const sx = espejo ? -1 : 1;
  const [r, g, b] = hex(TINTA_DIBUJADO);
  return (
    <defs>
      <filter id={idTinta(espejo)} x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
        {/* contorno ciruela */}
        <feComponentTransfer in="SourceGraphic" result="col">
          <feFuncR type="table" tableValues={tablaTinta(r)} />
          <feFuncG type="table" tableValues={tablaTinta(g)} />
          <feFuncB type="table" tableValues={tablaTinta(b)} />
        </feComponentTransfer>
        {/* copia de la silueta corrida a la sombra y al piso: engrosa ese lado del contorno */}
        <feOffset in="SourceAlpha" dx={2.6 * sx} dy={3.2} result="corrida" />
        <feFlood floodColor={TINTA_DIBUJADO} result="tinta" />
        <feComposite in="tinta" in2="corrida" operator="in" result="grueso" />
        <feMerge>
          <feMergeNode in="grueso" />
          <feMergeNode in="col" />
        </feMerge>
      </filter>
      <filter id={idLuna(espejo)} x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
        {/* banda del lado de la sombra: la forma menos la misma forma corrida hacia la luz */}
        <feOffset in="SourceAlpha" dx={-9 * sx} dy={-6} result="haciaLuz" />
        <feComposite in="SourceAlpha" in2="haciaLuz" operator="out" result="banda" />
        <feGaussianBlur in="banda" stdDeviation={3.2} result="suave" />
        <feComposite in="suave" in2="SourceAlpha" operator="in" result="dentro" />
        <feFlood floodColor={SOMBRA_LUNA} floodOpacity={0.2} result="tono" />
        <feComposite in="tono" in2="dentro" operator="in" result="luna" />
        <feMerge>
          <feMergeNode in="SourceGraphic" />
          <feMergeNode in="luna" />
        </feMerge>
      </filter>
    </defs>
  );
};

/** Inclinación fija de la cabeza por personaje (±3°): quita la rigidez de figura de catálogo. */
export const inclinacionBase = (quien: string) => {
  let h = 0;
  for (const ch of quien) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return ((h % 1000) / 1000 - 0.5) * 6;
};

/** Cuánto se corren ojos, boca y lentes hacia donde mira el personaje (px a escala 1). */
export const CORRIMIENTO_CARA = 2.5;
