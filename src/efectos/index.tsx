import React from "react";
import { animacionViva } from "../animacion";

/* Efectos reutilizables para "hechos del caso". Todos reciben t = frames desde que empieza el efecto. */
const K = "#111";
const clamp = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
export const easeOut = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
const resorte = (x: number) => { const c = clamp(x); return 1 - Math.cos(c * Math.PI * 2.5) * Math.exp(-c * 5); };

/** Desplazamiento de sacudida: usar en <g transform={`translate(${sx} ${sy})`}> */
export const sacudida = (t: number, fuerza = 14, dur = 10): [number, number] => {
  if (animacionViva()) return sacudidaSeca(t, fuerza);
  if (t < 0 || t > dur) return [0, 0];
  const a = fuerza * (1 - t / dur);
  return [Math.sin(t * 2.7) * a, Math.cos(t * 3.3) * a * 0.6];
};

/** Sacudida seca: 7 cuadros, cambia de lado cada cuadro y se apaga (no bambolea). ~4 px con la fuerza 10–14 de siempre. */
export const sacudidaSeca = (t: number, fuerza = 14, dur = 7): [number, number] => {
  if (t < 0 || t >= dur) return [0, 0];
  const a = fuerza * 0.38 * (1 - t / dur);
  const lado = t % 2 === 0 ? 1 : -1;
  return [lado * a, -lado * a * 0.55];
};

/** Estrella de impacto con onomatopeya (¡PUM!, ¡CRASH!) */
export const Impacto: React.FC<{ x: number; y: number; t: number; s?: number; texto?: string; color?: string; dur?: number }> = ({ x, y, t, s = 1, texto = "¡PUM!", color = "#F2C14E", dur = 16 }) => {
  if (t < 0 || t > dur) return null;
  const k = resorte(t / 6) * s * (t > dur - 4 ? (dur - t) / 4 : 1);
  const puntas = 12;
  const p = Array.from({ length: puntas * 2 }, (_, i) => {
    const r = i % 2 ? 70 : 150;
    const a = (i * Math.PI) / puntas + t * 0.02;
    return `${Math.cos(a) * r},${Math.sin(a) * r}`;
  }).join(" ");
  return (
    <g transform={`translate(${x} ${y}) scale(${k}) rotate(${-8 + t})`}>
      <polygon points={p} fill={color} stroke={K} strokeWidth={8} strokeLinejoin="round" />
      <polygon points={p} fill="#FFFFFF" transform="scale(0.55)" />
      <text y={22} textAnchor="middle" fontFamily="Arial Black, Arial" fontWeight={900} fontSize={64} fill="#E53935" stroke={K} strokeWidth={6} paintOrder="stroke">{texto}</text>
    </g>
  );
};

/** Líneas de impacto alrededor de un punto */
export const LineasImpacto: React.FC<{ x: number; y: number; t: number; r?: number; dur?: number }> = ({ x, y, t, r = 120, dur = 10 }) => {
  if (t < 0 || t > dur) return null;
  const e = easeOut(t / dur);
  return (
    <g stroke={K} strokeWidth={8} strokeLinecap="round" opacity={1 - e * 0.8}>
      {Array.from({ length: 8 }).map((_, i) => {
        const a = (i * Math.PI) / 4 + 0.3;
        const r1 = r * (0.6 + e), r2 = r * (1.1 + e * 1.2);
        return <line key={i} x1={x + Math.cos(a) * r1} y1={y + Math.sin(a) * r1} x2={x + Math.cos(a) * r2} y2={y + Math.sin(a) * r2} />;
      })}
    </g>
  );
};

/** Líneas de velocidad detrás de algo que se mueve (dir: 1 derecha, -1 izquierda) */
export const LineasVelocidad: React.FC<{ x: number; y: number; alto: number; dir?: number; largo?: number }> = ({ x, y, alto, dir = 1, largo = 180 }) => (
  <g stroke={K} strokeWidth={5} strokeLinecap="round" opacity={0.7}>
    {[0.2, 0.45, 0.7].map((f, i) => <line key={i} x1={x - dir * (20 + i * 25)} y1={y - alto * f} x2={x - dir * (20 + i * 25 + largo * (1 - i * 0.2))} y2={y - alto * f} />)}
  </g>
);

