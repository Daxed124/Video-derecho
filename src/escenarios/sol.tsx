// SOL Y SOMBRA en exteriores (día y atardecer). Datos del sol en la ficha de clima (clima.ts → sol).
//  - "lateral" (día): el sol está arriba a la derecha; lo que está de pie proyecta su sombra hacia la izquierda,
//    tan larga como alto × largo. Las fachadas de la derecha le dan la espalda al sol (quedan en sombra).
//  - "contraluz" (atardecer): el sol está al fondo, en el horizonte; las sombras vienen hacia la cámara, muy largas.
// Movimiento: sombras de nubes que cruzan el piso (solo de día), rayos que respiran y polvo flotando en la luz.
// Este archivo no conoce los lugares: exteriores.tsx le pasa qué proyecta sombra (casas, postes, árboles) y la proyección P.
import React from "react";
import { COLOR_SOMBRA_SOL } from "../luz";

export type Proyeccion = (X: number, z: number, h?: number) => [number, number];
export interface FichaSol {
  tipo: "lateral" | "contraluz";
  /** posición del sol en pantalla (de ahí salen los rayos) */
  x: number;
  y: number;
  largo: number;
  /** opacidad de las sombras proyectadas */
  sombra: number;
  calido: string;
  calidoOpacidad: number;
  rayos: number;
  nubes: boolean;
}
/** Lo que proyecta sombra en un lugar. Casas: fila de la derecha (X fijo) [z1, z2, alto]. Postes/árboles: [X, z, alto]. */
export interface Proyectores {
  casasDer?: { X: number; tramos: [number, number, number][] };
  postes?: [number, number, number][];
  arboles?: [number, number, number][];
}

const pts = (a: [number, number][]) => a.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
const azar = (n: number) => { const x = Math.sin(n * 91.7 + 13.1) * 43758.5453; return x - Math.floor(x); };
/** profundidad (z) que equivale a una distancia en el mundo, en unidades de altura (≈ 1000 unidades por z) */
const Z_POR_UNIDAD = 1 / 1000;
const Z_MIN = 0.55;

