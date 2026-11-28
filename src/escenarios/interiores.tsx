import React from "react";
import { K, SW, R, Poly, Cuarto, Mueble, tapaY, Libros, Planta, Reloj, Balanza, Texto, enLado, escalaEn, PARED } from "./base";

export type Capa = "fondo" | "frente";

/* ================= SALA DE AUDIENCIAS ================= */
// Juez detrás del estrado: <Personaje quien="juez" x={540} y={760} escala={1.1} />
// Partes detrás de mesas: enPiso(260|820, 1500)
export const Sala: React.FC<{ capa: Capa }> = ({ capa }) =>
  capa === "fondo" ? (
    <g>
      <Cuarto pared="#D9C7A8" lados="#C9B08A" techo="#E6D9BF" piso="#B08A62" lineaPiso="#8E6A45" zocalo="#A8774A" />
      {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={170 + i * 128} y={790} width={98} height={280} rx={6} fill="none" stroke="#7A4E2A" strokeWidth={5} />)}
      <circle cx={540} cy={400} r={105} fill="#E0B43A" stroke={K} strokeWidth={SW} />
      <circle cx={540} cy={400} r={84} fill="none" stroke="#B48A1E" strokeWidth={5} />
      <Balanza x={540} y={410} s={0.75} />
      <Poly points={enLado("izq", 0.3, 0.8, 0.22, 0.4)} fill="#2B2B2B" />
      <Poly points={enLado("izq", 0.34, 0.76, 0.245, 0.375)} fill="#3E8ED0" strokeWidth={3} />
      <Poly points={enLado("der", 0.3, 0.8, 0.22, 0.4)} fill="#2B2B2B" />
      <Poly points={enLado("der", 0.34, 0.76, 0.245, 0.375)} fill="#3E8ED0" strokeWidth={3} />
      <Poly points={enLado("der", 0.45, 0.85, 0.45, 1)} fill="#7A4E2A" />
      <path d="M460 640 Q460 580 540 580 Q620 580 620 640 L620 900 L460 900 Z" fill="#6B2626" stroke={K} strokeWidth={SW} />
      {/* bancas del público al fondo */}
      {[230, 850].map((x) => <R key={x} x={x - 70} y={1030} width={140} height={60} rx={6} fill="#7A4E2A" />)}
    </g>
  ) : (
    <g>
      <R x={300} y={900} width={480} height={26} rx={4} fill="#5A3A20" />
      <R x={320} y={926} width={440} height={180} fill="#7A4E2A" />
      <rect x={350} y={950} width={380} height={132} rx={6} fill="none" stroke="#5A3A20" strokeWidth={5} />
      <R x={480} y={995} width={120} height={42} rx={6} fill="#E0B43A" strokeWidth={4} />
      <Texto x={540} y={1026} t="JUEZ" s={26} />
      {[400, 680].map((x) => <g key={x}><line x1={x} y1={900} x2={x + 16} y2={860} stroke={K} strokeWidth={5} strokeLinecap="round" /><circle cx={x + 18} cy={855} r={8} fill="#2B2B2B" stroke={K} strokeWidth={3} /></g>)}
      {[260, 820].map((x) => (
        <g key={x}>
          <Mueble x={x} yPie={1560} w={300} h={70} color="#7A4E2A" tapa="#5A3A20" />
          <R x={x - 30} y={tapaY(1560, 70) - 28} width={60} height={28} rx={4} fill="#F5F0E6" strokeWidth={4} />
          <line x1={x + 70} y1={tapaY(1560, 70)} x2={x + 90} y2={tapaY(1560, 70) - 60} stroke={K} strokeWidth={6} strokeLinecap="round" />
          <circle cx={x + 92} cy={tapaY(1560, 70) - 66} r={11} fill="#2B2B2B" stroke={K} strokeWidth={3} />
        </g>
      ))}
      <R x={60} y={tapaY(1560, 70) + 40} width={190} height={46} rx={6} fill="#B23A3A" strokeWidth={4} />
      <Texto x={155} y={tapaY(1560, 70) + 73} t="FISCALÍA" s={26} c="#FFF" />
      <R x={830} y={tapaY(1560, 70) + 40} width={190} height={46} rx={6} fill="#1E2A44" strokeWidth={4} />
      <Texto x={925} y={tapaY(1560, 70) + 73} t="DEFENSA" s={26} c="#FFF" />
    </g>
  );

