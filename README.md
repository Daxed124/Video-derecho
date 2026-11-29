# Video-derecho — estándar de modelos, escenarios y voces

Paquete oficial para los videos animados de derecho (skill `video-derecho`).

- `src/personajes/` — elenco stickman 2D (Lex y 10 más), poses, caras.
- `src/escenarios/` — 5 interiores + exteriores (5 lugares × 4 climas), profundidad con `enPiso`.
- `salida/` — hojas de referencia PNG/SVG y cada personaje/escenario suelto.
- `voces-kit/` — notebooks de Colab para crear y generar voces gratis (Qwen + Chatterbox).
- `voces/` — voces oficiales del elenco (`<id>.wav`).

Uso en un proyecto Remotion: copiar `src/personajes` y `src/escenarios` a `src/` del proyecto.

---

# Estándar de modelos — Videos de derecho

Estilo: stickman 2D, cabeza redonda, traje y ropa con contorno negro `#111`, extremidades tipo tubo con codo y rodilla, fondo crema `#F7EFE3`.

## Contenido
- `src/personajes/` — librería React/SVG lista para Remotion.
  - `elenco.ts` — fichas de los 11 personajes (piel, pelo, ropa, lentes, accesorios, pose y cara base).
  - `poses.ts` — 10 poses (codo + mano por brazo) y `mezclarPose()` para animar.
  - `caras.tsx` — 10 expresiones + parpadeo.
  - `pelos.tsx`, `ropa.tsx`, `accesorios.tsx` — piezas.
  - `paleta.ts` — colores y grosores oficiales.
  - `Personaje.tsx` — componente único.
- `salida/svg/` — cada personaje en SVG suelto (fondo transparente), para Canva, Figma o miniaturas.
- `salida/hoja-*.png|svg` — hojas de referencia: elenco, poses, caras.
- `ejemplos/EscenaEjemplo.tsx` — uso en Remotion.

## Uso
```tsx
<Personaje quien="lex" pose="explicando" cara="feliz" x={540} y={800} escala={2} />
<Personaje quien="mp" pose="senalando" espejo />           // mira a la izquierda
<Personaje quien="juez" parpadeo={1} rebote={-3} />
```
Props: `quien`, `pose` (nombre u objeto), `cara`, `x`, `y` (centro de la cabeza), `escala`, `espejo`, `parpadeo` (0–1), `rebote` (px), `sinObjeto`.

Medidas a escala 1: cabeza r=38, de coronilla a suela ≈ 300 px. En lienzo 1080x1920 usar escala 1.4–2.4.

## Elenco (ids)
lex · acusado · juez · estudiante · perita · testigoMujer · testigoHombre · mp · victima · policia · actuario

Roles que reutilizan modelo: juez de control / enjuiciamiento / ejecución = `juez` (cambiar plaquita). Defensor, asesor jurídico, abogado del actor = `lex` u otra ficha con traje de otro color. Actor / demandado / quejoso = `testigoHombre`, `testigoMujer`, `victima` con plaquita.

## Poses
parado · explicando · senalando · juramento · pensando · defendiendo · manosJuntas · sosteniendo · mazo · mostrar

## Caras
neutral · feliz · alegre · enfocado · enojado · triste · sorprendido · pensativo · nervioso · cuestionador

## Agregar personaje nuevo
1. Copiar una ficha en `elenco.ts`, cambiar `id`, piel (`piel1`–`piel5`), pelo, ropa, accesorios.
2. Si necesita pieza nueva (pelo, ropa, objeto), agregarla al archivo de piezas y al tipo en `tipos.ts`.
3. `npm run hojas` para regenerar SVG y hojas.

## Regenerar hojas
```
npm install
npm run hojas
```

# Escenarios

`src/escenarios/` — lienzo 1080x1920.

## Interiores (cuarto con profundidad)
| id | Escenario | Uso |
|---|---|---|
| sala | Sala de audiencias | Juicio oral, audiencias, sentencia |
| despacho | Despacho de Lex | Explicar conceptos, asesoría |
| aula | Aula | Estudiante pregunta, teoría |
| fiscalia | Fiscalía / MP | Denuncia, investigación |
| neutro | Neutro | Diagramas, citas, listas |

## Exteriores = lugar × clima (20 combinaciones)
`<Escenario tipo="exterior" lugar="cruce" clima="lluvia" />`
- lugar: `colonia` · `comercial` · `parque` · `juzgado` · `cruce`
- clima: `dia` · `atardecer` · `noche` · `lluvia`

## Profundidad: usar `enPiso`
El piso va de y=1100 (fondo, chico) a y=1920 (cámara, grande).
```tsx
import { enPiso } from "./src/escenarios";
<Personaje quien="lex" {...enPiso(540, 1700)} />          // cerca
<Personaje quien="mp"  {...enPiso(300, 1250)} />          // lejos
```
Exteriores (perspectiva de calle, horizonte y=1000): usar `enCalle(x, yPie)`, NO `enPiso`.
```tsx
import { enCalle } from "./src/escenarios";
<Personaje quien="lex" {...enCalle(300, 1760)} />   // cerca, banqueta
<Personaje quien="mp"  {...enCalle(470, 1350)} />   // lejos
```
Banqueta izquierda = zona de personajes (x ≈ 200–650 cerca; más al centro conforme se alejan). La calle queda a la derecha.

## Orden de capas
```tsx
<Escenario tipo="sala" />                                   {/* fondo */}
<Personaje quien="juez" x={540} y={760} escala={1.1} />    {/* detrás del mueble */}
<Escenario tipo="sala" capa="frente" />                     {/* estrado, mesas, lluvia, tinte noche */}
<Personaje quien="lex" {...enPiso(850, 1500)} espejo />    {/* delante del mueble */}
```
Posiciones recomendadas:
- sala: juez `x=540 y=760 escala=1.1`; partes detrás de mesas `enPiso(230|850, 1500)`
- despacho: Lex detrás del escritorio `enPiso(540, 1340)`
- fiscalia: MP detrás del escritorio `enPiso(640, 1370)`; visitante `enPiso(230, 1700)`
- aula: `enPiso(x, 1250..1600)`

Zona de texto: y 230–345. Abajo (y > 1750) se cubre con la interfaz de TikTok/Reels: no poner nada importante.

Archivos: `salida/escenarios/<id>.png` (ejemplo con personajes) y `<id>-vacio.png` (escenario solo). Hojas: `salida/hoja-interiores.png`, `salida/hoja-exteriores.png`.
Regenerar: `npm run escenarios`.
