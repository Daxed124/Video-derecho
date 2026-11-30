import React from "react";
import { PALETA } from "../personajes";

export const clamp = (x: number, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const lerp = (a: number, b: number, p: number) => a + (b - a) * clamp(p);
export const easeOut = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
export const easeInOut = (x: number) => { const c = clamp(x); return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2; };
export const resorte = (x: number) => { const c = clamp(x); return 1 - Math.cos(c * Math.PI * 2.5) * Math.exp(-c * 5); };

/** rebote de cabeza al hablar (pasar a <Personaje rebote>) */
export const hablar = (frame: number, activo = true) => (activo ? Math.sin(frame / 2.6) * 3 + Math.sin(frame / 1.3) * 1.2 : 0);
/** parpadeo natural; semilla distinta por personaje */
export const parpadeo = (frame: number, semilla = 0) => ((frame + semilla * 37) % 96 < 3 ? 1 : 0);
/** caminar de (x1) a (x2) entre f1 y f2: devuelve x y salto del paso */
export const caminar = (frame: number, x1: number, x2: number, f1: number, f2: number) => {
  const p = (frame - f1) / (f2 - f1);
  const x = lerp(x1, x2, easeInOut(p));
  const salto = p > 0 && p < 1 ? Math.abs(Math.sin(frame * 0.9)) * 10 : 0;
  return { x, salto, caminando: p > 0 && p < 1 };
};

export type TipoTexto = "pregunta" | "regla" | "requisito" | "excepcion" | "ilicito" | "licito" | "cita";
export const COLOR_TEXTO: Record<TipoTexto, string> = {
  pregunta: "#FFFFFF", regla: PALETA.regla, requisito: PALETA.requisito, excepcion: PALETA.excepcion,
  ilicito: PALETA.ilicito, licito: PALETA.licito, cita: "#F5F0E6",
};

/** Texto principal arriba (y≈300) con entrada de resorte. frame = frames desde que aparece. */
export const TextoPrincipal: React.FC<{ frame: number; texto: string; tipo?: TipoTexto; y?: number }> = ({ frame, texto, tipo = "pregunta", y = 300 }) => {
  if (frame < 0 || !texto) return null;
  const k = 0.6 + 0.4 * resorte(frame / 12);
  const tam = Math.min(110, 1700 / Math.max(6, texto.length));
  return (
    <text x={540} y={y} textAnchor="middle" transform={`translate(540 ${y}) scale(${k}) translate(-540 ${-y})`}
      fontFamily="'Lilita One', 'Baloo 2', Arial Black, Arial" fontWeight={900} fontSize={tam}
      fill={COLOR_TEXTO[tipo]} stroke="#111" strokeWidth={10} paintOrder="stroke">{texto}</text>
  );
};

/** Tarjeta de cita (papel, serif) */
export const TarjetaCita: React.FC<{ frame: number; texto: string; referencia: string; y?: number }> = ({ frame, texto, referencia, y = 520 }) => {
  if (frame < 0) return null;
  const k = resorte(frame / 14);
  const subrayado = clamp((frame - 10) / 40);
  // corta en renglones de ~28 caracteres (fuente fija y legible, la tarjeta crece)
  const lineas: string[] = [];
  for (const p of texto.split(" ")) {
    const u = lineas.length - 1;
    if (u >= 0 && (lineas[u] + " " + p).length <= 28) lineas[u] += " " + p; else lineas.push(p);
  }
  const d = (lineas.length - 1) * 30;
  return (
    <g transform={`translate(540 ${y}) scale(${k}) translate(-540 ${-y})`}>
      <rect x={110} y={y - 150 - d} width={860} height={300 + 2 * d} rx={14} fill="#F5F0E6" stroke="#111" strokeWidth={6} />
      {lineas.map((l, j) => <text key={j} x={540} y={y - 30 - d + j * 60} textAnchor="middle" fontFamily="Merriweather, Lora, Georgia, serif" fontSize={44} fill="#222">{l}</text>)}
      <line x1={200} y1={y + 10 + d} x2={200 + 680 * subrayado} y2={y + 10 + d} stroke="#E0B43A" strokeWidth={8} strokeLinecap="round" />
      <text x={540} y={y + 90 + d} textAnchor="middle" fontFamily="Arial" fontWeight={800} fontSize={40} fill="#7A4E2A">{referencia}</text>
    </g>
  );
};

/** Insignia "DATO PRO" (morada) */
export const DatoPro: React.FC<{ frame: number; y?: number }> = ({ frame, y = 430 }) => frame < 0 ? null : (
  <g transform={`translate(540 ${y}) scale(${resorte(frame / 10)})`}>
    <rect x={-150} y={-42} width={300} height={84} rx={42} fill="#7E57C2" stroke="#111" strokeWidth={6} />
    <text y={16} textAnchor="middle" fontFamily="Arial Black, Arial" fontWeight={900} fontSize={44} fill="#FFFFFF">DATO PRO</text>
  </g>
);

/** Aviso legal pequeño fijo abajo */
export const Aviso: React.FC = () => (
  <text x={540} y={1700} textAnchor="middle" fontFamily="Arial" fontSize={30} fill="#FFFFFF" stroke="#111" strokeWidth={5} paintOrder="stroke" opacity={0.85}>Contenido educativo, no es asesoría legal.</text>
);

/** Apertura de boca (0..1) por cuadro a partir de la envolvente del audio (voces-kit/envolvente.py). */
export const bocaDe = (envolvente: number[] | undefined, frame: number) =>
  envolvente ? (envolvente[Math.max(0, Math.floor(frame))] ?? 0) : undefined;
/** Si aún no hay audio: boca inventada que "parece" hablar (sílabas ~7/seg, con pausas). */
export const bocaSintetica = (frame: number, activo = true) => {
  if (!activo) return undefined;
  const s = Math.sin(frame * 0.95) * 0.5 + Math.sin(frame * 0.37 + 1) * 0.5;
  const frase = Math.sin(frame * 0.11) > -0.55 ? 1 : 0;
  const v = frase ? Math.max(0, s * 0.5 + 0.5) : 0;
  return [0, 0.33, 0.66, 1][Math.min(3, Math.floor(v * 4))];
};
