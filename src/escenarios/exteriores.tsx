import React from "react";
import { K, SW, R, Texto } from "./base";
import type { Capa } from "./interiores";

export type Lugar = "colonia" | "comercial" | "parque" | "juzgado" | "cruce";
export type Clima = "dia" | "atardecer" | "noche" | "lluvia";
type Modo = "base" | "luces";

// Bandas: cielo 0–1000 · banqueta lejana 1000–1080 · calle 1080–1450 · banqueta cercana 1450–1920
// Personajes en la banqueta cercana: enPiso(x, 1550..1850)
const LUZ = "#F7D774";
const lit = (i: number) => (i * 7 + 3) % 5 < 2; // patrón fijo de ventanas encendidas

const CIELO: Record<Clima, string> = { dia: "#9CC7E8", atardecer: "#F0A35E", noche: "#1F2E4A", lluvia: "#8E9BA8" };

const Nube: React.FC<{ x: number; y: number; s?: number; c?: string }> = ({ x, y, s = 1, c = "#FFFFFF" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill={c} stroke={K} strokeWidth={5}>
    <path d="M-90 20 Q-100 -20 -60 -24 Q-50 -64 -6 -56 Q20 -86 60 -60 Q100 -64 100 -20 Q120 20 80 24 Z" strokeLinejoin="round" />
  </g>
);

const Cielo: React.FC<{ clima: Clima }> = ({ clima }) => (
  <g>
    <rect width={1080} height={1100} fill={CIELO[clima]} />
    {clima === "dia" && <><circle cx={860} cy={240} r={80} fill="#F7D26A" stroke={K} strokeWidth={SW} /><Nube x={250} y={260} /><Nube x={620} y={160} s={0.7} /></>}
    {clima === "atardecer" && <><rect y={560} width={1080} height={200} fill="#E57A5A" /><circle cx={540} cy={640} r={120} fill="#F7D26A" stroke={K} strokeWidth={SW} /><Nube x={220} y={300} c="#F5C9A8" /></>}
    {clima === "noche" && <><circle cx={860} cy={240} r={66} fill="#F2E3B3" stroke={K} strokeWidth={SW} />{Array.from({ length: 24 }).map((_, i) => <circle key={i} cx={(i * 211) % 1080} cy={60 + ((i * 97) % 420)} r={3} fill="#F2E3B3" />)}</>}
    {clima === "lluvia" && <><Nube x={220} y={220} s={1.4} c="#6E7B88" /><Nube x={640} y={160} s={1.2} c="#5F6B77" /><Nube x={940} y={300} s={1.1} c="#6E7B88" /></>}
  </g>
);

const Ventana: React.FC<{ x: number; y: number; w: number; h: number; on: boolean; modo: Modo; rejas?: boolean }> = ({ x, y, w, h, on, modo, rejas }) => {
  if (modo === "luces") return on ? <rect x={x} y={y} width={w} height={h} fill={LUZ} stroke={K} strokeWidth={4} /> : null;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill="#6C8BA6" stroke={K} strokeWidth={4} />
      {rejas && [1, 2, 3].map((i) => <line key={i} x1={x + (w * i) / 4} y1={y} x2={x + (w * i) / 4} y2={y + h} stroke={K} strokeWidth={3} />)}
    </g>
  );
};

export const Carro: React.FC<{ x: number; y: number; s?: number; color?: string; faros?: boolean }> = ({ x, y, s = 1, color = "#E53935", faros }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={K} strokeWidth={5} strokeLinejoin="round">
    <path d="M-150 -30 Q-150 -80 -110 -84 L-70 -84 L-40 -130 L60 -130 L100 -84 L140 -80 Q160 -76 160 -40 L160 -30 Z" fill={color} />
    <path d="M-30 -122 L-56 -88 L0 -88 L0 -122 Z M12 -122 L12 -88 L84 -88 L56 -122 Z" fill="#CFE6F5" strokeWidth={4} />
    {[-90, 100].map((wx) => <g key={wx}><circle cx={wx} cy={-28} r={32} fill="#2B2B2B" /><circle cx={wx} cy={-28} r={12} fill="#9AA3AD" /></g>)}
    <rect x={146} y={-74} width={16} height={16} fill={faros ? LUZ : "#F5F0E6"} />
    {faros && <path d="M162 -66 L300 -100 L300 -30 Z" fill={LUZ} opacity={0.3} stroke="none" />}
  </g>
);

