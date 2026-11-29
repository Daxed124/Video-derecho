import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "fs";
import { Personaje, POSES, mezclarPose } from "../src/personajes";
import { Escenario, enCalle, CarroLado, CarroAtras } from "../src/escenarios";
import { Impacto, LineasImpacto, LineasVelocidad, Grietas, Fragmentos, Humo, Destello, Lanzado, Piedra, Signo, sacudida, easeOut } from "../src/efectos";

const out = (nombre: string, frames: React.ReactElement[]) => {
  fs.mkdirSync(`build/${nombre}`, { recursive: true });
  frames.forEach((f, i) => fs.writeFileSync(`build/${nombre}/f${String(i).padStart(3, "0")}.svg`,
    renderToStaticMarkup(<svg xmlns="http://www.w3.org/2000/svg" width={1080} height={1920} viewBox="0 0 1080 1920">{f}</svg>)));
};
const Titulo: React.FC<{ t: number; texto: string }> = ({ t, texto }) => t < 0 ? null :
  <text x={540} y={300} textAnchor="middle" fontFamily="Arial" fontWeight={900} fontSize={86 * Math.min(1, 0.6 + t * 0.1)} fill="#FFFFFF" stroke="#111" strokeWidth={10} paintOrder="stroke">{texto}</text>;
const lerp = (a: number, b: number, p: number) => a + (b - a) * Math.max(0, Math.min(1, p));

/* 1) ATAQUE — parque de noche */
{
  const F: React.ReactElement[] = [];
  for (let i = 0; i < 48; i++) {
    const [sx, sy] = sacudida(i - 16);
    const xa = lerp(1000, 590, easeOut(i / 12));
    const paso = i < 12 ? Math.abs(Math.sin(i * 1.3)) * 10 : 0;
    const poseA = i < 13 ? POSES.parado : mezclarPose(POSES.parado, POSES.senalando, (i - 13) / 3);
    const golpe = easeOut((i - 16) / 4) * (1 - easeOut((i - 22) / 8));
    const v = enCalle(330, 1760);
    F.push(<g key={i}>
      <g transform={`translate(${sx} ${sy})`}>
        <Escenario tipo="exterior" lugar="parque" clima="noche" />
        <g transform={`translate(${-45 * golpe} 0) rotate(${-10 * golpe} ${v.x} 1760)`}>
          <Personaje quien="victima" {...v} pose={i < 28 ? "parado" : mezclarPose(POSES.parado, POSES.defendiendo, (i - 28) / 5)} cara={i < 16 ? "neutral" : i < 28 ? "sorprendido" : "enojado"} />
        </g>
        <g transform={`translate(0 ${-paso})`}><Personaje quien="acusado" {...enCalle(xa, 1720)} espejo pose={poseA} cara="enojado" /></g>
        {i < 12 && <LineasVelocidad x={xa + 90} y={1700} alto={420} dir={-1} />}
        <LineasImpacto x={440} y={1420} t={i - 16} />
        <Impacto x={430} y={1380} t={i - 16} s={0.9} />
        <Signo x={300} y={1180} t={i - 18} c="!" />
        <Escenario tipo="exterior" lugar="parque" clima="noche" capa="frente" />
      </g>
      <Destello t={i - 16} />
      <Titulo t={i - 32} texto="¿Te puedes defender?" />
    </g>);
  }
  out("ataque", F);
}

