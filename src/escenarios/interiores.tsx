import React from "react";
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
    <Q p={frente(X - 260, X + 260, z, h + 120, h + 440)} fill="#2B2B2B" />
    <Q p={frente(X - 230, X + 230, z, h + 145, h + 415)} fill="#3E8ED0" sw={2} />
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
export const Sala: React.FC<{ capa: Capa }> = ({ capa }) => {
  if (capa === "fondo") return (
    <g>
      <Cuarto3D zf={ZS} H={HS} pared="#D9C7A8" lados="#C9B08A" techo="#E6D9BF" piso="#B08A62" lineaPiso="#8E6A45" zocalo="#A8774A" />
      <Q p={frente(-950, 950, ZS - 0.01, 350, 1350)} fill="#7A4E2A" sw={SW} />
      {[-700, -350, 0, 350, 700].map((X) => <Q key={X} p={frente(X - 140, X + 140, ZS - 0.012, 420, 1280)} fill="none" sw={3} />)}
      {(() => { const [x, y] = P3(0, ZS, 1560); return <><circle cx={x} cy={y} r={190 / ZS} fill="#E0B43A" stroke={K} strokeWidth={SW} /><Balanza x={x} y={y + 10} s={1.9 / ZS} /></>; })()}
      <Reloj x={P3(-1150, ZS, 1500)[0]} y={P3(-1150, ZS, 1500)[1]} r={110 / ZS} />
      <Ventana3D lado={-1500} z1={0.9} z2={1.4} h1={700} h2={1600} />
      <Ventana3D lado={-1500} z1={1.8} z2={2.3} h1={700} h2={1600} />
      <Q p={muro(1500, 1.1, 1.6, 900, 1300)} fill="#2B2B2B" />
      <Q p={muro(1500, 1.15, 1.55, 940, 1260)} fill="#3E8ED0" sw={2} />
      <Q p={muro(1500, 2.1, 2.6, 0, 1100)} fill="#7A4E2A" />
      <Q p={plano(-300, 300, 0.4, ZS - 0.8)} fill="#8E3B3B" sw={3} />
      {[1.1, 1.8, 2.5].map((z) => <g key={z}><LamparaTecho X={-650} z={z} H={HS} larga /><LamparaTecho X={650} z={z} H={HS} larga /></g>)}
      <Caja X1={-950} X2={950} z1={2.15} z2={ZS - 0.02} h2={350} frenteC="#8E6A45" tapaC="#A8774A" />
      <Q p={frente(-190, 190, 2.6, 350, 1200)} fill="#6B2626" />
    </g>
  );
  if (capa === "medio") return (
    <g>
      <Caja X1={-880} X2={880} z1={1.95} z2={2.12} h2={700} frenteC="#7A4E2A" tapaC="#5A3A20" ladoC="#5A3A20">
        <Q p={frente(-820, 820, 1.948, 60, 640)} fill="none" sw={3} />
        <Placa X={0} z={1.95} h={420} t="JUEZ" c="#E0B43A" ancho={200} />
        <TextoEn X={-520} z={1.946} h={600} t={MARCA} s={46} c="#6A4426" />
      </Caja>
      <Microfono X={-650} z={2.05} h={700} corto />
      <Pila X={420} z={2.0} h={700} n={3} />
    </g>
  );
  return (
    <g>
      {[[-950, -280, "FISCALÍA", "#B23A3A"], [280, 950, "DEFENSA", "#1E2A44"]].map(([a, b, t, c]) => (
        <g key={t as string}>
          <Caja X1={a as number} X2={b as number} z1={1.5} z2={1.66} h2={270} frenteC="#7A4E2A" tapaC="#A86B3C" ladoC="#5A3A20" />
          <Placa X={((a as number) + (b as number)) / 2} z={1.5} h={110} t={t as string} c={c as string} ancho={240} />
          <Q p={plano((a as number) + 120, (a as number) + 380, 1.55, 1.63, 271)} fill="#F5F0E6" sw={2} />
          <Microfono X={(a as number) < 0 ? (a as number) + 90 : (b as number) - 150} z={1.6} h={270} corto />
        </g>
      ))}
      <Caja X1={-230} X2={230} z1={1.56} z2={1.68} h2={270} frenteC="#8E6A45" tapaC="#A86B3C" ladoC="#5A3A20" />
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
      <Q p={frente(-430, 430, ZD - 0.01, 380, 960)} fill="#9CC7E8" sw={SW} />
      {[[-400, 560, 150, 280], [-230, 470, 130, 400], [-80, 590, 170, 250], [110, 500, 140, 350], [270, 620, 150, 230]].map(([X, h, w, a], i) =>
        <Q key={i} p={frente(X, X + w, ZD - 0.009, 380, 380 + a + (h - 500))} fill="#6C8BA6" sw={2} />)}
      <Linea a={P3(0, ZD - 0.011, 380)} b={P3(0, ZD - 0.011, 960)} w={5} />
      <Linea a={P3(-430, ZD - 0.011, 670)} b={P3(430, ZD - 0.011, 670)} w={5} />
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
      <LamparaTecho X={0} z={1.2} H={HD} /><LamparaTecho X={0} z={2.1} H={HD} />
      <Q p={frente(-230, 230, 2.0, 250, 1000)} fill="#3B2413" />
    </g>
  );
  if (capa === "medio") return (
    <g>
      <Caja X1={-700} X2={700} z1={1.5} z2={1.72} h2={270} frenteC="#7A4E2A" tapaC="#5A3A20" ladoC="#5A3A20">
        <Q p={frente(-640, -60, 1.499, 30, 240)} fill="none" sw={3} />
        <TextoEn X={-350} z={1.498} h={115} t={MARCA} s={44} c="#6A4426" />
        <Q p={frente(60, 640, 1.499, 30, 240)} fill="none" sw={3} />
      </Caja>
      <Q p={plano(-460, -200, 1.55, 1.65, 272)} fill="#F5F0E6" sw={2} />
      <Caja X1={240} X2={560} z1={1.56} z2={1.66} h1={272} h2={290} frenteC="#2B2B2B" tapaC="#9AA3AD" sw={2} />
      <Q p={frente(260, 540, 1.66, 290, 480)} fill="#3E8ED0" sw={3} />
      {(() => { const z = 1.6, X = -560; return <g>
        <Linea a={P3(X, z, 272)} b={P3(X, z, 520)} w={7 / z * 2} />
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
export const Fiscalia: React.FC<{ capa: Capa }> = ({ capa }) => {
  if (capa === "fondo") return (
    <g>
      <Cuarto3D zf={ZF} H={HF} pared="#CFD8DC" lados="#BAC6CB" techo="#E3E8EA" piso="#A7A9AC" lineaPiso="#8C8E91" losas />
      <Q p={frente(-1050, -150, ZF - 0.01, 430, 930)} fill="#C98F5A" sw={SW} />
      <Q p={frente(-200, 200, ZF - 0.01, 1050, 1250)} fill="#1E2A44" />
      <TextoEn X={0} z={ZF - 0.011} h={1110} t="FISCALÍA" s={90} c="#E0B43A" />
      {[[-990, 520, -3], [-760, 560, 2], [-530, 500, -2], [-880, 720, 3], [-620, 730, -1], [-400, 700, 2]].map(([X, h], i) => (
        <g key={i}>
          <Q p={frente(X, X + 170, ZF - 0.012, h, h + 190)} fill="#FFFFFF" sw={2} />
          {[0, 1, 2].map((l) => <Linea key={l} a={P3(X + 20, ZF - 0.013, h + 150 - l * 40)} b={P3(X + 150, ZF - 0.013, h + 150 - l * 40)} c="#9AA3AD" w={3} />)}
        </g>
      ))}
      <polyline points={pts([P3(-900, ZF - 0.014, 680), P3(-680, ZF - 0.014, 720), P3(-800, ZF - 0.014, 880), P3(-460, ZF - 0.014, 860)])} fill="none" stroke="#E53935" strokeWidth={4} />
      <Q p={frente(100, 900, ZF - 0.01, 430, 930)} fill="#F2E9D0" sw={SW} />
      {Array.from({ length: 10 }).map((_, i) => <Linea key={i} a={P3(100, ZF - 0.012, 460 + i * 48)} b={P3(900, ZF - 0.012, 460 + i * 48)} c="#B9B09A" w={5} />)}
      <TextoEn X={640} z={ZF - 0.013} h={890} t={MARCA} s={70} c="#A89A78" />
      {[[1050, 1490], [-1490, -1100]].map(([a, b], k) => (
        <g key={k}>
          <Caja X1={a} X2={b} z1={k ? 2.2 : 2.55} z2={(k ? 2.2 : 2.55) + 0.4} h2={850} frenteC="#9AA3AD" tapaC="#B4BCC4" ladoC="#8A929B" />
          {[60, 330, 600].map((h) => <g key={h}>
            <Q p={frente(a + 30, b - 30, k ? 2.2 : 2.55, h, h + 230)} fill="#B4BCC4" sw={2} />
            <Q p={frente((a + b) / 2 - 70, (a + b) / 2 + 70, k ? 2.199 : 2.549, h + 120, h + 160)} fill="#6C747D" sw={2} />
          </g>)}
        </g>
      ))}
      <Pila X={1270} z={2.6} h={850} n={4} />
      <Ventana3D lado={-1500} z1={1.0} z2={1.8} h1={430} h2={930} persianas cielo="#F2E9D0" />
      <Q p={muro(1500, 1.3, 1.9, 0, 880)} fill="#8A929B" />
      <Q p={muro(1500, 1.4, 1.8, 450, 700)} fill="#CFE6F5" sw={2} />
      {[1.3, 2.2].map((z) => <g key={z}><LamparaTecho X={-500} z={z} H={HF} larga /><LamparaTecho X={600} z={z} H={HF} larga /></g>)}
      <Q p={frente(200, 560, 2.1, 280, 800)} fill="#2B2B2B" />
    </g>
  );
  if (capa === "medio") return (
    <g>
      <Caja X1={-50} X2={950} z1={1.62} z2={1.85} h2={270} frenteC="#8A929B" tapaC="#B4BCC4" ladoC="#6C747D" />
      <Monitor X={820} z={1.76} h={270} />
      <Pila X={-100} z={1.66} h={270} n={3} />
      <Q p={plano(150, 330, 1.66, 1.74, 272)} fill="#F5F0E6" sw={2} />
    </g>
  );
  return (
    <g>
      <Silla X={-1150} z={1.2} color="#2B2B2B" ancho={160} alto={620} />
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
