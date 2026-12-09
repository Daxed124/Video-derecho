/**
 * Compositor: arma TODO el video a partir de guion.json + duraciones.json.
 * Copiar al proyecto Remotion junto con src/personajes, src/escenarios, src/efectos, src/plantillas.
 * Audios en public/audio/<id>.mp3 (los genera Colab o ElevenLabs).
 */
import React from "react";
import { AbsoluteFill, Audio, Sequence, Series, staticFile, useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { EscenaDeGuion, EscenaGuion, Aviso } from "../src/plantillas";
import { Sonidos } from "./Sonido";
import { Musica } from "./Musica";

export interface PropsVideo {
  escenas: EscenaGuion[];
  /** segundos por escena (src/duraciones.json) */
  duraciones: Record<string, number>;
  musica?: string | false; // "tranquila" | "curiosa" | "tension", o un archivo de public/
  /** src/visemas.json de voces-kit/visemas.py: boca sincronizada por escena */
  visemas?: Record<string, number[][]>;
  /** ambiente y efectos automáticos (por defecto sí) */
  sonidos?: boolean;
}

const Escena: React.FC<{ escena: EscenaGuion; frames: number; pista?: number[][]; primera?: boolean }> = ({ escena, frames, pista, primera }) => {
  const frame = useCurrentFrame();
  // transición: barrido de 8 frames al entrar
  // la primera escena entra directo: el gancho se ve completo desde el cuadro 0
  const entrada = primera ? 0 : interpolate(frame, [0, 8], [1080, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ transform: `translateX(${entrada * 0.15}px)`, opacity: primera ? 1 : interpolate(frame, [0, 6], [0.4, 1], { extrapolateRight: "clamp" }) }}>
      <EscenaDeGuion escena={escena} frame={frame} pista={pista} />
      <Audio src={staticFile(`audio/${escena.id}.mp3`)} />
    </AbsoluteFill>
  );
};

export const VideoDerecho: React.FC<PropsVideo> = ({ escenas, duraciones, musica, visemas, sonidos = true }) => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: "#F7EFE3" }}>
      <Series>
        {escenas.map((e, k) => {
          const frames = Math.max(1, Math.round((duraciones[e.id] ?? 3) * fps));
          return (
            <Series.Sequence key={e.id} durationInFrames={frames}>
              <Escena escena={e} frames={frames} pista={visemas?.[e.id]} primera={k === 0} />
            </Series.Sequence>
          );
        })}
      </Series>
      {sonidos && <Sonidos escenas={escenas} cuadros={escenas.map((e) => Math.max(1, Math.round((duraciones[e.id] ?? 3) * fps)))} />}
      {musica && <Musica nombre={musica} total={duracionTotal(escenas, duraciones, fps)} />}
      <Sequence from={0}><svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}><Aviso /></svg></Sequence>
    </AbsoluteFill>
  );
};

export const duracionTotal = (escenas: EscenaGuion[], duraciones: Record<string, number>, fps = 30) =>
  escenas.reduce((s, e) => s + Math.max(1, Math.round((duraciones[e.id] ?? 3) * fps)), 0);
