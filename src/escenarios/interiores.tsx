import React from "react";
import { LOGOS } from "../logos";
import { K, SW, P3, Caja, Cuarto3D, LamparaTecho, muro, frente, plano, pts, Balanza, Texto, Reloj, MARCA } from "./base";

/**
 * Capas (en este orden):
 *  fondo  → cuarto, muebles pegados a la pared
 *  (personajes del fondo: juez, profesor, Lex o MP detrás de su escritorio)
 *  medio  → estrado, escritorios, pupitres de atrás
 *  (personajes del medio: partes, testigo, estudiante, visitante)
 *  frente → mesas y sillas cercanas a cámara
 *  (personajes delante de todo, si hace falta)
 */
export type Capa = "fondo" | "medio" | "frente";

const Q: React.FC<{ p: string; fill: string; sw?: number; op?: number }> = ({ p, fill, sw = 4, op }) => (
  <polygon points={p} fill={fill} stroke={K} strokeWidth={sw} strokeLinejoin="round" opacity={op} />
);
const Linea: React.FC<{ a: [number, number]; b: [number, number]; c?: string; w?: number }> = ({ a, b, c = K, w = 3 }) => (
  <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={c} strokeWidth={w} strokeLinecap="round" />
);
/** texto sobre un plano frontal a profundidad z */
const TextoEn: React.FC<{ X: number; z: number; h: number; t: string; s: number; c?: string }> = ({ X, z, h, t, s, c }) => {
  const [x, y] = P3(X, z, h);
  return <Texto x={x} y={y} t={t} s={s / z} c={c} />;
};
/** libros en un entrepaño frontal */
const Entrepano: React.FC<{ X1: number; X2: number; z: number; h: number; alto: number; semilla: number }> = ({ X1, X2, z, h, alto, semilla }) => {
  const cols = ["#B5533C", "#E0B43A", "#3E8ED0", "#43A047", "#7E57C2", "#F5F0E6", "#1E2A44"];
  const out: React.ReactElement[] = [];
  let X = X1 + 15, i = semilla;
  while (X < X2 - 60) {
    const w = 45 + ((i * 7) % 30), a = alto - ((i * 13) % 50);
    out.push(<Q key={i} p={frente(X, X + w, z, h, h + a)} fill={cols[i % cols.length]} sw={2} />);
    X += w + 4; i++;
  }
  return <>{out}</>;
};
const Silla: React.FC<{ X: number; z: number; color?: string; ancho?: number; alto?: number }> = ({ X, z, color = "#5A3A20", ancho = 200, alto = 800 }) => (
  <g>
    <Q p={frente(X - ancho, X + ancho, z, 260, alto)} fill={color} />
    <Q p={plano(X - ancho, X + ancho, z - 0.12, z, 260)} fill={color} />
    {[X - ancho + 20, X + ancho - 20].map((x) => <Linea key={x} a={P3(x, z - 0.1, 0)} b={P3(x, z - 0.1, 260)} w={Math.max(3, 30 / z)} c="#2B2B2B" />)}
  </g>
);
const Monitor: React.FC<{ X: number; z: number; h: number }> = ({ X, z, h }) => (
  <g>
    <Q p={frente(X - 40, X + 40, z, h, h + 120)} fill="#2B2B2B" sw={2} />
    {/* monitor visto por detrás: la pantalla mira a quien está en el escritorio */}
    <Q p={frente(X - 260, X + 260, z, h + 120, h + 440)} fill="#2B2B2B" />
    <Q p={frente(X - 200, X + 200, z - 0.002, h + 170, h + 390)} fill="#3A3F46" sw={2} />
    {[0, 1, 2, 3].map((k) => <Q key={k} p={frente(X - 120, X + 120, z - 0.003, h + 200 + k * 40, h + 212 + k * 40)} fill="#22262B" sw={0} />)}
  </g>
);
const Pila: React.FC<{ X: number; z: number; h: number; n?: number }> = ({ X, z, h, n = 4 }) => (
  <g>{Array.from({ length: n }).map((_, i) => <Caja key={i} X1={X - 160 + (i % 2) * 15} X2={X + 160 + (i % 2) * 15} z1={z} z2={z + 0.12} h1={h + i * 45} h2={h + (i + 1) * 45} frenteC={["#E0B43A", "#F28C28", "#E0B43A", "#C9A227"][i % 4]} tapaC="#F5F0E6" sw={2} />)}</g>
);
const Microfono: React.FC<{ X: number; z: number; h: number; corto?: boolean }> = ({ X, z, h, corto }) => {
  const a = corto ? 110 : 230;
  return (
    <g>
      <Linea a={P3(X, z, h)} b={P3(X + 50, z, h + a)} w={Math.max(3, 18 / z)} c="#2B2B2B" />
      <circle cx={P3(X + 55, z, h + a + 15)[0]} cy={P3(X + 55, z, h + a + 15)[1]} r={26 / z} fill="#2B2B2B" stroke={K} strokeWidth={2} />
    </g>
  );
};
const Placa: React.FC<{ X: number; z: number; h: number; t: string; c: string; ancho?: number }> = ({ X, z, h, t, c, ancho = 300 }) => (
  <g>
    <Q p={frente(X - ancho, X + ancho, z - 0.005, h, h + 110)} fill={c} sw={3} />
    <TextoEn X={X} z={z - 0.005} h={h + 25} t={t} s={80} c="#FFFFFF" />
  </g>
);
const Ventana3D: React.FC<{ lado: number; z1: number; z2: number; h1: number; h2: number; cielo?: string; persianas?: boolean }> = ({ lado, z1, z2, h1, h2, cielo = "#9CC7E8", persianas }) => (
  <g>
    <Q p={muro(lado, z1, z2, h1, h2)} fill={cielo} sw={SW} />
    {persianas
      ? Array.from({ length: 9 }).map((_, i) => { const h = h1 + ((h2 - h1) * (i + 0.5)) / 9; return <Linea key={i} a={P3(lado, z1, h)} b={P3(lado, z2, h)} c="#B9B09A" w={5} />; })
      : <><Linea a={P3(lado, (z1 + z2) / 2, h1)} b={P3(lado, (z1 + z2) / 2, h2)} w={5} /><Linea a={P3(lado, z1, (h1 + h2) / 2)} b={P3(lado, z2, (h1 + h2) / 2)} w={5} /></>}
  </g>
);
const Planta3D: React.FC<{ X: number; z: number; s?: number }> = ({ X, z, s = 1 }) => {
  const [x, y] = P3(X, z, 0);
  const k = s / z;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} strokeWidth={5 / k} stroke={K} strokeLinejoin="round">
      {[-110, -40, 30, 100].map((a, i) => <path key={i} d={`M0 -220 Q${a} -560 ${a * 1.9} -700 Q${a * 0.5} -440 0 -220 Z`} fill={i % 2 ? "#5DAE55" : "#43A047"} />)}
      <path d="M-150 -240 L150 -240 L115 0 L-115 0 Z" fill="#B5533C" />
    </g>
  );
};

/* ===================== SALA DE AUDIENCIAS ===================== */
// juez: enMundo(0, 2.35, 350) · testigo: enMundo(0, 1.75) · MP: enMundo(-640, 1.75) · defensa/acusado: enMundo(640, 1.75) espejo
const ZS = 2.9, HS = 1800;
/** Panel de madera con moldura (marco claro + fondo hundido) en un plano frontal. */
const PanelMadera: React.FC<{ X1: number; X2: number; z: number; h1: number; h2: number; base?: string; claro?: string; oscuro?: string }> = ({ X1, X2, z, h1, h2, base = "#7A4E2A", claro = "#9A6A3C", oscuro = "#5A3A20" }) => {
  const m = Math.min(X2 - X1, h2 - h1) * 0.1;
  return (
    <g>
      <Q p={frente(X1, X2, z, h1, h2)} fill={base} sw={3} />
      <Q p={frente(X1 + m, X2 - m, z - 0.001, h1 + m, h2 - m)} fill={oscuro} sw={2} />
      <Q p={frente(X1 + m * 1.4, X2 - m * 1.4, z - 0.002, h1 + m * 1.4, h2 - m * 1.4)} fill={base} sw={1.5} />
      <Q p={frente(X1 + m, X2 - m, z - 0.0015, h2 - m - 10, h2 - m)} fill={claro} sw={0} />
    </g>
  );
};