/* 2) CHOQUE — cruce de día */
{
  const F: React.ReactElement[] = [];
  for (let i = 0; i < 48; i++) {
    const [sx, sy] = sacudida(i - 14, 18);
    const pa = Math.min(1, Math.pow(i / 14, 1.6));
    const XA = i <= 14 ? lerp(-3000, -200, pa) : -200 - 60 * easeOut((i - 14) / 6);
    const empuje = easeOut((i - 14) / 8);
    const w = enCalle(260, 1760);
    F.push(<g key={i}>
      <g transform={`translate(${sx} ${sy})`}>
        <Escenario tipo="exterior" lugar="cruce" clima="dia" />
        <CarroAtras X={900 + 220 * empuje} z={2.9} color="#E53935" />
        <clipPath id={`c${i}`}><rect x={250} y={0} width={1080} height={1920} /></clipPath>
        <g clipPath={`url(#c${i})`}>
          <CarroLado X={XA} z={2.9} color="#3E8ED0" rot={i > 14 ? -3 * (1 - empuje) : 0} />
          {i < 14 && <LineasVelocidad x={540 + (XA - 700) / 2.9} y={1317} alto={150} dir={1} largo={120} />}
        </g>
        <Humo x={720} y={1200} t={i - 14} s={0.8} />
        <Fragmentos x={720} y={1180} t={i - 14} piso={1320} n={8} />
        <Impacto x={720} y={1150} t={i - 14} s={0.75} texto="¡CRASH!" />
        <Personaje quien="testigoMujer" {...w} pose={i < 18 ? "parado" : mezclarPose(POSES.parado, POSES.senalando, (i - 18) / 4)} cara={i < 15 ? "neutral" : "sorprendido"} />
        <Signo x={w.x} y={w.y - 140} t={i - 16} c="!" />
        <Escenario tipo="exterior" lugar="cruce" clima="dia" capa="frente" />
      </g>
      <Destello t={i - 14} />
      <Titulo t={i - 30} texto="¿Quién paga los daños?" />
    </g>);
  }
  out("choque", F);
}

/* 3) DAÑO — romper un aparador en la calle comercial */
{
  const F: React.ReactElement[] = [];
  const [vx, vy] = [180, 1270];
  for (let i = 0; i < 48; i++) {
    const [sx, sy] = sacudida(i - 18, 8, 8);
    const huye = easeOut((i - 26) / 12);
    const xa = lerp(560, 1250, huye);
    const pose = i < 4 ? POSES.parado : i < 10 ? mezclarPose(POSES.parado, POSES.sosteniendo, (i - 4) / 4) : i < 26 ? mezclarPose(POSES.sosteniendo, POSES.senalando, (i - 10) / 2) : POSES.parado;
    const alarma = i >= 20 && Math.floor((i - 20) / 3) % 2 === 0;
    const a = enCalle(xa, 1700);
    F.push(<g key={i}>
      <g transform={`translate(${sx} ${sy})`}>
        <Escenario tipo="exterior" lugar="comercial" clima="dia" />
        {i >= 18 && <polygon points="158,1080 199,1110 199,1475 158,1502" fill="#FFFFFF" opacity={0.25} />}
        <Grietas x={vx} y={vy} t={i - 18} r={70} />
        <Fragmentos x={vx} y={vy} t={i - 18} piso={1500} n={10} />
        <Lanzado x1={a.x - 110 * a.escala} y1={a.y + 70 * a.escala} x2={vx} y2={vy} p={(i - 10) / 8} alto={160}><Piedra /></Lanzado>
        <g transform={`translate(0 ${i > 26 ? -Math.abs(Math.sin(i * 1.4)) * 12 : 0})`}>
          <Personaje quien="acusado" {...a} espejo={i < 26} pose={pose} cara={i < 20 ? "enojado" : "nervioso"} sinObjeto />
        </g>
        {i > 26 && <LineasVelocidad x={xa - 90} y={1680} alto={400} dir={1} />}
        <Impacto x={vx + 40} y={vy - 60} t={i - 18} s={0.6} texto="¡CRASH!" />
        <Escenario tipo="exterior" lugar="comercial" clima="dia" capa="frente" />
      </g>
      {alarma && <rect width={1080} height={1920} fill="#E53935" opacity={0.16} />}
      <Titulo t={i - 30} texto="¿Daño en propiedad ajena?" />
    </g>);
  }
  out("dano", F);
}
console.log("ok");
