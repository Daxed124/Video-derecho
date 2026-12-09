import React from "react";
import { Personaje, POSES, mezclarPose, NombreCara, NombrePose, bocaEnCuadro } from "../personajes";
import { Escenario, enCalle, enMundo, CarroLado, CarroAtras, Lugar, Clima } from "../escenarios";
import { Impacto, LineasImpacto, LineasVelocidad, Grietas, Fragmentos, Humo, Destello, Lanzado, Piedra, Signo, sacudida } from "../efectos";
import { lerp, easeOut, easeInOut, vida, vidaCamina, cabezaViva, caminata, respirar, parpadeo, caminar, resorte, clamp, TextoPrincipal, TarjetaCita, DatoPro, TipoTexto } from "./util";

/**
 * PLANTILLAS: escenas completas listas para usar.
 * Todas reciben `frame` (0 = inicio de la escena) y datos sencillos. Nada se dibuja a mano.
 * Duración sugerida entre paréntesis (a 30 fps); se adaptan a la voz porque las acciones ocurren al inicio
 * y luego los personajes quedan "vivos" (parpadeo, rebote al hablar, ambiente animado).
 */

type Base = { frame: number; texto?: string; tipo?: TipoTexto; textoDesde?: number; pista?: number[][] };
/** boca + vida de quien narra, sincronizadas con la pista de visemas (si la hay). */
const hablaCon = (i: number, pista?: number[][], semilla = 0) => ({ boca: pista ? bocaEnCuadro(pista, i) : undefined, ...vida(i, { semilla, pista }) });
const Txt: React.FC<Base> = ({ frame, texto, tipo, textoDesde = 0 }) => texto ? <TextoPrincipal frame={frame - textoDesde} texto={texto} tipo={tipo} /> : null;

/* ---------- HECHOS ---------- */

/** Ataque / empujón (≈45 f). El agresor entra caminando y golpea; la víctima retrocede y luego se defiende. */
export const PlantillaAtaque: React.FC<Base & { lugar?: Lugar; clima?: Clima; agresor?: string; victima?: string; golpeEn?: number; onomatopeya?: string; seDefiende?: boolean }> = ({
  frame: i, lugar = "parque", clima = "noche", agresor = "acusado", victima = "victima", golpeEn = 16, onomatopeya = "¡PUM!", seDefiende = true, ...b }) => {
  const [sx, sy] = sacudida(i - golpeEn);
  const c = caminar(i, 1000, 590, 0, golpeEn - 4);
  const poseA = mezclarPose(POSES.parado, POSES.senalando, (i - (golpeEn - 3)) / 3);
  const golpe = easeOut((i - golpeEn) / 4) * (1 - easeOut((i - golpeEn - 6) / 8));
  const v = enCalle(330, 1760);
  return (
    <g>
      <g transform={`translate(${sx} ${sy})`}>
        <Escenario tipo="exterior" lugar={lugar} clima={clima} t={i} />
        <g transform={`translate(${-45 * golpe} 0) rotate(${-10 * golpe} ${v.x} 1760)`}>
          <Personaje quien={victima} {...v} pose={seDefiende ? mezclarPose(POSES.parado, POSES.defendiendo, (i - golpeEn - 12) / 5) : "parado"}
            cara={i < golpeEn ? "neutral" : i < golpeEn + 12 ? "sorprendido" : "enojado"} parpadeo={parpadeo(i, 1)} />
        </g>
        <g transform={`translate(0 ${-c.salto})`}><Personaje quien={agresor} {...enCalle(c.x, 1720)} espejo pose={poseA} cara="enojado" parpadeo={parpadeo(i, 2)} /></g>
        {c.caminando && <LineasVelocidad x={c.x + 90} y={1700} alto={420} dir={-1} />}
        <LineasImpacto x={440} y={1420} t={i - golpeEn} />
        <Impacto x={430} y={1380} t={i - golpeEn} s={0.9} texto={onomatopeya} />
        <Signo x={v.x} y={v.y - 170} t={i - golpeEn - 2} c="!" />
        <Escenario tipo="exterior" lugar={lugar} clima={clima} capa="frente" t={i} />
      </g>
      <Destello t={i - golpeEn} />
      <Txt frame={i} {...b} />
    </g>
  );
};

