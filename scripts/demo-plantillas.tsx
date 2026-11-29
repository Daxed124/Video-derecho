import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "fs";
import { EscenaGuion, EscenaDeGuion } from "../src/plantillas";

// Demo: un mini-video armado SOLO con plantillas (sin dibujar nada a mano)
const guion: (EscenaGuion & { f: number })[] = [
  { id: "a", plantilla: "exterior", f: 30, texto: "Un día en el parque", tipo: "pregunta", props: { lugar: "parque", clima: "dia", personajes: [{ quien: "testigoHombre", x: 280, yPie: 1760, pose: "explicando", habla: true }, { quien: "victima", x: 600, yPie: 1420, cara: "feliz", espejo: true }] } },
  { id: "b", plantilla: "ataque", f: 40, texto: "¿Delito?", tipo: "pregunta", props: { lugar: "parque", clima: "atardecer" } },
  { id: "c", plantilla: "clase", f: 30, texto: "¿Me puedo defender?", tipo: "pregunta", props: { habla: "estudiante", pantalla: "Legítima defensa" } },
  { id: "d", plantilla: "requisitos", f: 22, texto: "Requisitos", tipo: "requisito", props: { requisitos: ["Agresión real", "Actual o inminente", "Sin derecho", "Necesidad", "Medios racionales"], activo: 3 } },
  { id: "e", plantilla: "audiencia", f: 30, texto: "No hay delito", tipo: "licito", props: { habla: "juez", mazoEn: 12 } },
];
fs.mkdirSync("build/plantillas", { recursive: true });
let n = 0;
for (const e of guion) for (let i = 0; i < e.f; i += 2) {
  fs.writeFileSync(`build/plantillas/f${String(n++).padStart(3, "0")}.svg`, renderToStaticMarkup(<EscenaDeGuion escena={e} frame={i} />).replace('width="100%" height="100%"', 'width="1080" height="1920"'));
}
// parque vivo, 3 climas
fs.mkdirSync("build/parque", { recursive: true });
n = 0;
for (const clima of ["dia", "noche", "lluvia"]) for (let i = 0; i < 40; i += 2) {
  const e: EscenaGuion = { id: "p", plantilla: "exterior", props: { lugar: "parque", clima, personajes: [{ quien: "estudiante", x: 300, yPie: 1760, pose: "explicando", habla: true }, { quien: "testigoMujer", x: 600, yPie: 1430, espejo: true }] } };
  fs.writeFileSync(`build/parque/f${String(n++).padStart(3, "0")}.svg`, renderToStaticMarkup(<EscenaDeGuion escena={e} frame={i * 3} />).replace('width="100%" height="100%"', 'width="1080" height="1920"'));
}
console.log("ok");
