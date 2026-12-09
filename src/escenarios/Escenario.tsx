import React from "react";
import { Sala, Despacho, Aula, Fiscalia, Neutro, Capa } from "./interiores";
import { Exterior, Lugar, Clima } from "./exteriores";
import { fijarSol } from "../luz";

export type TipoEscenario = "sala" | "despacho" | "aula" | "fiscalia" | "neutro" | "exterior";
export type { Capa, Lugar, Clima };

export interface EscenarioProps {
  tipo: TipoEscenario;
  capa?: Capa;
  /** solo exterior */
  lugar?: Lugar;
  clima?: Clima;
  /** frame actual (para animación ambiental: compañeros, proyector, reloj, luz) */
  t?: number;
  /** exterior juzgado: nombre de la institución en el letrero. Vacío por defecto; preguntar al usuario antes de ponerlo. */
  letrero?: string;
  /** aula: texto de la diapositiva en la pantalla */
  pantalla?: string;
  /** aula: 0–1, avance de lo escrito en el pizarrón */
  tiza?: number;
}

export const Escenario: React.FC<EscenarioProps> = ({ tipo, capa = "fondo", lugar = "colonia", clima = "dia", t = 0, pantalla, tiza, letrero }) => {
  // interiores: sin sol (los personajes no proyectan sombra larga). El exterior fija su propio sol.
  if (tipo !== "exterior" && capa === "fondo") fijarSol(null);
  switch (tipo) {
    case "sala": return <Sala capa={capa} t={t} />;
    case "despacho": return <Despacho capa={capa} />;
    case "aula": return <Aula capa={capa} t={t} pantalla={pantalla} tiza={tiza} />;
    case "fiscalia": return <Fiscalia capa={capa} t={t} />;
    case "neutro": return <Neutro capa={capa} />;
    case "exterior": return <Exterior lugar={lugar} clima={clima} capa={capa} t={t} letrero={letrero} />;
  }
};

export const INTERIORES: { id: TipoEscenario; nombre: string; uso: string }[] = [
  { id: "sala", nombre: "Sala de audiencias", uso: "Juicio oral, audiencias, sentencia" },
  { id: "despacho", nombre: "Despacho de Lex", uso: "Explicar conceptos, asesoría" },
  { id: "aula", nombre: "Aula", uso: "Estudiante pregunta, teoría" },
  { id: "fiscalia", nombre: "Fiscalía / MP", uso: "Denuncia, investigación" },
  { id: "neutro", nombre: "Neutro", uso: "Diagramas, citas, listas" },
];