/** Choque de autos en el cruce (≈45 f). */
export const PlantillaChoque: React.FC<Base & { clima?: Clima; testigo?: string; choqueEn?: number; colorA?: string; colorB?: string }> = ({
  frame: i, clima = "dia", testigo = "testigoMujer", choqueEn = 14, colorA = "#3E8ED0", colorB = "#E53935", ...b }) => {
  const [sx, sy] = sacudida(i - choqueEn, 18);
  const XA = i <= choqueEn ? lerp(-3000, -200, Math.pow(clamp(i / choqueEn), 1.6)) : -200 - 60 * easeOut((i - choqueEn) / 6);
  const empuje = easeOut((i - choqueEn) / 8);
  const w = enCalle(260, 1760);
  const id = `cl${i}`;
  return (
    <g>
      <g transform={`translate(${sx} ${sy})`}>
        <Escenario tipo="exterior" lugar="cruce" clima={clima} t={i} />
        <CarroAtras X={900 + 220 * empuje} z={2.9} color={colorB} luces={clima === "noche"} />
        <clipPath id={id}><rect x={250} y={0} width={1080} height={1920} /></clipPath>
        <g clipPath={`url(#${id})`}>
          <CarroLado X={XA} z={2.9} color={colorA} rot={i > choqueEn ? -3 * (1 - empuje) : 0} luces={clima === "noche"} />
          {i < choqueEn && <LineasVelocidad x={540 + (XA - 700) / 2.9} y={1317} alto={150} dir={1} largo={120} />}
        </g>
        <Humo x={720} y={1200} t={i - choqueEn} s={0.8} />
        <Fragmentos x={720} y={1180} t={i - choqueEn} piso={1320} n={8} />
        <Impacto x={720} y={1150} t={i - choqueEn} s={0.75} texto="¡CRASH!" />
        <Personaje quien={testigo} {...w} pose={mezclarPose(POSES.parado, POSES.senalando, (i - choqueEn - 4) / 4)} cara={i < choqueEn + 1 ? "neutral" : "sorprendido"} parpadeo={parpadeo(i, 3)} />
        <Signo x={w.x} y={w.y - 140} t={i - choqueEn - 2} c="!" />
        <Escenario tipo="exterior" lugar="cruce" clima={clima} capa="frente" t={i} />
      </g>
      <Destello t={i - choqueEn} />
      <Txt frame={i} {...b} />
    </g>
  );
};

