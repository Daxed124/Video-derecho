import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "fs";
import { PlantillaClase } from "../src/plantillas/Plantillas";

/** Demo: Lex entra caminando a la tarima, explica (audio real), el estudiante pregunta. Cabeza orgánica + boca por visemas. */
const vis = (f: string) => JSON.parse(fs.readFileSync(`build/vis-${f}.json`, "utf-8")) as number[][];
const L = vis("lex"), E = vis("estudiante");
const ENTRADA = 52; // cuadros de caminata + asentamiento antes de hablar
fs.rmSync("build/clase", { recursive: true, force: true });
fs.mkdirSync("build/clase", { recursive: true });
const PL = [...Array(ENTRADA).fill([0, 0]), ...L];
let n = 0;
const W = 540, H = 960;
const emit = (nodo: React.ReactNode) => {
  const svg = renderToStaticMarkup(<svg xmlns="http://www.w3.org/2000/svg" width={W} height={H} viewBox="0 0 1080 1920">{nodo}</svg>);
  fs.writeFileSync(`build/clase/f${String(n++).padStart(4, "0")}.svg`, svg);
};
// 1) Lex camina y luego habla
for (let i = 0; i < ENTRADA + L.length; i++)
  emit(<PlantillaClase frame={i} habla="lex" lexCamina pantalla="Legítima defensa" pistaLex={PL} />);
// 2) estudiante pregunta (Lex ya en la tarima)
for (let i = 0; i < E.length; i++)
  emit(<PlantillaClase frame={i} habla="estudiante" pantalla="¿Me puedo defender?" caraEst="cuestionador" pistaEst={E} />);
console.log("frames", n, "audio lex empieza en", ENTRADA / 30);
