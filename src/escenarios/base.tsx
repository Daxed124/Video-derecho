import React from "react";

export const K = "#111";
export const SW = 6;

// ---- Perspectiva común (interiores y exteriores) ----
// Horizonte y=1000, punto de fuga x=540, cámara a ~2.6 m. 1 m ≈ 350 unidades; persona = 600.
// X lateral (0 = centro), z profundidad (1 = borde inferior del lienzo), h altura.
export const HORIZONTE = 1000;
export const D3 = 1920 - HORIZONTE;
export const FONDO_Y = HORIZONTE;
export const P3 = (X: number, z: number, h = 0): [number, number] => [540 + X / z, HORIZONTE + (D3 - h) / z];
export const escalaEn = (yPie: number) => (2 * (yPie - HORIZONTE)) / D3;
/** Coloca un personaje parado en el piso (pantalla): x, yPie */
export const enPiso = (x: number, yPie: number, ajuste = 1) => {
  const escala = escalaEn(yPie) * ajuste;
  return { x, y: yPie - 252 * escala, escala };
};
/** Coloca un personaje en coordenadas de mundo (X, z) y elevación (tarima, estrado) */
export const enMundo = (X: number, z: number, elev = 0, ajuste = 1) => {
  const [x, yPie] = P3(X, z, elev);
  const escala = (2 / z) * ajuste;
  return { x, y: yPie - 252 * escala, escala };
};
export const pts = (p: [number, number][]) => p.map((q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(" ");
export const muro = (X: number, z1: number, z2: number, h1: number, h2: number) => pts([P3(X, z1, h1), P3(X, z2, h1), P3(X, z2, h2), P3(X, z1, h2)]);
export const frente = (X1: number, X2: number, z: number, h1: number, h2: number) => pts([P3(X1, z, h1), P3(X2, z, h1), P3(X2, z, h2), P3(X1, z, h2)]);
export const plano = (X1: number, X2: number, z1: number, z2: number, h = 0) => pts([P3(X1, z1, h), P3(X2, z1, h), P3(X2, z2, h), P3(X1, z2, h)]);

/** Caja 3D (mueble): dibuja costado visible, tapa (si está bajo la cámara) y frente */
export const Caja: React.FC<{ X1: number; X2: number; z1: number; z2: number; h1?: number; h2: number; frenteC: string; tapaC?: string; ladoC?: string; sw?: number; children?: React.ReactNode }> = ({ X1, X2, z1, z2, h1 = 0, h2, frenteC, tapaC, ladoC, sw = 4, children }) => {
  const s = { stroke: K, strokeWidth: sw, strokeLinejoin: "round" as const };
  return (
    <g>
      {X1 > 0 && <polygon points={muro(X1, z1, z2, h1, h2)} fill={ladoC ?? frenteC} {...s} />}
      {X2 < 0 && <polygon points={muro(X2, z1, z2, h1, h2)} fill={ladoC ?? frenteC} {...s} />}
      {h2 < D3 && <polygon points={plano(X1, X2, z1, z2, h2)} fill={tapaC ?? frenteC} {...s} />}
      {h1 > D3 && <polygon points={plano(X1, X2, z1, z2, h1)} fill={tapaC ?? frenteC} {...s} />}
      <polygon points={frente(X1, X2, z1, h1, h2)} fill={frenteC} {...s} />
      {children}
    </g>
  );
};

/** Cuarto: piso, paredes laterales (X=±W), pared del fondo (z=zf) y techo (h=H) */
export const Cuarto3D: React.FC<{ W?: number; zf: number; H: number; pared: string; lados: string; techo: string; piso: string; lineaPiso: string; losas?: boolean; zocalo?: string }> = ({ W = 1500, zf, H, pared, lados, techo, piso, lineaPiso, losas, zocalo }) => {
  const id = React.useId().replace(/:/g, "");
  const s = { stroke: K, strokeWidth: SW, strokeLinejoin: "round" as const };
  const z0 = 0.4;
  const pisoP = plano(-W, W, z0, zf);
  const lineasZ = (losas ? [0.9, 1.1, 1.35, 1.65, 2, 2.5] : [1, 1.3, 1.7, 2.2]).filter((z) => z < zf).map((z) => {
    const [a, b] = [P3(-W, z), P3(W, z)];
    return <line key={`z${z}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={lineaPiso} strokeWidth={3} />;
  });
  const lineasX = Array.from({ length: losas ? 13 : 9 }, (_, i) => -W + (i * 2 * W) / (losas ? 12 : 8)).map((X, i) => {
    const [a, b] = [P3(X, z0), P3(X, zf)];
    return <line key={`x${i}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={lineaPiso} strokeWidth={3} />;
  });
  return (
    <g>
      <rect width={1080} height={1920} fill={techo} />
      <polygon points={plano(-W, W, z0, zf, H)} fill={techo} {...s} />
      {[0.7, 0.9, 1.15, 1.5, 2, 2.7].filter((z) => z < zf).map((z) => { const [a, b] = [P3(-W, z, H), P3(W, z, H)]; return <line key={`t${z}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#0002" strokeWidth={3} />; })}
      {Array.from({ length: 7 }, (_, i) => -W + (i * 2 * W) / 6).map((X, i) => { const [a, b] = [P3(X, z0, H), P3(X, zf, H)]; return <line key={`tx${i}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#0002" strokeWidth={3} />; })}
      <polygon points={muro(-W, z0, zf, 0, H)} fill={lados} {...s} />
      <polygon points={muro(W, z0, zf, 0, H)} fill={lados} {...s} />
      <polygon points={frente(-W, W, zf, 0, H)} fill={pared} {...s} />
      {zocalo && <>
        <polygon points={muro(-W, z0, zf, 0, 420)} fill={zocalo} {...s} />
        <polygon points={muro(W, z0, zf, 0, 420)} fill={zocalo} {...s} />
        <polygon points={frente(-W, W, zf, 0, 420)} fill={zocalo} {...s} />
      </>}
      <polygon points={pisoP} fill={piso} {...s} />
      <clipPath id={`p${id}`}><polygon points={pisoP} /></clipPath>
      <g clipPath={`url(#p${id})`}>{lineasZ}{lineasX}</g>
    </g>
  );
};

/** Lámpara de techo en perspectiva */
export const LamparaTecho: React.FC<{ X: number; z: number; H: number; larga?: boolean }> = ({ X, z, H, larga }) =>
  larga ? <polygon points={plano(X - 260, X + 260, z - 0.12, z + 0.12, H - 10)} fill="#FFF7D6" stroke={K} strokeWidth={3} />
        : <ellipse cx={P3(X, z, H - 120)[0]} cy={P3(X, z, H - 120)[1]} rx={120 / z} ry={40 / z} fill="#FFF7D6" stroke={K} strokeWidth={3} />;

export const R: React.FC<React.SVGProps<SVGRectElement>> = (p) => <rect stroke={K} strokeWidth={SW} strokeLinejoin="round" {...p} />;
export const Poly: React.FC<React.SVGProps<SVGPolygonElement>> = (p) => <polygon stroke={K} strokeWidth={SW} strokeLinejoin="round" {...p} />;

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

/** Firma escondida en los escenarios (easter egg): escritorio, estrado, pizarrón, piso, banqueta.
 *  Discreta a propósito: sirve para reconocer los videos si alguien los resube. */
export const MARCA = "@entiendetuderecho";

export const Texto: React.FC<{ x: number; y: number; t: string; s?: number; c?: string }> = ({ x, y, t, s = 30, c = K }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontWeight={800} fontSize={s} fill={c}>{t}</text>
);