/** Daño a propiedad: avienta una piedra a un aparador y huye (≈45 f). `humo`: incendio dentro del local (rescate / estado de necesidad). */
export const PlantillaDano: React.FC<Base & { clima?: Clima; quien?: string; rompeEn?: number; huye?: boolean; humo?: boolean }> = ({
  frame: i, clima = "dia", quien = "acusado", rompeEn = 18, huye = true, humo = false, ...b }) => {
  const [vx, vy] = [180, 1270];
  const [sx, sy] = sacudida(i - rompeEn, 8, 8);
  const h = huye ? easeOut((i - rompeEn - 8) / 12) : 0;
  const xa = lerp(560, 1250, h);
  const lanzaEn = rompeEn - 8;
  const pose = i < lanzaEn ? mezclarPose(POSES.parado, POSES.sosteniendo, (i - 4) / 4) : i < rompeEn + 8 ? mezclarPose(POSES.sosteniendo, POSES.senalando, (i - lanzaEn) / 2) : POSES.parado;
  const a = enCalle(xa, 1700);
  const alarma = i >= rompeEn + 2 && Math.floor((i - rompeEn) / 3) % 2 === 0;
  return (
    <g>
      <g transform={`translate(${sx} ${sy})`}>
        <Escenario tipo="exterior" lugar="comercial" clima={clima} t={i} />
        {humo && <polygon points="158,1080 199,1110 199,1475 158,1502" fill="#F28C28" opacity={0.45 + 0.2 * Math.sin(i * 0.9) * Math.sin(i * 0.37)} />}
        {i >= rompeEn && <polygon points="158,1080 199,1110 199,1475 158,1502" fill="#FFFFFF" opacity={0.25} />}
        <Grietas x={vx} y={vy} t={i - rompeEn} r={70} />
        <Fragmentos x={vx} y={vy} t={i - rompeEn} piso={1500} n={10} />
        <Lanzado x1={a.x - 110 * a.escala} y1={a.y + 70 * a.escala} x2={vx} y2={vy} p={(i - lanzaEn) / 8} alto={160}><Piedra /></Lanzado>
        <g transform={`translate(0 ${h > 0 && h < 1 ? -Math.abs(Math.sin(i * 1.4)) * 12 : 0})`}>
          <Personaje quien={quien} {...a} espejo={h === 0} pose={pose} cara={i < rompeEn + 2 ? "enojado" : "nervioso"} sinObjeto parpadeo={parpadeo(i, 4)} />
        </g>
        {h > 0 && h < 1 && <LineasVelocidad x={xa - 90} y={1680} alto={400} dir={1} />}
        <Impacto x={vx + 40} y={vy - 60} t={i - rompeEn} s={0.6} texto="¡CRASH!" />
        <Escenario tipo="exterior" lugar="comercial" clima={clima} capa="frente" t={i} />
        {humo && <ellipse cx={180} cy={1290} rx={150} ry={230} fill="#F28C28" opacity={0.22 + 0.1 * Math.sin(i * 0.9) * Math.sin(i * 0.37)} />}
        {humo && [0, 1, 2, 3, 4, 5].map((k) => <Humo key={k} x={140 + (k % 3) * 50} y={1080 - (k % 2) * 70} t={((i + k * 12) % 72) * 0.6} s={1.2} color="#4A4644" dur={60} />)}
      </g>
      {alarma && <rect width={1080} height={1920} fill="#E53935" opacity={0.16} />}
      <Txt frame={i} {...b} />
    </g>
  );
};

/** Exterior genérico con 1–3 personajes que hablan/reaccionan (cualquier lugar y clima). */
export const PlantillaExterior: React.FC<Base & { lugar?: Lugar; clima?: Clima; letrero?: string; personajes: { quien: string; x: number; yPie: number; pose?: NombrePose; cara?: NombreCara; espejo?: boolean; habla?: boolean }[] }> = ({
  frame: i, lugar = "colonia", clima = "dia", letrero, personajes, pista, ...b }) => (
  <g>
    <Escenario tipo="exterior" lugar={lugar} clima={clima} t={i} letrero={letrero} />
    {personajes.map((p, k) => <Personaje key={k} quien={p.quien} {...enCalle(p.x, p.yPie)} pose={p.pose} cara={p.cara} espejo={p.espejo} boca={p.habla && pista ? bocaEnCuadro(pista, i) : undefined} {...vida(i, { activo: !!p.habla, semilla: k, pista: p.habla ? pista : undefined })} parpadeo={parpadeo(i, k)} />)}
    <Escenario tipo="exterior" lugar={lugar} clima={clima} capa="frente" t={i} />
    <Txt frame={i} {...b} />
  </g>
);

/* ---------- EXPLICAR ---------- */

