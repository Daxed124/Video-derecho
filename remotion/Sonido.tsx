/**
 * Sonido del video: ambiente según el escenario y efectos según lo que pasa en la escena.
 * Sale solo del guion. Los mp3 los crea scripts/sonidos.py (síntesis propia, sin licencias de terceros).
 * Guion: "sonidos": false apaga todo; en una escena, "sonidos": false apaga sus efectos.
 */
import React from "react";
import { Audio, Sequence, interpolate } from "remotion";
import type { EscenaGuion } from "../src/plantillas";
import ambCalle from "./sonidos/amb-calle.mp3";
import ambParque from "./sonidos/amb-parque.mp3";
import ambNoche from "./sonidos/amb-noche.mp3";
import ambLluvia from "./sonidos/amb-lluvia.mp3";
import cambio from "./sonidos/cambio.mp3";
import bloque from "./sonidos/bloque.mp3";
import fila from "./sonidos/fila.mp3";
import papel from "./sonidos/papel.mp3";
import bien from "./sonidos/bien.mp3";
import mal from "./sonidos/mal.mp3";
import duda from "./sonidos/duda.mp3";
import mazo from "./sonidos/mazo.mp3";
import golpe from "./sonidos/golpe.mp3";
import choque from "./sonidos/choque.mp3";
import vidrio from "./sonidos/vidrio.mp3";
import subrayado from "./sonidos/subrayado.mp3";
import gis from "./sonidos/gis.mp3";
import paso from "./sonidos/paso.mp3";
import titulo from "./sonidos/titulo.mp3";
import dato from "./sonidos/dato.mp3";
import mano from "./sonidos/mano.mp3";
import cae from "./sonidos/cae.mp3";
import claxon from "./sonidos/claxon.mp3";
import cierre from "./sonidos/cierre.mp3";

/** Volumen general: la voz siempre manda. */
export const VOLUMEN = { ambiente: 0.5, efectos: 0.4 };
const LARGO = 19 * 30; // cuadros útiles de cada ambiente
const FUNDIDO = 20;

/** Solo los exteriores llevan ambiente; los interiores y el fondo crema van limpios, con efectos. */
const EXTERIORES = ["exterior", "ataque", "choque", "dano"];
const ambienteDe = (e: EscenaGuion): string | null => {
  if (!EXTERIORES.includes(e.plantilla)) return null;
  const p = (e.props ?? {}) as any;
  const clima = p.clima ?? (e.plantilla === "ataque" ? "noche" : "dia");
  if (clima === "lluvia") return ambLluvia;
  if (clima === "noche") return ambNoche;
  return (p.lugar ?? (e.plantilla === "ataque" ? "parque" : "")) === "parque" ? ambParque : ambCalle;
};
/** Fondo que se ve: si cambia, suena el barrido. */
const fondoDe = (e: EscenaGuion) => {
  const p = (e.props ?? {}) as any;
  if (EXTERIORES.includes(e.plantilla)) return `ext-${p.lugar}-${p.clima}`;
  if (e.plantilla === "requisitos" || e.plantilla === "comparacion") return "neutro";
  return e.plantilla === "explicacion" ? (p.escenario ?? "despacho") : e.plantilla;
};