/* ================= DESPACHO ================= */
// Lex detrás del escritorio: enPiso(540, 1330)
export const Despacho: React.FC<{ capa: Capa }> = ({ capa }) =>
  capa === "fondo" ? (
    <g>
      <Cuarto pared="#E6D8C0" lados="#D6C2A0" techo="#F0E8D8" piso="#9E7B57" lineaPiso="#7E5F40" />
      <R x={180} y={330} width={300} height={360} rx={6} fill="#9CC7E8" />
      {[[195, 520, 60, 165], [262, 470, 54, 215], [322, 560, 70, 125], [400, 500, 64, 185]].map(([x, y, w, h], i) => (
        <g key={i}><rect x={x} y={y} width={w} height={h} fill="#6C8BA6" stroke={K} strokeWidth={4} />{[0, 1, 2].map((r) => <rect key={r} x={x + 12} y={y + 18 + r * 44} width={12} height={16} fill="#F2E3B3" />)}</g>
      ))}
      <line x1={330} y1={330} x2={330} y2={690} stroke={K} strokeWidth={SW} />
      <line x1={180} y1={510} x2={480} y2={510} stroke={K} strokeWidth={SW} />
      <R x={560} y={280} width={340} height={820} fill="#7A4E2A" />
      {[300, 460, 620, 780, 940].map((y, i) => (
        <g key={y}><rect x={576} y={y} width={308} height={140} fill="#5A3A20" /><Libros x={576} y={y} w={308} h={140} semilla={i * 3} /><rect x={566} y={y + 140} width={328} height={14} fill="#7A4E2A" stroke={K} strokeWidth={4} /></g>
      ))}
      <Poly points={enLado("izq", 0.25, 0.6, 0.2, 0.36)} fill="#F5F0E6" />
      <Poly points={enLado("izq", 0.65, 0.92, 0.22, 0.36)} fill="#F5F0E6" />
      <Poly points={enLado("der", 0.3, 0.8, 0.18, 0.5)} fill="#C98F5A" />
      <Poly points={enLado("der", 0.36, 0.74, 0.22, 0.46)} fill="#8FB27A" strokeWidth={3} />
      <ellipse cx={540} cy={1500} rx={430} ry={140} fill="#B5533C" stroke={K} strokeWidth={SW} />
      <ellipse cx={540} cy={1500} rx={370} ry={110} fill="none" stroke="#E0B43A" strokeWidth={6} />
      <Planta x={200} y={1125} s={0.7} />
    </g>
  ) : (
    <g>
      <Mueble x={540} yPie={1400} w={560} h={95} color="#7A4E2A" tapa="#5A3A20" />
      <g transform={`translate(${300} ${tapaY(1400, 95)})`}>
        <R x={-34} y={-14} width={68} height={14} rx={5} fill="#2B2B2B" strokeWidth={4} />
        <line x1={0} y1={-14} x2={0} y2={-90} stroke={K} strokeWidth={7} />
        <path d="M-26 -140 L26 -140 L52 -86 L-52 -86 Z" fill="#2F7D4A" stroke={K} strokeWidth={5} strokeLinejoin="round" />
      </g>
      <R x={620} y={tapaY(1400, 95) - 22} width={180} height={22} fill="#F5F0E6" strokeWidth={4} />
      <R x={640} y={tapaY(1400, 95) - 40} width={150} height={18} fill="#FFFFFF" strokeWidth={4} />
      <Planta x={990} y={1920} s={1.5} />
    </g>
  );

/* ================= AULA ================= */
// Personajes: enPiso(x, 1250..1600)
export const Aula: React.FC<{ capa: Capa }> = ({ capa }) =>
  capa === "fondo" ? (
    <g>
      <Cuarto pared="#E8E1CF" lados="#D9CFB8" techo="#F2EEE4" piso="#C7BCA6" lineaPiso="#A99E88" losas />
      <R x={200} y={360} width={680} height={430} rx={10} fill="#A8774A" />
      <rect x={222} y={382} width={636} height={386} fill="#2F5D46" stroke={K} strokeWidth={4} />
      <text x={260} y={460} fontFamily="Comic Sans MS, Arial" fontSize={46} fill="#EDEDE4">Derecho Civil I</text>
      <path d="M260 478 L600 478" stroke="#EDEDE4" strokeWidth={4} strokeLinecap="round" />
      {[550, 610, 670].map((y, i) => <path key={y} d={`M280 ${y} L${560 - i * 80} ${y}`} stroke="#EDEDE4" strokeWidth={5} strokeLinecap="round" opacity={0.75} />)}
      <Balanza x={740} y={620} s={0.75} color="#EDEDE4" />
      <R x={330} y={790} width={420} height={18} fill="#7A4E2A" />
      <Reloj x={540} y={260} r={46} />
      <Poly points={enLado("izq", 0.15, 0.85, 0.2, 0.6)} fill="#9CC7E8" />
      <Poly points={enLado("izq", 0.15, 0.85, 0.39, 0.41)} fill="#FFFFFF" strokeWidth={3} />
      <Poly points={enLado("der", 0.4, 0.8, 0.42, 1)} fill="#C98F5A" />
      <Mueble x={780} yPie={1180} w={240} h={80} color="#C98F5A" tapa="#A86B3C" />
    </g>
  ) : (
    <g>
      {[[260, 1700], [820, 1700], [140, 1920], [940, 1920]].map(([x, y], i) => {
        const s = escalaEn(y);
        const ty = y - 80 * s;
        return (
          <g key={i}>
            <R x={x - 130 * s} y={ty} width={260 * s} height={20 * s} rx={4} fill="#C98F5A" />
            <line x1={x - 110 * s} y1={ty + 20 * s} x2={x - 110 * s} y2={y + 40} stroke={K} strokeWidth={10 * s} />
            <line x1={x + 110 * s} y1={ty + 20 * s} x2={x + 110 * s} y2={y + 40} stroke={K} strokeWidth={10 * s} />
            <R x={x - 80 * s} y={ty - 22 * s} width={70 * s} height={22 * s} fill="#3E8ED0" strokeWidth={4} />
          </g>
        );
      })}
    </g>
  );

