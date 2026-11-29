import React from "react";
import { K, SW, Texto } from "./base";
import type { Capa } from "./interiores";

export type Lugar = "colonia" | "comercial" | "parque" | "juzgado" | "cruce";
export type Clima = "dia" | "atardecer" | "noche" | "lluvia";
type Modo = "base" | "luces";

/* =====================================================================
   PERSPECTIVA DE CALLE (un punto de fuga)
   - Horizonte y=1000, punto de fuga x=540. Cámara a ~2.6 m (altura de persona alta).
   - Mundo: X lateral (0 = centro de cámara), z profundidad (1 = borde inferior del lienzo), h altura.
     1 m ≈ 350 unidades. Persona = 600 (1.7 m).
   - Banqueta izquierda X -700..250 · calle 250..1700 · banqueta derecha 1700..2100.
   - Personajes: enCalle(x, yPie) con yPie 1450..1900 (banqueta cercana).
   ===================================================================== */
export const HORIZONTE_EXT = 1000;
const D = 1920 - HORIZONTE_EXT; // 920
const f = (z: number) => 1 / z;
export const P = (X: number, z: number, h = 0): [number, number] => [540 + X * f(z), HORIZONTE_EXT + (D - h) * f(z)];
const pts = (a: [number, number][]) => a.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
/** cuadro sobre fachada lateral (plano X constante) */
const enMuro = (X: number, z1: number, z2: number, h1: number, h2: number) => pts([P(X, z1, h1), P(X, z2, h1), P(X, z2, h2), P(X, z1, h2)]);
/** cuadro frontal (plano z constante, mira a cámara) */
const frontal = (X1: number, X2: number, z: number, h1: number, h2: number) => pts([P(X1, z, h1), P(X2, z, h1), P(X2, z, h2), P(X1, z, h2)]);
/** cuadro en el piso */
const enPisoQ = (X1: number, X2: number, z1: number, z2: number, h = 0) => pts([P(X1, z1, h), P(X2, z1, h), P(X2, z2, h), P(X1, z2, h)]);

/** Coloca un personaje parado en el piso del exterior */
export const enCalle = (x: number, yPie: number, ajuste = 1) => {
  const escala = (2 * (yPie - HORIZONTE_EXT) / D) * ajuste;
  return { x, y: yPie - 252 * escala, escala };
};
/** y de pantalla para una profundidad z (útil para colocar personajes junto a objetos) */
export const yDePiso = (z: number) => HORIZONTE_EXT + D / z;

const LUZ = "#F7D774";
const lit = (i: number) => (i * 7 + 3) % 5 < 2;
const Q: React.FC<{ p: string; fill: string; sw?: number; op?: number }> = ({ p, fill, sw = 4, op }) => (
  <polygon points={p} fill={fill} stroke={K} strokeWidth={sw} strokeLinejoin="round" opacity={op} />
);

/* ---------- cielo ---------- */
const CIELO: Record<Clima, string> = { dia: "#9CC7E8", atardecer: "#F0A35E", noche: "#1F2E4A", lluvia: "#8E9BA8" };
const Nube: React.FC<{ x: number; y: number; s?: number; c?: string }> = ({ x, y, s = 1, c = "#FFFFFF" }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M-90 20 Q-100 -20 -60 -24 Q-50 -64 -6 -56 Q20 -86 60 -60 Q100 -64 100 -20 Q120 20 80 24 Z" fill={c} stroke={K} strokeWidth={5} strokeLinejoin="round" />
);
const Cielo: React.FC<{ clima: Clima; t?: number }> = ({ clima, t = 0 }) => {
  const dx = (base: number, vel: number) => ((base + t * vel) % 1400) - 160;
  return (
  <g>
    <rect width={1080} height={HORIZONTE_EXT + 10} fill={CIELO[clima]} />
    {clima === "dia" && <><circle cx={900} cy={130} r={70} fill="#F7D26A" stroke={K} strokeWidth={SW} /><Nube x={dx(300, 0.6)} y={140} /><Nube x={dx(700, 0.35)} y={420} s={0.6} /></>}
    {clima === "atardecer" && <><rect y={760} width={1080} height={240} fill="#E57A5A" /><circle cx={540} cy={900} r={110} fill="#F7D26A" stroke={K} strokeWidth={SW} /><Nube x={dx(260, 0.4)} y={150} c="#F5C9A8" /></>}
    {clima === "noche" && <><circle cx={900} cy={130} r={60} fill="#F2E3B3" stroke={K} strokeWidth={SW} />{Array.from({ length: 26 }).map((_, i) => <circle key={i} cx={(i * 211) % 1080} cy={50 + ((i * 97) % 600)} r={3} fill="#F2E3B3" />)}</>}
    {clima === "lluvia" && <><Nube x={dx(220, 0.5)} y={220} s={1.4} c="#6E7B88" /><Nube x={dx(660, 0.3)} y={170} s={1.2} c="#5F6B77" /><Nube x={dx(960, 0.45)} y={340} s={1.1} c="#6E7B88" /></>}
  </g>
  );
};

