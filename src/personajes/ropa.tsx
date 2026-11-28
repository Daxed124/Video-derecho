import React from "react";
import { TipoRopa } from "./tipos";

const K = "#111";
const TORSO = "M-28 50 Q0 40 28 50 L24 160 L-24 160 Z";

export const esLarga = (t: TipoRopa) => t === "toga";

// Color de mangas por tipo de ropa
export const colorManga = (t: TipoRopa, color: string) => (t === "toga" ? "#262626" : color);

export const Ropa: React.FC<{ tipo: TipoRopa; color: string; detalle?: string }> = ({ tipo, color, detalle }) => {
  const base = { fill: color, stroke: K, strokeWidth: 4, strokeLinejoin: "round" as const };
  switch (tipo) {
    case "traje":
    case "trajeSastre":
      return (
        <>
          <path d={TORSO} {...base} />
          <path d="M-10 46 L0 80 L10 46 Z" fill={tipo === "traje" ? "#FFFFFF" : detalle ?? "#FFFFFF"} stroke={K} strokeWidth={2} />
          {tipo === "traje" && <path d="M-3 52 L0 96 L3 52 Z" fill={detalle ?? "#B23A3A"} stroke={K} strokeWidth={2} strokeLinejoin="round" />}
          <path d="M-10 46 L0 100 M10 46 L0 100" fill="none" stroke="#0008" strokeWidth={3} />
          {tipo === "trajeSastre" && <><circle cx={0} cy={112} r={3} fill={K} /><circle cx={0} cy={128} r={3} fill={K} /></>}
        </>
      );
    case "sudadera":
      return (
        <>
          <path d="M-22 48 Q0 62 22 48 Q0 30 -22 48 Z" fill={color} stroke={K} strokeWidth={4} />
          <path d={TORSO} {...base} />
          <path d="M-4 56 L-6 82 M4 56 L6 82" stroke={K} strokeWidth={2.5} strokeLinecap="round" />
          <rect x={-18} y={110} width={36} height={22} rx={6} fill="none" stroke="#0005" strokeWidth={3} />
        </>
      );
    case "toga":
      return (
        <>
          <path d="M-30 50 Q0 38 30 50 L40 228 Q20 220 0 228 Q-20 220 -40 228 Z" fill="#141414" stroke={K} strokeWidth={4} strokeLinejoin="round" />
          <path d="M-14 44 L0 62 L14 44 Z" fill="#FFFFFF" stroke={K} strokeWidth={2} />
        </>
      );
    case "sueter":
      return (
        <>
          <path d={TORSO} {...base} />
          <path d="M-12 46 L-2 60 L0 52 L2 60 L12 46" fill="#FFFFFF" stroke={K} strokeWidth={2.5} strokeLinejoin="round" />
        </>
      );
    case "bata":
      return (
        <>
          <path d="M-30 50 Q0 38 30 50 L34 190 L-34 190 Z" fill="#F4F4F4" stroke={K} strokeWidth={4} strokeLinejoin="round" />
          <path d="M-10 46 L0 110 L10 46 Z" fill={detalle ?? "#3E8ED0"} stroke={K} strokeWidth={2} />
          <rect x={12} y={74} width={12} height={16} fill="none" stroke="#9AA3AD" strokeWidth={2} />
        </>
      );
    case "blusa":
    case "playera":
      return (
        <>
          <path d={TORSO} {...base} />
          <path d="M-10 46 Q0 60 10 46" fill="none" stroke={K} strokeWidth={3} />
        </>
      );
    case "polo":
      return (
        <>
          <path d={TORSO} {...base} />
          <path d="M-12 46 L-2 60 L0 52 L2 60 L12 46" fill={color} stroke={K} strokeWidth={2.5} strokeLinejoin="round" />
          <circle cx={0} cy={66} r={2.5} fill={K} />
          <circle cx={0} cy={76} r={2.5} fill={K} />
        </>
      );
    case "uniforme":
      return (
        <>
          <path d={TORSO} {...base} />
          <path d="M-12 46 L-2 60 L0 52 L2 60 L12 46" fill={color} stroke={K} strokeWidth={2.5} strokeLinejoin="round" />
          <line x1={0} y1={58} x2={0} y2={148} stroke="#0006" strokeWidth={2} />
          <path d="M-20 72 L-8 72 L-8 86 L-20 86 Z" fill="none" stroke="#0006" strokeWidth={2} />
          <path d="M12 70 L16 64 L20 70 L18 78 L14 78 Z" fill="#E0B43A" stroke={K} strokeWidth={2} />
          <rect x={-25} y={146} width={50} height={9} fill="#111" />
          <rect x={-5} y={146} width={10} height={9} fill="#C9A227" />
        </>
      );
    case "camisa":
      return (
        <>
          <path d={TORSO} {...base} />
          <path d="M-12 46 L-2 60 L0 52 L2 60 L12 46" fill={color} stroke={K} strokeWidth={2.5} strokeLinejoin="round" />
          <path d="M-2 56 L0 104 L2 56 Z" fill={detalle ?? "#1E2A44"} stroke={K} strokeWidth={2} strokeLinejoin="round" />
          <rect x={10} y={68} width={12} height={12} fill="none" stroke="#0005" strokeWidth={2} />
        </>
      );
  }
};

// Se dibuja encima del torso (tirantes de mochila)
export const Mochila: React.FC = () => (
  <>
    <line x1={-18} y1={50} x2={-20} y2={110} stroke="#C0392B" strokeWidth={7} strokeLinecap="round" />
    <line x1={18} y1={50} x2={20} y2={110} stroke="#C0392B" strokeWidth={7} strokeLinecap="round" />
  </>
);