/** Clase en el aula (auditorio): Lex en la tarima, estudiante pregunta. */
export const PlantillaClase: React.FC<Base & { habla?: "lex" | "estudiante"; pantalla?: string; tiza?: number; lexCamina?: boolean; poseLex?: NombrePose; caraLex?: NombreCara; caraEst?: NombreCara; manoArriba?: boolean; pistaLex?: number[][]; pistaEst?: number[][] }> = ({
  frame: i, pista: _p, pistaLex, pistaEst, habla = "lex", pantalla, tiza, lexCamina = false, poseLex = "explicando", caraLex = "feliz", caraEst = "cuestionador", manoArriba, ...b }) => {
  const DUR = 40; // cuadros que tarda en llegar a la tarima
  const c = lexCamina ? caminata(i, -150, 150, 6, DUR) : null;
  const lexPose = mezclarPose(POSES.parado, POSES[poseLex], easeInOut((i - (lexCamina ? 6 + DUR - 6 : 2)) / 10));
  const subir = manoArriba ?? habla === "estudiante";
  const estPose = subir ? mezclarPose(POSES.parado, POSES.juramento, (i - 2) / 5) : POSES.pensando;
  return (
    <g>
      <Escenario tipo="aula" t={i} pantalla={pantalla} tiza={tiza ?? clamp(i / 90)} />
      <Personaje quien="lex" {...enMundo(c ? c.x : 150, 1.72, 250)} pose={lexPose} cara={caraLex} sinObjeto
        boca={habla === "lex" && pistaLex && (!c || c.llego) ? bocaEnCuadro(pistaLex, i) : undefined}
        {...vidaCamina(i, c, DUR, { activo: habla === "lex" && (!c || c.llego), semilla: 1, pista: pistaLex })} marcha={c && (c.caminando || Math.abs(c.inclina) > 0.05) ? c : undefined}
        parpadeo={parpadeo(i, 1)} />
      <Escenario tipo="aula" capa="medio" t={i} />
      <Personaje quien="estudiante" {...enMundo(-420, 1.3, 140)} pose={estPose} cara={habla === "estudiante" ? caraEst : "pensativo"} sinObjeto boca={habla === "estudiante" && pistaEst ? bocaEnCuadro(pistaEst, i) : undefined} {...vida(i, { activo: habla === "estudiante", semilla: 2, pista: pistaEst, gestos: false })} parpadeo={parpadeo(i, 2)} />
      <Escenario tipo="aula" capa="frente" t={i} />
      <Txt frame={i} {...b} />
    </g>
  );
};

/** Lex explica en el despacho o en neutro, con texto, cita opcional y "dato pro". */
export const PlantillaExplicacion: React.FC<Base & { escenario?: "despacho" | "neutro"; pose?: NombrePose; cara?: NombreCara; cita?: { texto: string; referencia: string }; datoPro?: boolean; acompanante?: { quien: string; cara?: NombreCara } }> = ({
  frame: i, escenario = "despacho", pose = "explicando", cara = "feliz", cita, datoPro, acompanante, pista, ...b }) => {
  const lexPose = mezclarPose(POSES.parado, POSES[pose], (i - 2) / 6);
  const entrada = resorte(i / 10);
  if (escenario === "neutro") {
    return (
      <g>
        <Escenario tipo="neutro" />
        <g transform={`translate(${(1 - entrada) * -300} 0)`}>
          <Personaje quien="lex" x={260} y={1380 - 252 * 1.7} escala={1.7} pose={lexPose} cara={cara} sinObjeto {...hablaCon(i, pista)} parpadeo={parpadeo(i)} />
        </g>
        {datoPro && <DatoPro frame={i - 4} />}
        {cita && <TarjetaCita frame={i - 6} texto={cita.texto} referencia={cita.referencia} y={datoPro ? 640 : 560} />}
        <Txt frame={i} {...b} />
      </g>
    );
  }
  return (
    <g>
      <Escenario tipo="despacho" t={i} />
      <Personaje quien="lex" {...enMundo(0, 1.85)} pose={lexPose} cara={cara} sinObjeto {...hablaCon(i, pista)} parpadeo={parpadeo(i)} />
      <Escenario tipo="despacho" capa="medio" t={i} />
      <Escenario tipo="despacho" capa="frente" t={i} />
      {acompanante && <Personaje quien={acompanante.quien} {...enMundo(-650, 1.3)} espejo cara={acompanante.cara ?? "pensativo"} parpadeo={parpadeo(i, 5)} />}
      {datoPro && <DatoPro frame={i - 4} />}
      {cita && <TarjetaCita frame={i - 6} texto={cita.texto} referencia={cita.referencia} />}
      <Txt frame={i} {...b} />
    </g>
  );
};

