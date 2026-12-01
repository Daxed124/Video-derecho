/**
 * Compositor: arma TODO el video a partir de guion.json + duraciones.json.
 * Copiar al proyecto Remotion junto con src/personajes, src/escenarios, src/efectos, src/plantillas.
 * Audios en public/audio/<id>.mp3 (los genera Colab o ElevenLabs).
 */
import React from "react";
import { AbsoluteFill, Audio, Sequence, Series, staticFile, useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { EscenaDeGuion, EscenaGuion, Aviso } from "../src/plantillas";

export interface PropsVideo {
  escenas: EscenaGuion[];
  /** segundos por escena (src/duraciones.json) */
  duraciones: Record<string, number>;
  musica?: string; // ej. "musica.mp3" en public/
  /** src/visemas.json de voces-kit/visemas.py: boca sincronizada por escena */
  visemas?: Record<string, number[][]>;
}

const Escena: React.FC<{ escena: EscenaGuion; frames: number; pista?: number[][] }> = ({ escena, frames, pista }) => {
  const frame = useCurrentFrame();
  // transición: barrido de 8 frames al entrar
  const entrada = interpolate(frame, [0, 8], [1080, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ transform: `translateX(${entrada * 0.15}px)`, opacity: interpolate(frame, [0, 6], [0.4, 1], { extrapolateRight: "clamp" }) }}>
      <EscenaDeGuion escena={escena} frame={frame} pista={pista} />
      <Audio src={staticFile(`audio/${escena.id}.mp3`)} />
    </AbsoluteFill>
  );
};

export const VideoDerecho: React.FC<PropsVideo> = ({ escenas, duraciones, musica, visemas }) => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: "#F7EFE3" }}>
      <Series>
        {escenas.map((e) => {
          const frames = Math.max(1, Math.round((duraciones[e.id] ?? 3) * fps));
          return (
            <Series.Sequence key={e.id} durationInFrames={frames}>
              <Escena escena={e} frames={frames} pista={visemas?.[e.id]} />
            </Series.Sequence>
          );
        })}
      </Series>
      {musica && <Audio src={staticFile(musica)} volume={0.1} loop />}
      <Sequence from={0}><svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}><Aviso /></svg></Sequence>
    </AbsoluteFill>
  );
};

export const duracionTotal = (escenas: EscenaGuion[], duraciones: Record<string, number>, fps = 30) =>
  escenas.reduce((s, e) => s + Math.max(1, Math.round((duraciones[e.id] ?? 3) * fps)), 0);
