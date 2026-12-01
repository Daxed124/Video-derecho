import React from "react";
import { PLANTILLAS, NombrePlantilla } from "./Plantillas";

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
}

/** Dibuja una escena del guion en el frame dado (frame relativo al inicio de la escena). */
export const EscenaDeGuion: React.FC<{ escena: EscenaGuion; frame: number; pista?: number[][] }> = ({ escena, frame, pista }) => {
  // visemas de la voz de la escena: en `clase` van a quien habla; en las demás, a quien narra en cuadro
  const voz = escena.plantilla === "clase" ? (escena.habla === "estudiante" ? { pistaEst: pista } : { pistaLex: pista }) : { pista };
  const P = PLANTILLAS[escena.plantilla] as React.FC<any>;
  if (!P) throw new Error(`Plantilla desconocida: ${escena.plantilla}`);
  return (
    <svg viewBox="0 0 1080 1920" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <P frame={frame} texto={escena.texto} tipo={escena.tipo} {...voz} {...(escena.props ?? {})} />
    </svg>
  );
};