/* ---------- piezas en perspectiva ---------- */
const Ventana: React.FC<{ X: number; z1: number; z2: number; h1: number; h2: number; on: boolean; modo: Modo; rejas?: boolean }> = ({ X, z1, z2, h1, h2, on, modo, rejas }) => {
  if (modo === "luces") return on ? <Q p={enMuro(X, z1, z2, h1, h2)} fill={LUZ} sw={3} /> : null;
  return (
    <g>
      <Q p={enMuro(X, z1, z2, h1, h2)} fill="#6C8BA6" sw={3} />
      {rejas && [0.25, 0.5, 0.75].map((t) => {
        const z = z1 + (z2 - z1) * t;
        const [a, b] = [P(X, z, h1), P(X, z, h2)];
        return <line key={t} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={K} strokeWidth={2.5} />;
      })}
    </g>
  );
};

/** Edificio sobre una fachada lateral (izq: X=-700 · der: X=2100) */
const Edificio: React.FC<{ X: number; z1: number; z2: number; h: number; color: string; i: number; modo: Modo; tipo: "casa" | "tienda" | "oficina" }> = ({ X, z1, z2, h, color, i, modo, tipo }) => {
  const pisos = Math.max(1, Math.round(h / 1050));
  const vent = Math.max(1, Math.round((z2 - z1) * 1.6));
  const izq = X < 0;
  const ventanas: React.ReactElement[] = [];
  for (let p = 0; p < pisos; p++) {
    for (let k = 0; k < vent; k++) {
      if (p === 0 && k === 0 && tipo !== "oficina") continue; // lugar de la puerta
      const zc = z1 + ((z2 - z1) * (k + 0.5)) / vent;
      const dz = ((z2 - z1) / vent) * 0.28;
      ventanas.push(<Ventana key={`${p}-${k}`} X={X} z1={zc - dz} z2={zc + dz} h1={p * 1050 + 380} h2={p * 1050 + 760} on={lit(i + p * 3 + k)} modo={modo} rejas={tipo === "casa"} />);
    }
  }
  if (modo === "luces") return <g>{ventanas}</g>;
  const zp1 = z1 + (z2 - z1) * 0.12, zp2 = z1 + (z2 - z1) * 0.32;
  return (
    <g>
      <Q p={enMuro(X, z1, z2, 0, h)} fill={color} sw={SW} />
      <Q p={enMuro(X, z1, z2, h - 60, h + 40)} fill="#D9D2C5" sw={3} />
      {tipo === "casa" && <Q p={frontal(izq ? X - 260 : X + 80, izq ? X - 80 : X + 260, (z1 + z2) / 2, h + 40, h + 380)} fill="#2B2B2B" sw={3} />}
      {tipo !== "oficina" && <Q p={enMuro(X, zp1, zp2, 0, 780)} fill={tipo === "tienda" ? "#9CC7E8" : "#7A4E2A"} sw={3} />}
      {ventanas}
    </g>
  );
};