const Farol: React.FC<{ x: number; y: number; h?: number; modo: Modo }> = ({ x, y, h = 520, modo }) =>
  modo === "luces" ? (
    <g>
      <path d={`M${x} ${y - h + 20} L${x - 160} ${y + 360} L${x + 160} ${y + 360} Z`} fill={LUZ} opacity={0.16} />
      <circle cx={x} cy={y - h + 14} r={18} fill={LUZ} />
    </g>
  ) : (
    <g>
      <rect x={x - 8} y={y - h} width={16} height={h} fill="#3A3F45" stroke={K} strokeWidth={4} />
      <path d={`M${x - 36} ${y - h} L${x + 36} ${y - h} L${x + 24} ${y - h - 36} L${x - 24} ${y - h - 36} Z`} fill="#2B2B2B" stroke={K} strokeWidth={4} />
      <circle cx={x} cy={y - h + 12} r={14} fill="#F5F0E6" stroke={K} strokeWidth={3} />
    </g>
  );

const Arbol: React.FC<{ x: number; y: number; s?: number; c?: string }> = ({ x, y, s = 1, c = "#4E9A4A" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={K} strokeWidth={5}>
    <rect x={-14} y={-160} width={28} height={160} fill="#7A4E2A" />
    {[[-50, -190, 70], [40, -200, 74], [0, -260, 84]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill={c} />)}
  </g>
);

/* ---------- lugares ---------- */
const Colonia: React.FC<{ modo: Modo }> = ({ modo }) => {
  const casas: [number, number, number, string][] = [[-20, 240, 420, "#E57A5A"], [220, 200, 330, "#F2C14E"], [420, 260, 460, "#7FB7A4"], [680, 200, 360, "#C9A0DC"], [880, 220, 420, "#8EC1E6"]];
  return (
    <g>
      {modo === "base" && <path d="M0 440 Q540 500 1080 430 M0 470 Q540 540 1080 460" fill="none" stroke={K} strokeWidth={3} />}
      {casas.map(([x, w, h, c], i) => {
        const top = 1000 - h;
        return (
          <g key={i}>
            {modo === "base" && <>
              <R x={x} y={top} width={w} height={h} fill={c} />
              <R x={x - 6} y={top - 14} width={w + 12} height={18} fill="#D9D2C5" strokeWidth={4} />
              <R x={x + w * 0.62} y={top - 74} width={52} height={60} rx={10} fill="#2B2B2B" strokeWidth={4} />
              <R x={x + 30} y={1000 - 150} width={64} height={150} fill="#7A4E2A" strokeWidth={4} />
            </>}
            <Ventana x={x + w - 110} y={1000 - 160} w={76} h={76} on={lit(i)} modo={modo} rejas />
            {h > 380 && <Ventana x={x + 34} y={top + 50} w={76} h={70} on={lit(i + 2)} modo={modo} rejas />}
            {h > 380 && <Ventana x={x + w - 110} y={top + 50} w={76} h={70} on={lit(i + 1)} modo={modo} rejas />}
          </g>
        );
      })}
      {modo === "base" && <rect x={852} y={360} width={16} height={640} fill="#7A5A3A" stroke={K} strokeWidth={4} />}
      <Farol x={180} y={1060} modo={modo} />
    </g>
  );
};

const Comercial: React.FC<{ modo: Modo; noche: boolean }> = ({ modo, noche }) => {
  const tiendas: [number, number, number, string, string, string][] = [
    [-10, 280, 520, "#E8D9C0", "FARMACIA", "#43A047"], [270, 270, 460, "#F5F0E6", "ABARROTES", "#E53935"],
    [540, 270, 540, "#D9C7A8", "TACOS", "#F28C28"], [810, 280, 480, "#CFD8DC", "PAPELERÍA", "#3E8ED0"],
  ];
  return (
    <g>
      {tiendas.map(([x, w, h, c, nombre, color], i) => {
        const top = 1000 - h;
        return (
          <g key={i}>
            {modo === "base" && <R x={x} y={top} width={w} height={h} fill={c} />}
            {[0, 1].map((k) => <Ventana key={k} x={x + 40 + k * (w - 150)} y={top + 40} w={70} h={80} on={lit(i + k)} modo={modo} />)}
            {modo === "base" && <>
              <R x={x + 20} y={1000 - 290} width={w - 40} height={58} rx={6} fill={color} />
              <Texto x={x + w / 2} y={1000 - 250} t={nombre} s={nombre.length > 8 ? 30 : 36} c="#FFFFFF" />
              <path d={`M${x + 10} ${1000 - 228} L${x + w - 10} ${1000 - 228} L${x + w + 10} ${1000 - 180} L${x - 10} ${1000 - 180} Z`} fill="#F5F0E6" stroke={K} strokeWidth={4} />
              {[0, 1, 2, 3, 4].map((k) => <path key={k} d={`M${x + 10 + k * (w - 20) / 5} ${1000 - 228} L${x + 10 + (k + 0.5) * (w - 20) / 5} ${1000 - 228} L${x - 10 + (k + 0.5) * (w + 20) / 5} ${1000 - 180} L${x - 10 + k * (w + 20) / 5} ${1000 - 180} Z`} fill={color} />)}
            </>}
            <rect x={x + 30} y={1000 - 170} width={w - 60} height={170} fill={modo === "luces" ? LUZ : "#9CC7E8"} opacity={modo === "luces" ? 0.85 : 1} stroke={K} strokeWidth={4} />
            {modo === "base" && <line x1={x + w / 2} y1={1000 - 170} x2={x + w / 2} y2={1000} stroke={K} strokeWidth={4} />}
          </g>
        );
      })}
      {modo === "base" && <Carro x={700} y={1330} color="#3E8ED0" />}
      {modo === "luces" && <Carro x={700} y={1330} color="#3E8ED0" faros />}
    </g>
  );
};

const Parque: React.FC<{ modo: Modo }> = ({ modo }) => (
  <g>
    {modo === "base" && <>
      <rect y={1000} width={1080} height={450} fill="#8BC34A" stroke={K} strokeWidth={SW} />
      <path d="M0 1180 Q540 1140 1080 1200 L1080 1300 Q540 1240 0 1290 Z" fill="#D8C9A3" stroke={K} strokeWidth={5} />
      {[[60, 1010, 1.1], [300, 990, 0.9], [560, 1005, 1.2], [800, 990, 0.95], [1020, 1010, 1.1]].map(([x, y, s], i) => <Arbol key={i} x={x} y={y} s={s} c={i % 2 ? "#5DAE55" : "#4E9A4A"} />)}
      <g stroke={K} strokeWidth={5}>
        <rect x={180} y={1130} width={220} height={18} fill="#A86B3C" />
        <rect x={180} y={1100} width={220} height={18} fill="#A86B3C" />
        <rect x={196} y={1148} width={12} height={40} fill="#2B2B2B" />
        <rect x={372} y={1148} width={12} height={40} fill="#2B2B2B" />
      </g>
    </>}
    <Farol x={820} y={1220} h={480} modo={modo} />
  </g>
);

const Juzgado: React.FC<{ modo: Modo }> = ({ modo }) => (
  <g>
    {modo === "base" && <>
      <R x={-20} y={620} width={170} height={380} fill="#B4BCC4" />
      <R x={930} y={580} width={170} height={420} fill="#B4BCC4" />
      <R x={140} y={420} width={800} height={580} fill="#E8E1CF" />
      <path d="M120 420 L540 250 L960 420 Z" fill="#E8E1CF" stroke={K} strokeWidth={SW} strokeLinejoin="round" />
      <R x={240} y={440} width={600} height={56} fill="#1E2A44" />
      <Texto x={540} y={480} t="PODER JUDICIAL" s={38} c="#E0B43A" />
      <circle cx={540} cy={350} r={44} fill="#E0B43A" stroke={K} strokeWidth={5} />
      {[200, 310, 420, 620, 730, 840].map((x) => <R key={x} x={x} y={520} width={44} height={480} fill="#F5F0E6" strokeWidth={5} />)}
      <R x={480} y={760} width={120} height={240} fill="#5A3A20" />
      {[0, 1, 2].map((i) => <R key={i} x={120 - i * 30} y={1000 + i * 26} width={840 + i * 60} height={26} fill="#D9D2C5" strokeWidth={4} />)}
    </>}
    {[0, 1, 2, 3].map((k) => <Ventana key={k} x={[-5, 60, 950, 1015][k]} y={680} w={56} h={70} on={lit(k)} modo={modo} />)}
    {modo === "luces" && <rect x={480} y={760} width={120} height={240} fill={LUZ} opacity={0.7} />}
  </g>
);

const Cruce: React.FC<{ modo: Modo }> = ({ modo }) => (
  <g>
    {modo === "base" && <>
      {[[300, 220, 260], [420, 180, 220], [560, 200, 300]].map(([x, w, h], i) => <R key={i} x={x} y={1000 - h} width={w} height={h} fill="#9AA9B8" strokeWidth={4} />)}
      <R x={-20} y={520} width={320} height={480} fill="#B5533C" />
      <R x={760} y={480} width={340} height={520} fill="#7FB7A4" />
    </>}
    {[0, 1, 2, 3].map((k) => <Ventana key={`a${k}`} x={20 + (k % 2) * 140} y={580 + Math.floor(k / 2) * 180} w={90} h={110} on={lit(k)} modo={modo} />)}
    {[0, 1, 2, 3].map((k) => <Ventana key={`b${k}`} x={800 + (k % 2) * 150} y={540 + Math.floor(k / 2) * 180} w={90} h={110} on={lit(k + 1)} modo={modo} />)}
    {modo === "base" && <>
      {Array.from({ length: 7 }).map((_, i) => <rect key={i} x={330 + i * 60} y={1090} width={34} height={350} fill="#F5F0E6" />)}
      <rect x={692} y={560} width={16} height={440} fill="#3A3F45" stroke={K} strokeWidth={4} />
      <R x={660} y={480} width={80} height={180} rx={10} fill="#2B2B2B" strokeWidth={4} />
      <circle cx={700} cy={520} r={20} fill="#E53935" stroke={K} strokeWidth={3} />
      <circle cx={700} cy={570} r={20} fill="#6B5A1E" stroke={K} strokeWidth={3} />
      <circle cx={700} cy={620} r={20} fill="#2A4D2A" stroke={K} strokeWidth={3} />
      <rect x={292} y={760} width={14} height={240} fill="#9AA3AD" stroke={K} strokeWidth={4} />
      <polygon points="270,690 328,690 358,720 358,770 328,800 270,800 240,770 240,720" fill="#E53935" stroke={K} strokeWidth={5} />
      <Texto x={299} y={757} t="ALTO" s={28} c="#FFFFFF" />
      <Carro x={170} y={1320} color="#F2C14E" />
    </>}
    {modo === "luces" && <Carro x={170} y={1320} color="#F2C14E" faros />}
  </g>
);

const Suelo: React.FC<{ lugar: Lugar; clima: Clima }> = ({ lugar, clima }) => (
  <g>
    {lugar !== "parque" && <>
      <rect y={1000} width={1080} height={80} fill="#B8B2A7" stroke={K} strokeWidth={SW} />
      <rect y={1080} width={1080} height={370} fill="#4A4F55" stroke={K} strokeWidth={SW} />
      {lugar !== "cruce" && [40, 300, 560, 820].map((x) => <rect key={x} x={x} y={1256} width={170} height={16} fill="#E0B43A" />)}
    </>}
    <rect y={1450} width={1080} height={470} fill={lugar === "parque" ? "#C9B79A" : "#C9C3B8"} stroke={K} strokeWidth={SW} />
    <rect y={1450} width={1080} height={26} fill="#9A948A" stroke={K} strokeWidth={4} />
    {[1560, 1690, 1840].map((y) => <line key={y} x1={0} y1={y} x2={1080} y2={y} stroke="#A9A397" strokeWidth={4} />)}
    {[180, 460, 760].map((x, i) => <line key={x} x1={x + i * 20} y1={1476} x2={x - 120 + i * 60} y2={1920} stroke="#A9A397" strokeWidth={4} />)}
    {clima === "lluvia" && [[260, 1620, 150], [780, 1780, 190], [540, 1320, 160]].map(([x, y, rx], i) => <ellipse key={i} cx={x} cy={y} rx={rx} ry={rx / 5} fill="#7F8C99" stroke={K} strokeWidth={4} />)}
  </g>
);

const LUGARES: Record<Lugar, React.FC<{ modo: Modo; noche: boolean }>> = {
  colonia: ({ modo }) => <Colonia modo={modo} />,
  comercial: Comercial,
  parque: ({ modo }) => <Parque modo={modo} />,
  juzgado: ({ modo }) => <Juzgado modo={modo} />,
  cruce: ({ modo }) => <Cruce modo={modo} />,
};

export const Exterior: React.FC<{ lugar: Lugar; clima: Clima; capa: Capa }> = ({ lugar, clima, capa }) => {
  const L = LUGARES[lugar];
  const noche = clima === "noche";
  if (capa === "frente") {
    return (
      <g>
        {noche && <rect width={1080} height={1920} fill="#0B1530" opacity={0.2} />}
        {clima === "atardecer" && <rect width={1080} height={1920} fill="#F28C28" opacity={0.08} />}
        {clima === "lluvia" && <>
          <rect width={1080} height={1920} fill="#3A4654" opacity={0.1} />
          {Array.from({ length: 160 }).map((_, i) => {
            const x = (i * 137) % 1120, y = (i * 251) % 1920;
            return <line key={i} x1={x} y1={y} x2={x - 16} y2={y + 56} stroke="#E3EBF3" strokeWidth={4} strokeLinecap="round" opacity={0.7} />;
          })}
        </>}
      </g>
    );
  }
  return (
    <g>
      <Cielo clima={clima} />
      <Suelo lugar={lugar} clima={clima} />
      <L modo="base" noche={noche} />
      {noche && <rect width={1080} height={1920} fill="#0B1530" opacity={0.45} />}
      {clima === "lluvia" && <rect width={1080} height={1920} fill="#3A4654" opacity={0.25} />}
      {clima === "atardecer" && <rect width={1080} height={1920} fill="#F28C28" opacity={0.12} />}
      {noche && <L modo="luces" noche={noche} />}
    </g>
  );
};

export const LUGARES_INFO: { id: Lugar; nombre: string; uso: string }[] = [
  { id: "colonia", nombre: "Colonia", uso: "Hechos en barrio, vecinos, robo a casa" },
  { id: "comercial", nombre: "Calle comercial", uso: "Compras, contratos, robo, consumidor" },
  { id: "parque", nombre: "Parque", uso: "Hechos en vía pública, testigos" },
  { id: "juzgado", nombre: "Fuera del juzgado", uso: "Llegar a audiencia, sentencia" },
  { id: "cruce", nombre: "Cruce vial", uso: "Accidentes de tránsito, daños" },
];
export const CLIMAS: Clima[] = ["dia", "atardecer", "noche", "lluvia"];
