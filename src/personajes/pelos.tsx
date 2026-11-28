import React from "react";
import { EstiloPelo } from "./tipos";

const K = "#111";

function oscurecer(hex: string, f = 0.65) {
  const n = parseInt(hex.slice(1), 16);
  const c = (v: number) => Math.round(v * f).toString(16).padStart(2, "0");
  return `#${c(n >> 16)}${c((n >> 8) & 255)}${c(n & 255)}`;
}
function aclarar(hex: string, f = 0.35) {
  const n = parseInt(hex.slice(1), 16);
  const c = (v: number) => Math.round(v + (255 - v) * f).toString(16).padStart(2, "0");
  return `#${c(n >> 16)}${c((n >> 8) & 255)}${c(n & 255)}`;
}

// Parte trasera (va detrás de la cabeza)
export const PeloAtras: React.FC<{ estilo: EstiloPelo; color: string }> = ({ estilo, color }) => {
  const p = { fill: color, stroke: K, strokeWidth: 4, strokeLinejoin: "round" as const };
  if (estilo === "largo") return <path d="M-42 0 Q-46 -44 0 -42 Q46 -44 42 0 L46 54 Q0 62 -46 54 Z" {...p} />;
  if (estilo === "chongo") return <circle cx={0} cy={-46} r={14} {...p} strokeWidth={3} />;
  if (estilo === "coleta") return <path d="M26 -24 Q62 -16 52 40 Q46 14 30 -4 Z" {...p} />;
  return null;
};

// Parte delantera (va sobre la cabeza)
export const PeloFrente: React.FC<{ estilo: EstiloPelo; color: string }> = ({ estilo, color }) => {
  const p = { fill: color, stroke: K, strokeWidth: 3.5, strokeLinejoin: "round" as const };
  const linea = { fill: "none", strokeWidth: 3, strokeLinecap: "round" as const };
  switch (estilo) {
    case "formal":
      return (
        <>
          <path d="M-39 6 Q-46 -40 0 -45 Q44 -44 39 6 Q36 -12 18 -20 Q2 -26 -14 -24 Q-30 -18 -39 6 Z" {...p} strokeWidth={4} />
          <path d="M-14 -24 Q-12 -34 -6 -43" {...linea} stroke={oscurecer(color)} />
          <path d="M4 -36 Q18 -36 28 -28" {...linea} stroke={aclarar(color)} />
        </>
      );
    case "formalCorto":
      return (
        <>
          <path d="M-38 0 Q-42 -40 0 -43 Q42 -40 38 0 Q34 -16 16 -20 L10 -24 L4 -20 Q-26 -22 -38 0 Z" {...p} />
          <path d="M10 -24 Q12 -34 16 -41" {...linea} stroke={aclarar(color, 0.25)} strokeWidth={2.5} />
        </>
      );
    case "canoso":
      return (
        <g {...p} strokeWidth={3}>
          <path d="M-39 8 Q-46 -16 -30 -30 Q-28 -12 -24 2 Z" />
          <path d="M39 8 Q46 -16 30 -30 Q28 -12 24 2 Z" />
        </g>
      );
    case "calvo":
      return (
        <g {...p} strokeWidth={3}>
          <path d="M-39 10 Q-44 -8 -34 -20 Q-30 -6 -26 6 Z" />
          <path d="M39 10 Q44 -8 34 -20 Q30 -6 26 6 Z" />
          <path d="M-8 -30 Q0 -34 8 -30" fill="none" stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" />
        </g>
      );
    case "rapado":
      return <path d="M-38 -2 Q-38 -40 0 -40 Q38 -40 38 -2 Q30 -22 0 -24 Q-30 -22 -38 -2 Z" {...p} strokeWidth={3} />;
    case "chongo":
    case "corto":
      return <path d="M-38 2 Q-40 -38 0 -41 Q40 -38 38 2 Q30 -20 0 -22 Q-30 -20 -38 2 Z" {...p} strokeWidth={3} />;
    case "coleta":
      return (
        <>
          <path d="M-38 0 Q-40 -40 0 -41 Q40 -40 38 0 Q34 -18 20 -24 Q-4 -30 -38 0 Z" {...p} strokeWidth={3} />
          <path d="M30 -26 L36 -20" stroke="#E53935" strokeWidth={6} strokeLinecap="round" />
        </>
      );
    case "largo":
      return (
        <>
          <path d="M-38 -2 Q-36 -40 0 -40 Q36 -40 38 -2 Q22 -28 -4 -24 Q-24 -22 -38 -2 Z" {...p} strokeWidth={3} />
          <path d="M6 -34 Q18 -34 26 -26" {...linea} stroke={aclarar(color)} />
        </>
      );
    case "rizado": {
      const bolas: [number, number][] = [[-32, -14], [-28, -30], [-14, -40], [2, -44], [18, -40], [30, -28], [34, -12], [-18, -26], [0, -30], [16, -26]];
      return (
        <g fill={color} stroke={K} strokeWidth={3}>
          {bolas.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={12} />)}
          <g stroke="none">{bolas.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={10} />)}</g>
        </g>
      );
    }
  }
};

export const Barba: React.FC<{ color: string; piel: string }> = ({ color, piel }) => (
  <>
    <path d="M-34 10 Q-34 40 0 40 Q34 40 34 10 Q26 24 14 22 Q0 16 -14 22 Q-26 24 -34 10 Z" fill={color} stroke={K} strokeWidth={3} strokeLinejoin="round" />
  </>
);

export const Gorra: React.FC<{ color: string }> = ({ color }) => (
  <g stroke={K} strokeWidth={3.5} strokeLinejoin="round">
    <path d="M-38 -6 Q-38 -46 0 -46 Q38 -46 38 -6 Z" fill={color} />
    <path d="M-40 -6 L48 -6 Q50 4 30 2 L-40 2 Z" fill={oscurecer(color, 0.7)} />
    <circle cx={0} cy={-24} r={7} fill="#E0B43A" />
  </g>
);
