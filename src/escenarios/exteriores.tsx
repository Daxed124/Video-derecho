import React from "react";
import { LOGOS } from "../logos";
import { Personaje } from "../personajes";
import { K, SW, Texto, MARCA } from "./base";
import type { Capa } from "./interiores";
import { FICHAS_CLIMA, ATMOSFERA, NIEBLA_LUGAR } from "./clima";
import { SombrasSol, LuzSol, Proyectores } from "./sol";
import { fijarSol } from "../luz";

export type Lugar = "colonia" | "coloniaB" | "comercial" | "parque" | "juzgado" | "cruce";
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
    {ATMOSFERA.activa ? (
      <>
        <defs>
          <linearGradient id={`cielo-${clima}`} x1="0" y1="0" x2="0" y2="1">
            {FICHAS_CLIMA[clima].cielo.map((c, i, a) => <stop key={i} offset={i / (a.length - 1)} stopColor={c} />)}
          </linearGradient>
        </defs>
        <rect width={1080} height={HORIZONTE_EXT + 10} fill={`url(#cielo-${clima})`} />
      </>
    ) : (
      <rect width={1080} height={HORIZONTE_EXT + 10} fill={CIELO[clima]} />
    )}
    {clima === "dia" && <><circle cx={900} cy={130} r={70} fill="#F7D26A" stroke={K} strokeWidth={SW} /><Nube x={dx(300, 0.6)} y={140} /><Nube x={dx(700, 0.35)} y={420} s={0.6} /></>}
    {clima === "atardecer" && <>{!ATMOSFERA.activa && <rect y={760} width={1080} height={240} fill="#E57A5A" />}<circle cx={540} cy={900} r={110} fill="#F7D26A" stroke={K} strokeWidth={SW} /><Nube x={dx(260, 0.4)} y={150} c="#F5C9A8" /></>}
    {clima === "noche" && <><circle cx={900} cy={130} r={60} fill="#F2E3B3" stroke={K} strokeWidth={SW} />{Array.from({ length: 26 }).map((_, i) => <circle key={i} cx={(i * 211) % 1080} cy={50 + ((i * 97) % 600)} r={3} fill="#F2E3B3" />)}</>}
    {clima === "lluvia" && <><Nube x={dx(220, 0.5)} y={220} s={1.4} c="#6E7B88" /><Nube x={dx(660, 0.3)} y={170} s={1.2} c="#5F6B77" /><Nube x={dx(960, 0.45)} y={340} s={1.1} c="#6E7B88" /></>}
  </g>
  );
};

/* ---------- piezas en perspectiva ---------- */
/** mezcla un color #RRGGBB con negro (k>0) o con blanco (k<0) */
/** color de sombra del clima que se está dibujando (con la atmósfera nueva las sombras van hacia él, no hacia negro) */
let SOMBRA_ACTUAL: string | null = null;
const tono = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const s = SOMBRA_ACTUAL ? parseInt(SOMBRA_ACTUAL.slice(1), 16) : 0;
  const sc = [s >> 16, (s >> 8) & 255, s & 255];
  const c = [n >> 16, (n >> 8) & 255, n & 255].map((v, j) => Math.round(k >= 0 ? v * (1 - k) + sc[j] * k : v + (255 - v) * -k));
  return "#" + c.map((v) => v.toString(16).padStart(2, "0")).join("");
};
const CORTINAS = ["#E57373", "#F2C14E", "#7FB7A4", "#C9A0DC"];

/** Ventana con marco, vidrio, travesaños, repisa y a veces cortina o interior oscuro */
const Ventana: React.FC<{ X: number; z1: number; z2: number; h1: number; h2: number; on: boolean; modo: Modo; rejas?: boolean; v?: number }> = ({ X, z1, z2, h1, h2, on, modo, rejas, v = 0 }) => {
  if (modo === "luces") return on ? <Q p={enMuro(X, z1, z2, h1, h2)} fill={LUZ} sw={3} /> : null;
  const dz = (z2 - z1) * 0.1;
  const zm = (z1 + z2) / 2, hm = (h1 + h2) / 2;
  const [a, b] = [P(X, zm, h1), P(X, zm, h2)];
  const [c, d] = [P(X, z1, hm), P(X, z2, hm)];
  return (
    <g>
      <Q p={enMuro(X, z1 - dz, z2 + dz, h1 - 35, h2 + 35)} fill="#F5F0E6" sw={3} />
      <Q p={enMuro(X, z1, z2, h1, h2)} fill={v === 3 ? "#3B4F63" : "#6C8BA6"} sw={2.5} />
      <Q p={enMuro(X, z1, z2, h2 - (h2 - h1) * 0.16, h2)} fill="#26323E" sw={0} op={0.45} />
      <Q p={enMuro(X, z1, z1 + (z2 - z1) * 0.1, h1, h2)} fill="#26323E" sw={0} op={0.35} />
      {v === 1 && <Q p={enMuro(X, z1, z1 + (z2 - z1) * 0.55, hm - 20, h2)} fill={CORTINAS[Math.abs(Math.round(z1 * 10)) % 4]} sw={2} op={0.9} />}
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={K} strokeWidth={2.5} />
      <line x1={c[0]} y1={c[1]} x2={d[0]} y2={d[1]} stroke={K} strokeWidth={2.5} />
      <Q p={enMuro(X, z1 - dz * 1.6, z2 + dz * 1.6, h1 - 80, h1 - 35)} fill="#B9B09A" sw={2.5} />
      {rejas && [0.25, 0.5, 0.75].map((t) => {
        const z = z1 + (z2 - z1) * t;
        const [p1, p2] = [P(X, z, h1), P(X, z, h2)];
        return <line key={t} x1={p1[0]} y1={p1[1]} x2={p2[0]} y2={p2[1]} stroke={K} strokeWidth={2.5} />;
      })}
    </g>
  );
};

/** Balcón con barandal (sale de la fachada hacia la calle) */
const Balcon: React.FC<{ X: number; z1: number; z2: number; h: number; izq: boolean }> = ({ X, z1, z2, h, izq }) => {
  const Xo = X + (izq ? 230 : -230); // la fachada izquierda mira a +X
  const barras = Math.max(4, Math.round((z2 - z1) * 22));
  return (
    <g>
      <Q p={pts([P(X, z1, h), P(X, z2, h), P(Xo, z2, h), P(Xo, z1, h)])} fill="#B9B09A" sw={3} />
      <Q p={enMuro(Xo, z1, z2, h - 60, h)} fill="#CFC8B8" sw={3} />
      {Array.from({ length: barras + 1 }).map((_, k) => {
        const z = z1 + ((z2 - z1) * k) / barras;
        const [p1, p2] = [P(Xo, z, h), P(Xo, z, h + 330)];
        return <line key={k} x1={p1[0]} y1={p1[1]} x2={p2[0]} y2={p2[1]} stroke="#2B2B2B" strokeWidth={2.5} />;
      })}
      <Q p={enMuro(Xo, z1, z2, h + 310, h + 345)} fill="#2B2B2B" sw={3} />
    </g>
  );
};

/** Tinaco (tanque de agua) sobre la azotea */
const Tinaco: React.FC<{ X1: number; X2: number; z: number; h: number }> = ({ X1, X2, z, h }) => {
  const [a] = [P(X1, z, h)], [b] = [P(X2, z, h)], [t1] = [P(X1, z, h + 330)], [t2] = [P(X2, z, h + 330)];
  const w = b[0] - a[0], rx = w / 2, ry = rx * 0.28;
  return (
    <g>
      <path d={`M${a[0]} ${a[1]} L${t1[0]} ${t1[1]} A${rx} ${ry} 0 0 1 ${t2[0]} ${t2[1]} L${b[0]} ${b[1]} A${rx} ${ry} 0 0 1 ${a[0]} ${a[1]} Z`} fill="#2F3338" stroke={K} strokeWidth={3} />
      <ellipse cx={(t1[0] + t2[0]) / 2} cy={t1[1]} rx={rx} ry={ry} fill="#4A5058" stroke={K} strokeWidth={3} />
      <line x1={a[0] + w * 0.3} y1={t1[1] + ry} x2={a[0] + w * 0.3} y2={a[1]} stroke="#FFFFFF" strokeWidth={Math.max(2, w * 0.05)} opacity={0.18} />
    </g>
  );
};
const Antena: React.FC<{ X: number; z: number; h: number }> = ({ X, z, h }) => {
  const [a, b] = [P(X, z, h), P(X, z, h + 520)];
  const w = 70 * f(z);
  return (
    <g stroke={K} strokeWidth={Math.max(2, 5 * f(z))} strokeLinecap="round">
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
      {[0.55, 0.75, 0.95].map((t, i) => { const y = a[1] + (b[1] - a[1]) * t; return <line key={i} x1={a[0] - w * (1 - i * 0.2)} y1={y} x2={a[0] + w * (1 - i * 0.2)} y2={y} />; })}
    </g>
  );
};

