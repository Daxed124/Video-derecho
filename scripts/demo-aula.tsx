import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "fs";
import { Personaje, POSES, mezclarPose } from "../src/personajes";
import { Escenario, enMundo } from "../src/escenarios";
fs.mkdirSync("build/frames", { recursive: true });
const N = 45;
const ease = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : 1 - Math.pow(1 - x, 3));
for (let i = 0; i < N; i++) {
  const t = i * 2;
  const camina = ease(i / 18);
  const X = -150 + 300 * camina;
  const paso = i < 18 ? Math.sin(i * 1.2) * 6 : 0;
  const poseLex = mezclarPose(POSES.parado, POSES.explicando, ease((i - 16) / 6));
  const poseEst = mezclarPose(POSES.parado, POSES.juramento, ease((i - 26) / 5));
  const pantalla = i < 22 ? "¿Qué es un delito?" : "Legítima defensa";
  const habla = i > 18 && i < 26 ? Math.sin(i * 1.5) * 4 : 0;
  const svg = renderToStaticMarkup(
    <svg xmlns="http://www.w3.org/2000/svg" width={1080} height={1920} viewBox="0 0 1080 1920">
      <Escenario tipo="aula" t={t} tiza={i / N} pantalla={pantalla} />
      <g transform={`translate(0 ${-Math.abs(paso)})`}>
        <Personaje quien="lex" pose={poseLex} cara={i > 18 ? "feliz" : "neutral"} {...enMundo(X, 1.72, 250)} rebote={habla} parpadeo={i % 15 === 0 ? 1 : 0} sinObjeto />
      </g>
      <Escenario tipo="aula" capa="medio" t={t} />
      <Personaje quien="estudiante" pose={poseEst} cara={i > 26 ? "cuestionador" : "pensativo"} {...enMundo(-420, 1.3, 140)} sinObjeto parpadeo={i % 20 === 5 ? 1 : 0} />
      <Escenario tipo="aula" capa="frente" t={t} />
      {i > 30 && <text x={540} y={300} textAnchor="middle" fontFamily="Arial" fontWeight={900} fontSize={88 * Math.min(1, 0.6 + (i - 30) * 0.1)} fill="#FFFFFF" stroke="#111" strokeWidth={10} paintOrder="stroke">¿Me puedo defender?</text>}
    </svg>
  );
  fs.writeFileSync(`build/frames/f${String(i).padStart(3, "0")}.svg`, svg);
}
console.log("ok");
