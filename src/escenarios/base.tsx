import React from "react";

export const K = "#111";
export const SW = 6;

// ---- Profundidad ----
// Piso visible de y=1100 (fondo) a y=1920 (cámara). Escala del personaje según dónde pisa.
export const FONDO_Y = 1100;
export const escalaEn = (yPie: number) => 0.75 + ((yPie - FONDO_Y) / 800) * 1.25;
/** Coloca un personaje parado en el piso: devuelve x, y (cabeza) y escala */
export const enPiso = (x: number, yPie: number, ajuste = 1) => {
  const escala = escalaEn(yPie) * ajuste;
  return { x, y: yPie - 252 * escala, escala };
};

// ---- Cuarto en perspectiva ----
export const PARED = { x1: 140, x2: 940, y1: 160, y2: 1100 };
const LADO_ABAJO = 1300;
/** punto en pared izquierda: u 0 = frente (borde del lienzo), 1 = fondo; v 0 = techo, 1 = piso */
export const pIzq = (u: number, v: number): [number, number] => {
  const x = PARED.x1 * u, top = PARED.y1 * u, bot = LADO_ABAJO - (LADO_ABAJO - PARED.y2) * u;
  return [x, top + v * (bot - top)];
};
export const pDer = (u: number, v: number): [number, number] => {
  const [x, y] = pIzq(u, v);
  return [1080 - x, y];
};
export const pts = (p: [number, number][]) => p.map((q) => q.join(",")).join(" ");
/** cuadrilátero sobre una pared lateral */
export const enLado = (lado: "izq" | "der", u1: number, u2: number, v1: number, v2: number) => {
  const f = lado === "izq" ? pIzq : pDer;
  return pts([f(u1, v1), f(u2, v1), f(u2, v2), f(u1, v2)]);
};

export const R: React.FC<React.SVGProps<SVGRectElement>> = (p) => <rect stroke={K} strokeWidth={SW} strokeLinejoin="round" {...p} />;
export const Poly: React.FC<React.SVGProps<SVGPolygonElement>> = (p) => <polygon stroke={K} strokeWidth={SW} strokeLinejoin="round" {...p} />;

export const Cuarto: React.FC<{
  pared: string; lados: string; techo: string; piso: string; lineaPiso: string; losas?: boolean;
  zocalo?: string; // franja inferior (madera) en las paredes
}> = ({ pared, lados, techo, piso, lineaPiso, losas, zocalo }) => {
  const id = React.useId().replace(/:/g, "");
  const pisoPoly = pts([[PARED.x1, PARED.y2], [PARED.x2, PARED.y2], [1080, LADO_ABAJO], [1080, 1920], [0, 1920], [0, LADO_ABAJO]]);
  const fuga: [number, number] = [540, 640];
  const lineasV = Array.from({ length: 9 }, (_, i) => {
    const xb = PARED.x1 + i * 100;
    const xf = fuga[0] + (xb - fuga[0]) * (1920 - fuga[1]) / (PARED.y2 - fuga[1]);
    return <line key={i} x1={xb} y1={PARED.y2} x2={xf} y2={1920} stroke={lineaPiso} strokeWidth={4} />;
  });
  const lineasH = (losas ? [1150, 1220, 1310, 1430, 1590, 1800] : [1170, 1290, 1470, 1720]).map((y, i) => (
    <line key={i} x1={0} y1={y} x2={1080} y2={y} stroke={lineaPiso} strokeWidth={4} />
  ));
  return (
    <g>
      <rect width={1080} height={1920} fill={piso} />
      <Poly points={pts([[0, 0], [1080, 0], [PARED.x2, PARED.y1], [PARED.x1, PARED.y1]])} fill={techo} />
      <Poly points={pts([[0, 0], [PARED.x1, PARED.y1], [PARED.x1, PARED.y2], [0, LADO_ABAJO]])} fill={lados} />
      <Poly points={pts([[1080, 0], [PARED.x2, PARED.y1], [PARED.x2, PARED.y2], [1080, LADO_ABAJO]])} fill={lados} />
      <R x={PARED.x1} y={PARED.y1} width={PARED.x2 - PARED.x1} height={PARED.y2 - PARED.y1} fill={pared} />
      {zocalo && (
        <>
          <R x={PARED.x1} y={760} width={PARED.x2 - PARED.x1} height={340} fill={zocalo} />
          <Poly points={enLado("izq", 0, 1, 0.64, 1)} fill={zocalo} />
          <Poly points={enLado("der", 0, 1, 0.64, 1)} fill={zocalo} />
        </>
      )}
      <clipPath id={`p${id}`}><polygon points={pisoPoly} /></clipPath>
      <g clipPath={`url(#p${id})`}>{lineasV}{lineasH}</g>
      <polygon points={pisoPoly} fill="none" stroke={K} strokeWidth={SW} strokeLinejoin="round" />
      {/* lámpara de techo */}
      <line x1={540} y1={0} x2={540} y2={70} stroke={K} strokeWidth={5} />
      <path d="M480 110 Q540 50 600 110 Z" fill="#F5F0E6" stroke={K} strokeWidth={5} />
    </g>
  );
};

