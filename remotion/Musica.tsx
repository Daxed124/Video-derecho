/**
 * Música de fondo original del paquete (scripts/musica.py: sintetizada, sin muestras ni grabaciones de terceros).
 * Guion: "musica": "tranquila" | "curiosa" | "tension" | "alegre" | "urbana" | "documental" | "cumbia" | "misterio" (sin ese campo no hay música), o un archivo de public/ ("mia.mp3").
 */
import React from "react";
import { Audio, Sequence, interpolate, staticFile } from "remotion";
import tranquila from "./musica/tranquila.mp3";
import curiosa from "./musica/curiosa.mp3";
import tension from "./musica/tension.mp3";
import alegre from "./musica/alegre.mp3";
import urbana from "./musica/urbana.mp3";
import documental from "./musica/documental.mp3";
import cumbia from "./musica/cumbia.mp3";
import misterio from "./musica/misterio.mp3";

/** `vuelta` = cuadros exactos de una repetición; el mp3 trae 3 s más de cola que se enciman con la siguiente. */
const PIEZAS: Record<string, { src: string; vuelta: number }> = {
  tranquila: { src: tranquila, vuelta: 2560 },
  curiosa: { src: curiosa, vuelta: 2304 },
  tension: { src: tension, vuelta: 2304 },
  alegre: { src: alegre, vuelta: 2048 },
  urbana: { src: urbana, vuelta: 2112 },
  documental: { src: documental, vuelta: 2304 },
  cumbia: { src: cumbia, vuelta: 2304 },
  misterio: { src: misterio, vuelta: 2048 },
};
export const VOLUMEN_MUSICA = 0.15; // ~16 dB por debajo de la voz

export const Musica: React.FC<{ nombre: string; total: number }> = ({ nombre, total }) => {
  const p = PIEZAS[nombre];
  if (!p) return <Audio src={staticFile(nombre)} volume={0.1} loop />;
  return (
    <>
      {Array.from({ length: Math.ceil(total / p.vuelta) }, (_, k) => (
        <Sequence key={k} from={k * p.vuelta} durationInFrames={p.vuelta + 88} layout="none">
          <Audio src={p.src} volume={(f) => VOLUMEN_MUSICA * interpolate(f + k * p.vuelta, [0, 20, Math.max(21, total - 75), Math.max(22, total - 5)], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
        </Sequence>
      ))}
    </>
  );
};