/** Requisitos como piezas que encajan en una columna. `activo` = cuántas piezas ya están; la última entra animada.
 *  `falta` = índice de la pieza que sale y deja el hueco rojo parpadeando. `completo` = brillo verde. */
export const PlantillaRequisitos: React.FC<Base & { requisitos: string[]; activo: number; falta?: number; completo?: boolean; pose?: NombrePose; cara?: NombreCara }> = ({
  frame: i, requisitos, activo, falta, completo, pose = "explicando", cara = "enfocado", pista, ...b }) => {
  const n = requisitos.length;
  const alto = 130, gap = 18, x = 520, w = 500;
  const y0 = 1360 - n * (alto + gap);
  const [sx, sy] = falta !== undefined ? sacudida(i - 8, 10, 8) : [0, 0];
  return (
    <g transform={`translate(${sx} ${sy})`}>
      <Escenario tipo="neutro" />
      <Personaje quien="lex" x={250} y={1380 - 252 * 1.5} escala={1.5} pose={mezclarPose(POSES.parado, POSES[pose], i / 6)} cara={cara} sinObjeto {...hablaCon(i, pista)} parpadeo={parpadeo(i)} />
      {requisitos.map((r, k) => {
        const y = y0 + k * (alto + gap);
        const hueco = <rect key={`h${k}`} x={x} y={y} width={w} height={alto} rx={16} fill="none" stroke="#B9B09A" strokeWidth={5} strokeDasharray="16 12" />;
        if (k >= activo) return hueco;
        const entrando = k === activo - 1 ? 1 - easeOut(i / 10) : 0;
        const saliendo = falta === k ? easeOut((i - 8) / 10) : 0;
        const dy = -entrando * 700 + saliendo * 900;
        const rojo = falta === k && i > 8 && Math.floor(i / 5) % 2 === 0;
        return (
          <g key={k}>
            {falta === k && <rect x={x} y={y} width={w} height={alto} rx={16} fill={rojo ? "#E53935" : "none"} opacity={0.6} stroke="#E53935" strokeWidth={6} />}
            <g transform={`translate(${saliendo * 120} ${dy}) rotate(${saliendo * 25} ${x + w / 2} ${y + alto / 2})`} opacity={1 - saliendo}>
              <rect x={x} y={y} width={w} height={alto} rx={16} fill={completo ? "#43A047" : "#3E8ED0"} stroke="#111" strokeWidth={6} />
              <circle cx={x + 60} cy={y + alto / 2} r={36} fill="#FFFFFF" stroke="#111" strokeWidth={4} />
              <text x={x + 60} y={y + alto / 2 + 14} textAnchor="middle" fontFamily="Arial Black, Arial" fontSize={40} fill="#111">{k + 1}</text>
              <text x={x + 115} y={y + alto / 2 + 15} fontFamily="Arial" fontWeight={800} fontSize={Math.min(44, (w - 150) / (0.62 * Math.max(6, r.length)))} fill="#FFFFFF">{r}</text>
            </g>
          </g>
        );
      })}
      {completo && <Destello t={i} color="#43A047" max={0.25} dur={12} />}
      {falta !== undefined && <Destello t={i - 8} color="#E53935" max={0.3} dur={10} />}
      <Txt frame={i} {...b} />
    </g>
  );
};

/** Comparación lado a lado: dos columnas (A vs B) y filas que entran una por una.
 *  `filas[{pregunta, a, b}]`; `en` = frame en que entra cada fila (por defecto cada 40 f). Lex abajo al centro. */
