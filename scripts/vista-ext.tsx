import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "fs";
import { Escenario } from "../src/escenarios";

/** Vista rápida de exteriores: node build/vista-ext.cjs colonia,comercial dia  → build/vista/<lugar>-<clima>.svg */
const lugares = (process.argv[2] ?? "colonia,comercial,juzgado,cruce").split(",");
const clima = (process.argv[3] ?? "dia") as any;
fs.mkdirSync("build/vista", { recursive: true });
for (const l of lugares) {
  const svg = renderToStaticMarkup(
    <svg xmlns="http://www.w3.org/2000/svg" width={1080} height={1920} viewBox="0 0 1080 1920">
      <Escenario tipo="exterior" lugar={l as any} clima={clima} />
      <Escenario tipo="exterior" lugar={l as any} clima={clima} capa="frente" />
    </svg>
  );
  fs.writeFileSync(`build/vista/${l}-${clima}.svg`, svg);
}