const Poste: React.FC<{ X: number; z: number; h?: number; modo: Modo; lampara?: boolean }> = ({ X, z, h = 2600, modo, lampara = true }) => {
  const [a, b] = [P(X, z, 0), P(X, z, h)];
  const w = 40 * f(z);
  const [l1] = [P(X - 260, z, h - 40)];
  if (modo === "luces") {
    if (!lampara) return null;
    const [c1, c2] = [P(X - 900, z, 0), P(X + 500, z, 0)];
    return (
      <g>
        <polygon points={`${l1[0]},${l1[1]} ${c1[0]},${c1[1]} ${c2[0]},${c2[1]}`} fill={LUZ} opacity={0.16} />
        <circle cx={l1[0]} cy={l1[1] + 10 * f(z)} r={28 * f(z) + 4} fill={LUZ} />
      </g>
    );
  }
  return (
    <g>
      <rect x={a[0] - w / 2} y={b[1]} width={w} height={a[1] - b[1]} fill="#3A3F45" stroke={K} strokeWidth={3} />
      {lampara && <>
        <line x1={b[0]} y1={b[1] + 30 * f(z)} x2={l1[0]} y2={l1[1]} stroke="#3A3F45" strokeWidth={Math.max(3, 18 * f(z))} />
        <ellipse cx={l1[0]} cy={l1[1] + 8 * f(z)} rx={60 * f(z) + 3} ry={22 * f(z) + 2} fill="#2B2B2B" stroke={K} strokeWidth={3} />
      </>}
    </g>
  );
};

const Arbol: React.FC<{ X: number; z: number; s?: number; c?: string; t?: number }> = ({ X, z, s = 1, c = "#4E9A4A", t = 0 }) => {
  const [x, y] = P(X, z, 0);
  const k = f(z) * s;
  const meceo = Math.sin(t / 22 + X * 0.003) * 2.2;
  const claro = c === "#4E9A4A" ? "#6DB862" : "#7FC46F";
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} stroke={K} strokeWidth={5 / k}>
      <path d="M-50 0 L-40 -900 L40 -900 L50 0 Z" fill="#7A4E2A" />
      <g transform={`rotate(${meceo} 0 -900)`}>
        {[[-260, -1150, 340], [240, -1200, 360], [0, -1500, 420]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill={c} />)}
        {[[-180, -1280, 120], [160, -1350, 110], [40, -1650, 130]].map(([cx, cy, r], i) => <circle key={`b${i}`} cx={cx} cy={cy} r={r} fill={claro} stroke="none" />)}
      </g>
    </g>
  );
};
/** Hojas cayendo cerca de los árboles (pantalla) */
const Hojas: React.FC<{ t: number; n?: number }> = ({ t, n = 9 }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const ciclo = 160 + (i % 4) * 30;
      const p = ((t + i * 37) % ciclo) / ciclo;
      const x0 = (i * 131) % 1080;
      const x = x0 + Math.sin(p * 9 + i) * 40;
      const y = 700 + p * 1100;
      return <ellipse key={i} cx={x} cy={y} rx={14} ry={7} fill={i % 3 ? "#7FC46F" : "#E0B43A"} stroke={K} strokeWidth={2} transform={`rotate(${p * 600 + i * 40} ${x} ${y})`} opacity={p > 0.9 ? (1 - p) * 10 : 1} />;
    })}
  </g>
);
/** Pájaros volando en V */
const Pajaros: React.FC<{ t: number }> = ({ t }) => (
  <g fill="none" stroke={K} strokeWidth={4} strokeLinecap="round">
    {[0, 1, 2].map((i) => {
      const x = ((t * (2.2 + i * 0.4) + i * 380) % 1400) - 160;
      const y = 380 + i * 70 + Math.sin(t / 8 + i) * 15;
      const ala = Math.sin(t / 2 + i * 2) * 10;
      return <path key={i} d={`M${x - 22} ${y - ala} Q${x - 10} ${y - 10} ${x} ${y} Q${x + 10} ${y - 10} ${x + 22} ${y - ala}`} />;
    })}
  </g>
);
/** Luciérnagas (noche en parque) */
const Luciernagas: React.FC<{ t: number }> = ({ t }) => (
  <g>
    {Array.from({ length: 14 }).map((_, i) => {
      const x = (i * 157) % 1080 + Math.sin(t / 20 + i) * 30;
      const y = 900 + ((i * 91) % 500) + Math.cos(t / 17 + i) * 25;
      const o = 0.3 + 0.7 * Math.max(0, Math.sin(t / 6 + i * 1.7));
      return <circle key={i} cx={x} cy={y} r={6} fill="#F7F28A" opacity={o} />;
    })}
  </g>
);
const Flores: React.FC = () => (
  <g>
    {[[-1300, 1.3], [-1050, 1.9], [-1450, 2.6], [1150, 1.5], [1400, 2.2], [1000, 3], [-900, 4], [1250, 4.5]].map(([X, z], i) => {
      const [x, y] = P(X, z, 0);
      const k = f(z);
      const col = ["#E57A5A", "#F2C14E", "#C9A0DC", "#FFFFFF"][i % 4];
      return (
        <g key={i} transform={`translate(${x} ${y}) scale(${k})`} stroke={K} strokeWidth={4 / k}>
          {[-90, -30, 40, 100].map((dx, j) => <line key={j} x1={dx} y1={0} x2={dx * 1.2} y2={-130 - j * 10} stroke="#3F7F3A" strokeWidth={10 / Math.max(k, 0.3) > 18 ? 18 : 10} />)}
          {[-110, -36, 48, 120].map((dx, j) => <circle key={`f${j}`} cx={dx} cy={-140 - j * 10} r={32} fill={col} />)}
        </g>
      );
    })}
  </g>
);

