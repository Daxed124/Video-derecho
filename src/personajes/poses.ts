import { NombrePose, Punto } from "./tipos";

// Hombros fijos. Cada brazo = [codo, mano]. "izq" es el lado izquierdo de la pantalla.
export const HOMBRO_IZQ: Punto = [-26, 56];
export const HOMBRO_DER: Punto = [26, 56];

export type TipoMano = "puño" | "dedo" | "palma";

export interface Pose {
  izq: [Punto, Punto];
  der: [Punto, Punto];
  manoIzq?: TipoMano;
  manoDer?: TipoMano;
  dedoDer?: Punto; // dirección del dedo (vector)
}

const PARADO_IZQ: [Punto, Punto] = [[-38, 105], [-34, 146]];
const PARADO_DER: [Punto, Punto] = [[38, 105], [34, 146]];

export const POSES: Record<NombrePose, Pose> = {
  parado: { izq: PARADO_IZQ, der: PARADO_DER },
  explicando: { izq: PARADO_IZQ, der: [[58, 72], [64, 30]], manoDer: "dedo", dedoDer: [2, -20] },
  senalando: { izq: [[-52, 98], [-24, 128]], der: [[70, 54], [112, 46]], manoDer: "dedo", dedoDer: [20, -2] },
  juramento: { izq: PARADO_IZQ, der: [[50, 52], [52, 4]], manoDer: "palma" },
  pensando: { izq: [[-22, 106], [22, 100]], der: [[34, 102], [8, 40]] },
  defendiendo: { izq: [[-70, 54], [-108, 40]], der: [[70, 54], [108, 40]], manoIzq: "palma", manoDer: "palma" },
  manosJuntas: { izq: [[-30, 104], [-6, 124]], der: [[30, 104], [6, 124]] },
  sosteniendo: { izq: PARADO_IZQ, der: [[46, 96], [24, 110]] },
  mazo: { izq: PARADO_IZQ, der: [[56, 60], [62, 26]] },
  mostrar: { izq: PARADO_IZQ, der: [[50, 90], [62, 58]] },
};

// Para animar: interpolar codo y mano entre dos poses con spring() en Remotion.
export function mezclarPose(a: Pose, b: Pose, t: number): Pose {
  t = t < 0 ? 0 : t > 1 ? 1 : t; // nunca extrapolar
  const m = (p: Punto, q: Punto): Punto => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  return {
    izq: [m(a.izq[0], b.izq[0]), m(a.izq[1], b.izq[1])],
    der: [m(a.der[0], b.der[0]), m(a.der[1], b.der[1])],
    manoIzq: t < 0.5 ? a.manoIzq : b.manoIzq,
    manoDer: t < 0.5 ? a.manoDer : b.manoDer,
    dedoDer: t < 0.5 ? a.dedoDer : b.dedoDer,
  };
}