/** Mueble frontal (escritorio, mesa, estrado) parado en yPie. w, h en unidades base (se escalan con la profundidad). */
export const Mueble: React.FC<{ x: number; yPie: number; w: number; h: number; color: string; tapa: string; panel?: boolean }> = ({ x, yPie, w, h, color, tapa, panel = true }) => {
  const s = escalaEn(yPie), W = w * s, H = h * s, T = 14 * s;
  return (
    <g>
      <R x={x - W / 2} y={yPie - H} width={W} height={H} fill={color} />
      {panel && <rect x={x - W / 2 + 16 * s} y={yPie - H + 16 * s} width={W - 32 * s} height={H - 32 * s} rx={4} fill="none" stroke="#0004" strokeWidth={5} />}
      <R x={x - W / 2 - 8 * s} y={yPie - H - T} width={W + 16 * s} height={T} rx={3} fill={tapa} />
    </g>
  );
};
/** y de la tapa de un Mueble (para poner cosas encima) */
export const tapaY = (yPie: number, h: number) => yPie - h * escalaEn(yPie) - 14 * escalaEn(yPie);

export const Libros: React.FC<{ x: number; y: number; w: number; h: number; semilla: number }> = ({ x, y, w, h, semilla }) => {
  const cols = ["#B5533C", "#E0B43A", "#3E8ED0", "#43A047", "#7E57C2", "#F5F0E6", "#1E2A44"];
  const out: React.ReactElement[] = [];
  let cx = x + 6, i = semilla;
  while (cx < x + w - 24) {
    const bw = 16 + ((i * 7) % 12), bh = h - 8 - ((i * 13) % 20);
    out.push(<rect key={i} x={cx} y={y + h - bh} width={bw} height={bh} fill={cols[i % cols.length]} stroke={K} strokeWidth={3} />);
    cx += bw + 2; i++;
  }
  return <>{out}</>;
};

export const Planta: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-50, -20, 10, 40].map((a, i) => (
      <path key={i} d={`M0 -70 Q${a} -190 ${a * 1.8} -230 Q${a * 0.6} -150 0 -70 Z`} fill="#43A047" stroke={K} strokeWidth={5} strokeLinejoin="round" />
    ))}
    <path d="M-55 -80 L55 -80 L42 0 L-42 0 Z" fill="#B5533C" stroke={K} strokeWidth={SW} strokeLinejoin="round" />
  </g>
);

export const Reloj: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 50 }) => (
  <g>
    <circle cx={x} cy={y} r={r} fill="#FFFFFF" stroke={K} strokeWidth={SW} />
    <line x1={x} y1={y} x2={x} y2={y - r * 0.6} stroke={K} strokeWidth={5} strokeLinecap="round" />
    <line x1={x} y1={y} x2={x + r * 0.45} y2={y + r * 0.1} stroke={K} strokeWidth={5} strokeLinecap="round" />
  </g>
);

export const Balanza: React.FC<{ x: number; y: number; s?: number; color?: string }> = ({ x, y, s = 1, color = K }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round">
    <line x1={0} y1={-60} x2={0} y2={50} />
    <line x1={-60} y1={-40} x2={60} y2={-40} />
    <path d="M-60 -40 L-80 10 L-40 10 Z M60 -40 L40 10 L80 10 Z" />
    <path d="M-84 10 Q-60 34 -36 10 M36 10 Q60 34 84 10" />
    <line x1={-30} y1={50} x2={30} y2={50} />
  </g>
);

export const Texto: React.FC<{ x: number; y: number; t: string; s?: number; c?: string }> = ({ x, y, t, s = 30, c = K }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontWeight={800} fontSize={s} fill={c}>{t}</text>
);
