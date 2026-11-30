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
/** mezcla un color #RRGGBB con negro (k>0) o con blanco (k<0) */
const tono = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(k >= 0 ? v * (1 - k) : v + (255 - v) * -k));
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
      <Q p={enMuro(X, z1, z2, 0, h)} fill={color} sw={SW} />
      {/* zoclo */}
      <Q p={enMuro(X, z1, z2, 0, 150)} fill={tono(color, 0.22)} sw={2.5} />
      {/* cintas entre pisos */}
      {Array.from({ length: pisos - 1 }).map((_, p) => <Q key={p} p={enMuro(X, z1, z2, (p + 1) * 1050 - 40, (p + 1) * 1050 + 40)} fill="#D9D2C5" sw={2.5} />)}
      {/* cornisa */}
      <Q p={enMuro(X, z1, z2, h - 60, h + 40)} fill="#D9D2C5" sw={3} />
      <Q p={enMuro(X, z1, z2, h - 140, h - 60)} fill={tono(color, 0.12)} sw={2} />
      {tipo === "oficina" && <Q p={enMuro(X, z1, z2, h + 40, h + 190)} fill={tono(color, 0.1)} sw={3} />}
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
              const [x, y] = P(-580, zs, 1150);
              const ancho = 230 * f(zs);
              const t = Math.min(130 * f(zs), ancho / (0.62 * nombre.length));
              return <>
                <Q p={frontal(-695, -465, zs, 1040, 1280)} fill={col} sw={3} />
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

/** ventana de frente con arco, marco, travesaños y vidrio */
const VentanaArco: React.FC<{ X1: number; X2: number; z: number; h1: number; h2: number; vidrio: string }> = ({ X1, X2, z, h1, h2, vidrio }) => {
  const m = 26; // marco (unidades)
  const trazo = (x1: number, x2: number, a: number, b: number) => {
    const [p1, p2] = [P(x1, z, a), P(x2, z, a)];
    const r = (p2[0] - p1[0]) / 2;
    const [t1, t2] = [P(x1, z, b - (x2 - x1) / 2), P(x2, z, b - (x2 - x1) / 2)];
    return `M${p1[0]} ${p1[1]} L${t1[0]} ${t1[1]} A${r} ${r} 0 0 1 ${t2[0]} ${t2[1]} L${p2[0]} ${p2[1]} Z`;
  };
  const [c1, c2] = [P((X1 + X2) / 2, z, h1), P((X1 + X2) / 2, z, h2)];
  const hm = h1 + (h2 - h1) * 0.45;
  const [l1, l2] = [P(X1, z, hm), P(X2, z, hm)];
  return (
    <g>
      <path d={trazo(X1 - m, X2 + m, h1 - m, h2 + m)} fill="#F5F0E6" stroke={K} strokeWidth={3} />
      <path d={trazo(X1, X2, h1, h2)} fill={vidrio} stroke={K} strokeWidth={2.5} />
      <line x1={c1[0]} y1={c1[1]} x2={c2[0]} y2={c2[1]} stroke={K} strokeWidth={2.5} />
      <line x1={l1[0]} y1={l1[1]} x2={l2[0]} y2={l2[1]} stroke={K} strokeWidth={2.5} />
      <Q p={frontal(X1 - m * 2, X2 + m * 2, z, h1 - m * 2.6, h1 - m)} fill="#B9B09A" sw={2.5} />
    </g>
  );
};

