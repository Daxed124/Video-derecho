import React from "react";
import { NombreCara } from "./tipos";

const K = "#111";
const L = { fill: "none", stroke: K, strokeWidth: 3, strokeLinecap: "round" as const };

const Ojos = ({ dx = 0, dy = 0, r = 4 }) => (
  <>
    <circle cx={-11 + dx} cy={6 + dy} r={r} fill={K} />
    <circle cx={11 + dx} cy={6 + dy} r={r} fill={K} />
  </>
);

export const Cara: React.FC<{ cara: NombreCara; piel: string; parpadeo?: number }> = ({ cara, piel, parpadeo = 0 }) => {
  // parpadeo 0..1 aplasta los ojos (usar en Remotion)
  const sy = 1 - parpadeo * 0.9;
  const ojos = (p: { dx?: number; dy?: number; r?: number } = {}) => (
    <g transform={`translate(0 ${6 + (p.dy ?? 0)}) scale(1 ${sy}) translate(0 ${-(6 + (p.dy ?? 0))})`}>
      <Ojos {...p} />
    </g>
  );
  switch (cara) {
    case "neutral":
      return <>{ojos()}<path d="M-9 22 L9 22" {...L} /></>;
    case "feliz":
      return <>{ojos()}<path d="M-9 20 Q0 28 9 20" {...L} /></>;
    case "alegre":
      return <><path d="M-17 7 Q-11 -1 -5 7 M5 7 Q11 -1 17 7" {...L} /><path d="M-12 17 Q0 32 12 17" {...L} /></>;
    case "enfocado":
      return <>{ojos({ dy: 2 })}<path d="M-18 -6 L-6 -1 M18 -6 L6 -1" {...L} /><path d="M-8 23 L8 23" {...L} /></>;
    case "enojado":
      return <>{ojos({ dy: 2 })}<path d="M-18 -8 L-5 0 M18 -8 L5 0" {...L} strokeWidth={4} /><path d="M-9 26 Q0 19 9 26" {...L} /></>;
    case "triste":
      return <>{ojos({ dy: 4 })}<path d="M-18 -2 L-6 -6 M18 -2 L6 -6" {...L} /><path d="M-9 27 Q0 19 9 27" {...L} /></>;
    case "sorprendido":
      return <>{ojos({ r: 5.5 })}<path d="M-16 -10 Q-11 -14 -6 -10 M6 -10 Q11 -14 16 -10" {...L} /><ellipse cx={0} cy={25} rx={5} ry={7} fill={K} /></>;
    case "pensativo":
      return <>{ojos({ dx: 3, dy: -3 })}<path d="M8 -12 L20 -16" {...L} /><path d="M-4 22 L10 20" {...L} /></>;
    case "nervioso":
      return (
        <>
          {ojos({ r: 3.5 })}
          <path d="M-16 -6 L-6 -2 M16 -6 L6 -2" {...L} />
          <path d="M-10 22 Q-5 18 0 22 Q5 26 10 22" {...L} />
          <path d="M30 -16 Q36 -6 30 -2 Q24 -6 30 -16 Z" fill="#3E8ED0" stroke={K} strokeWidth={2} />
        </>
      );
    case "cuestionador":
      return <>{ojos()}<path d="M-16 -6 L-6 -6 M6 -10 L16 -14" {...L} /><circle cx={2} cy={24} r={4} fill="none" stroke={K} strokeWidth={3} /></>;
  }
};

export const LentesSVG: React.FC<{ tipo: "redondos" | "cuadrados" }> = ({ tipo }) =>
  tipo === "redondos" ? (
    <g fill="#FFFFFF" stroke={K} strokeWidth={3}>
      <circle cx={-13} cy={6} r={10} />
      <circle cx={13} cy={6} r={10} />
      <line x1={-3} y1={6} x2={3} y2={6} />
    </g>
  ) : (
    <g fill="#FFFFFF" stroke={K} strokeWidth={3}>
      <rect x={-23} y={-1} width={19} height={14} rx={3} />
      <rect x={4} y={-1} width={19} height={14} rx={3} />
      <line x1={-4} y1={5} x2={4} y2={5} />
    </g>
  );