/** Grietas de vidrio que crecen desde un punto */
export const Grietas: React.FC<{ x: number; y: number; t: number; r?: number }> = ({ x, y, t, r = 120 }) => {
  if (t < 0) return null;
  const e = easeOut(t / 5);
  const rayos = [0.2, 1.1, 1.9, 2.7, 3.6, 4.4, 5.3];
  return (
    <g stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" fill="none">
      {rayos.map((a, i) => {
        const l = r * e * (0.7 + (i % 3) * 0.2);
        const mx = x + Math.cos(a) * l * 0.5 + Math.sin(i) * 8, my = y + Math.sin(a) * l * 0.5;
        return <polyline key={i} points={`${x},${y} ${mx},${my} ${x + Math.cos(a + 0.1) * l},${y + Math.sin(a + 0.1) * l}`} />;
      })}
      <circle cx={x} cy={y} r={r * 0.28 * e} />
    </g>
  );
};

/** Fragmentos (vidrio, pedazos) que caen con gravedad */
export const Fragmentos: React.FC<{ x: number; y: number; t: number; piso: number; color?: string; n?: number }> = ({ x, y, t, piso, color = "#CFE6F5", n = 9 }) => {
  if (t < 0) return null;
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const vx = (i - n / 2) * 3.2, vy = -10 - (i % 3) * 4;
        const px = x + vx * t;
        const py = Math.min(piso, y + vy * t + 1.4 * t * t);
        const s = 10 + (i % 4) * 5;
        return <polygon key={i} points={`${px},${py - s} ${px + s},${py + s * 0.6} ${px - s * 0.7},${py + s * 0.4}`} fill={color} stroke={K} strokeWidth={2} transform={`rotate(${t * 20 * (i % 2 ? 1 : -1)} ${px} ${py})`} />;
      })}
    </g>
  );
};

/** Nube de humo/polvo que se expande y desvanece */
export const Humo: React.FC<{ x: number; y: number; t: number; s?: number; color?: string; dur?: number }> = ({ x, y, t, s = 1, color = "#D9D2C5", dur = 30 }) => {
  if (t < 0 || t > dur) return null;
  const e = easeOut(t / dur);
  return (
    <g opacity={1 - e} transform={`translate(${x} ${y - e * 80 * s}) scale(${s * (0.6 + e)})`}>
      {[[-60, 0, 55], [0, -30, 70], [60, 0, 55], [0, 25, 50]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill={color} stroke={K} strokeWidth={4} />)}
    </g>
  );
};

/** Destello de color en toda la pantalla (rojo = ilícito, verde = lícito, blanco = golpe) */
export const Destello: React.FC<{ t: number; color?: string; dur?: number; max?: number }> = ({ t, color = "#FFFFFF", dur = 8, max = 0.6 }) =>
  t < 0 || t > dur ? null : <rect width={1080} height={1920} fill={color} opacity={max * (1 - t / dur)} />;

/** Objeto lanzado en arco de (x1,y1) a (x2,y2); p = 0..1 */
export const Lanzado: React.FC<{ x1: number; y1: number; x2: number; y2: number; p: number; alto?: number; children: React.ReactNode }> = ({ x1, y1, x2, y2, p, alto = 220, children }) => {
  if (p <= 0 || p >= 1) return null;
  const x = x1 + (x2 - x1) * p, y = y1 + (y2 - y1) * p - Math.sin(p * Math.PI) * alto;
  return <g transform={`translate(${x} ${y}) rotate(${p * 720})`}>{children}</g>;
};
export const Piedra: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <polygon points="-22,-8 -6,-22 18,-16 24,6 6,22 -18,16" transform={`scale(${s})`} fill="#8A8F96" stroke={K} strokeWidth={4} strokeLinejoin="round" />
);

/** Signo de pregunta/exclamación sobre un personaje */
export const Signo: React.FC<{ x: number; y: number; t: number; c?: string; s?: number }> = ({ x, y, t, c = "!", s = 1 }) => {
  if (t < 0) return null;
  const k = resorte(t / 8) * s;
  return <text x={x} y={y} transform={`translate(${x} ${y}) scale(${k}) translate(${-x} ${-y})`} textAnchor="middle" fontFamily="Arial Black, Arial" fontWeight={900} fontSize={110} fill="#F2C14E" stroke={K} strokeWidth={8} paintOrder="stroke">{c}</text>;
};
