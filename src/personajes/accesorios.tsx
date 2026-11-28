import React from "react";
import { Accesorio, Punto } from "./tipos";

const K = "#111";

// Objetos que se sostienen con la mano derecha (lado derecho de la pantalla)
export const EN_MANO: Accesorio[] = ["maletin", "mazo", "libros", "lupa", "carpeta", "sobres"];

export const ObjetoEnMano: React.FC<{ tipo: Accesorio; mano: Punto }> = ({ tipo, mano }) => {
  const [x, y] = mano;
  switch (tipo) {
    case "maletin":
      return (
        <g transform={`translate(${x} ${y})`}>
          <rect x={-24} y={-6} width={46} height={32} rx={4} fill="#7A4E2A" stroke={K} strokeWidth={4} />
          <path d="M-10 -6 L-7 -13 L3 -13 L6 -6" fill="none" stroke={K} strokeWidth={3} />
        </g>
      );
    case "mazo":
      return (
        <g transform={`translate(${x} ${y})`}>
          <line x1={0} y1={-2} x2={4} y2={-30} stroke={K} strokeWidth={9} strokeLinecap="round" />
          <line x1={0} y1={-2} x2={4} y2={-30} stroke="#6B4425" strokeWidth={5} strokeLinecap="round" />
          <rect x={-14} y={-50} width={36} height={22} rx={4} fill="#5A3A20" stroke={K} strokeWidth={3} />
        </g>
      );
    case "libros":
      return (
        <g transform={`translate(${x} ${y})`} stroke={K} strokeWidth={3}>
          <rect x={-10} y={-14} width={44} height={12} fill="#3E8ED0" />
          <rect x={-8} y={-2} width={40} height={12} fill="#43A047" />
        </g>
      );
    case "lupa":
      return (
        <g transform={`translate(${x} ${y})`}>
          <line x1={0} y1={-2} x2={4} y2={-22} stroke={K} strokeWidth={7} strokeLinecap="round" />
          <circle cx={8} cy={-38} r={18} fill="#CFE6F5" stroke={K} strokeWidth={5} />
        </g>
      );
    case "carpeta":
      return (
        <g transform={`translate(${x} ${y})`}>
          <rect x={-6} y={-30} width={34} height={42} rx={2} fill="#E0B43A" stroke={K} strokeWidth={3} />
          <rect x={-2} y={-36} width={14} height={8} rx={2} fill="#E0B43A" stroke={K} strokeWidth={3} />
        </g>
      );
    case "sobres":
      return (
        <g transform={`translate(${x} ${y})`} stroke={K} strokeWidth={3} strokeLinejoin="round">
          <rect x={-4} y={-22} width={40} height={26} fill="#F5F0E6" />
          <path d="M-4 -22 L16 -8 L36 -22" fill="none" />
          <rect x={30} y={-14} width={8} height={8} fill="#E53935" stroke="none" />
        </g>
      );
    default:
      return null;
  }
};