/** Carro visto de atrás, sobre la calle */
export const CarroAtras: React.FC<{ X: number; z: number; color?: string; luces?: boolean }> = ({ X, z, color = "#E53935", luces }) => {
  const [x, y] = P(X, z, 0);
  const k = f(z);
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} stroke={K} strokeWidth={10} strokeLinejoin="round">
      <rect x={-330} y={-130} width={120} height={130} rx={20} fill="#2B2B2B" />
      <rect x={210} y={-130} width={120} height={130} rx={20} fill="#2B2B2B" />
      <path d="M-380 -100 L-380 -380 Q-380 -420 -340 -420 L340 -420 Q380 -420 380 -380 L380 -100 Z" fill={color} />
      <path d="M-260 -420 L-200 -640 L200 -640 L260 -420 Z" fill={color} />
      <path d="M-220 -440 L-170 -610 L170 -610 L220 -440 Z" fill="#CFE6F5" />
      <rect x={-360} y={-360} width={110} height={60} fill={luces ? "#FF5A4E" : "#B23A3A"} />
      <rect x={250} y={-360} width={110} height={60} fill={luces ? "#FF5A4E" : "#B23A3A"} />
      <rect x={-90} y={-240} width={180} height={70} fill="#F5F0E6" strokeWidth={6} />
    </g>
  );
};


/** Carro visto de lado, sobre un plano a profundidad z (calle transversal). frente: 1 = mira a la derecha */
export const CarroLado: React.FC<{ X: number; z: number; color?: string; frente?: number; rot?: number; luces?: boolean }> = ({ X, z, color = "#3E8ED0", frente = 1, rot = 0, luces }) => {
  const [x, y] = P(X, z, 0);
  const k = f(z);
  return (
    <g transform={`translate(${x} ${y}) scale(${k * frente} ${k}) rotate(${rot})`} stroke={K} strokeWidth={10} strokeLinejoin="round">
      <path d="M-700 -140 Q-700 -330 -600 -340 L-380 -350 L-230 -560 L280 -560 L460 -350 L640 -330 Q720 -310 720 -180 L720 -140 Z" fill={color} />
      <path d="M-200 -530 L-330 -360 L10 -360 L10 -530 Z M50 -530 L50 -360 L400 -360 L260 -530 Z" fill="#CFE6F5" strokeWidth={8} />
      <line x1={30} y1={-350} x2={30} y2={-150} strokeWidth={6} />
      {[-430, 450].map((wx) => <g key={wx}><circle cx={wx} cy={-120} r={125} fill="#2B2B2B" /><circle cx={wx} cy={-120} r={50} fill="#9AA3AD" /></g>)}
      <rect x={680} y={-300} width={45} height={60} fill={luces ? LUZ : "#F5F0E6"} strokeWidth={6} />
      <rect x={-715} y={-300} width={35} height={60} fill="#B23A3A" strokeWidth={6} />
    </g>
  );
};