/** Columna con base, capitel y canales */
const Columna: React.FC<{ X: number; z: number; h: number }> = ({ X, z, h }) => (
  <g>
    <Q p={frontal(X - 70, X + 70, z, 0, h)} fill="#F5F0E6" sw={4} />
    <Q p={frontal(X + 20, X + 70, z, 120, h - 110)} fill="#E3DACA" sw={0} />
    {[-35, 0, 35].map((d) => { const [a, b] = [P(X + d, z, 160), P(X + d, z, h - 150)]; return <line key={d} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#CFC6B2" strokeWidth={2.5} />; })}
    <Q p={frontal(X - 105, X + 105, z, 0, 120)} fill="#D9D2C5" sw={3} />
    <Q p={frontal(X - 105, X + 105, z, h - 110, h)} fill="#D9D2C5" sw={3} />
    <Q p={frontal(X - 120, X + 120, z, h - 45, h)} fill="#CFC8B8" sw={3} />
  </g>
);

/** letrero: nombre de la institución. Vacío por defecto: solo se pone si el usuario lo confirma. */
const Juzgado: React.FC<{ modo: Modo; letrero?: string }> = ({ modo, letrero }) => {
  const z = 3.4; // fachada frontal del juzgado
  const ZC = z - 0.14; // columnas y escalera al frente
  const HC = 2300;
  const huecos: [number, number][] = [[-310, -150], [-10, 150], [930, 1090], [1230, 1390]];
  const alasIzq = [-1560, -1330, -1100, -870]; // ventanas de las alas
  const alasDer = [1820, 2070, 2320, 2570];
  const faroles = [-90, 1170];
  if (modo === "luces") return (
    <g>
      {alasIzq.flatMap((X, k) => [0, 1].map((r) => (lit(k + r * 2) ? <Q key={`i${k}${r}`} p={frontal(X, X + 120, z + 0.2, 300 + r * 880, 950 + r * 880)} fill={LUZ} sw={0} /> : null)))}
      {alasDer.flatMap((X, k) => [0, 1].map((r) => (lit(k + r + 1) ? <Q key={`d${k}${r}`} p={frontal(X, X + 120, z + 0.2, 300 + r * 880, 950 + r * 880)} fill={LUZ} sw={0} /> : null)))}
      {huecos.map(([a, b], k) => (lit(k + 2) ? <Q key={k} p={frontal(a, b, z, 520, 1860)} fill={LUZ} sw={0} op={0.9} /> : null))}
      <Q p={frontal(380, 700, z, 0, 1000)} fill={LUZ} sw={0} op={0.7} />
      {faroles.map((X) => { const [x, y] = P(X, ZC, 1180); return <g key={X}><circle cx={x} cy={y} r={70 * f(ZC)} fill={LUZ} opacity={0.18} /><circle cx={x} cy={y} r={22 * f(ZC)} fill={LUZ} /></g>; })}
      {[1.8, 1.8].map((zz, i) => <Poste key={i} X={i ? 1500 : -500} z={zz} h={2200} modo={modo} />)}
    </g>
  );
  return (
    <g>
      {/* alas laterales con ventanas, pilastras y cornisa */}
      {[[-1700, -600, 2200, alasIzq], [1700, 2800, 2400, alasDer]].map(([a, b, h, vs], n) => (
        <g key={n}>
          <Q p={frontal(a as number, b as number, z + 0.2, 0, h as number)} fill="#B4BCC4" sw={4} />
          <Q p={frontal(a as number, b as number, z + 0.2, 0, 140)} fill="#9AA3AD" sw={3} />
          <Q p={frontal(a as number, b as number, z + 0.2, (h as number) - 110, (h as number) + 40)} fill="#D9D2C5" sw={3} />
          <Q p={frontal(a as number, b as number, z + 0.2, 1000, 1070)} fill="#D9D2C5" sw={3} />
          {(vs as number[]).flatMap((X, k) => [0, 1].map((r) => (
            <g key={`${k}${r}`}>
              <Q p={frontal(X - 22, X + 142, z + 0.2, 275 + r * 880, 975 + r * 880)} fill="#F5F0E6" sw={3} />
              <Q p={frontal(X, X + 120, z + 0.2, 300 + r * 880, 950 + r * 880)} fill="#6C8BA6" sw={2.5} />
              {(() => { const [a1, a2] = [P(X + 60, z + 0.2, 300 + r * 880), P(X + 60, z + 0.2, 950 + r * 880)]; return <line x1={a1[0]} y1={a1[1]} x2={a2[0]} y2={a2[1]} stroke={K} strokeWidth={2.5} />; })()}
              <Q p={frontal(X - 40, X + 160, z + 0.2, 235 + r * 880, 275 + r * 880)} fill="#B9B09A" sw={2.5} />
            </g>
          )))}
        </g>
      ))}
      {/* cuerpo central */}
      <Q p={frontal(-500, 1580, z, 0, 2700)} fill="#E8D9C0" sw={SW} />
      <Q p={frontal(-500, 1580, z, 0, 150)} fill="#D2C4A8" sw={3} />
      {huecos.map(([a, b], k) => <VentanaArco key={k} X1={a} X2={b} z={z} h1={520} h2={1950} vidrio="#6C8BA6" />)}
      {/* entablamento: arquitrabe, friso (franja sin texto) y cornisa con dentículos */}
      <Q p={frontal(-560, 1640, z, 2300, 2400)} fill="#D9D2C5" sw={3} />
      <Q p={frontal(-560, 1640, z, 2400, 2640)} fill="#1E2A44" sw={4} />
      {letrero ? (() => { const [x, y] = P(540, z, 2470); return <Texto x={x} y={y} t={letrero} s={Math.min(150, 2000 / Math.max(8, letrero.length)) * f(z)} c="#E0B43A" />; })()
        : (() => { const [a, b] = [P(-200, z, 2520), P(1280, z, 2520)]; return <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#E0B43A" strokeWidth={6} />; })()}
      <Q p={frontal(-600, 1680, z, 2640, 2740)} fill="#D9D2C5" sw={3} />
      {Array.from({ length: 28 }).map((_, k) => <Q key={k} p={frontal(-560 + k * 80, -520 + k * 80, z, 2590, 2640)} fill="#C9BFA9" sw={1.5} />)}
      {/* frontón con tímpano y balanza */}
      <polygon points={pts([P(-640, z, 2740), P(540, z, 3560), P(1720, z, 2740)])} fill="#E8D9C0" stroke={K} strokeWidth={SW} strokeLinejoin="round" />
      <polygon points={pts([P(-420, z, 2800), P(540, z, 3440), P(1500, z, 2800)])} fill="#D9CBAF" stroke={K} strokeWidth={3} strokeLinejoin="round" />
      {(() => {
        const [cx, cy] = P(540, z, 3050), k = f(z);
        return (
          <g>
            <circle cx={cx} cy={cy} r={190 * k} fill="#E0B43A" stroke={K} strokeWidth={4} />
            <circle cx={cx} cy={cy} r={150 * k} fill="none" stroke={K} strokeWidth={2.5} />
            {/* balanza: poste, travesaño y dos platos */}
            <line x1={cx} y1={cy - 110 * k} x2={cx} y2={cy + 110 * k} stroke={K} strokeWidth={Math.max(3, 9 * k)} strokeLinecap="round" />
            <line x1={cx - 110 * k} y1={cy - 70 * k} x2={cx + 110 * k} y2={cy - 70 * k} stroke={K} strokeWidth={Math.max(3, 9 * k)} strokeLinecap="round" />
            {[-1, 1].map((s) => (
              <g key={s}>
                <line x1={cx + s * 110 * k} y1={cy - 70 * k} x2={cx + s * 110 * k} y2={cy - 5 * k} stroke={K} strokeWidth={Math.max(2, 5 * k)} />
                <path d={`M${cx + s * 110 * k - 52 * k} ${cy - 5 * k} Q${cx + s * 110 * k} ${cy + 50 * k} ${cx + s * 110 * k + 52 * k} ${cy - 5 * k} Z`} fill="#F5F0E6" stroke={K} strokeWidth={3} />
              </g>
            ))}
            <ellipse cx={cx} cy={cy + 112 * k} rx={50 * k} ry={14 * k} fill="#7A5A1E" stroke={K} strokeWidth={3} />
          </g>
        );
      })()}
      {/* puerta doble con dintel, paneles y manijas */}
      <Q p={frontal(330, 750, z, 0, 1120)} fill="#F5F0E6" sw={4} />
      <Q p={frontal(380, 700, z, 0, 1000)} fill="#5A3A20" sw={4} />
      {(() => { const [a, b] = [P(540, z, 0), P(540, z, 1000)]; return <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={K} strokeWidth={4} />; })()}
      {[[395, 530], [550, 685]].map(([a, b], k) => <g key={k}><Q p={frontal(a, b, z, 90, 520)} fill="#6B4A2C" sw={2.5} /><Q p={frontal(a, b, z, 570, 930)} fill="#6B4A2C" sw={2.5} /></g>)}
      {[505, 575].map((X) => { const [x, y] = P(X, z, 480); return <circle key={X} cx={x} cy={y} r={Math.max(2, 20 * f(z))} fill="#E0B43A" stroke={K} strokeWidth={2} />; })}
      <Q p={frontal(330, 750, z, 1000, 1120)} fill="#B9B09A" sw={3} />
      {/* columnas al frente */}
      {[-380, -80, 220, 860, 1160, 1460].map((X) => <Columna key={X} X={X} z={ZC} h={HC} />)}
      {/* faroles junto a la puerta */}
      {faroles.map((X) => { const [a, b] = [P(X, ZC, 1000), P(X, ZC, 1230)]; const w = 44 * f(ZC); return <g key={X}><line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#2B2B2B" strokeWidth={Math.max(2, 10 * f(ZC))} /><rect x={b[0] - w / 2} y={b[1] - w * 1.4} width={w} height={w * 1.4} fill="#F2E3B3" stroke={K} strokeWidth={2.5} /></g>; })}
      {/* escalinata: 6 escalones con barandales laterales */}
      {Array.from({ length: 6 }).map((_, i) => <Q key={i} p={pts([P(-640 - i * 50, z - i * 0.09, 0), P(1720 + i * 50, z - i * 0.09, 0), P(1720 + i * 50, z - (i + 1) * 0.09, 0), P(-640 - i * 50, z - (i + 1) * 0.09, 0)])} fill={i % 2 ? "#D9D2C5" : "#C9C3B8"} sw={3} />)}
      {[-1, 1].map((s) => <Q key={s} p={frontal(s < 0 ? -700 : 1600, s < 0 ? -640 : 1760, z - 0.3, 0, 260)} fill="#D9D2C5" sw={3} />)}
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
