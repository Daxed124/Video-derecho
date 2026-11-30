import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "fs";
import { Personaje, POSES, mezclarPose } from "../src/personajes";
import { Escenario } from "../src/escenarios";
import { parpadeo } from "../src/plantillas/util";

/** Demo: boca sincronizada con el audio real (envolvente 0..1 por cuadro). */
const env = (f: string) => Object.values(JSON.parse(fs.readFileSync(`build/env-${f}.json`, "utf-8")))[0] as number[];
const E = { lex: env("lex"), estudiante: env("estudiante") };
const partes = [
  { quien: "lex", cara: "feliz" as const, pose: "explicando" as const, titulo: "Lex — boca con el audio real" },
  { quien: "estudiante", cara: "cuestionador" as const, pose: "juramento" as const, titulo: "Estudiante — boca con el audio real" },
];
fs.rmSync("build/boca", { recursive: true, force: true });
fs.mkdirSync("build/boca", { recursive: true });
let n = 0;
for (const p of partes) {
  const e = E[p.quien as "lex" | "estudiante"];
  for (let i = 0; i < e.length; i++) {
    const b = e[i];
    const pose = mezclarPose(POSES.parado, POSES[p.pose], Math.min(1, i / 8));
    const sal = Math.sin(i / 2.8) * 2 * b;
    const svg = renderToStaticMarkup(
      <svg xmlns="http://www.w3.org/2000/svg" width={540} height={960} viewBox="0 0 1080 1920">
        <Escenario tipo="neutro" />
        <Personaje quien={p.quien} x={540} y={1380 - 252 * 2.6} escala={2.6} pose={pose} cara={p.cara} boca={b} rebote={sal} parpadeo={parpadeo(i, p.quien === "lex" ? 1 : 3)} sinObjeto />
        <text x={540} y={230} textAnchor="middle" fontFamily="Arial" fontWeight={900} fontSize={64} fill="#FFFFFF" stroke="#111" strokeWidth={9} paintOrder="stroke">{p.titulo}</text>
        <g transform="translate(90 1600)">
          <rect width={900} height={70} rx={14} fill="#00000022" />
          <rect width={900 * b} height={70} rx={14} fill="#43A047" stroke="#111" strokeWidth={4} />
          <text x={450} y={-14} textAnchor="middle" fontFamily="Arial" fontWeight={800} fontSize={40} fill="#111">apertura de boca: {Math.round(b * 100)}%</text>
        </g>
      </svg>
    );
    fs.writeFileSync(`build/boca/f${String(n++).padStart(4, "0")}.svg`, svg);
  }
}
console.log("frames", n);