/* ---------- suelo (banquetas + calle) ---------- */
const Z_FIN = 60;
const Suelo: React.FC<{ lugar: Lugar; clima: Clima }> = ({ lugar, clima }) => {
  const parque = lugar === "parque";
  const banqueta = parque ? "#C9B79A" : "#C9C3B8";
  return (
    <g>
      <rect y={HORIZONTE_EXT} width={1080} height={D} fill={parque ? "#8BC34A" : "#4A4F55"} />
      {parque ? (
        <Q p={enPisoQ(-700, 900, 0.5, Z_FIN)} fill="#D8C9A3" sw={4} />
      ) : (
        <>
          <Q p={enPisoQ(-700, 250, 0.5, Z_FIN)} fill={banqueta} sw={4} />
          <Q p={enPisoQ(1700, 2100, 0.5, Z_FIN)} fill={banqueta} sw={4} />
          <Q p={enMuro(250, 0.5, Z_FIN, 0, 55)} fill="#9A948A" sw={3} />
          {lugar !== "cruce" && Array.from({ length: 14 }).map((_, i) => {
            const z1 = 1.1 + i * 1.1;
            return <Q key={i} p={enPisoQ(955, 995, z1, z1 + 0.45)} fill="#E0B43A" sw={0} />;
          })}
        </>
      )}
      {[1.15, 1.4, 1.75, 2.2, 2.9, 3.9, 5.5, 8].map((z) => {
        const [a, b] = [P(-700, z), P(parque ? 900 : 250, z)];
        return <line key={z} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={parque ? "#BFAE8A" : "#A9A397"} strokeWidth={3} />;
      })}
      {clima === "lluvia" && [[-300, 1.25, 260], [100, 1.7, 200], [1000, 1.4, 320], [1300, 2.6, 300]].map(([X, z, r], i) => {
        const [x, y] = P(X, z);
        return <ellipse key={i} cx={x} cy={y} rx={r * f(z)} ry={r * f(z) * 0.22} fill="#7F8C99" stroke={K} strokeWidth={3} />;
      })}
    </g>
  );
};

/* ---------- lugares ---------- */
const Colonia: React.FC<{ modo: Modo }> = ({ modo }) => {
  const izq: [number, number, number, string][] = [[0.6, 1.5, 2100, "#E57A5A"], [1.5, 2.3, 1500, "#F2C14E"], [2.3, 3.4, 2300, "#7FB7A4"], [3.4, 5, 1600, "#C9A0DC"], [5, 8, 2000, "#8EC1E6"], [8, 14, 1500, "#F2C14E"], [14, 40, 1800, "#E57A5A"]];
  const der: [number, number, number, string][] = [[3, 4.6, 1700, "#C9A0DC"], [4.6, 7, 2200, "#F5F0E6"], [7, 12, 1600, "#7FB7A4"], [12, 40, 2000, "#E57A5A"]];
  return (
    <g>
      {modo === "base" && <Q p={frontal(-700, 2100, 40, 0, 1800)} fill="#B4BCC4" sw={2} />}
      {der.slice().reverse().map(([z1, z2, h, c], i) => <Edificio key={`d${i}`} X={2100} z1={z1} z2={z2} h={h} color={c} i={i + 5} modo={modo} tipo="casa" />)}
      {izq.slice().reverse().map(([z1, z2, h, c], i) => <Edificio key={`i${i}`} X={-700} z1={z1} z2={z2} h={h} color={c} i={i} modo={modo} tipo="casa" />)}
      {modo === "base" && (() => {
        const tops = [3, 6, 12, 24].map((z) => P(230, z, 2600));
        return <polyline points={pts(tops)} fill="none" stroke={K} strokeWidth={3} />;
      })()}
      {[12, 6, 3].map((z) => <Poste key={z} X={230} z={z} modo={modo} />)}
    </g>
  );
};

