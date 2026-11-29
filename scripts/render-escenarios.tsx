import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "fs";
import { Personaje } from "../src/personajes";
import { Escenario, INTERIORES, LUGARES_INFO, CLIMAS, enPiso, enCalle, enMundo, TipoEscenario, Lugar, Clima } from "../src/escenarios";

const out = "salida/escenarios";
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
const P = (props: any, x: number, yPie: number, aj = 1) => <Personaje {...props} {...enPiso(x, yPie, aj)} />;
const C = (props: any, x: number, yPie: number) => <Personaje {...props} {...enCalle(x, yPie)} />;

const M = (props: any, X: number, z: number, elev = 0) => <Personaje {...props} {...enMundo(X, z, elev)} />;
const detras: Partial<Record<TipoEscenario, React.ReactElement>> = {
  sala: M({ quien: "juez", cara: "enfocado" }, 0, 2.35, 350),
  despacho: M({ quien: "lex", pose: "explicando", cara: "feliz", sinObjeto: true }, 0, 1.85),
  fiscalia: M({ quien: "mp", pose: "sosteniendo", cara: "enfocado" }, 420, 1.95),
  aula: M({ quien: "lex", pose: "explicando", cara: "feliz", sinObjeto: true }, 150, 1.72, 250),
  neutro: <>
    <text x={540} y={320} textAnchor="middle" fontFamily="Arial" fontWeight={900} fontSize={96} fill="#E0B43A" stroke="#111" strokeWidth={10} paintOrder="stroke">¿Qué es el amparo?</text>
    <Personaje quien="lex" pose="explicando" x={540} y={1380 - 252 * 2} escala={2} />
  </>,
};
const medio: Partial<Record<TipoEscenario, React.ReactElement>> = {
  sala: <>{M({ quien: "testigoMujer", pose: "juramento" }, 0, 1.75)}{M({ quien: "mp", pose: "sosteniendo" }, -600, 1.75)}{M({ quien: "lex", pose: "parado", cara: "enfocado", espejo: true, sinObjeto: true }, 600, 1.75)}</>,
  aula: <>{M({ quien: "estudiante", pose: "juramento", cara: "cuestionador", sinObjeto: true }, -420, 1.3, 140)}</>,
  fiscalia: <>{M({ quien: "victima" }, -480, 1.55)}</>,
  despacho: <></>,
};
const repartoExt: Record<Lugar, React.ReactElement> = {
  colonia: <>{C({ quien: "policia", espejo: true }, 470, 1330)}{C({ quien: "testigoHombre", pose: "senalando", cara: "sorprendido" }, 230, 1760)}</>,
  comercial: <>{C({ quien: "acusado", espejo: true }, 460, 1380)}{C({ quien: "testigoMujer", pose: "explicando" }, 250, 1740)}</>,
  parque: <>{C({ quien: "testigoHombre", pose: "explicando", espejo: true }, 620, 1420)}{C({ quien: "victima", cara: "triste" }, 330, 1780)}</>,
  juzgado: <>{C({ quien: "acusado", espejo: true }, 640, 1400)}{C({ quien: "lex", cara: "feliz" }, 300, 1760)}</>,
  cruce: <>{C({ quien: "testigoMujer", pose: "senalando", espejo: true }, 560, 1420)}{C({ quien: "policia", pose: "explicando" }, 240, 1770)}</>,
};

const interior = (t: TipoEscenario) => <><Escenario tipo={t} />{detras[t]}<Escenario tipo={t} capa="medio" />{medio[t]}<Escenario tipo={t} capa="frente" /></>;
const exterior = (l: Lugar, c: Clima) => <><Escenario tipo="exterior" lugar={l} clima={c} />{repartoExt[l]}<Escenario tipo="exterior" lugar={l} clima={c} capa="frente" /></>;
const svg = (body: React.ReactElement, w = 1080, h = 1920) =>
  renderToStaticMarkup(<svg xmlns="http://www.w3.org/2000/svg" width={w} height={h} viewBox={`0 0 ${w} ${h}`}>{body}</svg>);

for (const e of INTERIORES) {
  fs.writeFileSync(`${out}/${e.id}.svg`, svg(interior(e.id)));
  fs.writeFileSync(`${out}/${e.id}-vacio.svg`, svg(<><Escenario tipo={e.id} /><Escenario tipo={e.id} capa="medio" /><Escenario tipo={e.id} capa="frente" /></>));
}
for (const l of LUGARES_INFO) for (const c of CLIMAS) {
  fs.writeFileSync(`${out}/exterior-${l.id}-${c}.svg`, svg(exterior(l.id, c)));
  fs.writeFileSync(`${out}/exterior-${l.id}-${c}-vacio.svg`, svg(<><Escenario tipo="exterior" lugar={l.id} clima={c} /><Escenario tipo="exterior" lugar={l.id} clima={c} capa="frente" /></>));
}

const Mini: React.FC<{ x: number; y: number; s: number; i: string; children: React.ReactNode }> = ({ x, y, s, i, children }) => (
  <g>
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <clipPath id={`c${i}`}><rect width={1080} height={1920} /></clipPath>
      <g clipPath={`url(#c${i})`}>{children}</g>
    </g>
    <rect x={x} y={y} width={1080 * s} height={1920 * s} fill="none" stroke="#111" strokeWidth={3} />
  </g>
);
const T = (x: number, y: number, t: string, s = 22, w = 800, c = "#222") =>
  <text x={x} y={y} textAnchor="middle" fontFamily="Arial" fontWeight={w} fontSize={s} fill={c}>{t}</text>;

// hoja interiores
{
  const s = 0.3, w = 1080 * s, h = 1920 * s, g = 30, W = INTERIORES.length * (w + g) + g;
  fs.writeFileSync("salida/hoja-interiores.svg", svg(<>
    <rect width={W} height={h + 170} fill="#F7EFE3" />{T(W / 2, 58, "INTERIORES", 38)}
    {INTERIORES.map((e, i) => { const x = g + i * (w + g); return <g key={e.id}><Mini x={x} y={90} s={s} i={`i${i}`}>{interior(e.id)}</Mini>{T(x + w / 2, h + 125, e.nombre)}{T(x + w / 2, h + 152, `id: ${e.id}`, 16, 400, "#666")}</g>; })}
  </>, W, h + 170));
}
// hoja exteriores
{
  const s = 0.2, w = 1080 * s, h = 1920 * s, g = 24, lab = 190, W = lab + CLIMAS.length * (w + g) + g, H = 130 + LUGARES_INFO.length * (h + g);
  fs.writeFileSync("salida/hoja-exteriores.svg", svg(<>
    <rect width={W} height={H} fill="#F7EFE3" />{T(W / 2, 54, "EXTERIORES — lugar × clima", 36)}
    {CLIMAS.map((c, j) => T(lab + g + j * (w + g) + w / 2, 110, c, 24))}
    {LUGARES_INFO.map((l, i) => (
      <g key={l.id}>
        {T(lab / 2 + 10, 130 + i * (h + g) + h / 2, l.nombre, 22)}
        {T(lab / 2 + 10, 130 + i * (h + g) + h / 2 + 26, l.id, 16, 400, "#666")}
        {CLIMAS.map((c, j) => <Mini key={c} x={lab + g + j * (w + g)} y={130 + i * (h + g)} s={s} i={`e${i}${j}`}>{exterior(l.id, c)}</Mini>)}
      </g>
    ))}
  </>, W, H));
}
console.log("ok");