type Efecto = [archivo: string, cuadro: number, volumen?: number];
const efectosDe = (e: EscenaGuion): Efecto[] => {
  const p = (e.props ?? {}) as any;
  const r: Efecto[] = [];
  if (e.plantilla === "ataque") r.push([golpe, p.golpeEn ?? 16, 2]);
  if (e.plantilla === "choque") r.push([choque, p.choqueEn ?? 14, 2]);
  if (e.plantilla === "dano") r.push([vidrio, p.rompeEn ?? 18, 1.8]);
  if (e.plantilla === "audiencia" && p.mazoEn !== undefined) r.push([mazo, p.mazoEn, 2]);
  if (e.plantilla === "requisitos") r.push([bloque, 7, 1.3]);
  if (e.plantilla === "comparacion") r.push([titulo, 1], [titulo, 5]);
  if (e.plantilla === "clase") {
    [0, 23, 45, 68].forEach((c) => r.push([gis, c, 0.45])); // las rayas del pizarrón
    if (p.lexCamina) [18, 24, 29, 35, 46].forEach((c) => r.push([paso, c, 0.8]));
    if (p.manoArriba ?? p.habla === "estudiante") r.push([mano, 2]);
  }
  if (e.plantilla === "exterior" && (p.lugar === "comercial" || p.lugar === "cruce") && p.clima !== "noche") r.push([claxon, 48, 0.3]);
  if (p.datoPro) r.push([dato, 6, 0.9]);
  if (p.falta !== undefined) r.push([cae, 8]);
  if (e.texto && e.tipo !== "pregunta") r.push([titulo, 1, 1.1]);
  if (e.plantilla === "comparacion") (p.filas ?? []).forEach((_: unknown, k: number) => r.push([fila, p.en?.[k] ?? 12 + k * 40]));
  if (p.cita) r.push([papel, 6], [subrayado, 16, 0.45]); // la raya dorada se dibuja del cuadro 16 al 56
  // un solo aviso por escena, según cómo termina la idea
  if (p.falta !== undefined || e.tipo === "ilicito") r.push([mal, 10, 0.8]);
  else if (p.completo || e.tipo === "licito") r.push([bien, 12, 0.6]);
  else if (e.tipo === "pregunta") r.push([duda, 4, 0.7]);
  return r;
};

export const Sonidos: React.FC<{ escenas: EscenaGuion[]; cuadros: number[] }> = ({ escenas, cuadros }) => {
  const inicio: number[] = [];
  cuadros.reduce((s, c, k) => ((inicio[k] = s), s + c), 0);
  const amb = escenas.map(ambienteDe);
  // escenas seguidas con el mismo ambiente comparten una sola pista, para que no se corte entre ellas
  const tramos: { src: string | null; desde: number; dur: number }[] = [];
  amb.forEach((src, k) => {
    const u = tramos[tramos.length - 1];
    if (u && u.src === src) u.dur += cuadros[k];
    else tramos.push({ src, desde: inicio[k], dur: cuadros[k] });
  });
  return (
    <>
      {tramos.flatMap((t) => {
        if (!t.src) return [];
        const n = Math.ceil(t.dur / (LARGO - FUNDIDO));
        return Array.from({ length: n }, (_, j) => {
          const a = j * (LARGO - FUNDIDO);
          const dur = Math.min(LARGO, t.dur - a + FUNDIDO);
          return (
            <Sequence key={`a${t.desde}-${j}`} from={t.desde + a} durationInFrames={dur} layout="none">
              <Audio src={t.src!} volume={(f) => VOLUMEN.ambiente * interpolate(f, [0, FUNDIDO, Math.max(FUNDIDO + 1, dur - FUNDIDO), Math.max(FUNDIDO + 2, dur)], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
            </Sequence>
          );
        });
      })}
      {escenas.flatMap((e, k) => {
        if ((e as any).sonidos === false) return [];
        const ef = efectosDe(e);
        if (k > 0 && fondoDe(e) !== fondoDe(escenas[k - 1])) ef.push([cambio, 0, 0.6]);
        if (k === escenas.length - 1) ef.push([cierre, Math.max(0, cuadros[k] - 60), 0.7]);
        return ef.filter(([, en]) => en < cuadros[k]).map(([src, en, v = 1], j) => (
          <Sequence key={`e${k}-${j}`} from={inicio[k] + en} durationInFrames={50} layout="none">
            <Audio src={src} volume={Math.min(1, VOLUMEN.efectos * v)} />
          </Sequence>
        ));
      })}
    </>
  );
};
