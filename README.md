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

## Orden de capas (interiores: 3 capas)
```tsx
<Escenario tipo="sala" />                                  {/* fondo: cuarto, tarima, silla del juez */}
<Personaje quien="juez" {...enMundo(0, 2.35, 350)} />      {/* detrás del estrado (elev. 350 = tarima) */}
<Escenario tipo="sala" capa="medio" />                      {/* estrado */}
<Personaje quien="mp" {...enMundo(-600, 1.75)} />          {/* detrás de su mesa */}
<Escenario tipo="sala" capa="frente" />                     {/* mesas de las partes */}
```
`enMundo(X, z, elev)` coloca en coordenadas del cuarto: X lateral (0 = centro), z profundidad (1 = borde inferior), elev = altura del piso donde está parado.

Posiciones recomendadas:
- sala: juez `enMundo(0, 2.35, 350)` · testigo `enMundo(0, 1.75)` · MP/víctima `enMundo(-600, 1.75)` · defensa/acusado `enMundo(600, 1.75)` espejo
- despacho: Lex `enMundo(0, 1.85)` (capa fondo→medio) · cliente `enMundo(-650, 1.3)` espejo (después de frente)
- aula: profesor/Lex `enMundo(600, 2.95)` (antes de medio) · estudiante en el pasillo `enMundo(-180, 1.6)` (después de medio)
- fiscalia: MP `enMundo(420, 1.95)` (antes de medio) · víctima `enMundo(-480, 1.55)` · policía `enMundo(-300, 2.5)`

Zona de texto: y 230–345. Abajo (y > 1750) se cubre con la interfaz de TikTok/Reels: no poner nada importante.

Archivos: `salida/escenarios/<id>.png` (ejemplo con personajes) y `<id>-vacio.png` (escenario solo). Hojas: `salida/hoja-interiores.png`, `salida/hoja-exteriores.png`.
Regenerar: `npm run escenarios`.

# Efectos (hechos del caso)

`src/efectos/` — piezas para ataques, choques y daños. Todas reciben `t` = frames desde que empieza el efecto.

| Efecto | Uso |
|---|---|
| `sacudida(t, fuerza, dur)` | devuelve `[dx, dy]` para sacudir la escena en un golpe |
| `<Impacto x y t texto="¡PUM!" />` | estrella con onomatopeya (¡PUM!, ¡CRASH!, ¡ZAS!) |
| `<LineasImpacto x y t />` | rayas que salen del punto de golpe |
| `<LineasVelocidad x y alto dir />` | rayas detrás de algo que se mueve |
| `<Grietas x y t />` + `<Fragmentos x y t piso />` | vidrio roto que cae |
| `<Humo x y t />` | polvo / humo de choque |
| `<Destello t color />` | flash de pantalla (blanco golpe, rojo ilícito, verde lícito) |
| `<Lanzado x1 y1 x2 y2 p>` + `<Piedra />` | objeto lanzado en arco |
| `<Signo x y t c="!" />` | ¡! o ¿? que rebota sobre un personaje |
| `<CarroLado X z />` (escenarios) | carro de lado sobre la calle transversal (cruce, z≈2.9) |

Ejemplos completos: `scripts/demo-hechos.tsx` (ataque en parque de noche, choque en cruce, aparador roto) y `scripts/demo-aula.tsx`. GIFs en `salida/demo-*.gif`.
Regla: `mezclarPose` ya limita t a 0–1.

# Plantillas (escenas listas) y compositor por guion

**Objetivo: un video nuevo = escribir `guion.json`.** Nada de dibujar escenarios ni programar animaciones desde cero.

`src/plantillas/` — cada plantilla es una escena completa animada (escenario + personajes + efectos + texto). Solo recibe `frame` y datos:

| plantilla | qué hace | props principales |
|---|---|---|
| `ataque` | agresor entra, empuja (¡PUM!), víctima retrocede y se defiende | `lugar`, `clima`, `agresor`, `victima`, `golpeEn`, `seDefiende` |
| `choque` | carro sale de la transversal y choca (¡CRASH!), testigo señala | `clima`, `testigo`, `choqueEn`, `colorA`, `colorB` |
| `dano` | lanza piedra a aparador, vidrio roto, alarma, huye | `clima`, `quien`, `rompeEn`, `huye`, `humo` (incendio adentro) |
| `exterior` | cualquier lugar/clima con 1–3 personajes que hablan | `lugar`, `clima`, `letrero` (solo juzgado), `personajes[{quien,x,yPie,pose,cara,espejo,habla}]` |
| `clase` | aula auditorio: Lex en tarima, estudiante pregunta | `habla`, `pantalla`, `tiza`, `lexCamina`, `manoArriba` |
| `explicacion` | Lex explica (despacho o neutro) + cita + dato pro | `escenario`, `pose`, `cara`, `cita{texto,referencia}`, `datoPro`, `acompanante` |
| `requisitos` | piezas que encajan; hueco rojo si falta una | `requisitos[]`, `activo`, `falta`, `completo` |
| `audiencia` | sala con juez, MP, defensa, testigo; golpe de mazo | `habla`, `mazoEn`, `mp`, `defensa`, `testigo`, `caras` |
| `comparacion` | dos columnas (A vs B) con filas que entran una por una; resumen lado a lado | `a`, `b`, `colorA`, `colorB`, `filas[{pregunta,a,b}]`, `en[]` |
| `fiscalia` | denuncia/entrevista con el MP | `habla`, `visitante`, `caraVisitante`, `policia` |

Todas aceptan `texto` + `tipo` (pregunta · regla · requisito · excepcion · ilicito · licito · cita) para el texto grande de arriba.
Todo está vivo solo: parpadeo, rebote al hablar, árboles que se mecen, hojas, pájaros, luciérnagas, lluvia que cae, nubes que avanzan, proyector, reloj.

## guion.json → video
```json
{ "escenas": [
  { "id": "s01", "plantilla": "ataque", "texto": "¿Delito?", "tipo": "pregunta",
    "props": { "lugar": "parque", "clima": "noche" }, "habla": "lex", "narracion": "…" },
  { "id": "s02", "plantilla": "clase", "texto": "¿Me puedo defender?",
    "props": { "habla": "estudiante", "pantalla": "Legítima defensa" }, "habla": "estudiante", "narracion": "…" },
  { "id": "s03", "plantilla": "requisitos", "texto": "1. Agresión real", "tipo": "requisito",
    "props": { "requisitos": ["Agresión real","Actual o inminente","Sin derecho","Necesidad","Medios racionales"], "activo": 1 } }
]}
```
Remotion: copiar `src/` y `remotion/` al proyecto, poner `guion.json` en la raíz, `src/duraciones.json` y `public/audio/<id>.mp3` (de Colab o ElevenLabs), y:
```
npx remotion render VideoDerecho out/video.mp4 --codec=h264
```
`remotion/VideoDerecho.tsx` une escenas con barrido de entrada, audio por escena, música opcional y el aviso legal.

**Boca sincronizada:** con los mp3 listos, `python voces-kit/visemas.py guion.json public/audio` → `src/visemas.json` (obligatorio: si no hay audio, déjalo con `{}`). `Root.tsx` lo lee y el compositor le pasa a cada escena su pista: en `clase` mueve la boca de quien habla; en `explicacion`, `requisitos` y `comparacion`, la de Lex; en `exterior`, la del personaje con `habla: true`. Cabeza y manos también siguen la voz.

**Sonidos:** `remotion/Sonido.tsx` pone solo el ambiente en exteriores (calle, parque, noche, lluvia; los interiores van sin ruido de fondo) y los efectos, a tiempo con la animación (subrayado de citas, gis, pasos, títulos, bloques, filas de tabla, dato pro, mazo, golpe, choque, vidrio, claxon, acierto, error, pregunta, cierre). `"sonidos": false` en el guion apaga todo; en una escena, apaga sus efectos. Volúmenes en `VOLUMEN`. Los mp3 se crean con `python scripts/sonidos.py` (síntesis propia, sin licencias de terceros).

**Música:** `remotion/Musica.tsx` pone una pieza original bajo la voz. En el guion: `"musica": "tranquila"`, `"curiosa"`, `"tension"`, `"alegre"`, `"urbana"`, `"documental"`, `"cumbia"`, `"misterio"`, o un archivo de `public/` (sin ese campo no hay música). Se componen con `python scripts/musica.py` (sintetizadas, sin muestras ni grabaciones de terceros).

**Firma escondida:** `MARCA` en `src/escenarios/base.tsx` (`@entiendetuderecho`) va discreta dentro de los escenarios: frente del escritorio del despacho, estrado de la sala, gis en el pizarrón del aula, pizarrón de la fiscalía, piso del neutro y esténcil en la banqueta de los exteriores. Sirve para reconocer los videos si alguien los resube.

Demos: `salida/demo-plantillas.gif` (mini video hecho solo con plantillas), `salida/demo-parque.gif` (parque vivo de día, noche y lluvia).


**Juzgado:** el edificio sale SIN nombre de institución. `letrero="…"` solo si el usuario lo confirma (ej. qué tribunal o poder judicial es).