const Comercial: React.FC<{ modo: Modo }> = ({ modo }) => {
  const tiendas: [number, number, number, string, string, string][] = [
    [0.6, 1.7, 2300, "#E8D9C0", "FARMACIA", "#43A047"], [1.7, 2.8, 2000, "#F5F0E6", "ABARROTES", "#E53935"],
    [2.8, 4.3, 2500, "#D9C7A8", "TACOS", "#F28C28"], [4.3, 7, 2100, "#CFD8DC", "PAPELERÍA", "#3E8ED0"], [7, 40, 2300, "#E8D9C0", "", "#7E57C2"],
  ];
  return (
    <g>
      {modo === "base" && <Q p={frontal(-700, 2100, 40, 0, 2000)} fill="#B4BCC4" sw={2} />}
      {[[3, 5, 2400, "#CFD8DC"], [5, 9, 2000, "#E8D9C0"], [9, 40, 2600, "#D9C7A8"]].reverse().map(([z1, z2, h, c], i) =>
        <Edificio key={`d${i}`} X={2100} z1={z1 as number} z2={z2 as number} h={h as number} color={c as string} i={i + 4} modo={modo} tipo="oficina" />)}
      {tiendas.slice().reverse().map(([z1, z2, h, c, nombre, col], i) => (
        <g key={i}>
          <Edificio X={-700} z1={z1} z2={z2} h={h} color={c} i={i} modo={modo} tipo="tienda" />
          {modo === "base" && nombre && <>
            {Array.from({ length: 6 }).map((_, k) => {
              const a = z1 + ((z2 - z1) * k) / 6, b = z1 + ((z2 - z1) * (k + 1)) / 6;
              return <polygon key={k} points={pts([P(-700, a, 950), P(-700, b, 950), P(-430, b, 760), P(-430, a, 760)])} fill={k % 2 ? "#F5F0E6" : col} stroke={K} strokeWidth={2} />;
            })}
            {(() => {
              const zs = Math.max(z1 + (z2 - z1) * 0.55, 1.3);
              const [x, y] = P(-510, zs, 1140);
              const ancho = 360 * f(zs);
              const t = Math.min(130 * f(zs), ancho / (0.62 * nombre.length));
              return <>
                <Q p={frontal(-690, -330, zs, 1050, 1330)} fill={col} sw={3} />
                <Texto x={x} y={y} t={nombre} s={t} c="#FFFFFF" />
              </>;
            })()}
          </>}
          {modo === "luces" && nombre && <Q p={enMuro(-700, z1 + (z2 - z1) * 0.12, z1 + (z2 - z1) * 0.32, 0, 780)} fill={LUZ} sw={3} op={0.85} />}
        </g>
      ))}
      <CarroAtras X={1150} z={2.6} color="#3E8ED0" luces={modo === "luces"} />
    </g>
  );
};

const Parque: React.FC<{ modo: Modo; t?: number }> = ({ modo, t = 0 }) => (
  <g>
    {modo === "base" && <>
      <Q p={frontal(-3000, 4000, 40, 0, 900)} fill="#5D8F4F" sw={2} />
      <Flores />
      {[[-1500, 14], [1900, 12], [-1000, 10], [1300, 9], [-1300, 7], [1700, 6], [-1600, 3.6], [1900, 3.2], [-1700, 1.9]].map(([X, z], i) => <Arbol key={i} X={X} z={z} t={t} c={i % 2 ? "#5DAE55" : "#4E9A4A"} />)}
      <Q p={frontal(-1500, -900, 2.4, 260, 330)} fill="#A86B3C" sw={3} />
      <Q p={frontal(-1500, -900, 2.4, 420, 490)} fill="#A86B3C" sw={3} />
      {[-1450, -950].map((X) => <Q key={X} p={frontal(X, X + 40, 2.4, 0, 260)} fill="#2B2B2B" sw={2} />)}
    </>}
    {[10, 4.5, 2].map((z, i) => <Poste key={z} X={i % 2 ? 1100 : -850} z={z} h={2200} modo={modo} />)}
  </g>
);

