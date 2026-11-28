import React from "react";
import { Sala, Despacho, Aula, Fiscalia, Neutro, Capa } from "./interiores";
import { Exterior, Lugar, Clima } from "./exteriores";

export type TipoEscenario = "sala" | "despacho" | "aula" | "fiscalia" | "neutro" | "exterior";
export type { Capa, Lugar, Clima };

export interface EscenarioProps {
  tipo: TipoEscenario;
  capa?: Capa;
  /** solo exterior */
  lugar?: Lugar;
  clima?: Clima;
}

export const Escenario: React.FC<EscenarioProps> = ({ tipo, capa = "fondo", lugar = "colonia", clima = "dia" }) => {
  switch (tipo) {
    case "sala": return <Sala capa={capa} />;
    case "despacho": return <Despacho capa={capa} />;
    case "aula": return <Aula capa={capa} />;
    case "fiscalia": return <Fiscalia capa={capa} />;
    case "neutro": return <Neutro capa={capa} />;
    case "exterior": return <Exterior lugar={lugar} clima={clima} capa={capa} />;
  }
};

export const INTERIORES: { id: TipoEscenario; nombre: string; uso: string }[] = [
  { id: "sala", nombre: "Sala de audiencias", uso: "Juicio oral, audiencias, sentencia" },
  { id: "despacho", nombre: "Despacho de Lex", uso: "Explicar conceptos, asesoría" },
  { id: "aula", nombre: "Aula", uso: "Estudiante pregunta, teoría" },
  { id: "fiscalia", nombre: "Fiscalía / MP", uso: "Denuncia, investigación" },
  { id: "neutro", nombre: "Neutro", uso: "Diagramas, citas, listas" },
];