/** Capa de piso: va sobre el escenario de fondo y debajo de los personajes. */
export const SombrasSol: React.FC<{ sol: FichaSol; P: Proyeccion; proy: Proyectores; t: number; id: string }> = ({ sol, P, proy, t, id }) => {
  const lateral = sol.tipo === "lateral";
  const L = sol.largo;
  const fin = (X: number, z: number, h: number): [number, number] =>
    lateral ? [X - h * L, z] : [X, Math.max(Z_MIN, z - h * L * Z_POR_UNIDAD)];
  const ancho = (z: number, w: number) => w / z;

  const casas = proy.casasDer && lateral
    ? proy.casasDer.tramos.map(([z1, z2, h], i) => {
        const X = proy.casasDer!.X, Xf = Math.max(-700, X - h * L);
        return <polygon key={`c${i}`} points={pts([P(X, z1), P(X, z2), P(Xf, z2), P(Xf, z1)])} fill={COLOR_SOMBRA_SOL} opacity={sol.sombra} />;
      })
    : null;
  // fachadas de la derecha: de día le dan la espalda al sol; a contraluz las dos filas quedan rasantes (poca sombra)
  const fachadas = proy.casasDer?.tramos.map(([z1, z2, h], i) => {
    const X = proy.casasDer!.X;
    return <polygon key={`f${i}`} points={pts([P(X, z1, 0), P(X, z2, 0), P(X, z2, h), P(X, z1, h)])} fill={COLOR_SOMBRA_SOL} opacity={lateral ? 0.22 : 0.1} />;
  });
  const postes = (proy.postes ?? []).map(([X, z, h], i) => {
    const [Xf, zf] = fin(X, z, h);
    const [a, b] = [P(X, z), P(Xf, zf)];
    return (
      <g key={`p${i}`} opacity={sol.sombra}>
        <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={COLOR_SOMBRA_SOL} strokeWidth={Math.max(2, ancho(z, 70))} strokeLinecap="round" />
        <ellipse cx={b[0]} cy={b[1]} rx={ancho(zf, 260)} ry={ancho(zf, 60)} fill={COLOR_SOMBRA_SOL} />
      </g>
    );
  });
  const arboles = (proy.arboles ?? []).map(([X, z, h], i) => {
    const [Xt, zt] = fin(X, z, h * 0.6);
    const [Xc, zc] = fin(X, z, h);
    const [a, b] = [P(X, z), P(Xt, zt)];
    const c = P(Xc, zc);
    return (
      <g key={`a${i}`} opacity={sol.sombra}>
        <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={COLOR_SOMBRA_SOL} strokeWidth={ancho(z, 90)} strokeLinecap="round" />
        <ellipse cx={c[0]} cy={c[1]} rx={ancho(zc, lateral ? 560 : 480)} ry={ancho(zc, lateral ? 170 : 300)} fill={COLOR_SOMBRA_SOL} />
      </g>
    );
  });
  // sombras de nubes (solo con sol alto): manchas suaves que cruzan el piso de derecha a izquierda
  const nubes = sol.nubes
    ? [0, 1].map((k) => {
        const X0 = 2600 - ((t * 9 + k * 1700) % 3600), z0 = k ? 2.2 : 1.35, r = 650;
        const contorno = Array.from({ length: 24 }, (_, j) => {
          const a = (j / 24) * Math.PI * 2, rr = r * (1 + 0.18 * Math.sin(a * 3 + k));
          return P(X0 + Math.cos(a) * rr, Math.max(Z_MIN, z0 + Math.sin(a) * rr * 0.0027 * z0));
        });
        return <polygon key={k} points={pts(contorno)} fill={COLOR_SOMBRA_SOL} opacity={0.15} />;
      })
    : null;
  return (
    <g>
      <defs>
        <filter id={`${id}-suave`}><feGaussianBlur stdDeviation={2.5} /></filter>
        <filter id={`${id}-nube`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={18} /></filter>
      </defs>
      <g filter={`url(#${id}-suave)`}>{casas}{postes}{arboles}</g>
      {fachadas}
      {nubes && <g filter={`url(#${id}-nube)`}>{nubes}</g>}
    </g>
  );
};

/** Capa de luz: va encima de todo (personajes incluidos). Luz cálida desde el sol, rayos que respiran, polvo. */
export const LuzSol: React.FC<{ sol: FichaSol; t: number; id: string }> = ({ sol, t, id }) => {
  const lateral = sol.tipo === "lateral";
  const respira = (k: number) => sol.rayos * (0.7 + 0.3 * Math.sin(t / 38 + k * 1.7));
  // rayos: bandas que salen del sol (ángulos de pantalla, y hacia abajo). De día bajan a la izquierda;
  // a contraluz se abren en abanico hacia arriba desde el horizonte.
  const angulos = lateral ? [128, 142, 156] : [200, 222, 246, 294, 318, 340];
  const rayos = angulos.map((ang, k) => {
    const a = ((ang + Math.sin(t / 90 + k) * 1.5) * Math.PI) / 180, ab = ((lateral ? 3.2 : 4) * Math.PI) / 180, lejos = 2600;
    const p1: [number, number] = [sol.x + Math.cos(a - ab) * lejos, sol.y + Math.sin(a - ab) * lejos];
    const p2: [number, number] = [sol.x + Math.cos(a + ab) * lejos, sol.y + Math.sin(a + ab) * lejos];
    return <polygon key={k} points={pts([[sol.x, sol.y], p1, p2])} fill={`url(#${id}-rayo)`} opacity={respira(k)} />;
  });
  return (
    <g>
      <defs>
        {lateral ? (
          // de lado: la luz cálida entra por el lado del sol y se apaga antes de cruzar todo el cuadro (si no, el cielo azul se vuelve gris)
          <linearGradient id={`${id}-calido`} x1="1" y1="0" x2="0" y2="0.45">
            <stop offset={0} stopColor={sol.calido} stopOpacity={sol.calidoOpacidad} />
            <stop offset={0.6} stopColor={sol.calido} stopOpacity={sol.calidoOpacidad * 0.25} />
            <stop offset={1} stopColor={sol.calido} stopOpacity={0} />
          </linearGradient>
        ) : (
          <radialGradient id={`${id}-calido`} gradientUnits="userSpaceOnUse" cx={sol.x} cy={sol.y} r={1900}>
            <stop offset={0} stopColor={sol.calido} stopOpacity={sol.calidoOpacidad} />
            <stop offset={0.55} stopColor={sol.calido} stopOpacity={sol.calidoOpacidad * 0.35} />
            <stop offset={1} stopColor={sol.calido} stopOpacity={0} />
          </radialGradient>
        )}
        <radialGradient id={`${id}-rayo`} gradientUnits="userSpaceOnUse" cx={sol.x} cy={sol.y} r={1800}>
          <stop offset={0} stopColor="#FFF4C9" stopOpacity={1} />
          <stop offset={1} stopColor="#FFF4C9" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect width={1080} height={1920} fill={`url(#${id}-calido)`} />
      {rayos}
      {Array.from({ length: 26 }, (_, i) => {
        const x = (azar(i) * 1080 - t * (0.4 + azar(i + 50) * 0.5) + 10800) % 1080;
        const y = 300 + azar(i + 9) * 1100 + Math.sin(t / 25 + i) * 14;
        return <circle key={i} cx={x} cy={y} r={2 + azar(i + 3) * 3} fill="#FFF4C9" opacity={0.2 + 0.3 * (0.5 + 0.5 * Math.sin(t / 15 + i * 2))} />;
      })}
    </g>
  );
};