/** letrero: nombre de la institución. Vacío por defecto: solo se pone si el usuario lo confirma. */
const Juzgado: React.FC<{ modo: Modo; letrero?: string }> = ({ modo, letrero }) => {
  const z = 3.4; // fachada frontal del juzgado
  const ventanas = [0, 1, 2, 3].map((k) => <Q key={k} p={frontal(-1450 + k * 160, -1350 + k * 160, z, 1300, 1650)} fill={modo === "luces" ? (lit(k) ? LUZ : "none") : "#6C8BA6"} sw={modo === "luces" && !lit(k) ? 0 : 3} />);
  if (modo === "luces") return (
    <g>
      {ventanas}
      <Q p={frontal(380, 700, z, 0, 1000)} fill={LUZ} sw={0} op={0.7} />
      {[1.8, 1.8].map((zz, i) => <Poste key={i} X={i ? 1500 : -500} z={zz} h={2200} modo={modo} />)}
    </g>
  );
  return (
    <g>
      <Q p={frontal(-1700, -600, z + 0.2, 0, 2200)} fill="#B4BCC4" sw={4} />
      <Q p={frontal(1700, 2800, z + 0.2, 0, 2400)} fill="#B4BCC4" sw={4} />
      {ventanas}
      <Q p={frontal(-500, 1580, z, 0, 2700)} fill="#E8D9C0" sw={SW} />
      <polygon points={pts([P(-600, z, 2700), P(540, z, 3500), P(1680, z, 2700)])} fill="#E8D9C0" stroke={K} strokeWidth={SW} strokeLinejoin="round" />
      {(() => { const [x, y] = P(540, z, 3050); return <circle cx={x} cy={y} r={150 * f(z)} fill="#E0B43A" stroke={K} strokeWidth={4} />; })()}
      <Q p={frontal(-300, 1380, z, 2380, 2600)} fill="#1E2A44" sw={4} />
      {letrero ? (() => { const [x, y] = P(540, z, 2440); return <Texto x={x} y={y} t={letrero} s={Math.min(150, 2000 / Math.max(8, letrero.length)) * f(z)} c="#E0B43A" />; })()
        : (() => { const [a, b] = [P(-200, z, 2490), P(1280, z, 2490)]; return <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#E0B43A" strokeWidth={6} />; })()}
      {[-380, -80, 220, 860, 1160, 1460].map((X) => <Q key={X} p={frontal(X - 70, X + 70, z, 0, 2300)} fill="#F5F0E6" sw={4} />)}
      <Q p={frontal(380, 700, z, 0, 1000)} fill="#5A3A20" sw={4} />
      {[0, 1, 2, 3].map((i) => <Q key={i} p={pts([P(-600 - i * 60, z - i * 0.12, 0), P(1680 + i * 60, z - i * 0.12, 0), P(1680 + i * 60, z - (i + 1) * 0.12, 0), P(-600 - i * 60, z - (i + 1) * 0.12, 0)])} fill={i % 2 ? "#D9D2C5" : "#C9C3B8"} sw={3} />)}
      {[1.8, 1.8].map((zz, i) => <Poste key={i} X={i ? 1500 : -500} z={zz} h={2200} modo={modo} />)}
    </g>
  );
};

const Cruce: React.FC<{ modo: Modo; sinCarro?: boolean }> = ({ modo, sinCarro }) => {
  const z1 = 2.4, z2 = 3.4; // calle transversal
  const izq: [number, number, number, string][] = [[0.6, z1, 2300, "#B5533C"], [z2, 6, 2000, "#7FB7A4"], [6, 40, 2200, "#E8D9C0"]];
  const der: [number, number, number, string][] = [[z2, 7, 2100, "#C9A0DC"], [7, 40, 2500, "#B4BCC4"]];
  return (
    <g>
      {modo === "base" && <>
        <Q p={frontal(-700, 2100, 40, 0, 1800)} fill="#9AA9B8" sw={2} />
        <Q p={pts([P(-4000, z1), P(250, z1), P(250, z2), P(-4000, z2)])} fill="#4A4F55" sw={0} />
        <Q p={pts([P(1700, z1), P(6000, z1), P(6000, z2), P(1700, z2)])} fill="#4A4F55" sw={0} />
        <Q p={frontal(-4000, -700, z2, 0, 1900)} fill="#C98F5A" sw={3} />
        {Array.from({ length: 7 }).map((_, i) => <Q key={i} p={enPisoQ(330 + i * 200, 430 + i * 200, 1.75, 2.25)} fill="#F5F0E6" sw={0} />)}
      </>}
      {der.slice().reverse().map(([a, b, h, c], i) => <Edificio key={`d${i}`} X={2100} z1={a} z2={b} h={h} color={c} i={i + 2} modo={modo} tipo="oficina" />)}
      {izq.slice().reverse().map(([a, b, h, c], i) => <Edificio key={`i${i}`} X={-700} z1={a} z2={b} h={h} color={c} i={i} modo={modo} tipo="oficina" />)}
      {modo === "base" && (() => {
        const [a, b] = [P(200, 2.3, 0), P(200, 2.3, 2100)];
        const w = 40 * f(2.3);
        const cab = frontal(120, 380, 2.3, 1500, 2150);
        const luz = (h: number, c: string) => { const [x, y] = P(250, 2.3, h); return <circle cx={x} cy={y} r={70 * f(2.3)} fill={c} stroke={K} strokeWidth={2} />; };
        const [sx, sy] = P(-600, 1.9, 1500);
        const r = 150 * f(1.9);
        const [pa, pb] = [P(-600, 1.9, 0), P(-600, 1.9, 1400)];
        return <>
          <rect x={a[0] - w / 2} y={b[1]} width={w} height={a[1] - b[1]} fill="#3A3F45" stroke={K} strokeWidth={3} />
          <Q p={cab} fill="#2B2B2B" sw={3} />
          {luz(2030, "#E53935")}{luz(1830, "#6B5A1E")}{luz(1630, "#2A4D2A")}
          <rect x={pa[0] - 6} y={pb[1]} width={12} height={pa[1] - pb[1]} fill="#9AA3AD" stroke={K} strokeWidth={3} />
          <polygon points={Array.from({ length: 8 }).map((_, i) => `${sx + r * Math.cos(Math.PI / 8 + (i * Math.PI) / 4)},${sy + r * Math.sin(Math.PI / 8 + (i * Math.PI) / 4)}`).join(" ")} fill="#E53935" stroke={K} strokeWidth={4} />
          <Texto x={sx} y={sy + r * 0.25} t="ALTO" s={r * 0.62} c="#FFFFFF" />
        </>;
      })()}
      <CarroAtras X={1050} z={1.6} color="#F2C14E" luces={modo === "luces"} />
    </g>
  );
};

const LUGARES: Record<Lugar, React.FC<{ modo: Modo; t?: number; letrero?: string }>> = { colonia: Colonia, comercial: Comercial, parque: Parque, juzgado: Juzgado, cruce: Cruce };

export const Exterior: React.FC<{ lugar: Lugar; clima: Clima; capa: Capa; t?: number; letrero?: string }> = ({ lugar, clima, capa, t = 0, letrero }) => {
  const L = LUGARES[lugar];
  const noche = clima === "noche";
  if (capa === "medio") return null;
  if (capa === "frente") {
    return (
      <g>
        {noche && <rect width={1080} height={1920} fill="#0B1530" opacity={0.2} />}
        {lugar === "parque" && clima !== "noche" && clima !== "lluvia" && <Hojas t={t} />}
        {lugar === "parque" && noche && <Luciernagas t={t} />}
        {clima === "atardecer" && <rect width={1080} height={1920} fill="#F28C28" opacity={0.08} />}
        {clima === "lluvia" && <>
          <rect width={1080} height={1920} fill="#3A4654" opacity={0.1} />
          {Array.from({ length: 160 }).map((_, i) => {
            const x = ((i * 137 - t * 6) % 1120 + 1120) % 1120, y = ((i * 251) + t * 38) % 1920;
            return <line key={i} x1={x} y1={y} x2={x - 16} y2={y + 56} stroke="#E3EBF3" strokeWidth={4} strokeLinecap="round" opacity={0.7} />;
          })}
        </>}
      </g>
    );
  }
  return (
    <g>
      <Cielo clima={clima} t={t} />
      {(clima === "dia" || clima === "atardecer") && <Pajaros t={t} />}
      <Suelo lugar={lugar} clima={clima} />
      <L modo="base" t={t} letrero={letrero} />
      {noche && <rect width={1080} height={1920} fill="#0B1530" opacity={0.45} />}
      {clima === "lluvia" && <rect width={1080} height={1920} fill="#3A4654" opacity={0.25} />}
      {clima === "atardecer" && <rect width={1080} height={1920} fill="#F28C28" opacity={0.12} />}
      {noche && <L modo="luces" t={t} letrero={letrero} />}
    </g>
  );
};

export const LUGARES_INFO: { id: Lugar; nombre: string; uso: string }[] = [
  { id: "colonia", nombre: "Colonia", uso: "Hechos en barrio, vecinos, robo a casa" },
  { id: "comercial", nombre: "Calle comercial", uso: "Compras, contratos, robo, consumidor" },
  { id: "parque", nombre: "Parque", uso: "Hechos en vía pública, testigos" },
  { id: "juzgado", nombre: "Fuera del juzgado", uso: "Llegar a audiencia, sentencia (letrero solo si el usuario lo confirma)" },
  { id: "cruce", nombre: "Cruce vial", uso: "Accidentes de tránsito, daños" },
];
export const CLIMAS: Clima[] = ["dia", "atardecer", "noche", "lluvia"];
