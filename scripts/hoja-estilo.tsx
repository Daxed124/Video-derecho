// Hoja de prueba: elenco en estilo "clasico" contra "dibujado", lado a lado.
// Uso: npx esbuild scripts/hoja-estilo.tsx --bundle --platform=node --jsx=automatic --outfile=build/hoja-estilo.cjs && node build/hoja-estilo.cjs
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "fs";
import { Personaje, ELENCO, IDS, PALETA } from "../src/personajes";

const T = (x: number, y: number, t: string, s = 22, w = 700, c = "#222") => (
  <text x={x} y={y} textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontSize={s} fontWeight={w} fill={c}>{t}</text>
);

const cw = 250, ch = 400, cols = 6;
const grupos = [IDS.slice(0, 6), IDS.slice(6)];
const W = cols * cw;
const filaY = (k: number) => 130 + k * (ch + 40);
const cercaY = filaY(4) + 20;
const H = cercaY + 620;

const fila = (ids: string[], k: number, estilo: "clasico" | "dibujado") => (
  <g key={`${k}-${estilo}`}>
    <rect x={0} y={filaY(k) - 34} width={W} height={ch + 30} fill={estilo === "dibujado" ? "#EFE5D6" : PALETA.fondo} />
    <text x={20} y={filaY(k) - 8} fontFamily="Arial" fontSize={20} fontWeight={800} fill={estilo === "dibujado" ? "#7a3b6b" : "#555"}>
      {estilo === "dibujado" ? "NUEVO · dibujado" : "ACTUAL · clásico"}
    </text>
    {ids.map((id, i) => {
      const cx = i * cw + cw / 2, cy = filaY(k);
      return (
        <g key={id}>
          <Personaje quien={id} x={cx} y={cy + 85} escala={0.95} estilo={estilo} />
          {T(cx, cy + 365, ELENCO[id].nombre, 20, 700, "#333")}
        </g>
      );
    })}
  </g>
);

const svg =
  `<?xml version="1.0" encoding="UTF-8"?>\n` +
  renderToStaticMarkup(
    <svg xmlns="http://www.w3.org/2000/svg" width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <rect width={W} height={H} fill={PALETA.fondo} />
      {T(W / 2, 62, "PRUEBA DE ESTILO — ACTUAL vs DIBUJADO", 40, 800)}
      {T(W / 2, 96, "contorno ciruela grueso-delgado · sombra en media luna · cabeza con inclinación", 20, 400, "#666")}
      {fila(grupos[0], 0, "clasico")}
      {fila(grupos[0], 1, "dibujado")}
      {fila(grupos[1], 2, "clasico")}
      {fila(grupos[1], 3, "dibujado")}
      {/* acercamiento: Lex y el juez, mirándose (uno con espejo), para ver el contorno y la sombra de cerca */}
      <rect x={0} y={cercaY - 10} width={W} height={630} fill="#E6EEF3" />
      {T(W / 4, cercaY + 30, "ACTUAL (de cerca)", 24, 800, "#555")}
      {T((3 * W) / 4, cercaY + 30, "NUEVO (de cerca)", 24, 800, "#7a3b6b")}
      <line x1={W / 2} y1={cercaY} x2={W / 2} y2={cercaY + 610} stroke="#bbb" strokeWidth={2} />
      <Personaje quien="lex" pose="explicando" cara="feliz" x={W / 4 - 150} y={cercaY + 170} escala={1.55} estilo="clasico" />
      <Personaje quien="juez" pose="mazo" cara="enfocado" x={W / 4 + 150} y={cercaY + 170} escala={1.55} espejo estilo="clasico" />
      <Personaje quien="lex" pose="explicando" cara="feliz" x={(3 * W) / 4 - 150} y={cercaY + 170} escala={1.55} estilo="dibujado" />
      <Personaje quien="juez" pose="mazo" cara="enfocado" x={(3 * W) / 4 + 150} y={cercaY + 170} escala={1.55} espejo estilo="dibujado" />
    </svg>
  );

fs.mkdirSync("salida", { recursive: true });
fs.writeFileSync("salida/prueba-estilo.svg", svg);
fs.writeFileSync("salida/prueba-estilo.html", `<!doctype html><html><body style="margin:0">${svg.replace(/^<\?xml[^>]*>\n/, "")}</body></html>`);
console.log(`ok ${W}x${H}`);
