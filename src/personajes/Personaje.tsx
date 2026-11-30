import type { BocaForma } from "./boca";
import React from "react";
import { FichaPersonaje, NombreCara, NombrePose, Punto } from "./tipos";
import { POSES, Pose, HOMBRO_IZQ, HOMBRO_DER, TipoMano } from "./poses";
import { Cara, LentesSVG } from "./caras";
import { PeloAtras, PeloFrente, Barba, Gorra } from "./pelos";
import { Ropa, Mochila, colorManga, esLarga } from "./ropa";
import { ObjetoEnMano, EN_MANO } from "./accesorios";
import { ELENCO } from "./elenco";

const K = "#111";

export interface PersonajeProps {
  /** id del elenco ("lex", "juez"...) o una ficha propia */
  quien: string | FichaPersonaje;
  pose?: NombrePose | Pose;
  cara?: NombreCara;
  /** posición del centro de la cabeza */
  x?: number;
  y?: number;
  escala?: number;
  /** voltear para que mire a la izquierda */
  espejo?: boolean;
  /** 0..1: cierra los ojos */
  parpadeo?: number;
  /** desplazamiento vertical de la cabeza (rebote al hablar), en px */
  rebote?: number;
  /** apertura de la boca 0..1 (ver envolvente de audio). Si no se pasa, la boca es la de la expresión */
  boca?: number | BocaForma;
  /** quitar objeto en mano */
  sinObjeto?: boolean;
  /** movimiento orgánico de la cabeza (pivote en el cuello): rot en grados, dx/dy en px. Ver `cabezaViva` */
  cabeza?: { rot?: number; dx?: number; dy?: number };
  /** caminata: fase (rad; un paso = π), vel 0..1 (amplitud), dir ±1, inclina en grados (hacia donde camina), bob px. Ver `caminata` */
  marcha?: { fase: number; vel: number; dir: number; inclina?: number };
  /** respiración -1..1 (el torso sube y baja un poco) */
  aliento?: number;
}

const Brazo: React.FC<{ hombro: Punto; codo: Punto; mano: Punto; color: string; grueso?: boolean }> = ({ hombro, codo, mano, color, grueso }) => {
  const pts = [hombro, codo, mano].map((p) => p.join(",")).join(" ");
  const g = grueso ? 2 : 0;
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <polyline points={pts} stroke={K} strokeWidth={16 + g} />
      <polyline points={pts} stroke={color} strokeWidth={10 + g} />
    </g>
  );
};

const Mano: React.FC<{ p: Punto; tipo?: TipoMano; piel: string; dedo?: Punto }> = ({ p, tipo = "puño", piel, dedo }) => {
  const [x, y] = p;
  if (tipo === "palma") return <rect x={x - 9} y={y - 14} width={18} height={28} rx={7} fill={piel} stroke={K} strokeWidth={3} />;
  return (
    <>
      {tipo === "dedo" && dedo && (
        <>
          <line x1={x} y1={y} x2={x + dedo[0]} y2={y + dedo[1]} stroke={K} strokeWidth={9} strokeLinecap="round" />
          <line x1={x} y1={y} x2={x + dedo[0]} y2={y + dedo[1]} stroke={piel} strokeWidth={4} strokeLinecap="round" />
        </>
      )}
      <circle cx={x} cy={y} r={9} fill={piel} stroke={K} strokeWidth={3} />
    </>
  );
};

