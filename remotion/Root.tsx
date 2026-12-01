import React from "react";
import { Composition } from "remotion";
import { VideoDerecho, duracionTotal } from "./VideoDerecho";
import guion from "../guion.json";
import duraciones from "../src/duraciones.json";
// boca sincronizada: python voces-kit/visemas.py guion.json public/audio  (sin audio: deja {} en el archivo)
import visemas from "../src/visemas.json";

// Composición única: el video completo sale del guion. Render:
//   npx remotion render VideoDerecho out/video.mp4 --codec=h264
export const RemotionRoot: React.FC = () => (
  <Composition
    id="VideoDerecho"
    component={VideoDerecho}
    durationInFrames={duracionTotal((guion as any).escenas, duraciones as any)}
    fps={30}
    width={1080}
    height={1920}
    defaultProps={{ escenas: (guion as any).escenas, duraciones: duraciones as any, visemas: visemas as any }}
  />
);
