import React from "react";
import { PLANTILLAS, NombrePlantilla } from "./Plantillas";
import { CamaraViva, TextoPrincipal, TipoTexto } from "./util";
import { animacionViva } from "../animacion";

/** Una escena del guion.json lista para dibujarse con su plantilla */
export interface EscenaGuion {
  id: string;
  plantilla: NombrePlantilla;
  /** props de la plantilla (ver Plantillas.tsx) */
  props?: Record<string, unknown>;
  texto?: string;
  tipo?: string;
  narracion?: string;
  habla?: string;
  /** cuadros (desde el inicio de la escena) de las palabras clave: la cámara empuja un poco (animación "viva") */
  enfasis?: number[];
  /** acercamiento de cámara: [escala inicial, escala final, y del centro]; pasa en 5 s */
  zoom?: [number, number, number];
}

/** Cuadros de golpe de la escena (la cámara se frena ahí). */
const GOLPE_POR_DEFECTO: Partial<Record<NombrePlantilla, [string, number]>> = { ataque: ["golpeEn", 16], choque: ["choqueEn", 14], dano: ["rompeEn", 18] };
const golpesDe = (e: EscenaGuion) => {
  const g = ["golpeEn", "choqueEn", "rompeEn", "mazoEn"].map((k) => e.props?.[k]).filter((v): v is number => typeof v === "number");
  const d = GOLPE_POR_DEFECTO[e.plantilla];
  if (d && e.props?.[d[0]] === undefined) g.push(d[1]);
  return g;
};

/** Dibuja una escena del guion en el frame dado (frame relativo al inicio de la escena). */
export const EscenaDeGuion: React.FC<{ escena: EscenaGuion; frame: number; pista?: number[][] }> = ({ escena, frame, pista }) => {
  // visemas de la voz de la escena: en `clase` van a quien habla; en las demás, a quien narra en cuadro
  const voz = escena.plantilla === "clase" ? (escena.habla === "estudiante" ? { pistaEst: pista } : { pistaLex: pista }) : { pista };
  const P = PLANTILLAS[escena.plantilla] as React.FC<any>;
  if (!P) throw new Error(`Plantilla desconocida: ${escena.plantilla}`);
  const viva = animacionViva();
  const conGrafico = escena.plantilla === "comparacion" || escena.plantilla === "requisitos" || !!escena.props?.cita || !!escena.props?.datoPro;
  return (
    <svg viewBox="0 0 1080 1920" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <g transform={escena.zoom ? `translate(540 ${escena.zoom[2]}) scale(${escena.zoom[0] + (escena.zoom[1] - escena.zoom[0]) * Math.min(1, frame / 150)}) translate(-540 ${-escena.zoom[2]})` : undefined}>
        <CamaraViva frame={frame} enfasis={escena.enfasis} golpes={golpesDe(escena)} intensidad={conGrafico ? 0.2 : 1}>
          <P frame={frame} {...voz} {...(escena.props ?? {})} texto={viva ? undefined : escena.texto} tipo={escena.tipo} />
        </CamaraViva>
      </g>
      {/* con cámara viva el texto va fuera de la cámara: no crece ni se corta con el acercamiento */}
      {viva && escena.texto && (
        <TextoPrincipal frame={frame - Number(escena.props?.textoDesde ?? 0)} texto={escena.texto} tipo={escena.tipo as TipoTexto} />
      )}
    </svg>
  );
};