export const PlantillaComparacion: React.FC<Base & { a: string; b: string; colorA?: string; colorB?: string; filas: { pregunta: string; a: string; b: string }[]; en?: number[]; cara?: NombreCara }> = ({
  frame: i, a, b: bTit, colorA = "#E53935", colorB = "#F28C28", filas, en, cara = "enfocado", pista, ...b }) => {
  const xA = 70, xB = 570, w = 440, yH = 420, alto = 110;
  const celda = (x: number, y: number, t: string, c: string, k: number) => (
    <g transform={`translate(${x + w / 2} ${y + alto / 2}) scale(${k}) translate(${-(x + w / 2)} ${-(y + alto / 2)})`}>
      <rect x={x} y={y} width={w} height={alto} rx={16} fill={c} stroke="#111" strokeWidth={6} />
      <text x={x + w / 2} y={y + alto / 2 + 15} textAnchor="middle" fontFamily="Arial" fontWeight={800} fontSize={Math.min(44, (w - 40) / (0.56 * Math.max(6, t.length)))} fill="#FFFFFF">{t}</text>
    </g>
  );
  return (
    <g>
      <Escenario tipo="neutro" />
      <Personaje quien="lex" x={540} y={1640 - 252 * 1.05} escala={1.05} pose={mezclarPose(POSES.parado, POSES.explicando, i / 6)} cara={cara} sinObjeto {...hablaCon(i, pista)} parpadeo={parpadeo(i)} />
      {celda(xA, yH, a, colorA, resorte(i / 10))}
      {celda(xB, yH, bTit, colorB, resorte((i - 3) / 10))}
      <text x={540} y={yH + 75} textAnchor="middle" fontFamily="'Lilita One', Arial Black, Arial" fontSize={56} fill="#111" opacity={clamp(i / 8)}>vs</text>
      {filas.map((f, k) => {
        const t0 = en?.[k] ?? 12 + k * 40;
        const y = yH + 170 + k * 210;
        const p = resorte((i - t0) / 10);
        if (i < t0) return <g key={k}><rect x={xA} y={y + 60} width={w} height={alto} rx={16} fill="none" stroke="#B9B09A" strokeWidth={5} strokeDasharray="16 12" /><rect x={xB} y={y + 60} width={w} height={alto} rx={16} fill="none" stroke="#B9B09A" strokeWidth={5} strokeDasharray="16 12" /></g>;
        return (
          <g key={k}>
            <text x={540} y={y + 40} textAnchor="middle" fontFamily="Arial" fontWeight={800} fontSize={40} fill="#5A5040" opacity={clamp((i - t0) / 6)}>{f.pregunta}</text>
            {celda(xA, y + 60, f.a, colorA, p)}
            {celda(xB, y + 60, f.b, colorB, resorte((i - t0 - 4) / 10))}
          </g>
        );
      })}
      <Txt frame={i} {...b} />
    </g>
  );
};

/* ---------- PROCESO ---------- */

