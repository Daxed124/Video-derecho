import React from "react";

/**
 * Boca por VISEMAS (estilo Rhubarb). Cada forma de boca = parámetros; entre cuadros se mezclan para que se vea fluido.
 * Pista por cuadro (voces-kit/visemas.py → src/visemas.json): [indiceForma 0..7 sobre "XABCDEFG", amplitud 0..1]
 */
export type BocaForma = {
  w: number; // medio ancho
  h: number; // apertura (alto total)
  dientes: number; // 0..1 dientes de arriba
  lengua: number; // 0..1
  n: number; // 2 = ovalada, 3+ = más cuadrada
};

export const FORMAS = "XABCDEFG";
export const VISEMAS: Record<string, BocaForma> = {
  X: { w: 9, h: 0, dientes: 0, lengua: 0, n: 2 }, // reposo
  A: { w: 8, h: 0, dientes: 0, lengua: 0, n: 2 }, // m b p (labios cerrados)
  B: { w: 11, h: 6, dientes: 1, lengua: 0, n: 2.6 }, // i, e cerrada (ancha y delgada)
  C: { w: 9, h: 8.5, dientes: 0.55, lengua: 0.35, n: 2.2 }, // e abierta
  D: { w: 9, h: 14, dientes: 0.4, lengua: 1, n: 2 }, // a
  E: { w: 6.5, h: 11.5, dientes: 0, lengua: 0.45, n: 2 }, // o
  F: { w: 4.2, h: 7.5, dientes: 0, lengua: 0, n: 2 }, // u
  G: { w: 9, h: 6.5, dientes: 1, lengua: 0, n: 2.4 }, // f v
};

const mix = (a: BocaForma, b: BocaForma, t: number): BocaForma => ({
  w: a.w + (b.w - a.w) * t, h: a.h + (b.h - a.h) * t, dientes: a.dientes + (b.dientes - a.dientes) * t,
  lengua: a.lengua + (b.lengua - a.lengua) * t, n: a.n + (b.n - a.n) * t,
});
export const mezclarBoca = mix;

/** Forma de un visema escalada por la energía de la voz (más fuerte = más abierta). */
export const bocaVisema = (idx: number, amp: number): BocaForma => {
  const f = VISEMAS[FORMAS[idx] ?? "X"];
  const k = 0.55 + 0.45 * Math.max(0, Math.min(1, amp));
  return { ...f, h: f.h * k };
};

const KERNEL = [1, 2, 3, 2, 1];
/** Boca del cuadro `frame`: promedia cuadros vecinos (con 1 cuadro de adelanto, la boca "anticipa" el sonido). */
export const bocaEnCuadro = (pista: number[][] | undefined, frame: number, adelanto = 1): BocaForma => {
  if (!pista || !pista.length) return VISEMAS.X;
  let acc: BocaForma = { w: 0, h: 0, dientes: 0, lengua: 0, n: 0 };
  let tw = 0;
  KERNEL.forEach((k, j) => {
    const i = Math.max(0, Math.min(pista.length - 1, frame + adelanto + j - 2));
    const f = bocaVisema(pista[i][0], pista[i][1]);
    acc = { w: acc.w + f.w * k, h: acc.h + f.h * k, dientes: acc.dientes + f.dientes * k, lengua: acc.lengua + f.lengua * k, n: acc.n + f.n * k };
    tw += k;
  });
  return { w: acc.w / tw, h: acc.h / tw, dientes: acc.dientes / tw, lengua: acc.lengua / tw, n: acc.n / tw };
};

/** Compatibilidad: apertura 0..1 (envolvente simple) → forma. */
export const bocaDeApertura = (a: number): BocaForma => mix(VISEMAS.X, { ...VISEMAS.D, w: 7.5 }, Math.max(0, Math.min(1, a)));

const N = 28;
const contorno = (f: BocaForma, y: number, sonrisa: number) => {
  const h2 = f.h / 2, cy = y + h2;
  const pts: [number, number][] = [];
  for (let i = 0; i < N; i++) {
    const t = (i / N) * Math.PI * 2;
    const c = Math.cos(t), s = Math.sin(t);
    const px = f.w * Math.sign(c) * Math.pow(Math.abs(c), 2 / f.n);
    const py = h2 * Math.sign(s) * Math.pow(Math.abs(s), 2 / f.n);
    // sonrisa: comisuras arriba, centro abajo
    pts.push([px, cy + py + 0.5 * sonrisa * (1 - (px / f.w) ** 2)]);
  }
  return pts;
};
const d = (p: [number, number][]) => "M" + p.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join("L") + "Z";

export const BocaViseme: React.FC<{ forma: BocaForma; y: number; sonrisa: number }> = ({ forma, y, sonrisa }) => {
  const id = "bc" + React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const K = "#111";
  if (forma.h < 0.5) {
    // labios casi cerrados: línea curva (con comisuras)
    const w = forma.w;
    return <path d={`M${-w} ${y} Q0 ${y + sonrisa} ${w} ${y}`} fill="none" stroke={K} strokeWidth={3} strokeLinecap="round" />;
  }
  const p = contorno(forma, y, sonrisa);
  const top = y + 0.5 * sonrisa * 0.0;
  const td = forma.dientes * Math.min(4.2, forma.h * 0.7);
  const th = forma.lengua * forma.h * 0.5;
  return (
    <g>
      <defs><clipPath id={id}><path d={d(p)} /></clipPath></defs>
      <g clipPath={`url(#${id})`}>
        <rect x={-20} y={y - 6} width={40} height={forma.h + 14} fill={K} />
        {td > 0.3 && <rect x={-20} y={y - 2} width={40} height={td + 2.5} fill="#FFFFFF" />}
        {th > 0.3 && <ellipse cx={0} cy={y + forma.h} rx={forma.w * 0.62} ry={th} fill="#E57373" />}
      </g>
      <path d={d(p)} fill="none" stroke={K} strokeWidth={2.4} strokeLinejoin="round" />
    </g>
  );
};