const FONDO = 1300; // fondo de cada edificio (X), para su cara frontal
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
      const dz = ((z2 - z1) / vent) * (tipo === "oficina" ? 0.36 : 0.26);
      const v = tipo === "oficina" ? 0 : (i + p * 2 + k) % 4;
      ventanas.push(<Ventana key={`${p}-${k}`} X={X} z1={zc - dz} z2={zc + dz} h1={p * 1050 + 380} h2={p * 1050 + (tipo === "oficina" ? 800 : 740)} on={lit(i + p * 3 + k)} modo={modo} rejas={tipo === "casa" && p === 0} v={v} />);
    }
  }
  if (modo === "luces") return <g>{ventanas}</g>;
  const zp1 = z1 + (z2 - z1) * 0.12, zp2 = z1 + (z2 - z1) * 0.32;
  const dp = (zp2 - zp1) * 0.12;
  const zk = zp1 + (zp2 - zp1) * 0.8;
  return (
    <g>
      {/* azotea: va detrás de la fachada para que el parapeto tape su base */}
      {tipo === "casa" && (i % 2 === 0
        ? <Tinaco X1={izq ? X - 210 : X + 30} X2={izq ? X - 30 : X + 210} z={(z1 + z2) / 2} h={h + 20} />
        : <Antena X={izq ? X - 110 : X + 110} z={(z1 + z2) / 2} h={h + 20} />)}
      {/* cara frontal (mira a la cámara): da el grosor del edificio. Más oscura = otra orientación a la luz */}
      {(() => {
        const X2 = izq ? X - FONDO : X + FONDO;
        const [xa, xb] = izq ? [X2, X] : [X, X2];
        const ventF = Math.max(1, Math.round(FONDO / 480));
        return (
          <g>
            <Q p={frontal(xa, xb, z1, 0, h)} fill={tono(color, 0.2)} sw={SW} />
            <Q p={frontal(xa, xb, z1, 0, 150)} fill={tono(color, 0.36)} sw={2.5} />
            {Array.from({ length: pisos }).flatMap((_, pp) => Array.from({ length: ventF }).map((__, kk) => {
              const xc = xa + ((xb - xa) * (kk + 0.5)) / ventF;
              return <Q key={`f${pp}${kk}`} p={frontal(xc - 140, xc + 140, z1, pp * 1050 + 380, pp * 1050 + 760)} fill={modo === "base" ? "#4F6A82" : LUZ} sw={2.5} />;
            }))}
            <Q p={frontal(izq ? xa - 40 : xa - 90, izq ? xb + 90 : xb + 40, z1, h - 60, h + 40)} fill="#C4BCAD" sw={3} />
          </g>
        );
      })()}
      <Q p={enMuro(X, z1, z2, 0, h)} fill={color} sw={SW} />
      {/* zoclo */}
      <Q p={enMuro(X, z1, z2, 0, 150)} fill={tono(color, 0.22)} sw={2.5} />
      {/* cintas entre pisos */}
      {Array.from({ length: pisos - 1 }).map((_, p) => <Q key={p} p={enMuro(X, z1, z2, (p + 1) * 1050 - 40, (p + 1) * 1050 + 40)} fill="#D9D2C5" sw={2.5} />)}
      {/* cornisa que sobresale: se ve su cara inferior (está arriba de los ojos) */}
      <Q p={pts([P(X, z1, h - 60), P(X, z2, h - 60), P(X + (izq ? 90 : -90), z2, h - 60), P(X + (izq ? 90 : -90), z1, h - 60)])} fill="#9E968A" sw={2.5} />
      <Q p={enMuro(X + (izq ? 90 : -90), z1, z2, h - 60, h + 40)} fill="#D9D2C5" sw={3} />
      <Q p={enMuro(X, z1, z2, h - 140, h - 60)} fill={tono(color, 0.12)} sw={2} />
      {/* puerta con marco, dintel, paneles y perilla */}
      {tipo !== "oficina" && <>
        <Q p={enMuro(X, zp1 - dp, zp2 + dp, 0, 840)} fill="#F5F0E6" sw={3} />
        <Q p={enMuro(X, zp1, zp2, 0, 780)} fill={tipo === "tienda" ? "#9CC7E8" : "#7A4E2A"} sw={3} />
        {tipo === "casa" && <>
          <Q p={enMuro(X, zp1 + (zp2 - zp1) * 0.12, zp1 + (zp2 - zp1) * 0.88, 80, 420)} fill={tono("#7A4E2A", 0.2)} sw={2} />
          <Q p={enMuro(X, zp1 + (zp2 - zp1) * 0.12, zp1 + (zp2 - zp1) * 0.88, 470, 720)} fill={tono("#7A4E2A", 0.2)} sw={2} />
          {(() => { const [x, y] = P(X, zk, 380); return <circle cx={x} cy={y} r={Math.max(2, 22 * f(zk))} fill="#E0B43A" stroke={K} strokeWidth={2} />; })()}
        </>}
        {tipo === "tienda" && (() => { const [a, b] = [P(X, (zp1 + zp2) / 2, 0), P(X, (zp1 + zp2) / 2, 780)]; return <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={K} strokeWidth={2.5} />; })()}
        <Q p={enMuro(X, zp1 - dp * 2, zp2 + dp * 2, 840, 900)} fill="#B9B09A" sw={2.5} />
      </>}
      {/* aparador de la tienda con reflejo */}
      {tipo === "tienda" && <>
        <Q p={enMuro(X, zp2 + dp * 3, z2 - (z2 - z1) * 0.06, 150, 740)} fill="#BFE0F2" sw={3} />
        {(() => { const [a, b] = [P(X, zp2 + (z2 - zp2) * 0.25, 600), P(X, zp2 + (z2 - zp2) * 0.45, 200)]; return <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#FFFFFF" strokeWidth={6} opacity={0.6} />; })()}
      </>}
      {/* entrada de oficina: marquesina y puertas de vidrio */}
      {tipo === "oficina" && <>
        <Q p={enMuro(X, z1 + (z2 - z1) * 0.1, z1 + (z2 - z1) * 0.4, 0, 760)} fill="#8DB4CC" sw={3} />
        {(() => { const zc = z1 + (z2 - z1) * 0.25; const [a, b] = [P(X, zc, 0), P(X, zc, 760)]; return <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={K} strokeWidth={3} />; })()}
        <Q p={pts([P(X, z1 + (z2 - z1) * 0.08, 830), P(X, z1 + (z2 - z1) * 0.42, 830), P(X + (izq ? 240 : -240), z1 + (z2 - z1) * 0.42, 830), P(X + (izq ? 240 : -240), z1 + (z2 - z1) * 0.08, 830)])} fill="#4A5058" sw={3} />
      </>}
      {ventanas}
      {tipo === "casa" && pisos >= 2 && i % 2 === 1 && (() => { const zc = z1 + (z2 - z1) * 0.5, dz = (z2 - z1) * 0.28; return <Balcon X={X} z1={zc - dz} z2={zc + dz} h={1050} izq={izq} />; })()}
    </g>
  );
};

/**
 * Poste de luz doble: fuste alto y delgado (más ancho abajo), dos brazos curvos: uno hacia la calle y otro hacia la banqueta.
 * `calle` = hacia qué lado (en X del mundo) está el arroyo vehicular: +1 o -1.
 */
const Poste: React.FC<{ X: number; z: number; h?: number; modo: Modo; calle?: 1 | -1; lampara?: boolean }> = ({ X, z, h = 3300, modo, calle = 1, lampara = true }) => {
  const k = f(z);
  const [base, top] = [P(X, z, 0), P(X, z, h)];
  const brazos: [number, number][] = [[calle, 520], [-calle as number, 340]]; // [lado, largo]
  const cabeza = (lado: number, largo: number) => P(X + lado * largo, z, h - 120);
  if (modo === "luces") {
    if (!lampara) return null;
    return (
      <g>
        {brazos.map(([lado, largo], i) => {
          const [lx, ly] = cabeza(lado, largo);
          const [c1, c2] = [P(X + lado * largo - 650, z, 0), P(X + lado * largo + 650, z, 0)];
          return <g key={i}>
            <polygon points={`${lx},${ly} ${c1[0]},${c1[1]} ${c2[0]},${c2[1]}`} fill={LUZ} opacity={0.14} />
            <ellipse cx={lx} cy={ly + 14 * k} rx={70 * k + 3} ry={18 * k + 2} fill={LUZ} />
          </g>;
        })}
      </g>
    );
  }
  const w0 = Math.max(5, 70 * k), w1 = Math.max(3, 34 * k);
  const grueso = Math.max(2.5, 26 * k);
  return (
    <g>
      {/* base */}
      <rect x={base[0] - w0 * 0.9} y={base[1] - 140 * k} width={w0 * 1.8} height={140 * k} fill="#4A5058" stroke={K} strokeWidth={3} />
      {/* fuste cónico */}
      <polygon points={`${base[0] - w0 / 2},${base[1] - 140 * k} ${top[0] - w1 / 2},${top[1]} ${top[0] + w1 / 2},${top[1]} ${base[0] + w0 / 2},${base[1] - 140 * k}`} fill="#5B636C" stroke={K} strokeWidth={3} strokeLinejoin="round" />
      <line x1={base[0] + w0 * 0.18} y1={base[1] - 150 * k} x2={top[0] + w1 * 0.18} y2={top[1] + 10} stroke="#FFFFFF" strokeWidth={Math.max(1.5, w1 * 0.25)} opacity={0.2} />
      {/* remate */}
      <circle cx={top[0]} cy={top[1]} r={w1 * 0.8} fill="#4A5058" stroke={K} strokeWidth={2.5} />
      {/* brazos curvos (suben y bajan a la lámpara) */}
      {lampara && brazos.map(([lado, largo], i) => {
        const [lx, ly] = cabeza(lado, largo);
        const [cx, cy] = P(X + lado * largo * 0.45, z, h + 160);
        const [sx, sy] = P(X, z, h - 220);
        const d = `M${sx} ${sy} Q${cx} ${cy} ${lx} ${ly}`;
        return (
          <g key={i}>
            <path d={d} fill="none" stroke={K} strokeWidth={grueso + 5} strokeLinecap="round" />
            <path d={d} fill="none" stroke="#5B636C" strokeWidth={grueso} strokeLinecap="round" />
            {/* lámpara tipo cobra: carcasa alargada + cristal */}
            <path d={`M${lx - 95 * k * lado} ${ly - 6 * k} Q${lx} ${ly - 40 * k} ${lx + 95 * k * lado} ${ly + 4 * k} L${lx + 80 * k * lado} ${ly + 26 * k} L${lx - 80 * k * lado} ${ly + 18 * k} Z`} fill="#3A3F45" stroke={K} strokeWidth={2.5} strokeLinejoin="round" />
            <ellipse cx={lx} cy={ly + 22 * k} rx={64 * k + 1} ry={9 * k + 1} fill="#F2E3B3" stroke={K} strokeWidth={2} />
          </g>
        );
      })}
    </g>
  );
};

/** Faro ornamental de plaza (dos farolas en un poste negro con volutas) */
const Farola: React.FC<{ X: number; z: number; modo: Modo }> = ({ X, z, modo }) => {
  const k = f(z);
  const h = 1500;
  const [base, top] = [P(X, z, 0), P(X, z, h)];
  const faroles = [-1, 1].map((l) => P(X + l * 200, z, h - 60));
  if (modo === "luces") return <g>{faroles.map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={130 * k} fill={LUZ} opacity={0.18} /><rect x={x - 32 * k} y={y - 50 * k} width={64 * k} height={90 * k} fill={LUZ} /></g>)}</g>;
  return (
    <g>
      <rect x={base[0] - 45 * k} y={base[1] - 200 * k} width={90 * k} height={200 * k} fill="#2B2B2B" stroke={K} strokeWidth={2.5} />
      <line x1={base[0]} y1={base[1] - 200 * k} x2={top[0]} y2={top[1]} stroke="#2B2B2B" strokeWidth={Math.max(3, 30 * k)} />
      {faroles.map(([x, y], i) => (
        <g key={i}>
          <path d={`M${top[0]} ${top[1] + 60 * k} Q${top[0] + (x - top[0]) * 0.5} ${top[1] - 50 * k} ${x} ${y - 70 * k}`} fill="none" stroke="#2B2B2B" strokeWidth={Math.max(2.5, 16 * k)} strokeLinecap="round" />
          <polygon points={`${x - 40 * k},${y - 55 * k} ${x + 40 * k},${y - 55 * k} ${x + 30 * k},${y + 45 * k} ${x - 30 * k},${y + 45 * k}`} fill="#F2E3B3" stroke={K} strokeWidth={2.5} />
          <polygon points={`${x - 52 * k},${y - 55 * k} ${x},${y - 95 * k} ${x + 52 * k},${y - 55 * k}`} fill="#2B2B2B" stroke={K} strokeWidth={2.5} />
        </g>
      ))}
      <circle cx={top[0]} cy={top[1]} r={Math.max(3, 26 * k)} fill="#2B2B2B" stroke={K} strokeWidth={2} />
    </g>
  );
};

/**
 * Texto pintado sobre una fachada lateral (plano X constante), en perspectiva: cada letra se coloca con su propia
 * transformación afín local, así las letras se achican hacia el fondo y siguen la pared.
 * ZU = unidades de mundo por unidad de z (≈ 3.1 m).
 */
const ZU = 1100;
const TextoEnMuro: React.FC<{ X: number; z1: number; z2: number; h: number; t: string; alto: number; c: string }> = ({ X, z1, z2, h, t, alto: alto0, c }) => {
  const letras = [...t];
  const adv = 0.8; // avance de letra mayúscula gruesa / alto
  const alto = Math.min(alto0, (0.86 * (z2 - z1) * ZU) / (adv * letras.length));
  const ancho = alto * adv * letras.length;
  const zIni = (z1 + z2) / 2 - ancho / ZU / 2;
  const derecha = X > 0; // en la fachada derecha se lee de cerca (z mayor) a lejos... se invierte el orden
  return (
    <g>
      {letras.map((ch, i) => {
        const j = derecha ? letras.length - 1 - i : i;
        const zc = zIni + ((j + 0.5) * alto * adv) / ZU;
        const e = 0.01;
        const [o0, o1] = [P(X, zc - e, h), P(X, zc + e, h)];
        const [ox, oy] = P(X, zc, h);
        const s = derecha ? -1 : 1;
        const ax = (s * (o1[0] - o0[0])) / (2 * e * ZU), ay = (s * (o1[1] - o0[1])) / (2 * e * ZU);
        return (
          <text key={i} transform={`matrix(${ax} ${ay} 0 ${1 / zc} ${ox} ${oy})`} x={0} y={0} textAnchor="middle"
            fontFamily="Arial Black, Arial, Helvetica, sans-serif" fontWeight={900} fontSize={alto} fill={c} stroke={K} strokeWidth={alto * 0.06} paintOrder="stroke">{ch}</text>
        );
      })}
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
const COLONIA_DER: [number, number, number, string][] = [[3, 5.2, 1700, "#C9A0DC"], [5.2, 9.5, 3300, "#9C4A34"], [9.5, 14, 1600, "#7FB7A4"], [14, 40, 2000, "#E57A5A"]];
const COLONIA_B_DER: [number, number, number, string][] = [[3, 5, 2100, "#8EC1E6"], [5, 9, 1600, "#F2C14E"], [9, 40, 2000, "#C9A0DC"]];
const COLONIA_POSTES = [12, 6, 3];
/** Letrero/emblema "pegado" a un muro lateral en perspectiva (aproximación afín en su centro). */
const LetreroEnMuro: React.FC<{ X: number; zc: number; h: number; lado: number; src: string }> = ({ X, zc, h, lado, src }) => {
  const e = 0.01;
  const [o0, o1] = [P(X, zc - e, h), P(X, zc + e, h)];
  const [ox, oy] = P(X, zc, h);
  const sg = X > 0 ? -1 : 1;
  const ax = (sg * (o1[0] - o0[0])) / (2 * e * ZU), ay = (sg * (o1[1] - o0[1])) / (2 * e * ZU);
  return (
    <g transform={`matrix(${ax} ${ay} 0 ${1 / zc} ${ox} ${oy})`}>
      <image href={src} x={-lado / 2} y={-lado / 2} width={lado} height={lado} />
    </g>
  );
};

/**
 * Escuela CICAJU: edificio industrial de 3 pisos (tabique rojo, vigas de acero negro, ventanales de fábrica
 * con cuadrícula), torre ciega con el emblema 3D a color y lámparas de cuello de ganso. De noche: ventanales
 * encendidos, conos de luz de las lámparas y el emblema iluminado.
 */
const EscuelaIndustrial: React.FC<{ modo: Modo; X: number; z1: number; z2: number; t?: number }> = ({ modo, X, z1, z2, t = 0 }) => {
  const H = 3300, PISO = 1100, izq = X < 0;
  const fuera = izq ? 1 : -1; // hacia la calle
  const ladrillo = "#B9B6AE", acero = "#2B2F33"; // concreto gris (igual que la torre del emblema)
  const zT = z1 + (z2 - z1) * 0.32; // torre ciega para el emblema
  const nCol = Math.max(2, Math.round((z2 - zT) * 1.1));
  const cols = Array.from({ length: nCol }).map((_, k) => {
    const a = zT + ((z2 - zT) * k) / nCol, b = zT + ((z2 - zT) * (k + 1)) / nCol;
    const m = (b - a) * 0.12;
    return [a + m, b - m] as [number, number];
  });
  const zE = (z1 + zT) / 2;
  const lamparas: [number, number][] = [[zE - (zT - z1) * 0.25, 3150], [zE + (zT - z1) * 0.25, 3150], ...cols.map(([a, b]) => [(a + b) / 2, 3150] as [number, number]), [(cols[0][0] + cols[0][1]) / 2, 1080]];
  const ventanal = (a: number, b: number, h1: number, h2: number, key: string) => {
    if (modo === "luces") return (
      <g key={key}>
        <Q p={enMuro(X, a, b, h1, h2)} fill="#F4C76A" sw={3} op={0.95} />
        <Q p={enMuro(X, a, b, h1, h1 + (h2 - h1) * 0.35)} fill="#E8A94E" sw={0} op={0.6} />
        {[1, 2].map((q) => { const z = a + ((b - a) * q) / 3; const [u, v] = [P(X, z, h1), P(X, z, h2)]; return <line key={q} x1={u[0]} y1={u[1]} x2={v[0]} y2={v[1]} stroke={acero} strokeWidth={Math.max(2, 26 * f(z))} />; })}
        {[1, 2].map((q) => { const h = h1 + ((h2 - h1) * q) / 3; const [u, v] = [P(X, a, h), P(X, b, h)]; return <line key={`h${q}`} x1={u[0]} y1={u[1]} x2={v[0]} y2={v[1]} stroke={acero} strokeWidth={Math.max(2, 20 * f((a + b) / 2))} />; })}
      </g>
    );
    return (
      <g key={key}>
        <Q p={enMuro(X, a - 0.03, b + 0.03, h1 - 30, h2 + 30)} fill={acero} sw={3} />
        <Q p={enMuro(X, a, b, h1, h2)} fill="#5F7D96" sw={2} />
        <Q p={enMuro(X, a, b, h2 - (h2 - h1) * 0.18, h2)} fill="#26323E" sw={0} op={0.4} />
        {[1, 2].map((q) => { const z = a + ((b - a) * q) / 3; const [u, v] = [P(X, z, h1), P(X, z, h2)]; return <line key={q} x1={u[0]} y1={u[1]} x2={v[0]} y2={v[1]} stroke={acero} strokeWidth={Math.max(2, 26 * f(z))} />; })}
        {[1, 2].map((q) => { const h = h1 + ((h2 - h1) * q) / 3; const [u, v] = [P(X, a, h), P(X, b, h)]; return <line key={`h${q}`} x1={u[0]} y1={u[1]} x2={v[0]} y2={v[1]} stroke={acero} strokeWidth={Math.max(2, 20 * f((a + b) / 2))} />; })}
        {(() => { const [u, v] = [P(X, a + (b - a) * 0.15, h2 - 60), P(X, a + (b - a) * 0.4, h1 + 120)]; return <line x1={u[0]} y1={u[1]} x2={v[0]} y2={v[1]} stroke="#FFFFFF" strokeWidth={5} opacity={0.45} />; })()}
      </g>
    );
  };
  const ventanales = [0, 1, 2].flatMap((p) => cols.map(([a, b], k) => (p === 0 && k === 0 ? null : ventanal(a, b, p * PISO + 230, p * PISO + 960, `${p}-${k}`))));
  const emblema = <LetreroEnMuro X={X} zc={zE} h={2050} lado={1150} src={LOGOS.cicaju3d} />;
  const lamp = ([z, h]: [number, number], i: number) => {
    const Xo = X + fuera * 260;
    const [a, b, c] = [P(X, z, h + 120), P(Xo, z, h + 160), P(Xo, z, h + 40)];
    const k = f(z);
    if (modo === "luces") return (
      <g key={i}>
        <Q p={pts([P(Xo, z, h + 20), P(X, z - 0.32, h - 760), P(X, z + 0.32, h - 760)])} fill={LUZ} sw={0} op={0.22} />
        <circle cx={c[0]} cy={c[1]} r={Math.max(4, 46 * k)} fill={LUZ} opacity={0.5} />
      </g>
    );
    return (
      <g key={i}>
        <path d={`M${a[0]} ${a[1]} Q${(a[0] + b[0]) / 2} ${b[1] - 40 * k} ${b[0]} ${b[1]}`} fill="none" stroke={acero} strokeWidth={Math.max(2, 18 * k)} />
        <polygon points={pts([P(Xo - 70, z, h + 160), P(Xo + 70, z, h + 160), P(Xo + 120, z, h + 40), P(Xo - 120, z, h + 40)])} fill={acero} stroke={K} strokeWidth={2} />
      </g>
    );
  };
  const [d1, d2] = cols[0];
  const puerta = (luz: boolean) => (
    <g>
      <Q p={enMuro(X, d1 - 0.04, d2 + 0.04, 0, 900)} fill={acero} sw={3} />
      <Q p={enMuro(X, d1, d2, 0, 860)} fill={luz ? "#FBE3A6" : "#8DB4CC"} sw={3} />
      {(() => { const zc = (d1 + d2) / 2; const [u, v] = [P(X, zc, 0), P(X, zc, 860)]; return <line x1={u[0]} y1={u[1]} x2={v[0]} y2={v[1]} stroke={acero} strokeWidth={Math.max(3, 30 * f(zc))} />; })()}
      {[(d1 + d2) / 2 - (d2 - d1) * 0.08, (d1 + d2) / 2 + (d2 - d1) * 0.08].map((zc, k) => { const [u, v] = [P(X, zc, 360), P(X, zc, 560)]; return <line key={k} x1={u[0]} y1={u[1]} x2={v[0]} y2={v[1]} stroke="#C7CDD3" strokeWidth={Math.max(2, 16 * f(zc))} strokeLinecap="round" />; })}
      <Q p={enMuro(X, d1, d2, 700, 720)} fill={acero} sw={0} />
    </g>
  );
  const estudiantes = modo === "base" ? (() => {
    const zc = (d1 + d2) / 2;
    const Xs = izq ? -520 : 1880;
    const gente: [string, number, number, string, boolean][] = [["estudiante", Xs, zc - 0.35, "feliz", !izq], ["testigoMujer", Xs + (izq ? 150 : -150), zc + 0.1, "alegre", izq], ["victima", Xs + (izq ? 40 : -40), zc + 0.7, "neutral", !izq]];
    return gente.map(([q, x, z, cara, esp], k) => {
      const [px, py] = P(x, z, 0);
      const pos = enCalle(px, py);
      const bob = Math.sin(t / (22 + k * 5) + k) * 1.5;
      return <Personaje key={q} quien={q} x={pos.x} y={pos.y + bob} escala={pos.escala} cara={cara as any} pose={k === 1 ? "explicando" : "parado"} espejo={esp} parpadeo={(t + k * 23) % 80 < 4 ? 1 : 0} />;
    });
  })() : null;
  if (modo === "luces") return (
    <g>
      {ventanales}
      {puerta(true)}
      <Q p={pts([P(X + fuera * 10, zE, 80), P(X, zE - 0.35, 2700), P(X, zE + 0.35, 2700)])} fill={LUZ} sw={0} op={0.16} />
      {lamparas.map(lamp)}
      {emblema}
    </g>
  );
  const X2 = izq ? X - FONDO : X + FONDO;
  const [xa, xb] = izq ? [X2, X] : [X, X2];
  return (
    <g>
      {/* cara frontal (grosor) con un ventanal por piso */}
      <Q p={frontal(xa, xb, z1, 0, H)} fill={tono(ladrillo, 0.22)} sw={SW} />
      {[0, 1, 2].map((p) => <Q key={p} p={frontal(xa + 220, xb - 220, z1, p * PISO + 230, p * PISO + 960)} fill="#4F6A82" sw={3} />)}
      {/* muro de concreto aparente con juntas de cimbra */}
      <Q p={enMuro(X, z1, z2, 0, H)} fill={ladrillo} sw={SW} />
      {Array.from({ length: 6 }).map((_, k) => { const h = 550 * (k + 1); const [u, v] = [P(X, z1, h), P(X, z2, h)]; return <line key={k} x1={u[0]} y1={u[1]} x2={v[0]} y2={v[1]} stroke="#8F8B82" strokeWidth={1.5} opacity={0.5} />; })}
      {/* torre ciega en concreto aparente para el emblema */}
      <Q p={enMuro(X, z1, zT, 0, H + 120)} fill="#C4C1B9" sw={SW} />
      {[1, 2, 3].map((k) => { const h = (H * k) / 4; const [u, v] = [P(X, z1, h), P(X, zT, h)]; return <line key={k} x1={u[0]} y1={u[1]} x2={v[0]} y2={v[1]} stroke="#8F8B82" strokeWidth={2} />; })}
      {/* vigas de acero entre pisos y remate */}
      {[1, 2].map((p) => <Q key={p} p={enMuro(X, zT, z2, p * PISO - 60, p * PISO + 20)} fill={acero} sw={2} />)}
      <Q p={enMuro(X, zT, z2, H - 90, H + 30)} fill={acero} sw={3} />
      {/* entrada: puerta doble de vidrio con marco de acero, jaladeras y escalón */}
      {puerta(false)}
      <Q p={pts([P(X, d1 - 0.1, 0), P(X, d2 + 0.1, 0), P(X + fuera * 220, d2 + 0.1, 0), P(X + fuera * 220, d1 - 0.1, 0)])} fill="#B9B6AE" sw={2.5} />
      <Q p={pts([P(X, cols[0][0] - 0.05, 940), P(X, cols[0][1] + 0.05, 940), P(X + fuera * 300, cols[0][1] + 0.05, 940), P(X + fuera * 300, cols[0][0] - 0.05, 940)])} fill={acero} sw={3} />
      {ventanales}
      {emblema}
      {lamparas.map(lamp)}
      {estudiantes}
    </g>
  );
};

/** Colonia. Variante "a": la escuela CICAJU a la derecha. Variante "b" (la calle vista del otro lado): la escuela a la izquierda y otras casas. */
const Colonia: React.FC<{ modo: Modo; variante?: "a" | "b"; t?: number }> = ({ modo, variante = "a", t = 0 }) => {
  const izqA: [number, number, number, string][] = [[0.6, 1.5, 2100, "#E57A5A"], [1.5, 2.3, 1500, "#F2C14E"], [2.3, 3.4, 2300, "#7FB7A4"], [3.4, 5, 1600, "#C9A0DC"], [5, 8, 2000, "#8EC1E6"], [8, 14, 1500, "#F2C14E"], [14, 40, 1800, "#E57A5A"]];
  const izqB: [number, number, number, string][] = [[6.6, 9, 1700, "#F2C14E"], [9, 14, 2000, "#8EC1E6"], [14, 40, 1800, "#C9A0DC"]];
  const tiendasB: Tienda[] = [[0.6, 1.6, 2100, "#E8D9C0", "FARMACIA", "#43A047"], [1.6, 2.8, 1900, "#F5F0E6", "ABARROTES", "#E53935"], [2.8, 4.3, 2300, "#D9C7A8", "TACOS", "#F28C28"], [4.3, 6.6, 2000, "#CFD8DC", "PAPELERÍA", "#3E8ED0"]];
  const b = variante === "b";
  const izq = b ? izqB : izqA;
  const der = b ? COLONIA_B_DER : COLONIA_DER.filter((t) => t[3] !== "#9C4A34");
  return (
    <g>
      {modo === "base" && <Q p={frontal(-700, 2100, 40, 0, 1800)} fill="#B4BCC4" sw={2} />}
      {der.slice().reverse().map(([z1, z2, h, c], i) => <Edificio key={`d${i}`} X={2100} z1={z1} z2={z2} h={h} color={c} i={i + 5} modo={modo} tipo="casa" />)}
      {!b && <EscuelaIndustrial modo={modo} X={2100} z1={5.2} z2={9.5} t={t} />}
      {izq.slice().reverse().map(([z1, z2, h, c], i) => <Edificio key={`i${i}`} X={-700} z1={z1} z2={z2} h={h} color={c} i={i} modo={modo} tipo="casa" />)}
      {b && <Tiendas modo={modo} tiendas={tiendasB} />}
      {modo === "base" && (() => {
        const tops = [3, 6, 12, 24].map((z) => P(230, z, 3300));
        return <polyline points={pts(tops)} fill="none" stroke={K} strokeWidth={3} />;
      })()}
      {COLONIA_POSTES.map((z) => <Poste key={z} X={230} z={z} modo={modo} calle={1} />)}
    </g>
  );
};

/** Tiendas a la izquierda de la calle (fachada, toldo a rayas y nombre pintado en perspectiva). */
type Tienda = [number, number, number, string, string, string];
const Tiendas: React.FC<{ modo: Modo; tiendas: Tienda[] }> = ({ modo, tiendas }) => (
  <g>
    {tiendas.slice().reverse().map(([z1, z2, h, c, nombre, col], i) => (
        <g key={i}>
          <Edificio X={-700} z1={z1} z2={z2} h={h} color={c} i={i} modo={modo} tipo="tienda" />
          {modo === "base" && nombre && <>
            {Array.from({ length: 6 }).map((_, k) => {
              const a = z1 + ((z2 - z1) * k) / 6, b = z1 + ((z2 - z1) * (k + 1)) / 6;
              return <polygon key={k} points={pts([P(-700, a, 950), P(-700, b, 950), P(-430, b, 760), P(-430, a, 760)])} fill={k % 2 ? "#F5F0E6" : col} stroke={K} strokeWidth={2} />;
            })}
            {/* faja del letrero sobre el toldo, con el nombre pintado en perspectiva */}
            <Q p={enMuro(-700, z1 + (z2 - z1) * 0.04, z2 - (z2 - z1) * 0.04, 990, 1250)} fill={col} sw={3} />
            <Q p={enMuro(-700, z1 + (z2 - z1) * 0.04, z2 - (z2 - z1) * 0.04, 990, 1020)} fill={tono(col, 0.3)} sw={0} />
            <TextoEnMuro X={-700} z1={z1 + (z2 - z1) * 0.06} z2={z2 - (z2 - z1) * 0.06} h={1060} t={nombre} alto={180} c="#FFFFFF" />
          </>}
          {modo === "luces" && nombre && <Q p={enMuro(-700, z1 + (z2 - z1) * 0.12, z1 + (z2 - z1) * 0.32, 0, 780)} fill={LUZ} sw={3} op={0.85} />}
        </g>
    ))}
  </g>
);

const COMERCIAL_DER: [number, number, number, string][] = [[3, 5, 2400, "#CFD8DC"], [5, 9, 2000, "#E8D9C0"], [9, 40, 2600, "#D9C7A8"]];
const Comercial: React.FC<{ modo: Modo }> = ({ modo }) => {
  const tiendas: Tienda[] = [
    [0.6, 1.35, 2300, "#D9C7A8", "", "#7E57C2"], [1.35, 2.5, 2300, "#E8D9C0", "FARMACIA", "#43A047"], [2.5, 3.7, 2000, "#F5F0E6", "ABARROTES", "#E53935"],
    [3.7, 5.3, 2500, "#D9C7A8", "TACOS", "#F28C28"], [5.3, 8, 2100, "#CFD8DC", "PAPELERÍA", "#3E8ED0"], [8, 40, 2300, "#E8D9C0", "", "#7E57C2"],
  ];
  return (
    <g>
      {modo === "base" && <Q p={frontal(-700, 2100, 40, 0, 2000)} fill="#B4BCC4" sw={2} />}
      {COMERCIAL_DER.slice().reverse().map(([z1, z2, h, c], i) =>
        <Edificio key={`d${i}`} X={2100} z1={z1 as number} z2={z2 as number} h={h as number} color={c as string} i={i + 4} modo={modo} tipo="oficina" />)}
      <Tiendas modo={modo} tiendas={tiendas} />
      <CarroAtras X={1150} z={2.6} color="#3E8ED0" luces={modo === "luces"} />
    </g>
  );
};

/**
 * Banca de parque a la orilla del camino, mirando hacia él. Va a lo largo del camino (z1..z2).
 * X = canto delantero del asiento; lado = -1 si está a la izquierda del camino (respaldo hacia -X), +1 a la derecha.
 * Costados de hierro fundido con curva, asiento de 4 tablas, respaldo de 3 tablas inclinado, sombra.
 */
const Banca: React.FC<{ X: number; z1: number; z2: number; lado?: -1 | 1 }> = ({ X, z1, z2, lado = -1 }) => {
  const d = (u: number) => X + lado * u; // u: distancia hacia atrás desde el canto (0 = canto, 170 = respaldo)
  const H = 170, F = "#2B2B2B";
  const tabla = ["#B57A47", "#A86B3C", "#B57A47", "#9C6236"];
  // perfil del costado (plano z constante): pata delantera, apoyo del asiento, respaldo curvo, pata trasera
  const costado = (z: number) => {
    const q = (u: number, h: number) => P(d(u), z, h).map((v) => v.toFixed(1)).join(" ");
    const w = Math.max(2.5, 26 * f(z));
    return (
      <g key={z} fill="none" stroke={F} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round">
        <path d={`M${q(10, 0)} Q${q(-5, 80)} ${q(15, H - 10)} L${q(165, H - 10)}`} />
        <path d={`M${q(150, 0)} Q${q(160, 120)} ${q(175, H)} Q${q(195, 330)} ${q(215, 500)}`} />
        <path d={`M${q(15, H - 10)} Q${q(10, 230)} ${q(40, 270)} L${q(170, 270)}`} strokeWidth={w * 0.8} />
      </g>
    );
  };
  const zs = [z1 + 0.03, (z1 + z2) / 2, z2 - 0.03];
  const sombra = pts([P(d(-30), z1, 0), P(d(200), z1, 0), P(d(200), z2, 0), P(d(-30), z2, 0)]);
  return (
    <g>
      <polygon points={sombra} fill="#000000" opacity={0.12} />
      {/* costado lejano primero */}
      {costado(zs[2])}
      {/* respaldo: 3 tablas sobre plano casi vertical (inclinado hacia atrás) */}
      {[0, 1, 2].map((i) => {
        const h1 = 300 + i * 70, h2 = h1 + 52;
        const u1 = 182 + i * 10, u2 = u1 + 7;
        return <Q key={`r${i}`} p={pts([P(d(u1), z1 - 0.02, h1), P(d(u1), z2 + 0.02, h1), P(d(u2), z2 + 0.02, h2), P(d(u2), z1 - 0.02, h2)])} fill={tabla[i]} sw={2.5} />;
      })}
      {/* asiento: 4 tablas, cara de arriba */}
      {[0, 1, 2, 3].map((i) => {
        const ua = 150 - i * 38, ub = ua - 32;
        return <Q key={`s${i}`} p={pts([P(d(ua), z1 - 0.02, H), P(d(ub), z1 - 0.02, H), P(d(ub), z2 + 0.02, H), P(d(ua), z2 + 0.02, H)])} fill={tabla[i]} sw={2} />;
      })}
      <Q p={enMuro(d(0), z1 - 0.02, z2 + 0.02, H - 28, H)} fill="#7A4E2A" sw={2.5} />
      {/* costados de enfrente y central */}
      {costado(zs[1])}
      {costado(zs[0])}
    </g>
  );
};

const PARQUE_ARBOLES: [number, number][] = [[-1500, 14], [1900, 12], [-1000, 10], [1300, 9], [-1300, 7], [1700, 6], [-1600, 3.6], [1900, 3.2], [-1700, 1.9]];
const PARQUE_POSTES: [number, number][] = [[-850, 10], [1100, 4.5], [-850, 2]];

/* ---------- detalles de ambiente para exteriores ---------- */
/** Elipse en el piso (radio en X de mundo y en z), a la altura h. */
const elipsePiso = (X: number, z: number, rx: number, rz: number, h = 0, n = 28) =>
  pts(Array.from({ length: n }, (_, k) => { const a = (k / n) * Math.PI * 2; return P(X + Math.cos(a) * rx, z + Math.sin(a) * rz, h); }));
/** Fuente de cantera con taza central y chorros de agua animados. */
const Fuente: React.FC<{ X: number; z: number; t: number }> = ({ X, z, t }) => {
  const rz = 0.28;
  return (
    <g>
      <polygon points={elipsePiso(X, z, 420, rz, 0)} fill="#BFB4A2" stroke={K} strokeWidth={3} />
      <polygon points={elipsePiso(X, z, 420, rz, 150)} fill="#D9CFBF" stroke={K} strokeWidth={3} />
      <polygon points={elipsePiso(X, z, 360, rz * 0.85, 152)} fill="#5DADE2" stroke={K} strokeWidth={2} />
      {[0, 1].map((k) => { const u = ((t / 40 + k / 2) % 1); return <polygon key={k} points={elipsePiso(X, z, 120 + u * 220, rz * (0.3 + u * 0.5), 154)} fill="none" stroke="#FFFFFF" strokeWidth={2} opacity={0.7 * (1 - u)} />; })}
      {(() => { const [a, b] = [P(X, z, 150), P(X, z, 620)]; const w = Math.max(6, 70 * f(z)); return <rect x={a[0] - w / 2} y={b[1]} width={w} height={a[1] - b[1]} fill="#D9CFBF" stroke={K} strokeWidth={3} />; })()}
      <polygon points={elipsePiso(X, z, 170, rz * 0.4, 620)} fill="#D9CFBF" stroke={K} strokeWidth={3} />
      {Array.from({ length: 6 }).map((_, k) => {
        const a = (k / 6) * Math.PI * 2;
        const pts2 = Array.from({ length: 8 }, (_, q) => { const u = q / 7; return P(X + Math.cos(a) * (60 + u * 240), z + Math.sin(a) * rz * 0.6 * u, 700 + Math.sin(u * Math.PI) * 140 - u * 540); });
        return <polyline key={k} points={pts(pts2)} fill="none" stroke="#BFE6FA" strokeWidth={Math.max(2, 22 * f(z))} strokeLinecap="round" opacity={0.85 + Math.sin(t / 3 + k) * 0.1} />;
      })}
    </g>
  );
};
/** Bote de basura verde de parque. */
const Basurero: React.FC<{ X: number; z: number }> = ({ X, z }) => {
  const [a, b] = [P(X, z, 0), P(X, z, 420)]; const w = Math.max(8, 160 * f(z));
  return (
    <g>
      <rect x={a[0] - w / 2} y={b[1]} width={w} height={a[1] - b[1]} rx={w * 0.12} fill="#2E7D4F" stroke={K} strokeWidth={3} />
      <rect x={a[0] - w * 0.6} y={b[1] - w * 0.15} width={w * 1.2} height={w * 0.2} rx={w * 0.06} fill="#25643F" stroke={K} strokeWidth={2.5} />
      {[0.3, 0.55, 0.8].map((u) => <line key={u} x1={a[0] - w * 0.35} y1={b[1] + (a[1] - b[1]) * u} x2={a[0] + w * 0.35} y2={b[1] + (a[1] - b[1]) * u} stroke="#25643F" strokeWidth={2} />)}
    </g>
  );
};
/** Macetón de cantera con arbusto redondo. */
const Maceton: React.FC<{ X: number; z: number }> = ({ X, z }) => {
  const [a, b] = [P(X, z, 0), P(X, z, 380)]; const w = Math.max(10, 380 * f(z));
  return (
    <g>
      <rect x={a[0] - w / 2} y={b[1]} width={w} height={a[1] - b[1]} fill="#D4C3A3" stroke={K} strokeWidth={3} />
      <rect x={a[0] - w * 0.56} y={b[1] - 6} width={w * 1.12} height={12} fill="#E6D7BC" stroke={K} strokeWidth={2} />
      <ellipse cx={a[0]} cy={b[1] - w * 0.32} rx={w * 0.55} ry={w * 0.42} fill="#4E9A4A" stroke={K} strokeWidth={3} />
      <ellipse cx={a[0] - w * 0.18} cy={b[1] - w * 0.45} rx={w * 0.2} ry={w * 0.14} fill="#5DAE55" />
    </g>
  );
};

const Parque: React.FC<{ modo: Modo; t?: number }> = ({ modo, t = 0 }) => (
  <g>
    {modo === "base" && <>
      <Q p={frontal(-3000, 4000, 40, 0, 900)} fill="#5D8F4F" sw={2} />
      <Flores />
      {PARQUE_ARBOLES.map(([X, z], i) => <Arbol key={i} X={X} z={z} t={t} c={i % 2 ? "#5DAE55" : "#4E9A4A"} />)}
      <Banca X={-760} z1={2.6} z2={3.4} lado={-1} />
      <Banca X={960} z1={2.8} z2={3.6} lado={1} />
      <Basurero X={-620} z={2.35} />
      <Fuente X={2000} z={4.3} t={t} />
    </>}
    {PARQUE_POSTES.map(([X, z], i) => <Poste key={z} X={X} z={z} h={2900} calle={i % 2 ? -1 : 1} modo={modo} />)}
  </g>
);



/** letrero: nombre de la institución. Vacío por defecto: solo se pone si el usuario lo confirma.
 *  Edificio neoclásico simétrico al fondo de una plaza: cuerpo central con pórtico de 6 columnas sobre basamento,
 *  alas iguales de cantera, calle transversal y jardines. */
const Juzgado: React.FC<{ modo: Modo; letrero?: string; t?: number }> = ({ modo, letrero, t = 0 }) => {
  const ZP = 3.5;            // frente del pórtico (columnas)
  const ZM = 3.8;            // muro del edificio
  const B = 160;             // altura del basamento (piso del pórtico)
  const HC = 2350;           // altura de columnas (hasta arquitrabe)
  const X1 = -560, X2 = 1640; // pórtico
  const W1 = -1900, W2 = 2980; // alas
  const CANT = "#E6D7BC", CANT2 = "#D4C3A3", SOMBRA = "#B9A888";
  const colsX = [-420, -100, 220, 860, 1180, 1500];
  const ventAla = (lado: number) => (lado < 0 ? [-1700, -1360, -1020, -760] : [1840, 2100, 2440, 2780]);
  const piso = (zz1: number, zz2: number, c: string, xa = -6000, xb = 8000, sw = 0) => <Q p={enPisoQ(xa, xb, zz1, zz2)} fill={c} sw={sw} />;
  if (modo === "luces") return (
    <g>
      {[-1, 1].flatMap((l) => ventAla(l).flatMap((X, k) => [0, 1].map((r) => (lit(k + r * 2 + (l > 0 ? 1 : 0)) ? <Q key={`${l}${k}${r}`} p={frontal(X, X + 170, ZM, 600 + r * 950, 1150 + r * 950)} fill={LUZ} sw={0} /> : null))))}
      <Q p={frontal(380, 700, ZM, B, B + 1150)} fill={LUZ} sw={0} op={0.75} />
      {[-120, 1200].map((X) => <Q key={X} p={frontal(X - 110, X + 110, ZM, B + 300, B + 1500)} fill={LUZ} sw={0} op={0.6} />)}
      <Farola X={-1150} z={3.0} modo={modo} /><Farola X={2230} z={3.0} modo={modo} />
    </g>
  );
  return (
    <g>
      {/* jardín a la izquierda de la banqueta y calle transversal frente a la plaza */}
      {piso(0.5, 2.3, "#7CB45A", -6000, -700, 3)}
      <Q p={enMuro(-760, 0.5, 2.3, 0, 140)} fill="#4E8A3E" sw={2.5} />
      {piso(2.3, 2.9, "#4A4F55")}
      {/* guarniciones: fin de la banqueta y orilla de la plaza */}
      <Q p={pts([P(-6000, 2.3, 0), P(250, 2.3, 0), P(250, 2.3, 55), P(-6000, 2.3, 55)])} fill="#9A948A" sw={2} />
      <Q p={pts([P(1700, 2.3, 0), P(8000, 2.3, 0), P(8000, 2.3, 55), P(1700, 2.3, 55)])} fill="#9A948A" sw={2} />
      {/* paso de cebra: continúa la banqueta (X -700..250); franjas a lo largo de la calle transversal */}
      {Array.from({ length: 5 }).map((_, i) => { const za = 2.35 + i * 0.105; return <Q key={i} p={enPisoQ(-620, 180, za, za + 0.055)} fill="#F5F0E6" sw={0} />; })}
      {/* línea de alto del carril */}
      <Q p={enPisoQ(250, 1700, 2.22, 2.27)} fill="#F5F0E6" sw={0} />
      {piso(2.9, ZM + 2, "#D9CFBF", -6000, 8000, 3)}
      {[3.05, 3.2].map((zz) => { const [a, b] = [P(-6000, zz), P(8000, zz)]; return <line key={zz} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#BFB4A2" strokeWidth={2} />; })}
      {[-2400, -1200, 0, 1200, 2400, 3600].map((X) => { const [a, b] = [P(X, 2.9), P(X, ZP - 0.4)]; return <line key={X} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#BFB4A2" strokeWidth={2} />; })}

      {/* edificios vecinos al fondo, más bajos */}
      <Q p={frontal(-4200, W1, ZM + 0.6, 0, 1700)} fill="#B4BCC4" sw={3} />
      <Q p={frontal(W2, 5600, ZM + 0.6, 0, 1800)} fill="#C9B79A" sw={3} />

      {/* alas de cantera: basamento, 2 pisos, ventanas con frontoncito, cornisa */}
      {[-1, 1].map((l) => {
        const [xa, xb] = l < 0 ? [W1, X1] : [X2, W2];
        return (
          <g key={l}>
            <Q p={frontal(xa, xb, ZM, 0, 2250)} fill={CANT} sw={SW} />
            <Q p={frontal(xa, xb, ZM, 0, 480)} fill={CANT2} sw={3} />
            {[160, 320].map((hh) => { const [a, b] = [P(xa, ZM, hh), P(xb, ZM, hh)]; return <line key={hh} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={SOMBRA} strokeWidth={2} />; })}
            <Q p={frontal(xa, xb, ZM, 1330, 1400)} fill={CANT2} sw={2.5} />
            <Q p={frontal(xa - 40, xb + 40, ZM, 2150, 2330)} fill="#EFE5D2" sw={3} />
            <Q p={frontal(xa - 40, xb + 40, ZM, 2330, 2420)} fill={CANT2} sw={2.5} />
            {ventAla(l).flatMap((X, k) => [0, 1].map((r) => {
              const h1 = 600 + r * 950, h2 = 1150 + r * 950;
              const [t1, t2, t3] = [P(X - 40, ZM, h2 + 40), P(X + 85, ZM, h2 + 150), P(X + 210, ZM, h2 + 40)];
              return (
                <g key={`${k}${r}`}>
                  <Q p={frontal(X - 25, X + 195, ZM, h1 - 25, h2 + 25)} fill="#EFE5D2" sw={2.5} />
                  <Q p={frontal(X, X + 170, ZM, h1, h2)} fill="#5F7E98" sw={2.5} />
                  <Q p={frontal(X, X + 170, ZM, h2 - 90, h2)} fill="#2F3E4D" sw={0} op={0.5} />
                  {(() => { const [a, b] = [P(X + 85, ZM, h1), P(X + 85, ZM, h2)]; return <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={K} strokeWidth={2} />; })()}
                  <Q p={frontal(X - 50, X + 220, ZM, h1 - 70, h1 - 25)} fill={CANT2} sw={2} />
                  {r === 1 && <polygon points={pts([t1, t2, t3])} fill="#EFE5D2" stroke={K} strokeWidth={2.5} strokeLinejoin="round" />}
                </g>
              );
            }))}
          </g>
        );
      })}

      {/* cuerpo central detrás del pórtico (en sombra) con puerta y dos ventanales */}
      <Q p={frontal(X1, X2, ZM, 0, 2900)} fill={SOMBRA} sw={SW} />
      <Q p={frontal(380, 700, ZM, B, B + 1150)} fill="#5A3A20" sw={3} />
      <Q p={frontal(330, 750, ZM, B + 1150, B + 1250)} fill={CANT2} sw={2.5} />
      {(() => { const [a, b] = [P(540, ZM, B), P(540, ZM, B + 1150)]; return <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={K} strokeWidth={3} />; })()}
      {[[400, 525], [555, 680]].map(([a, b], k) => <g key={k}><Q p={frontal(a, b, ZM, B + 90, B + 540)} fill="#6B4A2C" sw={2} /><Q p={frontal(a, b, ZM, B + 600, B + 1080)} fill="#6B4A2C" sw={2} /></g>)}
      {[-120, 1200].map((X) => <g key={X}><Q p={frontal(X - 130, X + 130, ZM, B + 280, B + 1520)} fill="#EFE5D2" sw={2.5} /><Q p={frontal(X - 110, X + 110, ZM, B + 300, B + 1500)} fill="#4F6A82" sw={2.5} /></g>)}

      {/* basamento y escalinata (7 escalones con contrahuella) */}
      <Q p={pts([P(X1 - 80, ZP - 0.06, B), P(X2 + 80, ZP - 0.06, B), P(X2 + 80, ZM, B), P(X1 - 80, ZM, B)])} fill="#E3D8C4" sw={3} />
      {Array.from({ length: 7 }).map((_, i) => {
        const n = 6 - i;
        const dz = 0.05, zf = ZP - 0.06 - (6 - n) * dz;
        const hTop = ((n + 1) * B) / 7, hBot = (n * B) / 7;
        const xa = X1 - 80 - (6 - n) * 40, xb = X2 + 80 + (6 - n) * 40;
        return (
          <g key={i}>
            <Q p={pts([P(xa, zf - dz, hTop), P(xb, zf - dz, hTop), P(xb, zf, hTop), P(xa, zf, hTop)])} fill={n % 2 ? "#E3D8C4" : "#D9CDB6"} sw={2} />
            <Q p={frontal(xa, xb, zf - dz, hBot, hTop)} fill="#BFB39C" sw={2} />
          </g>
        );
      })}

      {/* pórtico: columnas, techo del pórtico, arquitrabe, friso (sin texto), dentículos, cornisa */}
      {colsX.map((X) => <Columna key={X} X={X} z={ZP} h={HC} b={B} />)}
      <Q p={pts([P(X1, ZP, HC), P(X2, ZP, HC), P(X2, ZM, HC), P(X1, ZM, HC)])} fill="#A89878" sw={2.5} />
      <Q p={frontal(X1, X2, ZP, HC, HC + 120)} fill="#EFE5D2" sw={3} />
      <Q p={frontal(X1, X2, ZP, HC + 120, HC + 360)} fill="#1E2A44" sw={3} />
      {letrero ? (() => { const [x, y] = P(540, ZP, HC + 190); return <Texto x={x} y={y} t={letrero} s={Math.min(150, 2000 / Math.max(8, letrero.length)) * f(ZP)} c="#E0B43A" />; })()
        : (() => { const [a, b] = [P(-260, ZP, HC + 240), P(1340, ZP, HC + 240)]; return <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#E0B43A" strokeWidth={5} />; })()}
      {Array.from({ length: 26 }).map((_, k) => <Q key={k} p={frontal(X1 + 20 + k * 85, X1 + 60 + k * 85, ZP, HC + 360, HC + 410)} fill="#CFC2A6" sw={1.5} />)}
      <Q p={pts([P(X1 - 50, ZP - 0.04, HC + 410), P(X2 + 50, ZP - 0.04, HC + 410), P(X2 + 50, ZP, HC + 410), P(X1 - 50, ZP, HC + 410)])} fill="#A89878" sw={2} />
      <Q p={frontal(X1 - 50, X2 + 50, ZP - 0.04, HC + 410, HC + 500)} fill="#EFE5D2" sw={3} />
      <polygon points={pts([P(X1 - 50, ZP - 0.04, HC + 500), P(540, ZP - 0.04, HC + 1260), P(X2 + 50, ZP - 0.04, HC + 500)])} fill="#EFE5D2" stroke={K} strokeWidth={SW} strokeLinejoin="round" />
      <polygon points={pts([P(X1 + 150, ZP, HC + 560), P(540, ZP, HC + 1140), P(X2 - 150, ZP, HC + 560)])} fill={CANT2} stroke={K} strokeWidth={3} strokeLinejoin="round" />
      {(() => {
        const [cx, cy] = P(540, ZP, HC + 790), k = f(ZP);
        return (
          <g>
            <circle cx={cx} cy={cy} r={170 * k} fill="#E0B43A" stroke={K} strokeWidth={3.5} />
            <circle cx={cx} cy={cy} r={135 * k} fill="none" stroke={K} strokeWidth={2} />
            <line x1={cx} y1={cy - 100 * k} x2={cx} y2={cy + 95 * k} stroke={K} strokeWidth={Math.max(3, 9 * k)} strokeLinecap="round" />
            <line x1={cx - 100 * k} y1={cy - 62 * k} x2={cx + 100 * k} y2={cy - 62 * k} stroke={K} strokeWidth={Math.max(3, 9 * k)} strokeLinecap="round" />
            {[-1, 1].map((sg) => (
              <g key={sg}>
                <line x1={cx + sg * 100 * k} y1={cy - 62 * k} x2={cx + sg * 100 * k} y2={cy} stroke={K} strokeWidth={Math.max(2, 5 * k)} />
                <path d={`M${cx + sg * 100 * k - 46 * k} ${cy} Q${cx + sg * 100 * k} ${cy + 44 * k} ${cx + sg * 100 * k + 46 * k} ${cy} Z`} fill="#F5F0E6" stroke={K} strokeWidth={2.5} />
              </g>
            ))}
            <ellipse cx={cx} cy={cy + 98 * k} rx={44 * k} ry={12 * k} fill="#7A5A1E" stroke={K} strokeWidth={2.5} />
          </g>
        );
      })()}

      {/* farolas de la plaza y árboles */}
      <Arbol X={-2600} z={3.1} s={0.9} />
      <Arbol X={3900} z={3.1} s={0.9} c="#5DAE55" />
      <Farola X={-1150} z={3.0} modo={modo} /><Farola X={2230} z={3.0} modo={modo} />
      {/* macetones a los lados de la escalinata y gente llegando al juzgado (ambiente) */}
      <Maceton X={-760} z={3.25} /><Maceton X={1840} z={3.25} />
      {([["lex", 120, 3.3, false], ["testigoMujer", 1180, 3.35, true]] as [string, number, number, boolean][]).map(([q, X, z, esp], k) => {
        const [px, py] = P(X, z, 0);
        const pos = enCalle(px, py);
        return <Personaje key={q} quien={q} x={pos.x} y={pos.y + Math.sin(t / (20 + k * 6) + k) * 1.2} escala={pos.escala} pose={k ? "sosteniendo" : "parado"} cara="neutral" espejo={esp} parpadeo={(t + k * 31) % 90 < 4 ? 1 : 0} />;
      })}
    </g>
  );
};

/** Columna con basa, fuste con canales y capitel */
const Columna: React.FC<{ X: number; z: number; h: number; b?: number }> = ({ X, z, h, b = 0 }) => (
  <g>
    <Q p={frontal(X - 75, X + 75, z, b, h)} fill="#F5F0E6" sw={4} />
    <Q p={frontal(X + 25, X + 75, z, b + 120, h - 110)} fill="#E1D7C3" sw={0} />
    {[-38, 0, 38].map((d) => { const [p1, p2] = [P(X + d, z, b + 160), P(X + d, z, h - 150)]; return <line key={d} x1={p1[0]} y1={p1[1]} x2={p2[0]} y2={p2[1]} stroke="#CFC6B2" strokeWidth={2} />; })}
    <Q p={frontal(X - 110, X + 110, z, b, b + 120)} fill="#D9D2C5" sw={3} />
    <Q p={frontal(X - 100, X + 100, z, h - 110, h - 40)} fill="#D9D2C5" sw={2.5} />
    <Q p={frontal(X - 125, X + 125, z, h - 40, h)} fill="#CFC8B8" sw={3} />
  </g>
);

 /** Señal de ALTO: octágono rojo con borde blanco, letras blancas centradas, poste gris con abrazaderas */
const SenalAlto: React.FC<{ X: number; z: number }> = ({ X, z }) => {
  const k = f(z);
  const [cx, cy] = P(X, z, 1700);
  const [pa] = [P(X, z, 0)];
  const R = 260 * k; // radio exterior
  const oct = (r: number) => Array.from({ length: 8 }).map((_, i) => `${cx + r * Math.cos(Math.PI / 8 + (i * Math.PI) / 4)},${cy + r * Math.sin(Math.PI / 8 + (i * Math.PI) / 4)}`).join(" ");
  const tam = R * 0.5;
  return (
    <g>
      <rect x={pa[0] - 14 * k - 2} y={cy} width={28 * k + 4} height={pa[1] - cy} fill="#9AA3AD" stroke={K} strokeWidth={2.5} />
      <polygon points={oct(R)} fill="#FFFFFF" stroke={K} strokeWidth={3.5} strokeLinejoin="round" />
      <polygon points={oct(R * 0.86)} fill="#D32F2F" />
      <text x={cx} y={cy} dy={tam * 0.36} textAnchor="middle" fontFamily="Arial Black, Arial, Helvetica, sans-serif" fontWeight={900} fontSize={tam} fill="#FFFFFF" textLength={R * 1.3} lengthAdjust="spacingAndGlyphs">ALTO</text>
    </g>
  );
};

/** Semáforo de brazo: poste en la esquina y brazo horizontal sobre los carriles con la caja colgando. */
const Semaforo: React.FC<{ X: number; z: number; hasta: number; modo: Modo }> = ({ X, z, hasta, modo }) => {
  const k = f(z);
  const H = 2700;
  const [base, top] = [P(X, z, 0), P(X, z, H)];
  const [fin] = [P(hasta, z, H - 80)];
  const caja = (Xc: number) => {
    const [x, y] = P(Xc, z, H - 140);
    const w = 150 * k, hh = 430 * k;
    const luz = (j: number, c: string, on: boolean) => <circle cx={x} cy={y + hh * (0.2 + j * 0.3)} r={48 * k} fill={on ? c : tono(c, 0.6)} stroke={K} strokeWidth={2} />;
    if (modo === "luces") return <circle key={Xc} cx={x} cy={y + hh * 0.2} r={90 * k} fill="#E53935" opacity={0.35} />;
    return (
      <g key={Xc}>
        <rect x={x - w * 0.9} y={y - 20 * k} width={w * 1.8} height={hh + 40 * k} rx={6 * k} fill="#2B2B2B" stroke={K} strokeWidth={2.5} />
        <rect x={x - w / 2} y={y} width={w} height={hh} rx={8 * k} fill="#3A3F45" stroke={K} strokeWidth={2.5} />
        {luz(0, "#E53935", true)}{luz(1, "#F2C14E", false)}{luz(2, "#43A047", false)}
      </g>
    );
  };
  if (modo === "luces") return <g>{[650, 1080].map(caja)}</g>;
  return (
    <g>
      <rect x={base[0] - 40 * k} y={top[1]} width={80 * k} height={base[1] - top[1]} fill="#5B636C" stroke={K} strokeWidth={3} />
      <rect x={base[0] - 70 * k} y={base[1] - 160 * k} width={140 * k} height={160 * k} fill="#4A5058" stroke={K} strokeWidth={2.5} />
      <line x1={top[0]} y1={top[1] + 20 * k} x2={fin[0]} y2={fin[1]} stroke={K} strokeWidth={Math.max(4, 42 * k)} strokeLinecap="round" />
      <line x1={top[0]} y1={top[1] + 20 * k} x2={fin[0]} y2={fin[1]} stroke="#5B636C" strokeWidth={Math.max(2, 32 * k)} strokeLinecap="round" />
      <line x1={top[0]} y1={top[1] + 260 * k} x2={P(X + 600, z, H)[0]} y2={top[1] + 20 * k} stroke="#5B636C" strokeWidth={Math.max(2, 12 * k)} />
      {[650, 1080].map(caja)}
    </g>
  );
};

const CRUCE_DER: [number, number, number, string][] = [[3.4, 7, 2100, "#C9A0DC"], [7, 40, 2500, "#B4BCC4"]];
const Cruce: React.FC<{ modo: Modo; sinCarro?: boolean; t?: number }> = ({ modo, sinCarro, t = 0 }) => {
  const z1 = 2.4, z2 = 3.4; // calle transversal
  const izq: [number, number, number, string][] = [[0.6, z1, 2300, "#B5533C"], [z2, 6, 2000, "#7FB7A4"], [6, 40, 2200, "#E8D9C0"]];
  const der = CRUCE_DER;
  return (
    <g>
      {modo === "base" && <>
        <Q p={frontal(-700, 2100, 40, 0, 1800)} fill="#9AA9B8" sw={2} />
        <Q p={pts([P(-4000, z1), P(250, z1), P(250, z2), P(-4000, z2)])} fill="#4A4F55" sw={0} />
        <Q p={pts([P(1700, z1), P(6000, z1), P(6000, z2), P(1700, z2)])} fill="#4A4F55" sw={0} />
        <Q p={frontal(-4000, -700, z2, 0, 1900)} fill="#C98F5A" sw={3} />
        {Array.from({ length: 7 }).map((_, i) => <Q key={i} p={enPisoQ(330 + i * 200, 430 + i * 200, 1.75, 2.25)} fill="#F5F0E6" sw={0} />)}
      </>}
      {/* auto que pasa por la calle transversal (ambiente) */}
      {modo === "base" && (() => { const u = ((t / 210) % 1 + 1) % 1; return u < 0.6 ? <CarroLado X={-4200 + u * 16000} z={2.9} color="#E57A5A" /> : null; })()}
      {der.slice().reverse().map(([a, b, h, c], i) => <Edificio key={`d${i}`} X={2100} z1={a} z2={b} h={h} color={c} i={i + 2} modo={modo} tipo="oficina" />)}
      {izq.slice().reverse().map(([a, b, h, c], i) => <Edificio key={`i${i}`} X={-700} z1={a} z2={b} h={h} color={c} i={i} modo={modo} tipo="oficina" />)}
      {modo === "base" && <SenalAlto X={1690} z={3.6} />}
      <Semaforo X={190} z={2.3} hasta={1250} modo={modo} />
      <CarroAtras X={1050} z={1.6} color="#F2C14E" luces={modo === "luces"} />
    </g>
  );
};

/** Qué proyecta sombra en cada lugar (sol y sombra). Sale de los mismos datos con que se dibuja el lugar. */
const sinColor = (a: [number, number, number, string][]) => a.map(([z1, z2, h]) => [z1, z2, h] as [number, number, number]);
const PROYECTORES: Record<Lugar, Proyectores> = {
  colonia: { casasDer: { X: 2100, tramos: sinColor(COLONIA_DER) }, postes: COLONIA_POSTES.map((z) => [230, z, 3300]) },
  coloniaB: { casasDer: { X: 2100, tramos: sinColor(COLONIA_B_DER) }, postes: COLONIA_POSTES.map((z) => [230, z, 3300]) },
  comercial: { casasDer: { X: 2100, tramos: sinColor(COMERCIAL_DER) } },
  parque: { postes: PARQUE_POSTES.map(([X, z]) => [X, z, 2900]), arboles: PARQUE_ARBOLES.map(([X, z]) => [X, z, 1900]) },
  juzgado: { postes: [[-1150, 3.0, 1500], [2230, 3.0, 1500]] },
  cruce: { casasDer: { X: 2100, tramos: sinColor(CRUCE_DER) }, postes: [[190, 2.3, 1250]] },
};

const LUGARES: Record<Lugar, React.FC<{ modo: Modo; t?: number; letrero?: string }>> = { colonia: Colonia, coloniaB: (p) => <Colonia {...p} variante="b" />, comercial: Comercial, parque: Parque, juzgado: Juzgado, cruce: Cruce };

/**
 * Piso mojado (atmósfera nueva, lluvia): el cielo y las fachadas se reflejan en el piso, estirados hacia abajo
 * y borrosos, más fuerte al fondo y casi nada a los pies. Va antes de los objetos, así nada queda tapado.
 * Con un punto de fuga, reflejar todo sobre el horizonte es buena aproximación para lo lejano (donde más se ve).
 */
const SIN_REFLEJO = new Set<Lugar>(["juzgado"]);
const PisoMojado: React.FC<{ lugar: Lugar; clima: Clima; t: number; letrero?: string }> = ({ lugar, clima, t, letrero }) => {
  const L = LUGARES[lugar];
  const piso = lugar === "parque" ? enPisoQ(-700, 900, 0.5, Z_FIN) : enPisoQ(-700, 2100, 0.5, Z_FIN);
  const id = `mojado-${lugar}`;
  // brillo húmedo del piso: el color del cielo se asoma en todo el piso, un poco más al fondo
  const brillo = (
    <>
      <defs>
        <linearGradient id={`${id}-brillo`} x1="0" y1={HORIZONTE_EXT} x2="0" y2={1920} gradientUnits="userSpaceOnUse">
          <stop offset={0} stopColor={FICHAS_CLIMA[clima].niebla.color} stopOpacity={0.35} />
          <stop offset={1} stopColor={FICHAS_CLIMA[clima].niebla.color} stopOpacity={0.08} />
        </linearGradient>
      </defs>
      <polygon points={piso} fill={`url(#${id}-brillo)`} />
    </>
  );
  // el juzgado está a media distancia sobre una plaza: su reflejo sobre el horizonte caería en la calle. Solo brillo.
  if (SIN_REFLEJO.has(lugar)) return <g>{brillo}</g>;
  return (
    <g>
      {brillo}
      <defs>
        <clipPath id={`${id}-piso`}><polygon points={piso} /></clipPath>
        <linearGradient id={`${id}-fade`} x1="0" y1={HORIZONTE_EXT} x2="0" y2={1920} gradientUnits="userSpaceOnUse">
          {/* solo la franja lejana: ahí reflejar sobre el horizonte es correcto; lo cercano se reflejaría en el lugar equivocado */}
          <stop offset={0} stopColor="#fff" stopOpacity={0.55} />
          <stop offset={0.17} stopColor="#fff" stopOpacity={0.25} />
          <stop offset={0.35} stopColor="#fff" stopOpacity={0} />
        </linearGradient>
        <mask id={`${id}-mask`}><rect y={HORIZONTE_EXT} width={1080} height={1920 - HORIZONTE_EXT} fill={`url(#${id}-fade)`} /></mask>
        <filter id={`${id}-blur`} x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="1.5 9" /></filter>
      </defs>
      <g clipPath={`url(#${id}-piso)`} mask={`url(#${id}-mask)`}>
        <g filter={`url(#${id}-blur)`} transform={`translate(0 ${2 * HORIZONTE_EXT}) scale(1 -1)`}>
          <Cielo clima={clima} t={t} />
          <L modo="base" t={t} letrero={letrero} />
        </g>
      </g>
    </g>
  );
};

export const Exterior: React.FC<{ lugar: Lugar; clima: Clima; capa: Capa; t?: number; letrero?: string }> = ({ lugar, clima, capa, t = 0, letrero }) => {
  const L = LUGARES[lugar];
  const noche = clima === "noche";
  const ficha = FICHAS_CLIMA[clima];
  const atm = ATMOSFERA.activa;
  SOMBRA_ACTUAL = atm ? ficha.sombra : null;
  const sol = atm ? ficha.sol : undefined;
  if (capa === "fondo") fijarSol(sol ? { tipo: sol.tipo, largo: sol.largo, opacidad: sol.sombra } : null);
  if (capa === "medio") return null;
  if (capa === "frente") {
    return (
      <g>
        {atm
          ? ficha.tintePersonajes && <rect width={1080} height={1920} fill={ficha.tintePersonajes.color} opacity={ficha.tintePersonajes.opacidad} />
          : noche && <rect width={1080} height={1920} fill="#0B1530" opacity={0.2} />}
        {lugar === "parque" && clima !== "noche" && clima !== "lluvia" && <Hojas t={t} />}
        {lugar === "parque" && noche && <Luciernagas t={t} />}
        {!atm && clima === "atardecer" && <rect width={1080} height={1920} fill="#F28C28" opacity={0.08} />}
        {clima === "lluvia" && <>
          {!atm && <rect width={1080} height={1920} fill="#3A4654" opacity={0.1} />}
          {Array.from({ length: 160 }).map((_, i) => {
            const x = ((i * 137 - t * 6) % 1120 + 1120) % 1120, y = ((i * 251) + t * 38) % 1920;
            return <line key={i} x1={x} y1={y} x2={x - 16} y2={y + 56} stroke="#E3EBF3" strokeWidth={4} strokeLinecap="round" opacity={0.7} />;
          })}
        </>}
        {sol && <LuzSol sol={sol} t={t} id={`luz-${lugar}-${clima}`} />}
      </g>
    );
  }
  return (
    <g>
      <Cielo clima={clima} t={t} />
      {(clima === "dia" || clima === "atardecer") && <Pajaros t={t} />}
      <Suelo lugar={lugar} clima={clima} />
      {atm && clima === "lluvia" && <PisoMojado lugar={lugar} clima={clima} t={t} letrero={letrero} />}
      <L modo="base" t={t} letrero={letrero} />
      {sol && <SombrasSol sol={sol} P={P} proy={PROYECTORES[lugar]} t={t} id={`sol-${lugar}-${clima}`} />}
      <g transform="translate(240 1880) scale(1 0.42)" opacity={0.13}><Texto x={0} y={0} t={MARCA} s={42} c={K} /></g>
      {atm ? (
        <>
          {/* niebla de lejanía: con un punto de fuga, lo lejano se junta alrededor de él; ahí se aclara hacia el horizonte */}
          <defs>
            <radialGradient id={`niebla-${clima}-${lugar}`} gradientUnits="userSpaceOnUse" cx={540} cy={HORIZONTE_EXT - 10} r={620} gradientTransform={`translate(540 ${HORIZONTE_EXT - 10}) scale(1 0.62) translate(-540 ${-(HORIZONTE_EXT - 10)})`}>
              <stop offset={0} stopColor={ficha.niebla.color} stopOpacity={ficha.niebla.fuerza * (NIEBLA_LUGAR[lugar] ?? 1)} />
              <stop offset={0.3} stopColor={ficha.niebla.color} stopOpacity={ficha.niebla.fuerza * 0.65 * (NIEBLA_LUGAR[lugar] ?? 1)} />
              <stop offset={1} stopColor={ficha.niebla.color} stopOpacity={0} />
            </radialGradient>
          </defs>
          <rect width={1080} height={1920} fill={`url(#niebla-${clima}-${lugar})`} />
          {ficha.tinteEscena && <rect width={1080} height={1920} fill={ficha.tinteEscena.color} opacity={ficha.tinteEscena.opacidad} />}
        </>
      ) : (
        <>
          {noche && <rect width={1080} height={1920} fill="#0B1530" opacity={0.45} />}
          {clima === "lluvia" && <rect width={1080} height={1920} fill="#3A4654" opacity={0.25} />}
          {clima === "atardecer" && <rect width={1080} height={1920} fill="#F28C28" opacity={0.12} />}
        </>
      )}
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