/** Audiencia en la sala. `habla` decide quién rebota; `mazoEn` = frame del golpe de mazo. */
export const PlantillaAudiencia: React.FC<Base & { habla?: "juez" | "mp" | "defensa" | "testigo"; mazoEn?: number; mp?: string; defensa?: string; testigo?: string | null; caras?: Partial<Record<"juez" | "mp" | "defensa" | "testigo", NombreCara>> }> = ({
  frame: i, habla = "juez", mazoEn, mp = "mp", defensa = "lex", testigo = "testigoMujer", caras = {}, ...b }) => {
  const golpe = mazoEn !== undefined ? i - mazoEn : -99;
  const juezPose = mazoEn !== undefined ? (golpe < -4 ? POSES.parado : golpe < 0 ? mezclarPose(POSES.parado, POSES.mazo, (golpe + 4) / 4) : POSES.mazo) : POSES.parado;
  const [sx, sy] = sacudida(golpe, 10, 8);
  return (
    <g transform={`translate(${sx} ${sy})`}>
      <Escenario tipo="sala" t={i} />
      <Personaje quien="juez" {...enMundo(0, 2.35, 350)} pose={juezPose} cara={caras.juez ?? "enfocado"} {...vida(i, { activo: habla === "juez", semilla: 1 })} parpadeo={parpadeo(i, 1)} />
      <Escenario tipo="sala" capa="medio" t={i} />
      {testigo && <Personaje quien={testigo} {...enMundo(0, 1.75)} pose={habla === "testigo" ? "juramento" : "parado"} cara={caras.testigo ?? "neutral"} {...vida(i, { activo: habla === "testigo", semilla: 2 })} parpadeo={parpadeo(i, 2)} />}
      <Personaje quien={mp} {...enMundo(-600, 1.75)} pose={habla === "mp" ? "senalando" : "sosteniendo"} cara={caras.mp ?? "enfocado"} {...vida(i, { activo: habla === "mp", semilla: 3 })} parpadeo={parpadeo(i, 3)} />
      <Personaje quien={defensa} {...enMundo(600, 1.75)} espejo sinObjeto pose={habla === "defensa" ? "defendiendo" : "parado"} cara={caras.defensa ?? "enfocado"} {...vida(i, { activo: habla === "defensa", semilla: 4 })} parpadeo={parpadeo(i, 4)} />
      <Escenario tipo="sala" capa="frente" t={i} />
      <LineasImpacto x={560} y={1020} t={golpe} r={60} />
      <Txt frame={i} {...b} />
    </g>
  );
};

/** Fiscalía: denuncia o entrevista. */
export const PlantillaFiscalia: React.FC<Base & { habla?: "mp" | "visitante"; visitante?: string; caraVisitante?: NombreCara; policia?: boolean }> = ({
  frame: i, habla = "mp", visitante = "victima", caraVisitante = "triste", policia, ...b }) => (
  <g>
    <Escenario tipo="fiscalia" t={i} />
    {/* compañera de la fiscalía al fondo, revisando un expediente junto al archivero (ambiente) */}
    <Personaje quien="testigoMujer" {...enMundo(-640, 2.8)} pose="sosteniendo" cara="enfocado" {...vida(i, { activo: false, semilla: 9 })} parpadeo={parpadeo(i, 9)} />
    {policia && <Personaje quien="policia" {...enMundo(-300, 2.5)} parpadeo={parpadeo(i, 6)} />}
    <Personaje quien="mp" {...enMundo(420, 1.95)} pose={habla === "mp" ? "explicando" : "sosteniendo"} cara="enfocado" {...vida(i, { activo: habla === "mp", semilla: 1 })} parpadeo={parpadeo(i, 1)} />
    <Escenario tipo="fiscalia" capa="medio" t={i} />
    <Personaje quien={visitante} {...enMundo(-480, 1.55)} pose={habla === "visitante" ? "explicando" : "manosJuntas"} cara={caraVisitante} {...vida(i, { activo: habla === "visitante", semilla: 2 })} parpadeo={parpadeo(i, 2)} />
    <Escenario tipo="fiscalia" capa="frente" t={i} />
    <Txt frame={i} {...b} />
  </g>
);

/* ---------- registro (para el compositor por guion) ---------- */
export const PLANTILLAS = {
  ataque: PlantillaAtaque,
  choque: PlantillaChoque,
  dano: PlantillaDano,
  exterior: PlantillaExterior,
  clase: PlantillaClase,
  explicacion: PlantillaExplicacion,
  requisitos: PlantillaRequisitos,
  comparacion: PlantillaComparacion,
  audiencia: PlantillaAudiencia,
  fiscalia: PlantillaFiscalia,
} as const;
export type NombrePlantilla = keyof typeof PLANTILLAS;