/** Laptop vista por detrás (tapa) sobre una mesa: la pantalla mira a quien está sentado. */
const LaptopAtras: React.FC<{ X: number; z: number; h: number; w?: number }> = ({ X, z, h, w = 150 }) => (
  <g>
    <Q p={plano(X - w, X + w, z - 0.03, z + 0.05, h + 2)} fill="#8E969E" sw={2} />
    <Q p={frente(X - w, X + w, z, h + 4, h + w * 1.25)} fill="#B4BAC0" sw={2.5} />
    <Q p={frente(X - w * 0.9, X + w * 0.9, z - 0.001, h + 14, h + w * 1.15)} fill="#C7CDD3" sw={0} />
  </g>
);

export const Sala: React.FC<{ capa: Capa; t?: number }> = ({ capa, t = 0 }) => {
  if (capa === "fondo") {
    const xs = Array.from({ length: 13 }, (_, k) => -1500 + k * 250);
    return (
      <g>
        <Cuarto3D zf={ZS} H={HS} pared="#E3D3B5" lados="#D2BC94" techo="#EDE3CF" piso="#A9784C" lineaPiso="#8E6A45" zocalo="#8E6A45" />
        {/* duela de madera en tablas */}
        {xs.slice(0, -1).map((X, k) => <Q key={`d${k}`} p={plano(X, X + 250, 0.4, ZS)} fill={k % 2 ? "#A9784C" : "#B3825A"} sw={1.5} />)}
        {[0.6, 0.9, 1.3, 1.9, 2.5].map((z, k) => { const [a, b] = [P3(-1500 + (k % 2) * 125, z), P3(1500, z)]; return <line key={`j${z}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#8E6A45" strokeWidth={1.5} opacity={0.6} />; })}
        {/* alfombra roja con cenefa dorada */}
        <Q p={plano(-300, 300, 0.4, ZS - 0.8)} fill="#8E3B3B" sw={3} />
        <Q p={plano(-260, 260, 0.45, ZS - 0.85)} fill="none" sw={0} />
        {[-262, 248].map((X) => <Q key={X} p={plano(X, X + 14, 0.45, ZS - 0.85, 1)} fill="#E0B43A" sw={0} />)}
        {/* plafón con vigas */}
        {/* muro de madera con paneles detrás del estrado */}
        <Q p={frente(-1000, 1000, ZS - 0.01, 300, 1420)} fill="#6B4426" sw={SW} />
        {[-800, -400, 0, 400, 800].flatMap((X) => [[360, 820], [860, 1360]].map(([a, b]) => <PanelMadera key={`${X}${a}`} X1={X - 180} X2={X + 180} z={ZS - 0.012} h1={a} h2={b} />))}
        <Q p={frente(-1000, 1000, ZS - 0.013, 1390, 1420)} fill="#9A6A3C" sw={2} />
        {/* escudo: disco de madera con aro dorado y balanza */}
        {(() => { const [x, y] = P3(0, ZS - 0.014, 1600); return <>
          <circle cx={x} cy={y} r={230 / ZS} fill="#5A3A20" stroke={K} strokeWidth={SW} />
          <circle cx={x} cy={y} r={200 / ZS} fill="#E0B43A" stroke={K} strokeWidth={3} />
          <circle cx={x} cy={y} r={170 / ZS} fill="none" stroke="#B8902A" strokeWidth={3} />
          <Balanza x={x} y={y + 10} s={1.9 / ZS} />
        </>; })()}
        <Reloj x={P3(-1250, ZS, 1550)[0]} y={P3(-1250, ZS, 1550)[1]} r={110 / ZS} />
        {/* cámaras de videograbación en las esquinas (las audiencias se graban) */}
        {[-1380, 1380].map((X, k) => {
          const [x, y] = P3(X, ZS - 0.02, HS - 120);
          return (
            <g key={X}>
              <rect x={x - 8} y={y - 22} width={16} height={22} fill="#2B2B2B" />
              <path d={`M${x - 30} ${y} A30 26 0 0 0 ${x + 30} ${y} Z`} fill="#22262B" stroke={K} strokeWidth={2} />
              <circle cx={x + (k ? -8 : 8)} cy={y + 12} r={6} fill="#3E8ED0" />
              <circle cx={x + (k ? 14 : -14)} cy={y + 6} r={3} fill={Math.floor(t / 15) % 2 ? "#E53935" : "#7A1F1F"} />
            </g>
          );
        })}
        {/* ventanas con cortinas en el muro izquierdo */}
        {[[0.9, 1.4], [1.8, 2.3]].map(([z1, z2], k) => (
          <g key={k}>
            <Ventana3D lado={-1500} z1={z1} z2={z2} h1={700} h2={1600} />
            <Q p={muro(-1500, z1 - 0.08, z1 + 0.07, 640, 1680)} fill="#8E3B3B" sw={3} />
            <Q p={muro(-1500, z2 - 0.07, z2 + 0.08, 640, 1680)} fill="#8E3B3B" sw={3} />
            <Q p={muro(-1500, z1 - 0.1, z2 + 0.1, 1660, 1710)} fill="#5A3A20" sw={2} />
          </g>
        ))}
        {/* pantalla de la sala (muro derecho) y puerta con marco y jaladera */}
        <Q p={muro(1500, 1.1, 1.6, 900, 1300)} fill="#2B2B2B" />
        <Q p={muro(1500, 1.15, 1.55, 940, 1260)} fill="#2F6FB0" sw={2} />
        <Q p={muro(1500, 1.2, 1.5, 1180, 1220)} fill="#FFFFFF" sw={0} op={0.6} />
        <Q p={muro(1500, 2.05, 2.65, 0, 1160)} fill="#5A3A20" />
        <Q p={muro(1500, 2.1, 2.6, 0, 1100)} fill="#7A4E2A" />
        {(() => { const [x, y] = P3(1500, 2.15, 540); return <circle cx={x} cy={y} r={7} fill="#E0B43A" stroke={K} strokeWidth={2} />; })()}
        {[1.1, 1.8, 2.5].map((z) => <g key={z}><LamparaTecho X={-650} z={z} H={HS} larga /><LamparaTecho X={650} z={z} H={HS} larga /></g>)}
        {/* estrado elevado con escalones */}
        <Caja X1={-950} X2={950} z1={2.15} z2={ZS - 0.02} h2={350} frenteC="#8E6A45" tapaC="#A8774A" />
        <Caja X1={-300} X2={300} z1={2.08} z2={2.15} h2={170} frenteC="#7A4E2A" tapaC="#A8774A" sw={2.5} />
        {/* sillón alto del juez (piel vino capitonada) */}
        {(() => {
          const z = 2.6, piel = "#6B2626", sombra = "#4A1A1A";
          const [x0, yb] = P3(-200, z, 420), [x1] = P3(200, z, 420), [, yt] = P3(0, z, 1250);
          const w = x1 - x0, hgt = yb - yt, r = w * 0.3;
          return (
            <g>
              <path d={`M${x0} ${yb} L${x0} ${yt + r} Q${x0} ${yt} ${x0 + r} ${yt} L${x1 - r} ${yt} Q${x1} ${yt} ${x1} ${yt + r} L${x1} ${yb} Z`} fill={piel} stroke={K} strokeWidth={SW} />
              <path d={`M${x0 + w * 0.06} ${yt + hgt * 0.22} Q${(x0 + x1) / 2} ${yt + hgt * 0.27} ${x1 - w * 0.06} ${yt + hgt * 0.22}`} fill="none" stroke={sombra} strokeWidth={3} />
              {Array.from({ length: 3 }).flatMap((_, f) => [0, 1, 2].map((c) => <circle key={`${f}${c}`} cx={x0 + w * (0.25 + c * 0.25) + (f % 2 ? w * 0.12 : 0)} cy={yt + hgt * (0.38 + f * 0.15)} r={3} fill={sombra} />))}
            </g>
          );
        })()}
      </g>
    );
  }
  if (capa === "medio") return (
    <g>
      {/* estrado del juez: frente con paneles, cornisa, placa, micrófono, monitor (por detrás) y expedientes */}
      <Caja X1={-880} X2={880} z1={1.95} z2={2.12} h2={700} frenteC="#7A4E2A" tapaC="#5A3A20" ladoC="#5A3A20">
        {[-640, -320, 320, 640].map((X) => <PanelMadera key={X} X1={X - 130} X2={X + 130} z={1.949} h1={70} h2={600} />)}
        <Q p={frente(-880, 880, 1.948, 0, 40)} fill="#4A2F1C" sw={2} />
        <Placa X={0} z={1.95} h={420} t="JUEZ" c="#1E2A44" ancho={170} />
        <TextoEn X={0} z={1.946} h={150} t={MARCA} s={40} c="#5A3A20" />
      </Caja>
      <Caja X1={-920} X2={920} z1={1.92} z2={2.14} h1={690} h2={710} frenteC="#5A3A20" tapaC="#7A4E2A" sw={3} />
      <Microfono X={-250} z={2.05} h={710} corto />
      {/* monitor chico del juez, visto por detrás */}
      <Q p={frente(430, 470, 2.06, 710, 780)} fill="#2B2B2B" sw={2} />
      <Q p={frente(330, 570, 2.06, 780, 950)} fill="#2B2B2B" sw={3} />
      <Q p={frente(360, 540, 2.059, 800, 930)} fill="#3A3F46" sw={0} />
      <Pila X={-620} z={2.0} h={710} n={3} />
    </g>
  );
  return (
    <g>
      {[[-950, -280, "FISCALÍA", "#B23A3A"], [280, 950, "DEFENSA", "#1E2A44"]].map(([a, b, tx, c]) => {
        const A = a as number, B = b as number;
        return (
          <g key={tx as string}>
            <Caja X1={A} X2={B} z1={1.5} z2={1.66} h2={258} frenteC="#7A4E2A" tapaC="#A86B3C" ladoC="#5A3A20">
              <PanelMadera X1={A + 30} X2={B - 30} z={1.499} h1={30} h2={230} />
            </Caja>
            <Caja X1={A - 20} X2={B + 20} z1={1.48} z2={1.68} h1={258} h2={280} frenteC="#5A3A20" tapaC="#B37A48" sw={3} />
            <Placa X={(A + B) / 2} z={1.5} h={95} t={tx as string} c={c as string} ancho={240} />
            <Q p={plano(A + 110, A + 330, 1.55, 1.63, 281)} fill="#F5F0E6" sw={2} />
            <LaptopAtras X={A < 0 ? B - 200 : A + 200} z={1.6} h={281} w={130} />
            <Microfono X={A < 0 ? A + 90 : B - 150} z={1.6} h={281} corto />
            <Caja X1={A < 0 ? A + 400 : B - 440} X2={A < 0 ? A + 440 : B - 400} z1={1.58} z2={1.62} h1={281} h2={350} frenteC="#CFE6F5" tapaC="#E6F4FB" sw={2} />
          </g>
        );
      })}
      {/* estrado del testigo con barandal y micrófono */}
      <Caja X1={-230} X2={230} z1={1.56} z2={1.68} h2={258} frenteC="#8E6A45" tapaC="#A86B3C" ladoC="#5A3A20">
        <PanelMadera X1={-200} X2={200} z={1.559} h1={30} h2={230} base="#8E6A45" />
      </Caja>
      <Caja X1={-250} X2={250} z1={1.54} z2={1.7} h1={258} h2={280} frenteC="#5A3A20" tapaC="#B37A48" sw={3} />
      <Microfono X={120} z={1.62} h={281} corto />
    </g>
  );
};

/* ===================== DESPACHO ===================== */
// Lex detrás del escritorio: enMundo(0, 1.85) · cliente de visita: enMundo(-650, 1.3) espejo
const ZD = 2.7, HD = 1500;
export const Despacho: React.FC<{ capa: Capa }> = ({ capa }) => {
  if (capa === "fondo") return (
    <g>
      <Cuarto3D W={1400} zf={ZD} H={HD} pared="#E6D8C0" lados="#D6C2A0" techo="#F0E8D8" piso="#9E7B57" lineaPiso="#7E5F40" />
      {/* dos ventanas altas a los lados del muro de madera, con la ciudad detrás */}
      {[-1, 1].map((sg) => {
        const Xa = sg < 0 ? -630 : 420, Xb = sg < 0 ? -420 : 630, z = ZD - 0.01;
        return (
          <g key={sg}>
            <Q p={frente(Xa - 25, Xb + 25, z + 0.0005, 275, 1325)} fill="#F5F0E6" sw={3} />
            <Q p={frente(Xa, Xb, z, 300, 1300)} fill="#9CC7E8" sw={SW} />
            {[[Xa + 10, 560], [Xa + 90, 760], [Xa + 150, 480]].map(([X, a], k) => (
              <Q key={k} p={frente(X, Math.min(Xb - 5, X + 75), z - 0.001, 300, 300 + a)} fill="#6C8BA6" sw={2} />
            ))}
            <Linea a={P3((Xa + Xb) / 2, z - 0.002, 300)} b={P3((Xa + Xb) / 2, z - 0.002, 1300)} w={4} />
            {[633, 966].map((h) => <Linea key={h} a={P3(Xa, z - 0.002, h)} b={P3(Xb, z - 0.002, h)} w={4} />)}
          </g>
        );
      })}
      {/* muro de madera café (piso a techo) con listones y el emblema plateado de PLM al centro */}
      {(() => {
        const z = ZD - 0.011, lado = 500;
        const [cx, cy] = P3(0, z, 1190);
        const t = lado / z;
        return (
          <g>
            <Q p={frente(-400, 400, z + 0.0005, 0, HD)} fill="#4A2F1C" sw={SW} />
            {Array.from({ length: 13 }).map((_, k) => {
              const X = -400 + (k + 1) * (800 / 14);
              return <Linea key={k} a={P3(X, z, 8)} b={P3(X, z, HD - 8)} w={2} c="#33200F" />;
            })}
            <Q p={frente(-400, 400, z - 0.0005, 0, 60)} fill="#2E1C10" sw={2} />
            <circle cx={cx} cy={cy} r={t * 0.52} fill="#FFD98A" opacity={0.12} />
            <image href={LOGOS.plm3d} x={cx - t / 2} y={cy - t / 2} width={t} height={t} />
          </g>
        );
      })()}
      {[-1, 1].map((s) => (
        <g key={s}>
          <Caja X1={s < 0 ? -1400 : 650} X2={s < 0 ? -650 : 1400} z1={2.45} z2={ZD - 0.01} h2={1420} frenteC="#7A4E2A" tapaC="#5A3A20" ladoC="#5A3A20" />
          {[60, 300, 540, 780, 1020].map((h, i) => (
            <g key={h}>
              <Q p={frente(s < 0 ? -1360 : 690, s < 0 ? -690 : 1360, 2.45, h, h + 220)} fill="#5A3A20" sw={2} />
              <Entrepano X1={s < 0 ? -1360 : 690} X2={s < 0 ? -690 : 1360} z={2.449} h={h} alto={200} semilla={i * 3 + (s > 0 ? 7 : 0)} />
            </g>
          ))}
        </g>
      ))}
      <Q p={muro(-1400, 1.25, 1.55, 550, 820)} fill="#F5F0E6" />
      <Q p={muro(-1400, 1.75, 2.0, 560, 800)} fill="#F5F0E6" />
      <Q p={muro(1400, 1.2, 1.8, 450, 850)} fill="#C98F5A" />
      <Q p={muro(1400, 1.27, 1.73, 490, 810)} fill="#8FB27A" sw={2} />
      <Q p={plano(-900, 900, 1.15, 2.3)} fill="#B5533C" sw={SW} />
      <Q p={plano(-780, 780, 1.25, 2.15)} fill="none" sw={5} />
      <Planta3D X={-1150} z={2.3} s={0.9} />
      <LamparaTecho X={0} z={1.2} H={HD} />
      {/* sillón ejecutivo de piel detrás de Lex (tamaño real: respaldo ≈1.4 m): respaldo con cabecera, capitonado en rombos, costados acolchados y brazos */}
      {(() => {
        const z = 2.02, piel = "#6B3322", sombra = "#4A2116", brillo = "#8A4A33";
        const [x0, yb] = P3(-140, z, 200), [x1] = P3(140, z, 200), [, yt] = P3(0, z, 520);
        const w = x1 - x0, hgt = yb - yt, r = w * 0.28;
        const forma = (a: number, b: number, c: number, d: number, rr: number) => `M${a} ${d} L${a} ${c + rr} Q${a} ${c} ${a + rr} ${c} L${b - rr} ${c} Q${b} ${c} ${b} ${c + rr} L${b} ${d} Z`;
        return (
          <g>
            {/* costados acolchados */}
            <path d={forma(x0 - w * 0.08, x1 + w * 0.08, yt + hgt * 0.08, yb, r)} fill={sombra} stroke={K} strokeWidth={SW} strokeLinejoin="round" />
            {/* respaldo */}
            <path d={forma(x0, x1, yt, yb, r)} fill={piel} stroke={K} strokeWidth={3} strokeLinejoin="round" />
            {/* cabecera separada por costura */}
            <path d={`M${x0 + w * 0.04} ${yt + hgt * 0.24} Q${(x0 + x1) / 2} ${yt + hgt * 0.29} ${x1 - w * 0.04} ${yt + hgt * 0.24}`} fill="none" stroke={sombra} strokeWidth={3} />
            <path d={forma(x0 + w * 0.1, x1 - w * 0.1, yt + hgt * 0.05, yt + hgt * 0.2, r * 0.6)} fill={brillo} opacity={0.5} />
            {/* capitonado en rombos con botones */}
            {Array.from({ length: 4 }).flatMap((_, fila) => Array.from({ length: 3 }).map((__, col) => {
              const cx = x0 + w * (0.25 + col * 0.25) + (fila % 2 ? w * 0.125 : 0);
              const cy = yt + hgt * (0.38 + fila * 0.14);
              if (fila % 2 && col === 2) return null;
              const d = w * 0.125;
              return (
                <g key={`${fila}${col}`}>
                  <path d={`M${cx - d} ${cy} L${cx} ${cy - hgt * 0.07} L${cx + d} ${cy} L${cx} ${cy + hgt * 0.07} Z`} fill="none" stroke={sombra} strokeWidth={1.5} opacity={0.8} />
                  <circle cx={cx} cy={cy} r={Math.max(2.5, w * 0.022)} fill={sombra} />
                </g>
              );
            }))}
            {/* costura de orilla */}
            <path d={forma(x0 + w * 0.05, x1 - w * 0.05, yt + w * 0.05, yb - 4, r * 0.8)} fill="none" stroke="#2E140C" strokeWidth={1.6} strokeDasharray="5 4" />
            {/* brazos */}
            {[-1, 1].map((sg) => {
              const xa = sg < 0 ? x0 - w * 0.2 : x1 + w * 0.02;
              return (
                <g key={sg}>
                  <rect x={xa} y={yb - hgt * 0.16} width={w * 0.18} height={hgt * 0.07} rx={w * 0.03} fill={sombra} stroke={K} strokeWidth={2.5} />
                  <rect x={xa + w * 0.06} y={yb - hgt * 0.1} width={w * 0.06} height={hgt * 0.1} fill="#2B2B2B" stroke={K} strokeWidth={2} />
                </g>
              );
            })}
          </g>
        );
      })()}
    </g>
  );
  if (capa === "medio") return (
    <g>
      {/* escritorio ejecutivo: cubierta gruesa con canto, dos pedestales de cajones con jaladeras de latón, panel central con molduras y zócalo */}
      <Caja X1={-700} X2={700} z1={1.5} z2={1.72} h2={255} frenteC="#7A4E2A" tapaC="#5A3A20" ladoC="#5A3A20">
        <Q p={frente(-700, 700, 1.499, 0, 34)} fill="#3B2413" sw={2} />
        {[-1, 1].map((sg) => {
          const Xa = sg < 0 ? -680 : 380, Xb = sg < 0 ? -380 : 680;
          return (
            <g key={sg}>
              <Q p={frente(Xa, Xb, 1.499, 40, 245)} fill="#6E4524" sw={2.5} />
              {[0, 1, 2].map((k) => {
                const h1 = 48 + k * 66, h2 = h1 + 58;
                const [hx, hy] = P3((Xa + Xb) / 2, 1.498, (h1 + h2) / 2);
                return (
                  <g key={k}>
                    <Q p={frente(Xa + 14, Xb - 14, 1.4985, h1, h2)} fill="#84552E" sw={2} />
                    <Q p={frente(Xa + 14, Xb - 14, 1.498, h2 - 8, h2)} fill="#9A6A3C" sw={0} />
                    <rect x={hx - 26} y={hy - 4} width={52} height={8} rx={4} fill="#D4A94A" stroke={K} strokeWidth={2} />
                  </g>
                );
              })}
            </g>
          );
        })}
        <Q p={frente(-370, 370, 1.4995, 40, 245)} fill="#6A4222" sw={2.5} />
        <Q p={frente(-340, 340, 1.499, 62, 222)} fill="#7A4E2A" sw={2} />
        <Q p={frente(-340, 340, 1.4985, 62, 72)} fill="#5A3A20" sw={0} />
        <TextoEn X={0} z={1.498} h={130} t={MARCA} s={40} c="#5A3A20" />
      </Caja>
      {/* cubierta con canto oscuro que sobresale */}
      <Caja X1={-740} X2={740} z1={1.47} z2={1.75} h1={255} h2={290} frenteC="#4A2F1C" tapaC="#6B4426" ladoC="#3B2413" sw={3} />
      <Q p={frente(-740, 740, 1.469, 283, 290)} fill="#9A6A3C" sw={0} />
      {/* carpeta de piel, portaplumas, placa con balanza y papeles */}
      <Q p={plano(-250, 250, 1.52, 1.66, 291)} fill="#2F5D4A" sw={2} />
      <Q p={plano(-235, 235, 1.53, 1.65, 292)} fill="none" sw={1.5} />
      <Caja X1={-120} X2={120} z1={1.48} z2={1.5} h1={290} h2={330} frenteC="#C9A227" tapaC="#E0B43A" sw={2} />
      {(() => { const [x, y] = P3(0, 1.479, 310); return <Balanza x={x} y={y} s={0.16} color="#5A3A20" />; })()}
      <Caja X1={600} X2={650} z1={1.55} z2={1.6} h1={290} h2={370} frenteC="#2B2B2B" tapaC="#444" sw={2} />
      {[608, 625, 640].map((x, k) => <Linea key={x} a={P3(x, 1.575, 370)} b={P3(x + (k - 1) * 8, 1.575, 420)} w={2.5} c={["#E53935", "#1E2A44", "#2B2B2B"][k]} />)}
      <Q p={plano(-470, -290, 1.55, 1.65, 293)} fill="#F5F0E6" sw={2} />
      <Q p={plano(-455, -275, 1.56, 1.66, 296)} fill="#FFFFFF" sw={2} />
      <Caja X1={260} X2={560} z1={1.56} z2={1.66} h1={291} h2={306} frenteC="#2B2B2B" tapaC="#9AA3AD" sw={2} />
      {/* laptop vista por detrás: la pantalla mira hacia Lex; se ve la tapa de aluminio */}
      <Q p={frente(272, 548, 1.6, 306, 486)} fill="#B4BAC0" sw={3} />
      <Q p={frente(286, 534, 1.599, 318, 474)} fill="#C7CDD3" sw={0} />
      <Q p={frente(272, 548, 1.598, 306, 318)} fill="#8E969E" sw={0} />
      {(() => { const [x, y] = P3(410, 1.597, 396); const t = 120 / 1.597; return <image href={LOGOS.canal} x={x - t / 2} y={y - t / 2} width={t} height={t} />; })()}
      {(() => { const [a, b] = [P3(300, 1.597, 460), P3(360, 1.597, 330)]; return <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#FFFFFF" strokeWidth={5} opacity={0.35} />; })()}
      {(() => { const z = 1.6, X = -560; return <g>
        <Q p={plano(X - 70, X + 70, z - 0.03, z + 0.03, 292)} fill="#C9A227" sw={2} />
        <Linea a={P3(X, z, 292)} b={P3(X, z, 520)} w={7 / z * 2} c="#C9A227" />
        <Q p={pts([P3(X - 80, z, 520), P3(X + 80, z, 520), P3(X + 130, z, 400), P3(X - 130, z, 400)])} fill="#2F7D4A" />
      </g>; })()}
    </g>
  );
  return (
    <g>
      <Silla X={-1050} z={1.15} color="#6B2626" ancho={170} alto={620} />
      <Planta3D X={1150} z={1.0} s={1.2} />
    </g>
  );
};

/* ===================== AULA (auditorio universitario) ===================== */
// Lex en la tarima (antes de `medio`): enMundo(150, 1.72, 250)  ·  junto al pizarrón: enMundo(-450, 1.75, 250)  ·  junto a la pantalla: enMundo(600, 1.75, 250)
// Estudiante de pie en la fila de adelante de cámara (después de `medio`, antes de `frente`): enMundo(-420, 1.3, 140)
// Props de animación: t (frame), pantalla (texto de la diapositiva), tiza (0–1: avance de lo escrito en el pizarrón)
const ZA = 1.95, HA = 2400, WA = 1150;
const PELOS = ["#1C1C1C", "#3B2413", "#5A3A22", "#2A1A10", "#B07A45", "#1C1C1C", "#6B4A30"];
const ROPAS = ["#3E8ED0", "#E57A5A", "#43A047", "#7E57C2", "#E0B43A", "#8A8F96", "#1E2A44"];
/** compañeros sentados, vistos de espaldas */
const Compas: React.FC<{ z: number; elev: number; Xs: number[]; t: number; semilla: number }> = ({ z, elev, Xs, t, semilla }) => (
  <g>
    {Xs.map((X, i) => {
      const k = semilla + i;
      const bob = Math.sin(t / (18 + (k % 5) * 3) + k) * 12;
      const giro = Math.sin(t / 40 + k * 2) * 10;
      const [hx, hy] = P3(X + giro, z, elev + 520 + bob);
      const r = 95 / z;
      return (
        <g key={i}>
          <polygon points={pts([P3(X - 190, z, elev + 250), P3(X + 190, z, elev + 250), P3(X + 150, z, elev + 440), P3(X - 150, z, elev + 440)])} fill={ROPAS[k % ROPAS.length]} stroke={K} strokeWidth={3} strokeLinejoin="round" />
          <circle cx={hx} cy={hy} r={r} fill={PELOS[k % PELOS.length]} stroke={K} strokeWidth={3} />
          {k % 3 === 0 && <path d={`M${hx - r} ${hy} Q${hx} ${hy - r * 1.4} ${hx + r} ${hy}`} fill="none" stroke="#0004" strokeWidth={3} />}
        </g>
      );
    })}
  </g>
);
const Fila: React.FC<{ z: number; elev: number; t: number; semilla: number; conGente?: boolean; hueco?: number; X1: number; X2: number; Xs: number[] }> = ({ z, elev, t, semilla, conGente = true, hueco, X1, X2, Xs }) => {
  const gente = Xs.filter((X) => X !== hueco);
  return (
    <g>
      {/* escalón de la grada */}
      {elev > 0 && <polygon points={plano(-WA, WA, z - 0.05, z + 0.25, elev)} fill="#B08A62" stroke={K} strokeWidth={3} />}
      {conGente && <Compas z={z + 0.12} elev={elev} Xs={gente} t={t} semilla={semilla} />}
      {[[-X2, -X1], [X1, X2]].map(([a, b]) => (
        <Caja key={a} X1={a} X2={b} z1={z} z2={z + 0.09} h1={elev} h2={elev + 280} frenteC="#A86B3C" tapaC="#E0B98A" ladoC="#7A4E2A" sw={3} />
      ))}
    </g>
  );
};
export const Aula: React.FC<{ capa: Capa; t?: number; pantalla?: string; tiza?: number }> = ({ capa, t = 0, pantalla = "Derecho Penal I", tiza = 1 }) => {
  if (capa === "fondo") {
    const brillo = 0.18 + Math.sin(t / 7) * 0.03 + (t % 97 < 2 ? 0.08 : 0);
    const ang = (t / 30) * 6;
    const [rx, ry] = P3(850, ZA, 2160);
    return (
      <g>
        <Cuarto3D W={WA} zf={ZA} H={HA} pared="#E8E1CF" lados="#D9CFB8" techo="#F2EEE4" piso="#B08A62" lineaPiso="#8E6A45" />
        {/* duela en tablas */}
        {Array.from({ length: 10 }).map((_, k) => { const X = -WA + k * (2 * WA / 10); return <Q key={`d${k}`} p={plano(X, X + 2 * WA / 10, 0.4, ZA)} fill={k % 2 ? "#B08A62" : "#BA9570"} sw={1.5} />; })}
        {/* lámparas del techo */}
        {[0.9, 1.3].map((z) => <g key={z}><LamparaTecho X={-500} z={z} H={HA} larga /><LamparaTecho X={500} z={z} H={HA} larga /></g>)}
        {/* ventanales en el muro izquierdo con luz que entra al salón */}
        {[[0.75, 1.05], [1.25, 1.6]].map(([z1, z2], k) => (
          <g key={`w${k}`}>
            <Q p={muro(-WA, z1 - 0.03, z2 + 0.03, 860, 2010)} fill="#C7CDD3" sw={SW} />
            <Q p={muro(-WA, z1, z2, 900, 1970)} fill="#BFE0F2" sw={2} />
            <Linea a={P3(-WA, (z1 + z2) / 2, 900)} b={P3(-WA, (z1 + z2) / 2, 1970)} w={4} />
            <Linea a={P3(-WA, z1, 1430)} b={P3(-WA, z2, 1430)} w={4} />
            <polygon points={pts([P3(-WA, z1, 1970), P3(-WA, z2, 1970), P3(-WA + 900, z2 + 0.25, 0), P3(-WA + 700, z1 + 0.2, 0)])} fill="#FFF7D6" opacity={0.13 + Math.sin(t / 40 + k) * 0.02} />
          </g>
        ))}
        {/* muro derecho: tablero de avisos y puerta con letrero de salida */}
        <Q p={muro(WA, 0.75, 1.1, 1000, 1500)} fill="#8A5A33" sw={SW} />
        <Q p={muro(WA, 0.78, 1.07, 1030, 1470)} fill="#C98F5A" sw={2} />
        {[[0.8, 0.9, 1250, "#FFFFFF"], [0.93, 1.04, 1300, "#FFF3B0"], [0.82, 0.95, 1080, "#CFE6F5"]].map(([a, b, h, c], k) => (
          <Q key={`a${k}`} p={muro(WA, a as number, b as number, h as number, (h as number) + 150)} fill={c as string} sw={1.5} />
        ))}
        <Q p={muro(WA, 1.35, 1.7, 0, 1150)} fill="#7A4E2A" sw={SW} />
        <Q p={muro(WA, 1.4, 1.65, 650, 1050)} fill="#CFE6F5" sw={2} />
        <Q p={muro(WA, 1.42, 1.63, 1220, 1340)} fill="#2E8B57" sw={2} />
        {/* pared del frente */}
        <Q p={frente(-WA, WA, ZA - 0.005, 0, 950)} fill="#A8774A" sw={SW} />
        {[-800, -400, 0, 400, 800].map((X) => <Q key={X} p={frente(X - 160, X + 160, ZA - 0.007, 80, 870)} fill="none" sw={3} />)}
        <Q p={frente(-620, 620, ZA - 0.005, 2050, 2260)} fill="#1E2A44" sw={SW} />
        <TextoEn X={0} z={ZA - 0.006} h={2120} t="FACULTAD DE DERECHO" s={90} c="#E0B43A" />
        {(() => { const [x, y] = P3(-850, ZA, 2160); return <><circle cx={x} cy={y} r={120 / ZA} fill="#E0B43A" stroke={K} strokeWidth={4} /><Balanza x={x} y={y + 6} s={1.25 / ZA} /></>; })()}
        <circle cx={rx} cy={ry} r={120 / ZA} fill="#FFFFFF" stroke={K} strokeWidth={SW} />
        <line x1={rx} y1={ry} x2={rx + Math.sin((ang * Math.PI) / 180) * 45} y2={ry - Math.cos((ang * Math.PI) / 180) * 45} stroke={K} strokeWidth={4} strokeLinecap="round" />
        <line x1={rx} y1={ry} x2={rx + 30} y2={ry + 6} stroke={K} strokeWidth={5} strokeLinecap="round" />
        {/* pizarrón */}
        <Q p={frente(-1000, -90, ZA - 0.008, 1000, 1880)} fill="#7A4E2A" sw={SW} />
        <Q p={frente(-960, -130, ZA - 0.009, 1040, 1840)} fill="#2F5D46" sw={3} />
        {[1700, 1560, 1420, 1280].map((h, i) => {
          const avance = Math.max(0, Math.min(1, tiza * 4 - i));
          if (avance <= 0) return null;
          const fin = -900 + (i === 0 ? 700 : 600 - i * 100) * avance;
          return <Linea key={h} a={P3(-900, ZA - 0.01, h)} b={P3(fin, ZA - 0.01, h)} c="#EDEDE4" w={i === 0 ? 7 : 5} />;
        })}
        <Q p={frente(-960, -130, ZA - 0.012, 990, 1020)} fill="#7A4E2A" sw={2} />
        <TextoEn X={-330} z={ZA - 0.011} h={1065} t={MARCA} s={44} c="#8FAE9C" />
        {/* pantalla de proyección */}
        <Linea a={P3(60, ZA - 0.01, 1990)} b={P3(1040, ZA - 0.01, 1990)} w={8} />
        <Q p={frente(90, 1000, ZA - 0.011, 1050, 1970)} fill="#FFFFFF" sw={SW} />
        <Q p={frente(130, 960, ZA - 0.012, 1740, 1930)} fill="#1E2A44" sw={2} />
        <TextoEn X={545} z={ZA - 0.013} h={1805} t={pantalla} s={Math.min(80, 1100 / Math.max(8, pantalla.length))} c="#FFFFFF" />
        <Balanza x={P3(545, ZA, 1400)[0]} y={P3(545, ZA, 1400)[1]} s={1.4 / ZA} color="#1E2A44" />
        {/* tarima y atril */}
        <Caja X1={-WA} X2={WA} z1={1.55} z2={ZA - 0.01} h2={250} frenteC="#7A4E2A" tapaC="#A86B3C" />
        <Caja X1={-520} X2={-220} z1={1.62} z2={1.72} h1={250} h2={820} frenteC="#5A3A20" tapaC="#7A4E2A" ladoC="#3B2413">
          <Q p={frente(-500, -240, 1.615, 560, 660)} fill="#B23A3A" sw={3} />
          {(() => { const [x, y] = P3(-370, 1.6, 610); return <Balanza x={x} y={y} s={0.45} color="#E0B43A" />; })()}
        </Caja>
        {/* proyector y haz */}
        <polygon points={pts([P3(300, 1.25, 2080), P3(90, ZA, 1970), P3(1000, ZA, 1970), P3(1000, ZA, 1050), P3(90, ZA, 1050)])} fill="#FFF7D6" opacity={brillo} />
        <Linea a={P3(300, 1.25, HA)} b={P3(300, 1.25, 2140)} w={5} />
        <Caja X1={180} X2={420} z1={1.2} z2={1.3} h1={2020} h2={2130} frenteC="#3A3F45" ladoC="#2B2B2B" sw={3} />
        {(() => { const [x, y] = P3(300, 1.2, 2075); return <circle cx={x} cy={y} r={22} fill="#FFF7D6" stroke={K} strokeWidth={3} opacity={0.7 + brillo} />; })()}
      </g>
    );
  }
  if (capa === "medio") return <Fila z={1.45} elev={0} t={t} semilla={1} X1={260} X2={1050} Xs={[-850, -560, 560, 850]} />;
  return <Fila z={1.18} elev={140} t={t} semilla={9} X1={230} X2={820} Xs={[700]} />;
};

/* ===================== FISCALÍA ===================== */
// MP detrás del escritorio: enMundo(380, 1.95) · víctima/visitante: enMundo(-480, 1.55) · policía: enMundo(-300, 2.5)
const ZF = 3.0, HF = 1350;
export const Fiscalia: React.FC<{ capa: Capa; t?: number }> = ({ capa, t = 0 }) => {
  if (capa === "fondo") {
    // ── piso de losetas en dos tonos con brillo, zoclo, lambrín, columnas, plafón con rejillas
    const zs = [0.4, 0.55, 0.72, 0.9, 1.1, 1.35, 1.65, 2.0, 2.45, ZF];
    const xs = Array.from({ length: 13 }, (_, k) => -1500 + k * 250);
    const hora = t / 30; // reloj de pared en movimiento
    return (
      <g>
        <Cuarto3D zf={ZF} H={HF} pared="#D3DCE0" lados="#BAC6CB" techo="#E6EAEC" piso="#A7A9AC" lineaPiso="#8C8E91" losas />
        {zs.slice(0, -1).flatMap((z1, a) => xs.slice(0, -1).map((X1, b) => (
          <Q key={`l${a}-${b}`} p={plano(X1, xs[b + 1], z1, zs[a + 1])} fill={(a + b) % 2 ? "#B3B6B9" : "#A4A7AA"} sw={1.5} />
        )))}
        {[[-900, 0.6, 1.3], [300, 0.8, 1.9], [1000, 0.5, 1.1]].map(([X, z1, z2], k) => (
          <Q key={`b${k}`} p={plano(X, X + 160, z1, z2)} fill="#FFFFFF" sw={0} op={0.12} />
        ))}
        {/* plafón: rejillas de aire */}
        {[[-900, 1.6], [900, 1.6], [0, 2.4]].map(([X, z], k) => (
          <g key={`r${k}`}>
            <Q p={plano(X - 140, X + 140, z - 0.08, z + 0.08, HF)} fill="#D9DEE1" sw={2} />
            {[0, 1, 2, 3].map((q) => <Linea key={q} a={P3(X - 120, z - 0.06 + q * 0.04, HF)} b={P3(X + 120, z - 0.06 + q * 0.04, HF)} c="#9AA3AD" w={2} />)}
          </g>
        ))}
        {/* lambrín bajo con moldura y zoclo */}
        <Q p={frente(-1500, 1500, ZF - 0.002, 0, 430)} fill="#B9C4C9" sw={2} />
        <Q p={frente(-1500, 1500, ZF - 0.003, 420, 445)} fill="#E3E8EA" sw={2} />
        <Q p={frente(-1500, 1500, ZF - 0.004, 0, 55)} fill="#6C747D" sw={2} />
        {[-1, 1].map((sg) => <Q key={sg} p={muro(sg * 1500, 0.4, ZF, 0, 55)} fill="#6C747D" sw={2} />)}
        {/* columnas estructurales */}
        {[-1080, 1000].map((X) => (
          <g key={X}>
            <Q p={frente(X - 60, X + 60, ZF - 0.03, 0, HF)} fill="#E1E6E8" sw={SW} />
            <Q p={frente(X - 60, X + 60, ZF - 0.031, 0, 55)} fill="#6C747D" sw={2} />
          </g>
        ))}
        {/* corcho con fotos, notas y chinches */}
        <Q p={frente(-1000, -180, ZF - 0.01, 470, 930)} fill="#8A5A33" sw={SW} />
        <Q p={frente(-980, -200, ZF - 0.011, 490, 910)} fill="#C98F5A" sw={2} />
        {[[-950, 540, -3, "#FFFFFF"], [-740, 560, 2, "#FFF3B0"], [-520, 520, -2, "#FFFFFF"], [-880, 730, 3, "#CFE6F5"], [-640, 740, -1, "#FFFFFF"], [-420, 710, 2, "#FFD7C2"]].map(([X, h, , c], i) => (
          <g key={i}>
            <Q p={frente(X as number, (X as number) + 160, ZF - 0.012, h as number, (h as number) + 170)} fill={c as string} sw={2} />
            {i % 3 === 0 ? <Q p={frente((X as number) + 20, (X as number) + 140, ZF - 0.013, (h as number) + 40, (h as number) + 140)} fill="#9AA3AD" sw={1.5} /> : [0, 1, 2].map((l) => <Linea key={l} a={P3((X as number) + 20, ZF - 0.013, (h as number) + 130 - l * 40)} b={P3((X as number) + 140, ZF - 0.013, (h as number) + 130 - l * 40)} c="#9AA3AD" w={3} />)}
            {(() => { const [x, y] = P3((X as number) + 80, ZF - 0.014, (h as number) + 160); return <circle cx={x} cy={y} r={5} fill={["#E53935", "#3E8ED0", "#43A047"][i % 3]} stroke={K} strokeWidth={1.5} />; })()}
          </g>
        ))}
        <polyline points={pts([P3(-870, ZF - 0.015, 700), P3(-660, ZF - 0.015, 720), P3(-800, ZF - 0.015, 900), P3(-440, ZF - 0.015, 870)])} fill="none" stroke="#E53935" strokeWidth={4} />
        {/* reloj de pared con manecillas que avanzan */}
        {(() => {
          const [x, y] = P3(-590, ZF - 0.01, 1130); const r = 70 / ZF * 1.6;
          const am = hora * 0.6, ah = hora * 0.05 + 1.2;
          return (
            <g>
              <circle cx={x} cy={y} r={r} fill="#FFFFFF" stroke={K} strokeWidth={SW} />
              {Array.from({ length: 12 }).map((_, k) => { const a = (k / 12) * Math.PI * 2; return <line key={k} x1={x + Math.sin(a) * r * 0.78} y1={y - Math.cos(a) * r * 0.78} x2={x + Math.sin(a) * r * 0.9} y2={y - Math.cos(a) * r * 0.9} stroke={K} strokeWidth={2} />; })}
              <line x1={x} y1={y} x2={x + Math.sin(ah) * r * 0.45} y2={y - Math.cos(ah) * r * 0.45} stroke={K} strokeWidth={4} strokeLinecap="round" />
              <line x1={x} y1={y} x2={x + Math.sin(am) * r * 0.72} y2={y - Math.cos(am) * r * 0.72} stroke={K} strokeWidth={3} strokeLinecap="round" />
              <line x1={x} y1={y} x2={x + Math.sin(t * 0.21) * r * 0.8} y2={y - Math.cos(t * 0.21) * r * 0.8} stroke="#E53935" strokeWidth={1.5} />
              <circle cx={x} cy={y} r={3} fill={K} />
            </g>
          );
        })()}
        {/* letrero institucional centrado: balanza arriba y FISCALÍA abajo */}
        <Q p={frente(-330, 350, ZF - 0.009, 980, 1290)} fill="#0F1626" sw={0} />
        <Q p={frente(-345, 335, ZF - 0.01, 995, 1305)} fill="#1E2A44" sw={SW} />
        {(() => { const [a, b] = [P3(-322, ZF - 0.0113, 1017), P3(312, ZF - 0.0113, 1283)]; return <rect x={a[0]} y={b[1]} width={b[0] - a[0]} height={a[1] - b[1]} fill="none" stroke="#E0B43A" strokeWidth={3} />; })()}
        {(() => { const [x, y] = P3(-5, ZF - 0.0114, 1222); return <Balanza x={x} y={y} s={0.28} color="#E0B43A" />; })()}
        <TextoEn X={-5} z={ZF - 0.011} h={1040} t="FISCALÍA" s={84} c="#E0B43A" />
        {/* ventana de aluminio con persianas y cordón */}
        <Q p={frente(80, 920, ZF - 0.009, 450, 950)} fill="#C7CDD3" sw={SW} />
        <Q p={frente(100, 900, ZF - 0.01, 470, 930)} fill="#BFE0F2" sw={2} />
        {Array.from({ length: 13 }).map((_, i) => (
          <g key={i}>
            <Q p={frente(104, 896, ZF - 0.011, 478 + i * 33, 503 + i * 33)} fill={i % 2 ? "#F2E9D0" : "#EBE1C6"} sw={1.5} />
          </g>
        ))}
        <Q p={frente(100, 900, ZF - 0.012, 905, 930)} fill="#D9D2C5" sw={2} />
        {[300, 700].map((X) => <Linea key={X} a={P3(X, ZF - 0.013, 478)} b={P3(X, ZF - 0.013, 905)} c="#B9B09A" w={2} />)}
        <Linea a={P3(860, ZF - 0.014, 905)} b={P3(860, ZF - 0.014, 620)} c="#9A948A" w={2} />
        {/* archiveros y garrafón de agua (las burbujas suben) */}
        {[[1050, 1490], [-1490, -1100]].map(([a, b], k) => (
          <g key={k}>
            <Caja X1={a} X2={b} z1={k ? 2.2 : 2.55} z2={(k ? 2.2 : 2.55) + 0.4} h2={850} frenteC="#9AA3AD" tapaC="#B4BCC4" ladoC="#8A929B" />
            {[60, 330, 600].map((h) => <g key={h}>
              <Q p={frente(a + 30, b - 30, k ? 2.2 : 2.55, h, h + 230)} fill="#B4BCC4" sw={2} />
              <Q p={frente((a + b) / 2 - 70, (a + b) / 2 + 70, k ? 2.199 : 2.549, h + 150, h + 180)} fill="#6C747D" sw={2} />
              <Q p={frente((a + b) / 2 - 40, (a + b) / 2 + 40, k ? 2.199 : 2.549, h + 60, h + 110)} fill="#F5F0E6" sw={1.5} />
            </g>)}
          </g>
        ))}
        <Pila X={1270} z={2.6} h={850} n={4} />
        {(() => {
          const X = -1300, z = 1.9;
          return (
            <g>
              <Caja X1={X - 120} X2={X + 120} z1={z} z2={z + 0.2} h2={620} frenteC="#F4F4F2" tapaC="#E3E8EA" ladoC="#D9DEE1" sw={3} />
              <Q p={frente(X - 60, X + 60, z - 0.001, 430, 500)} fill="#3E8ED0" sw={2} />
              <Caja X1={X - 95} X2={X + 95} z1={z + 0.03} z2={z + 0.17} h1={620} h2={980} frenteC="#8EC8EA" tapaC="#B5DDF2" ladoC="#7AB8DC" sw={3} />
              {[0, 1, 2].map((k) => {
                const u = ((t / 45 + k / 3) % 1 + 1) % 1;
                const [x, y] = P3(X - 30 + k * 30, z + 0.029, 650 + u * 300);
                return <circle key={k} cx={x} cy={y} r={4} fill="#FFFFFF" opacity={0.8 * (1 - u)} />;
              })}
            </g>
          );
        })()}
        {/* puerta lateral con vidrio y jaladera */}
        <Q p={muro(1500, 1.3, 1.9, 0, 900)} fill="#7C848C" />
        <Q p={muro(1500, 1.4, 1.8, 480, 780)} fill="#CFE6F5" sw={2} />
        {(() => { const [x, y] = P3(1500, 1.82, 430); return <rect x={x - 6} y={y - 18} width={12} height={36} rx={4} fill="#DDE1E5" stroke={K} strokeWidth={2} />; })()}
        {[1.3, 2.2].map((z) => <g key={z}><LamparaTecho X={-500} z={z} H={HF} larga /><LamparaTecho X={600} z={z} H={HF} larga /></g>)}
        {/* silla del MP: respaldo de tela con soporte lumbar y cabecera, a su tamaño */}
        {(() => {
          const z = 2.12;
          const [x0, yb] = P3(330, z, 330), [x1] = P3(510, z, 330), [, yt] = P3(420, z, 610);
          const w = x1 - x0, hgt = yb - yt;
          return (
            <g>
              <rect x={x0} y={yt} width={w} height={hgt} rx={w * 0.3} fill="#2E3338" stroke={K} strokeWidth={SW} />
              <rect x={x0 + w * 0.12} y={yt + hgt * 0.1} width={w * 0.76} height={hgt * 0.8} rx={w * 0.22} fill="#3A4048" />
              <path d={`M${x0 + w * 0.15} ${yt + hgt * 0.62} Q${(x0 + x1) / 2} ${yt + hgt * 0.7} ${x1 - w * 0.15} ${yt + hgt * 0.62}`} fill="none" stroke="#22262B" strokeWidth={3} />
            </g>
          );
        })()}
      </g>
    );
  }
  if (capa === "medio") return (
    <g>
      {/* escritorio metálico: cubierta con canto, pedestal de cajones a la izquierda y panel frontal */}
      <Caja X1={-50} X2={950} z1={1.62} z2={1.85} h2={258} frenteC="#8A929B" tapaC="#B4BCC4" ladoC="#6C747D">
        <Q p={frente(-50, 950, 1.619, 0, 30)} fill="#5E666F" sw={2} />
        <Q p={frente(-30, 260, 1.6195, 40, 245)} fill="#7C848C" sw={2.5} />
        {[0, 1, 2].map((k) => {
          const h1 = 48 + k * 66, h2 = h1 + 58;
          const [hx, hy] = P3(115, 1.6185, (h1 + h2) / 2);
          return (
            <g key={k}>
              <Q p={frente(-16, 246, 1.619, h1, h2)} fill="#9AA3AD" sw={2} />
              <rect x={hx - 24} y={hy - 4} width={48} height={8} rx={4} fill="#DDE1E5" stroke={K} strokeWidth={2} />
            </g>
          );
        })}
        <Q p={frente(280, 930, 1.6195, 40, 245)} fill="#828A93" sw={2.5} />
        <TextoEn X={605} z={1.619} h={130} t={MARCA} s={38} c="#6C747D" />
      </Caja>
      <Caja X1={-80} X2={980} z1={1.6} z2={1.87} h1={258} h2={285} frenteC="#5E666F" tapaC="#C7CDD3" ladoC="#4A5058" sw={3} />
      <Monitor X={820} z={1.76} h={285} />
      {/* expedientes manila con pestañas, teléfono y taza */}
      {[0, 1, 2, 3].map((k) => (
        <g key={k}>
          <Caja X1={40 + (k % 2) * 14} X2={330 + (k % 2) * 14} z1={1.66} z2={1.78} h1={286 + k * 26} h2={308 + k * 26} frenteC={["#E8C77A", "#D9B25C", "#E8C77A", "#CFA24E"][k]} tapaC="#F2D99A" sw={2} />
          <Q p={frente(250 + (k % 2) * 14, 320 + (k % 2) * 14, 1.659, 300 + k * 26, 318 + k * 26)} fill={["#E53935", "#3E8ED0", "#43A047", "#F28C28"][k]} sw={1.5} />
        </g>
      ))}
      <Q p={plano(400, 580, 1.66, 1.76, 287)} fill="#F5F0E6" sw={2} />
      <Q p={plano(420, 600, 1.67, 1.77, 290)} fill="#FFFFFF" sw={2} />
      <Caja X1={620} X2={720} z1={1.64} z2={1.72} h1={286} h2={316} frenteC="#2B2B2B" tapaC="#3A3F46" sw={2} />
      <Caja X1={630} X2={710} z1={1.645} z2={1.67} h1={316} h2={336} frenteC="#22262B" tapaC="#3A3F46" sw={2} />
      <Caja X1={-20} X2={20} z1={1.66} z2={1.7} h1={286} h2={340} frenteC="#F4F4F2" tapaC="#E3E8EA" sw={2} />
    </g>
  );
  return (
    <g>
      {/* silla de visitas: asiento acolchado, respaldo y patas de metal */}
      {(() => {
        const X = -1150, z = 1.2;
        return (
          <g>
            <Q p={frente(X - 170, X + 170, z, 260, 640)} fill="#2E3338" sw={SW} />
            <Q p={frente(X - 140, X + 140, z - 0.001, 300, 610)} fill="#3A4048" sw={2} />
            <Q p={plano(X - 170, X + 170, z - 0.14, z, 260)} fill="#3A4048" sw={3} />
            {[X - 150, X + 150].map((x) => <Linea key={x} a={P3(x, z - 0.12, 0)} b={P3(x, z - 0.12, 255)} w={Math.max(3, 18 / z)} c="#9AA3AD" />)}
          </g>
        );
      })()}
      <Planta3D X={1200} z={1.15} s={1.1} />
    </g>
  );
};

/* ===================== NEUTRO ===================== */
export const Neutro: React.FC<{ capa: Capa }> = ({ capa }) =>
  capa === "fondo" ? (
    <g>
      <rect width={1080} height={1920} fill="#F7EFE3" />
      <rect x={0} y={1380} width={1080} height={540} fill="#EFE3D0" />
      <Texto x={540} y={1560} t={MARCA} s={30} c="#E2D3BA" />
    </g>
  ) : null;