/* ================= FISCALÍA ================= */
// MP detrás del escritorio: enPiso(660, 1360). Visitante: enPiso(240, 1650)
export const Fiscalia: React.FC<{ capa: Capa }> = ({ capa }) =>
  capa === "fondo" ? (
    <g>
      <Cuarto pared="#CFD8DC" lados="#BAC6CB" techo="#E3E8EA" piso="#A7A9AC" lineaPiso="#8C8E91" losas />
      <R x={560} y={320} width={330} height={300} fill="#C98F5A" />
      {[[585, 345, -4], [720, 340, 3], [610, 480, 2], [760, 470, -3]].map(([x, y, r], i) => (
        <g key={i} transform={`rotate(${r} ${x + 50} ${y + 60})`}>
          <rect x={x} y={y} width={100} height={115} fill="#FFFFFF" stroke={K} strokeWidth={4} />
          {[0, 1, 2].map((l) => <line key={l} x1={x + 14} y1={y + 34 + l * 22} x2={x + 86} y2={y + 34 + l * 22} stroke="#9AA3AD" strokeWidth={4} />)}
        </g>
      ))}
      <path d="M635 360 L770 352 L660 495 L810 485" fill="none" stroke="#E53935" strokeWidth={5} />
      {[[635, 360], [770, 352], [660, 495], [810, 485]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={8} fill="#E53935" stroke={K} strokeWidth={3} />)}
      {[170, 340].map((x) => (
        <g key={x}>
          <R x={x} y={760} width={150} height={340} fill="#9AA3AD" />
          {[780, 890, 1000].map((y) => <g key={y}><rect x={x + 14} y={y} width={122} height={92} fill="#B4BCC4" stroke={K} strokeWidth={4} /><rect x={x + 50} y={y + 38} width={50} height={12} rx={5} fill="#6C747D" /></g>)}
        </g>
      ))}
      {[0, 1, 2, 3].map((i) => <R key={i} x={190 + (i % 2) * 6} y={734 - i * 24} width={110} height={24} fill={["#E0B43A", "#F28C28", "#E0B43A", "#C9A227"][i]} strokeWidth={4} />)}
      <Poly points={enLado("izq", 0.2, 0.85, 0.18, 0.55)} fill="#F2E9D0" />
      {[0.22, 0.28, 0.34, 0.4, 0.46, 0.52].map((v) => <Poly key={v} points={enLado("izq", 0.2, 0.85, v, v + 0.015)} fill="#B9B09A" strokeWidth={2} />)}
      <Poly points={enLado("der", 0.35, 0.8, 0.4, 1)} fill="#8A929B" />
      <Poly points={enLado("der", 0.42, 0.73, 0.46, 0.62)} fill="#CFE6F5" strokeWidth={3} />
    </g>
  ) : (
    <g>
      <Mueble x={660} yPie={1420} w={480} h={90} color="#8A929B" tapa="#6C747D" />
      <g transform={`translate(760 ${tapaY(1420, 90)})`}>
        <R x={-110} y={-170} width={220} height={140} rx={8} fill="#2B2B2B" />
        <rect x={-96} y={-156} width={192} height={112} fill="#3E8ED0" />
        <rect x={-24} y={-30} width={48} height={30} fill="#2B2B2B" />
      </g>
      {[0, 1, 2, 3].map((i) => <R key={i} x={440 + (i % 2) * 6} y={tapaY(1420, 90) - 28 - i * 28} width={160} height={28} fill={["#E0B43A", "#F28C28", "#E0B43A", "#C9A227"][i]} strokeWidth={4} />)}
    </g>
  );

/* ================= NEUTRO ================= */
export const Neutro: React.FC<{ capa: Capa }> = ({ capa }) =>
  capa === "fondo" ? (
    <g>
      <rect width={1080} height={1920} fill="#F7EFE3" />
      <rect x={0} y={1380} width={1080} height={540} fill="#EFE3D0" />
    </g>
  ) : null;

export const _pared = PARED;