export const Personaje: React.FC<PersonajeProps> = ({
  quien, pose, cara, x = 0, y = 0, escala = 1, espejo = false, parpadeo = 0, rebote = 0, boca, sinObjeto = false, cabeza, marcha, aliento = 0,
}) => {
  const f = typeof quien === "string" ? ELENCO[quien] : quien;
  if (!f) throw new Error(`Personaje no existe: ${quien}`);
  const P0: Pose = typeof pose === "object" ? pose : POSES[pose ?? f.poseBase];
  // balanceo de brazos al caminar (opuesto a las piernas)
  const mv = marcha ? marcha.vel : 0;
  const bal = marcha ? Math.sin(marcha.fase) * 9 * mv * marcha.dir : 0;
  const sw = (pt: Punto, k: number): Punto => [pt[0] + bal * k, pt[1] - Math.abs(bal) * 0.15];
  const P: Pose = marcha && mv > 0.02
    ? { ...P0, izq: [sw(P0.izq[0], 0.5), sw(P0.izq[1], 1)], der: [sw(P0.der[0], -0.5), sw(P0.der[1], -1)] }
    : P0;
  const c = cara ?? f.caraBase;
  const manga = colorManga(f.ropa.tipo, f.ropa.color);
  const larga = esLarga(f.ropa.tipo);
  const objeto = sinObjeto ? undefined : f.accesorios.find((a) => EN_MANO.includes(a));
  const piernaIni = larga ? 220 : 150;

  // cuerpo superior: rebote al caminar, balanceo y inclinación (pivote en la cadera)
  const bob = marcha ? -Math.abs(Math.sin(marcha.fase)) * 5.5 * mv : 0;
  const rotCuerpo = marcha ? (marcha.inclina ?? 0) + Math.sin(marcha.fase) * 2.2 * mv * marcha.dir : 0;
  const resp = 1 + aliento * 0.008;
  const cuerpo = `translate(0 ${bob}) rotate(${rotCuerpo} 0 170) translate(0 170) scale(1 ${resp}) translate(0 -170)`;
  const cab = cabeza ?? {};
  const cabezaT = `translate(${cab.dx ?? 0} ${rebote + (cab.dy ?? 0)}) rotate(${cab.rot ?? 0} 0 40)`;

  return (
    <g transform={`translate(${x} ${y}) scale(${espejo ? -escala : escala} ${escala})`}>
      {/* sombra */}
      <ellipse cx={0} cy={258} rx={56 - (marcha ? Math.abs(Math.sin(marcha.fase)) * 4 * mv : 0)} ry={9} fill="#0000001A" />
      {/* pelo trasero */}
      <g transform={`${cuerpo} ${cabezaT}`}>
        <PeloAtras estilo={f.pelo.estilo} color={f.pelo.color} />
      </g>
      {/* piernas */}
      {[-1, 1].map((sg) => {
        const ph = marcha ? marcha.fase + (sg > 0 ? Math.PI : 0) : 0;
        const lift = marcha ? Math.max(0, Math.sin(ph)) * 15 * mv : 0;
        const fwd = marcha ? Math.cos(ph) * 13 * mv * marcha.dir : 0;
        const rodilla: Punto = [12 * sg + fwd * 0.45, Math.max(200, piernaIni) - lift * 0.55];
        const pie: Punto = [14 * sg + fwd, 248 - lift];
        const pts = `${10 * sg},${piernaIni} ${rodilla.join(",")} ${pie.join(",")}`;
        return (
          <g key={sg}>
            <g fill="none" strokeLinecap="round" strokeLinejoin="round">
              <polyline points={pts} stroke={K} strokeWidth={17} />
              <polyline points={pts} stroke={f.ropa.pantalon} strokeWidth={11} />
            </g>
            <ellipse cx={19 * sg + fwd} cy={252 - lift} rx={14} ry={7} fill={K} transform={`rotate(${-(marcha?.dir ?? 0) * lift * 1.2} ${19 * sg + fwd} ${252 - lift})`} />
          </g>
        );
      })}
      <g transform={cuerpo}>
      {/* torso */}
      <Ropa tipo={f.ropa.tipo} color={f.ropa.color} detalle={f.ropa.detalle} />
      {f.accesorios.includes("mochila") && <Mochila />}
      {/* brazos */}
      <Brazo hombro={HOMBRO_IZQ} codo={P.izq[0]} mano={P.izq[1]} color={manga} grueso={larga} />
      <Brazo hombro={HOMBRO_DER} codo={P.der[0]} mano={P.der[1]} color={manga} grueso={larga} />
      </g>
      {/* cabeza */}
      <g transform={`${cuerpo} ${cabezaT}`}>
        <circle cx={0} cy={0} r={38} fill={f.piel} stroke={K} strokeWidth={4} />
        {f.accesorios.includes("barba") && (
          <>
            <Barba color={f.pelo.color} piel={f.piel} />
            <ellipse cx={0} cy={24} rx={11} ry={5} fill={f.piel} />
          </>
        )}
        {f.accesorios.includes("gorra") ? <Gorra color={f.ropa.color} /> : <PeloFrente estilo={f.pelo.estilo} color={f.pelo.color} />}
        {f.lentes !== "ninguno" && <LentesSVG tipo={f.lentes} />}
        <Cara cara={c} piel={f.piel} parpadeo={parpadeo} boca={boca} />
      </g>
      <g transform={cuerpo}>
      {/* objeto y manos */}
      {objeto && <ObjetoEnMano tipo={objeto} mano={P.manoDer === "dedo" || P.manoDer === "palma" ? P.izq[1] : P.der[1]} />}
      <Mano p={P.izq[1]} tipo={P.manoIzq} piel={f.piel} />
      <Mano p={P.der[1]} tipo={P.manoDer} piel={f.piel} dedo={P.dedoDer} />
      </g>
    </g>
  );
};
