// Ejemplo Remotion: Lex pasa de "parado" a "explicando", parpadea y rebota al hablar.
import React from "react";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Personaje, POSES, mezclarPose, PALETA } from "../src/personajes";

export const EscenaEjemplo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = spring({ frame: frame - 10, fps, config: { damping: 12 } });
  const pose = mezclarPose(POSES.parado, POSES.explicando, t);
  const parpadeo = frame % 90 < 4 ? 1 : 0;          // parpadea cada 3 s
  const rebote = Math.sin(frame / 3) * 2;           // mientras habla
  return (
    <AbsoluteFill style={{ backgroundColor: PALETA.fondo }}>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%">
        <Personaje quien="lex" pose={pose} cara="feliz" x={540} y={820} escala={2.2} parpadeo={parpadeo} rebote={rebote} />
        <Personaje quien="juez" x={860} y={1000} escala={1.4} espejo />
      </svg>
    </AbsoluteFill>
  );
};
