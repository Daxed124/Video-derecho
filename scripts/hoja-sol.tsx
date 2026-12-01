// Hoja de prueba: los 5 exteriores de día y al atardecer, sin sol y con sol y sombra, lado a lado.
// Uso: npx esbuild scripts/hoja-sol.tsx --bundle --platform=node --jsx=automatic --outfile=build/hoja-sol.cjs && node build/hoja-sol.cjs
// Sale salida/prueba-sol.html (abrir o capturar con Chrome).
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "fs";
import { Personaje } from "../src/personajes";
import { Escenario, LUGARES_INFO, enCalle, Lugar, Clima, FICHAS_CLIMA } from "../src/escenarios";

const C = (props: any, x: number, yPie: number) => <Personaje {...props} {...enCalle(x, yPie)} />;
const reparto: Record<Lugar, React.ReactElement> = {
  colonia: <>{C({ quien: "policia", espejo: true }, 470, 1330)}{C({ quien: "testigoHombre", pose: "senalando", cara: "sorprendido" }, 230, 1760)}</>,
  comercial: <>{C({ quien: "acusado", espejo: true }, 460, 1380)}{C({ quien: "testigoMujer", pose: "explicando" }, 250, 1740)}</>,
  parque: <>{C({ quien: "testigoHombre", pose: "explicando", espejo: true }, 620, 1420)}{C({ quien: "victima", cara: "triste" }, 330, 1780)}</>,
  juzgado: <>{C({ quien: "acusado", espejo: true }, 640, 1400)}{C({ quien: "lex", cara: "feliz" }, 300, 1760)}</>,
  cruce: <>{C({ quien: "testigoMujer", pose: "senalando", espejo: true }, 560, 1420)}{C({ quien: "policia", pose: "explicando" }, 240, 1770)}</>,
};
const CLIMAS_SOL: Clima[] = ["dia", "atardecer"];
const guardado = { dia: FICHAS_CLIMA.dia.sol, atardecer: FICHAS_CLIMA.atardecer.sol };
const escena = (l: Lugar, c: Clima, conSol: boolean) => {
  FICHAS_CLIMA[c].sol = conSol ? guardado[c as "dia" | "atardecer"] : undefined;
  const html = renderToStaticMarkup(
    <svg xmlns="http://www.w3.org/2000/svg">
      <Escenario tipo="exterior" lugar={l} clima={c} t={60} />
      {reparto[l]}
      <Escenario tipo="exterior" lugar={l} clima={c} capa="frente" t={60} />
    </svg>,
  ).replace(/^<svg[^>]*>|<\/svg>$/g, "");
  FICHAS_CLIMA[c].sol = guardado[c as "dia" | "atardecer"];
  return html;
};

const s = 0.2, w = 1080 * s, h = 1920 * s, g = 12, par = 2 * w + g, gp = 36, lab = 150;
const W = lab + CLIMAS_SOL.length * (par + gp), H = 150 + LUGARES_INFO.length * (h + 26);
const T = (x: number, y: number, t: string, sz = 22, wt = 800, c = "#222") =>
  `<text x="${x}" y="${y}" text-anchor="middle" font-family="Arial" font-weight="${wt}" font-size="${sz}" fill="${c}">${t}</text>`;
let b = `<rect width="${W}" height="${H}" fill="#F7EFE3"/>` + T(W / 2, 48, "SOL Y SOMBRA — sin sol vs con sol", 30);
CLIMAS_SOL.forEach((c, j) => {
  const x0 = lab + j * (par + gp);
  b += T(x0 + par / 2, 94, c, 26) + T(x0 + w / 2, 124, "sin sol", 18, 700, "#666") + T(x0 + w + g + w / 2, 124, "CON SOL", 18, 800, "#7a3b6b");
});
let n = 0;
LUGARES_INFO.forEach((l, i) => {
  const y = 138 + i * (h + 26);
  b += T(lab / 2, y + h / 2, l.nombre, 19);
  CLIMAS_SOL.forEach((c, j) => [false, true].forEach((conSol, k) => {
    const x = lab + j * (par + gp) + k * (w + g), id = n++;
    const inner = escena(l.id, c, conSol).replace(/id="([^"]+)"/g, `id="$1-${id}"`).replace(/url\(#([^)]+)\)/g, `url(#$1-${id})`);
    b += `<g transform="translate(${x} ${y}) scale(${s})"><clipPath id="k${id}"><rect width="1080" height="1920"/></clipPath><g clip-path="url(#k${id})">${inner}</g></g>`;
    b += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${conSol ? "#7a3b6b" : "#111"}" stroke-width="3"/>`;
  }));
});
fs.mkdirSync("salida", { recursive: true });
fs.writeFileSync("salida/prueba-sol.html", `<!doctype html><html><body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${b}</svg></body></html>`);
console.log(`ok ${Math.round(W)}x${Math.round(H)}`);
