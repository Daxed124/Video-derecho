import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "fs";
import { Personaje, ELENCO, IDS, POSES, PALETA } from "../src/personajes";
import { Cara } from "../src/personajes/caras";
import { PeloFrente } from "../src/personajes/pelos";

const out = "salida";
fs.mkdirSync(`${out}/svg`, { recursive: true });
const svg = (w: number, h: number, body: React.ReactElement, fondo = true) =>
  `<?xml version="1.0" encoding="UTF-8"?>\n` +
  renderToStaticMarkup(
    <svg xmlns="http://www.w3.org/2000/svg" width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      {fondo && <rect width={w} height={h} fill={PALETA.fondo} />}
      {body}
    </svg>
  );
const T = (x: number, y: number, t: string, s = 22, w = 700, c = "#222") => (
  <text x={x} y={y} textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontSize={s} fontWeight={w} fill={c}>{t}</text>
);

// 1) un SVG por personaje (fondo transparente, 300x380, cabeza en 150,90)
for (const id of IDS) {
  fs.writeFileSync(`${out}/svg/${id}.svg`, svg(300, 380, <Personaje quien={id} x={150} y={90} />, false));
}

// 2) hoja de elenco
const cols = 6, cw = 260, ch = 440;
const filas = Math.ceil(IDS.length / cols);
fs.writeFileSync(`${out}/hoja-elenco.svg`, svg(cols * cw, filas * ch + 110,
  <>
    {T(cols * cw / 2, 64, "ELENCO ESTÁNDAR — VIDEOS DE DERECHO", 40, 800)}
    {IDS.map((id, i) => {
      const cx = (i % cols) * cw + cw / 2, cy = 110 + Math.floor(i / cols) * ch;
      return (
        <g key={id}>
          <Personaje quien={id} x={cx} y={cy + 80} escala={0.95} />
          {T(cx, cy + 380, ELENCO[id].nombre, 24, 800)}
          {T(cx, cy + 406, `id: ${id}`, 17, 400, "#666")}
        </g>
      );
    })}
  </>));

// 3) hoja de poses (con Lex)
const poses = Object.keys(POSES) as (keyof typeof POSES)[];
fs.writeFileSync(`${out}/hoja-poses.svg`, svg(5 * 260, 2 * 420 + 110,
  <>
    {T(650, 64, "POSES ESTÁNDAR", 40, 800)}
    {poses.map((p, i) => {
      const cx = (i % 5) * 260 + 130, cy = 110 + Math.floor(i / 5) * 420;
      return (
        <g key={p}>
          <Personaje quien="lex" pose={p} cara="neutral" x={cx} y={cy + 80} escala={0.9} sinObjeto={p !== "parado"} />
          {T(cx, cy + 380, p, 24, 800)}
        </g>
      );
    })}
  </>));

// 4) hoja de caras
const caras = ["neutral","feliz","alegre","enfocado","enojado","triste","sorprendido","pensativo","nervioso","cuestionador"] as const;
const lex = ELENCO.lex;
fs.writeFileSync(`${out}/hoja-caras.svg`, svg(5 * 220, 2 * 220 + 110,
  <>
    {T(550, 64, "CARAS ESTÁNDAR", 40, 800)}
    {caras.map((c, i) => {
      const cx = (i % 5) * 220 + 110, cy = 110 + Math.floor(i / 5) * 220;
      return (
        <g key={c}>
          <g transform={`translate(${cx} ${cy + 80}) scale(1.8)`}>
            <circle r={38} fill={lex.piel} stroke="#111" strokeWidth={4} />
            <PeloFrente estilo={lex.pelo.estilo} color={lex.pelo.color} />
            <Cara cara={c} piel={lex.piel} />
          </g>
          {T(cx, cy + 190, c, 22, 800)}
        </g>
      );
    })}
  </>));
console.log("ok");
