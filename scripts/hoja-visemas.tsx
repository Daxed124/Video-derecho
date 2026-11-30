import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "fs";
import { Cara } from "../src/personajes/caras";
import { VISEMAS } from "../src/personajes/boca";

const L = Object.keys(VISEMAS);
const svg = renderToStaticMarkup(
  <svg xmlns="http://www.w3.org/2000/svg" width={1200} height={640} viewBox="0 0 1200 640">
    <rect width={1200} height={640} fill="#F7EFE3" />
    {L.map((k, i) => (
      <g key={k} transform={`translate(${150 + (i % 4) * 300} ${150 + Math.floor(i / 4) * 300}) scale(4.2)`}>
        <circle r={32} fill="#F5C9A5" stroke="#111" strokeWidth={3} />
        <Cara cara="feliz" piel="#F5C9A5" boca={VISEMAS[k]} />
        <text y={-36} x={0} textAnchor="middle" fontFamily="Arial" fontWeight={900} fontSize={9}>{k}</text>
      </g>
    ))}
  </svg>
);
fs.writeFileSync("build/hoja-visemas.svg", svg);
