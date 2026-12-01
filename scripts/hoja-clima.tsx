// Hoja de prueba: exteriores con la atmósfera de siempre contra la nueva (ficha de clima), lado a lado.
// Uso: npx esbuild scripts/hoja-clima.tsx --bundle --platform=node --jsx=automatic --outfile=build/hoja-clima.cjs && node build/hoja-clima.cjs
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "fs";
import { Personaje } from "../src/personajes";
import { Escenario, LUGARES_INFO, CLIMAS, enCalle, Lugar, Clima, usarAtmosfera } from "../src/escenarios";

const C = (props: any, x: number, yPie: number) => <Personaje {...props} {...enCalle(x, yPie)} />;
const reparto: Record<Lugar, React.ReactElement> = {
  colonia: <>{C({ quien: "policia", espejo: true }, 470, 1330)}{C({ quien: "testigoHombre", pose: "senalando", cara: "sorprendido" }, 230, 1760)}</>,
  comercial: <>{C({ quien: "acusado", espejo: true }, 460, 1380)}{C({ quien: "testigoMujer", pose: "explicando" }, 250, 1740)}</>,
  parque: <>{C({ quien: "testigoHombre", pose: "explicando", espejo: true }, 620, 1420)}{C({ quien: "victima", cara: "triste" }, 330, 1780)}</>,
  juzgado: <>{C({ quien: "acusado", espejo: true }, 640, 1400)}{C({ quien: "lex", cara: "feliz" }, 300, 1760)}</>,
  cruce: <>{C({ quien: "testigoMujer", pose: "senalando", espejo: true }, 560, 1420)}{C({ quien: "policia", pose: "explicando" }, 240, 1770)}</>,
};
// cada escena se dibuja con su atmósfera (el render es síncrono: el interruptor se fija justo antes)
const exterior = (l: Lugar, c: Clima, nueva: boolean) => {
  usarAtmosfera(nueva);
  const fondo = <Escenario tipo="exterior" lugar={l} clima={c} />;
  const frente = <Escenario tipo="exterior" lugar={l} clima={c} capa="frente" />;
  return renderToStaticMarkup(<g>{fondo}{reparto[l]}{frente}</g>);
};

const s = 0.17, w = 1080 * s, h = 1920 * s, g = 14, par = 2 * w + g, gp = 34, lab = 150;
const W = lab + CLIMAS.length * (par + gp), H = 150 + LUGARES_INFO.length * (h + 30);
let cuerpo = "";
const T = (x: number, y: number, t: string, sz = 22, wt = 800, c = "#222") =>
  `<text x="${x}" y="${y}" text-anchor="middle" font-family="Arial" font-weight="${wt}" font-size="${sz}" fill="${c}">${t}</text>`;
cuerpo += `<rect width="${W}" height="${H}" fill="#F7EFE3"/>`;
cuerpo += T(W / 2, 50, "PRUEBA DE CLIMA — ANTES vs NUEVO (cielo degradado · niebla de lejanía · sombras de color)", 30);
CLIMAS.forEach((c, j) => {
  const x0 = lab + j * (par + gp);
  cuerpo += T(x0 + par / 2, 96, c, 26);
  cuerpo += T(x0 + w / 2, 126, "antes", 18, 700, "#666") + T(x0 + w + g + w / 2, 126, "NUEVO", 18, 800, "#7a3b6b");
});
LUGARES_INFO.forEach((l, i) => {
  const y = 140 + i * (h + 30);
  cuerpo += T(lab / 2, y + h / 2, l.nombre, 20);
  CLIMAS.forEach((c, j) => {
    [false, true].forEach((nueva, k) => {
      const x = lab + j * (par + gp) + k * (w + g), id = `c${i}${j}${k}`;
      cuerpo += `<g transform="translate(${x} ${y}) scale(${s})"><clipPath id="${id}"><rect width="1080" height="1920"/></clipPath><g clip-path="url(#${id})">${exterior(l.id, c, nueva)}</g></g>`;
      cuerpo += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${nueva ? "#7a3b6b" : "#111"}" stroke-width="3"/>`;
    });
  });
});
usarAtmosfera(false);
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${cuerpo}</svg>`;
fs.writeFileSync("salida/prueba-clima.svg", svg);
fs.writeFileSync("salida/prueba-clima.html", `<!doctype html><html><body style="margin:0">${svg}</body></html>`);
// una escena grande para verla de cerca
const grande = (nueva: boolean) => `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">${exterior("colonia", "atardecer", nueva)}</svg>`;
fs.writeFileSync("salida/prueba-clima-cerca.html", `<!doctype html><html><body style="margin:0;display:flex;gap:0">${grande(false)}${grande(true)}</body></html>`);
usarAtmosfera(false);
console.log(`ok ${Math.round(W)}x${Math.round(H)}`);
