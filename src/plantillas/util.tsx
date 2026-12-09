import React from "react";
import { PALETA } from "../personajes";
import { animacionViva } from "../animacion";

export const clamp = (x: number, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const lerp = (a: number, b: number, p: number) => a + (b - a) * clamp(p);
export const easeOut = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
export const easeInOut = (x: number) => { const c = clamp(x); return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2; };
export const resorte = (x: number) => { const c = clamp(x); return 1 - Math.cos(c * Math.PI * 2.5) * Math.exp(-c * 5); };

/** rebote de cabeza al hablar (pasar a <Personaje rebote>) */
export const hablar = (frame: number, activo = true) => (activo ? Math.sin(frame / 2.6) * 3 + Math.sin(frame / 1.3) * 1.2 : 0);
/** parpadeo natural; semilla distinta por personaje */
export const parpadeo = (frame: number, semilla = 0) =>
  animacionViva() ? parpadeoVivo(frame, semilla) : (frame + semilla * 37) % 96 < 3 ? 1 : 0;

const azar = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const FORMA_PARPADEO = [0.55, 1, 1, 0.55];
/** Parpadeo irregular: cada 0.5–2.3 s (15–69 cuadros), 4 cuadros medio-cerrado-cerrado-medio. Determinista por semilla. */
export const parpadeoVivo = (frame: number, semilla = 0) => {
  let t = Math.floor(azar(semilla + 0.5) * 40);
  let k = 0;
  while (t + 4 <= frame) {
    t += 15 + Math.floor(azar(semilla * 13 + k) * 55);
    k++;
  }
  const d = frame - t;
  return d >= 0 && d < 4 ? FORMA_PARPADEO[d] : 0;
};

/**
 * Cámara que respira (solo con la animación "viva"): acercamiento lento todo el tiempo, un empujón más rápido
 * en las palabras clave (`enfasis`, cuadros) y se frena unos cuadros en cada golpe (`golpes`).
 * Envuelve la escena completa: <CamaraViva frame={i} ...>{escena}</CamaraViva>
 */
export const escalaCamara = (frame: number, o: { enfasis?: number[]; golpes?: number[] } = {}) => {
  const { enfasis = [], golpes = [] } = o;
  // cuadros "con movimiento": se descuentan 8 cuadros desde cada golpe
  let f = 0;
  for (let k = 0; k < frame; k++) if (!golpes.some((g) => k >= g && k < g + 8)) f++;
  const arranque = Math.min(1, f / 20);
  let s = 1 + 0.0007 * f * arranque;
  for (const e of enfasis) s += 0.035 * easeInOut((frame - e) / 26);
  return Math.min(s, 1.14);
};
/** `intensidad` 0–1: cuánto acerca. Tablas, bloques y citas usan 0.2 para que nada se salga del cuadro ni suba al título. */
export const CamaraViva: React.FC<{ frame: number; enfasis?: number[]; golpes?: number[]; centro?: [number, number]; intensidad?: number; children: React.ReactNode }> = ({ frame, enfasis, golpes, centro = [540, 1150], intensidad = 1, children }) => {
  if (!animacionViva()) return <>{children}</>;
  const s = 1 + (escalaCamara(frame, { enfasis, golpes }) - 1) * intensidad;
  const [cx, cy] = centro;
  // deriva lateral muy lenta para que nunca se vea congelado
  const dx = Math.sin(frame / 70) * 6;
  return <g transform={`translate(${cx + dx} ${cy}) scale(${s}) translate(${-cx} ${-cy})`}>{children}</g>;
};
/** caminar de (x1) a (x2) entre f1 y f2: devuelve x y salto del paso */
export const caminar = (frame: number, x1: number, x2: number, f1: number, f2: number) => {
  const p = (frame - f1) / (f2 - f1);
  const x = lerp(x1, x2, easeInOut(p));
  const salto = p > 0 && p < 1 ? Math.abs(Math.sin(frame * 0.9)) * 10 : 0;
  return { x, salto, caminando: p > 0 && p < 1 };
};

export type TipoTexto = "pregunta" | "regla" | "requisito" | "excepcion" | "ilicito" | "licito" | "cita";
export const COLOR_TEXTO: Record<TipoTexto, string> = {
  pregunta: "#FFFFFF", regla: PALETA.regla, requisito: PALETA.requisito, excepcion: PALETA.excepcion,
  ilicito: PALETA.ilicito, licito: PALETA.licito, cita: "#F5F0E6",
};

/** Texto principal arriba (y≈300) con entrada de resorte. frame = frames desde que aparece. */
export const TextoPrincipal: React.FC<{ frame: number; texto: string; tipo?: TipoTexto; y?: number }> = ({ frame, texto, tipo = "pregunta", y = 300 }) => {
  if (frame < 0 || !texto) return null;
  const k = 0.6 + 0.4 * resorte(frame / 12);
  const tam = Math.min(110, 1700 / Math.max(6, texto.length));
  return (
    <text x={540} y={y} textAnchor="middle" transform={`translate(540 ${y}) scale(${k}) translate(-540 ${-y})`}
      fontFamily="'Lilita One', 'Baloo 2', Arial Black, Arial" fontWeight={900} fontSize={tam}
      fill={COLOR_TEXTO[tipo]} stroke="#111" strokeWidth={10} paintOrder="stroke">{texto}</text>
  );
};

/** Tarjeta de cita (papel, serif) */
export const TarjetaCita: React.FC<{ frame: number; texto: string; referencia: string; y?: number }> = ({ frame, texto, referencia, y = 520 }) => {
  if (frame < 0) return null;
  const k = resorte(frame / 14);
  const subrayado = clamp((frame - 10) / 40);
  // corta en renglones de ~28 caracteres (fuente fija y legible, la tarjeta crece)
  const lineas: string[] = [];
  for (const p of texto.split(" ")) {
    const u = lineas.length - 1;
    if (u >= 0 && (lineas[u] + " " + p).length <= 28) lineas[u] += " " + p; else lineas.push(p);
  }
  const d = (lineas.length - 1) * 30;
  return (
    <g transform={`translate(540 ${y}) scale(${k}) translate(-540 ${-y})`}>
      <rect x={110} y={y - 150 - d} width={860} height={300 + 2 * d} rx={14} fill="#F5F0E6" stroke="#111" strokeWidth={6} />
      {lineas.map((l, j) => <text key={j} x={540} y={y - 30 - d + j * 60} textAnchor="middle" fontFamily="Merriweather, Lora, Georgia, serif" fontSize={44} fill="#222">{l}</text>)}
      <line x1={200} y1={y + 10 + d} x2={200 + 680 * subrayado} y2={y + 10 + d} stroke="#E0B43A" strokeWidth={8} strokeLinecap="round" />
      <text x={540} y={y + 90 + d} textAnchor="middle" fontFamily="Arial" fontWeight={800} fontSize={40} fill="#7A4E2A">{referencia}</text>
    </g>
  );
};

/** Insignia "DATO PRO" (morada) */
export const DatoPro: React.FC<{ frame: number; y?: number }> = ({ frame, y = 430 }) => frame < 0 ? null : (
  <g transform={`translate(540 ${y}) scale(${resorte(frame / 10)})`}>
    <rect x={-150} y={-42} width={300} height={84} rx={42} fill="#7E57C2" stroke="#111" strokeWidth={6} />
    <text y={16} textAnchor="middle" fontFamily="Arial Black, Arial" fontWeight={900} fontSize={44} fill="#FFFFFF">DATO PRO</text>
  </g>
);

/** Aviso legal pequeño fijo abajo */
export const Aviso: React.FC = () => (
  <text x={540} y={1700} textAnchor="middle" fontFamily="Arial" fontSize={30} fill="#FFFFFF" stroke="#111" strokeWidth={5} paintOrder="stroke" opacity={0.85}>Contenido educativo, no es asesoría legal.</text>
);

/** Apertura de boca (0..1) por cuadro a partir de la envolvente del audio (voces-kit/envolvente.py). */
export const bocaDe = (envolvente: number[] | undefined, frame: number) =>
  envolvente ? (envolvente[Math.max(0, Math.floor(frame))] ?? 0) : undefined;
/** Si aún no hay audio: boca inventada que "parece" hablar (sílabas ~7/seg, con pausas). */
export const bocaSintetica = (frame: number, activo = true) => {
  if (!activo) return undefined;
  const s = Math.sin(frame * 0.95) * 0.5 + Math.sin(frame * 0.37 + 1) * 0.5;
  const frase = Math.sin(frame * 0.11) > -0.55 ? 1 : 0;
  const v = frase ? Math.max(0, s * 0.5 + 0.5) : 0;
  return [0, 0.33, 0.66, 1][Math.min(3, Math.floor(v * 4))];
};

/* ---------- movimiento orgánico ---------- */
const amplitudSint = (f: number) => {
  // amplitud inventada (sílabas ~4/seg con frases y pausas) cuando aún no hay audio
  const frase = Math.sin(f * 0.11) > -0.5 ? 1 : 0;
  return frase * clamp(0.55 + 0.45 * Math.sin(f * 0.8) * Math.sin(f * 0.31 + 1));
};

/**
 * Cabeza viva (pasar a <Personaje cabeza>): deriva lenta (nunca queda rígida) + al hablar asiente con los acentos de la voz,
 * se ladea un poco y se mueve con "seguimiento" (sube y baja suave, no rebote mecánico).
 * `pista` = [[forma, amp]] por cuadro de voces-kit/visemas.py (si no hay, usa una amplitud inventada).
 */
const energiaVoz = (frame: number, pista?: number[][]) => {
  const amp = (k: number) => (pista ? (pista[Math.max(0, Math.min(pista.length - 1, k))]?.[1] ?? 0) : amplitudSint(k));
  let rapido = 0, lento = 0, wr = 0, wl = 0;
  for (let j = 0; j < 14; j++) {
    const a = amp(Math.floor(frame) - j);
    const w1 = Math.exp(-j / 3), w2 = Math.exp(-j / 9);
    rapido += a * w1; wr += w1; lento += a * w2; wl += w2;
  }
  return { rapido: rapido / wr, lento: lento / wl };
};

export const cabezaViva = (frame: number, o: { activo?: boolean; pista?: number[][]; semilla?: number; intensidad?: number } = {}) => {
  const { activo = true, pista, semilla = 0, intensidad = 1 } = o;
  const s = semilla * 2.7;
  // deriva en reposo: suma de senos lentos de periodos distintos
  let rot = 1.4 * Math.sin(frame / 43 + s) + 0.8 * Math.sin(frame / 19 + 2 * s);
  let dx = 1.3 * Math.sin(frame / 57 + s);
  let dy = 0.9 * Math.sin(frame / 31 + s);
  if (activo) {
    const amp = (k: number) => (pista ? (pista[Math.max(0, Math.min(pista.length - 1, k))]?.[1] ?? 0) : amplitudSint(k));
    // dos promedios móviles: rápido (acento de sílaba) y lento (energía de la frase)
    let rapido = 0, lento = 0, wr = 0, wl = 0;
    for (let j = 0; j < 14; j++) {
      const a = amp(Math.floor(frame) - j);
      const w1 = Math.exp(-j / 3), w2 = Math.exp(-j / 9);
      rapido += a * w1; wr += w1; lento += a * w2; wl += w2;
    }
    rapido /= wr; lento /= wl;
    const acento = Math.max(0, rapido - lento);            // picos sobre el promedio = sílaba tónica
    dy += (lento - 0.35) * 2.2 + acento * 5.5;               // asiente hacia abajo con los acentos
    rot += Math.sin(frame / 11 + s) * lento * 2.4 + (lento - 0.35) * 1.5 * Math.sin(frame / 27 + s);
    dx += Math.sin(frame / 17 + 2 * s) * lento * 1.8;
  }
  return { rot: rot * intensidad, dx: dx * intensidad, dy: dy * intensidad };
};

/** Respiración suave (-1..1) para <Personaje aliento>. */
export const respirar = (frame: number, semilla = 0) => Math.sin(frame / 14 + semilla * 3);

/**
 * Caminata natural de x1 a x2 empezando en el cuadro f1 y durando `dur` cuadros.
 * Perfil de velocidad suave (arranca y frena), pasos atados a la distancia (el pie no patina), anticipación hacia atrás,
 * inclinación al avanzar y un pequeño "asentamiento" al llegar. Devuelve x y las props de <Personaje marcha inclina>.
 */
export const caminata = (frame: number, x1: number, x2: number, f1: number, dur: number, paso = 62) => {
  const dir = x2 >= x1 ? 1 : -1;
  const p = clamp((frame - f1) / dur);
  const suave = (u: number) => u * u * (3 - 2 * u);                 // smoothstep
  const x = x1 + (x2 - x1) * suave(p);
  const v = (x2 - x1) * (6 * p * (1 - p)) / dur;                     // unidades por cuadro
  const vel = clamp(Math.abs(v) / (Math.abs(x2 - x1) * 1.5 / dur));
  const fase = (Math.abs(x - x1) / paso) * Math.PI;
  const caminando = frame >= f1 && frame < f1 + dur;
  // anticipación (se echa atrás 5 cuadros), inclinación hacia adelante mientras avanza, rebote al llegar
  const ant = frame >= f1 - 5 && frame < f1 ? -Math.sin(((frame - (f1 - 5)) / 5) * Math.PI) * 0.8 * dir : 0;
  const llegada = frame >= f1 + dur ? Math.exp(-(frame - f1 - dur) / 5) * Math.sin((frame - f1 - dur) / 2.2) * -0.8 * dir : 0;
  const inclina = ant + 0 + llegada;
  return { x, fase, vel: caminando ? vel : 0, dir, inclina, caminando, llego: frame >= f1 + dur };
};

/**
 * Gesto de manos: en reposo, deriva leve; al hablar las manos "marcan" los acentos (bajan con la sílaba tónica),
 * se abren con la energía de la frase y cada mano va a su propio ritmo (no simétricas).
 */
export const gestoViva = (frame: number, o: { activo?: boolean; pista?: number[][]; semilla?: number; intensidad?: number } = {}) => {
  const { activo = true, pista, semilla = 0, intensidad = 1 } = o;
  const s = semilla * 2.1;
  let ix = 1.5 * Math.sin(frame / 37 + s), iy = 1.8 * Math.sin(frame / 29 + s);
  let dx = 1.5 * Math.sin(frame / 41 + 2 * s), dy = 1.8 * Math.sin(frame / 33 + 3 * s);
  if (activo) {
    const { rapido, lento } = energiaVoz(frame, pista);
    const acento = Math.max(0, rapido - lento);
    const abre = (lento - 0.3) * 9;
    ix += Math.sin(frame / 13 + s) * lento * 9 - abre;
    iy += acento * 22 - (lento - 0.3) * 9 + Math.sin(frame / 9 + s) * lento * 3;
    dx += Math.sin(frame / 15 + 1.7 + s) * lento * 9 + abre;
    dy += acento * 18 - (lento - 0.3) * 8 + Math.sin(frame / 11 + 2 + s) * lento * 3;
  }
  const k = intensidad;
  return { izq: [ix * k, iy * k] as [number, number], der: [dx * k, dy * k] as [number, number] };
};

/** Cambio de peso lento (-1..1): se carga a un pie y luego al otro. */
export const pesoViva = (frame: number, semilla = 0) => Math.sin(frame / 61 + semilla * 1.9) * 0.7 + Math.sin(frame / 23 + semilla) * 0.2;

/** Todo junto para <Personaje {...vida(i, { activo, semilla, pista })} />: cabeza + manos + peso + respiración. */
export const vida = (frame: number, o: { activo?: boolean; pista?: number[][]; semilla?: number; intensidad?: number; gestos?: boolean } = {}) => ({
  cabeza: cabezaViva(frame, o),
  gesto: o.gestos === false ? undefined : gestoViva(frame, o),
  peso: pesoViva(frame, o.semilla ?? 0),
  aliento: respirar(frame, o.semilla ?? 0),
});

/** `vida` para quien acaba de caminar: sin cambio de peso ni gestos mientras camina (el cuerpo va derecho), y los recupera poco a poco al llegar. */
export const vidaCamina = (frame: number, c: { caminando: boolean; llego: boolean } | null, dur: number, o: { activo?: boolean; pista?: number[][]; semilla?: number } = {}, f1 = 6) => {
  const v = vida(frame - (c?.caminando ? 3 : 0), { ...o, gestos: !c || c.llego });
  const k = c ? clamp((frame - (f1 + dur + 4)) / 24) : 1;
  return { ...v, peso: v.peso * k };
};
