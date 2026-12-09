---
name: "video-derecho"
description: "Hacer videos verticales animados que explican temas de derecho (conceptos, procesos, figuras jurídicas) para estudiantes de licenciatura o maestría, con el elenco stickman 2D (Lex) y escenarios estándar, voz en español y Remotion."
---

# Video "derecho explicado"

Videos verticales 9:16 (1080x1920, 30 fps) de **35 a 60 s** (temas largos: en partes, "Parte 1, 2, 3"). Explican una figura jurídica, un principio o un procedimiento con un **caso de la vida real**, en ciclos de **caso → regla → requisitos clave → excepción → cierre con pregunta**. Narración en español y textos grandes en pantalla.

## Formato que retiene en TikTok (datos reales, dic 2026)

Los primeros videos (2–4 min, arranque con fundido, toma abierta, títulos vagos como "¿Delito?") perdieron a la mayoría de la gente en el **segundo 1–2**: 0–2.6 % los vio completos. A quien se quedó sí le gustaron (≈7 % de me gusta). Por eso:

- **Cuadro 0 = el caso.** La voz arranca con una situación concreta y personal ("Un ladrón se mete a tu casa y lo golpeas. ¿Te pueden meter a la cárcel?"). La primera escena **no lleva fundido ni barrido**, va en primer plano (`"zoom": [1.55, 1.4, 1500]`) y algo pasa en el primer segundo (golpe, señalamiento).
- **Título concreto** de 2–4 palabras y **máximo ~17 caracteres** (si no, se corta): "¿Vas a la cárcel?", "¿Te detuvieron?". Nada de conceptos de clase como título.
- **Solo lo que responde el caso:** 2–4 requisitos o derechos clave, no la lista completa. El detalle va en otra parte de la serie.
- **Cierre con pregunta** que invite a comentar ("¿Tú qué harías?", "¿Lo sabías?") y, si es serie, "Parte 2 en mi perfil".
- **El aviso legal** va discreto (el compositor lo pone) y en la descripción; nunca tapa el gancho.
- **Publicar uno al día.** Subir varios el mismo día reparte la prueba inicial de TikTok entre todos.
- **Descripción** con el caso como pregunta + hashtags (#derechomexicano y el tema).

**Regla de oro: no se inventan personajes, escenarios ni animaciones.** Todo sale del paquete estándar, en el repo **https://github.com/Daxed124/Video-derecho**. Un video nuevo es, sobre todo, escribir el `guion.json`: cada escena elige una **plantilla** ya animada.

## 0. Paquete estándar (obligatorio)

```bash
git clone --depth 1 https://github.com/Daxed124/Video-derecho.git paquete
```

Si no hay acceso a GitHub, busca `video-derecho-repo.zip` o `modelos-derecho.zip` en los archivos del usuario; si tampoco está, pídelo.

Lee `paquete/README.md` y mira las hojas `paquete/salida/hoja-*.png` y los GIFs `paquete/salida/demo-*.gif` antes de escribir el guion.

Contenido:
- `src/personajes/`: elenco, poses y caras.
- `src/escenarios/`: interiores 3D y exteriores, con animación ambiental.
- `src/efectos/`: golpes, choques, vidrio roto, humo, destellos, objetos lanzados.
- `src/plantillas/`: escenas completas listas y el renderer por guion (`EscenaDeGuion`).
- `remotion/`: compositor que arma el video desde `guion.json`.
- `voces/`: voces oficiales del elenco.
- `voces-kit/`: notebooks de Colab.
- `npm run revisar`: chequeo de tipos.

**Si agregas algo** (personaje, pose, escenario, efecto o plantilla), hazlo en el repo. Respeta el estilo, regenera las hojas (`npm run hojas`, `npm run escenarios`), corre `npm run revisar` y haz commit y push a `main` con permiso del usuario. Avisa qué agregaste. Nunca lo dibujes suelto dentro de un video.

**Elenco (ids):**
- `lex`: abogado protagonista y narrador.
- `acusado`.
- `juez`: sirve para juez de control, de enjuiciamiento, de ejecución o civil; distinguir con una plaquita.
- `estudiante`.
- `perita`.
- `testigoMujer`, `testigoHombre`.
- `mp`: Ministerio Público o fiscal.
- `victima`.
- `policia`.
- `actuario`.

Actor, demandado, quejoso o tercero se toman de los testigos o de la víctima, con plaquita. Defensor o asesor jurídico es `lex`.

**Poses:** `parado` · `explicando` · `senalando` · `juramento` · `pensando` · `defendiendo` · `manosJuntas` · `sosteniendo` · `mazo` · `mostrar`.

**Caras:** `neutral` · `feliz` · `alegre` · `enfocado` · `enojado` · `triste` · `sorprendido` · `pensativo` · `nervioso` · `cuestionador`.

## 1. Plantillas (usar siempre que se pueda)

Cada plantilla es una escena completa animada (escenario + personajes + efectos + texto). Recibe `frame` y unos datos (`props`). Todas aceptan `texto` y `tipo`, que es el texto grande de arriba.

| plantilla | para qué | props |
|---|---|---|
| `ataque` | gancho de agresión o riña: entra el agresor, ¡PUM!, la víctima retrocede y se defiende | `lugar`, `clima`, `agresor`, `victima`, `golpeEn`, `seDefiende`, `onomatopeya` |
| `choque` | accidente de tránsito: ¡CRASH!, humo, la testigo señala | `clima`, `testigo`, `choqueEn`, `colorA`, `colorB` |
| `dano` | daño en propiedad: piedra al aparador, vidrio roto, alarma, huye | `clima`, `quien`, `rompeEn`, `huye` |
| `exterior` | cualquier lugar y clima con 1–3 personajes | `lugar`, `clima`, `personajes[{quien,x,yPie,pose,cara,espejo,habla}]` |
| `clase` | aula de facultad: Lex en la tarima y el estudiante pregunta | `habla` (`lex`/`estudiante`), `pantalla`, `tiza` (0–1), `lexCamina`, `manoArriba` |
| `explicacion` | Lex explica en el despacho o en neutro, con cita y dato pro | `escenario`, `pose`, `cara`, `cita{texto,referencia}`, `datoPro`, `acompanante` |
| `requisitos` | piezas que encajan; si falta una, queda un hueco rojo | `requisitos[]`, `activo`, `falta`, `completo` |
| `audiencia` | sala con juez, MP, defensa y testigo, y golpe de mazo | `habla` (`juez`/`mp`/`defensa`/`testigo`), `mazoEn`, `mp`, `defensa`, `testigo`, `caras` |
| `fiscalia` | denuncia o entrevista con el MP | `habla` (`mp`/`visitante`), `visitante`, `caraVisitante`, `policia` |

Todo está vivo solo:
- **Personajes:** parpadeo, respiración, cabeza que se mueve sola y asiente con la voz, manos que gesticulan al hablar y cambio de peso (`vida`). Al caminar (`clase` con `lexCamina`), pasos con piernas, balanceo de brazos y cuerpo derecho; llega, se asienta y luego habla.
- **Boca:** si la plantilla recibe la pista de visemas del audio (`clase`: `pistaLex`, `pistaEst`), la boca toma la forma de cada sonido (sección 4).
- **Exteriores:** árboles que se mecen, hojas que caen, pájaros, luciérnagas de noche, flores, nubes que avanzan y lluvia que cae.
- **Aula:** compañeros que se mueven, proyector que parpadea, reloj que avanza y tiza que escribe.

Si una escena no cabe en ninguna plantilla, compónla con las piezas (sección 6). Si se va a repetir, conviértela en plantilla nueva en el repo.

## 2. Nivel y sistema jurídico

- **`basico`:** cero tecnicismos sin explicar, un ejemplo cotidiano por idea, una idea por escena.
- **`maestria`:** términos técnicos, criterios de la SCJN, posturas en contraste, tesis con registro.
- **`mixto`:** explicación simple con ejemplo + escenas `explicacion` con `datoPro: true` para el término técnico. Sirve a principiantes y a quienes ya saben.
- **Sistema:** derecho mexicano federal por defecto. Si el tema es local, pregunta la entidad.

## 3. Guion (siempre primero, enséñaselo al usuario antes de animar)

```json
{
  "titulo": "¿Qué es la legítima defensa?",
  "nivel": "mixto",
  "sistema": "México – Código Penal Federal",
  "fuentes": ["CPF art. 15 fr. IV — diputados.gob.mx"],
  "escenas": [
    { "id": "s01", "plantilla": "ataque", "texto": "¿Delito?", "tipo": "pregunta",
      "props": { "lugar": "parque", "clima": "noche" },
      "habla": "lex", "narracion": "Te atacan de noche en el parque y te defiendes. ¿Cometiste un delito?" },
    { "id": "s02", "plantilla": "clase", "texto": "¿Por defenderme?",
      "props": { "habla": "estudiante", "pantalla": "Legítima defensa" },
      "habla": "estudiante", "narracion": "¿Me pueden meter a la cárcel solo por defenderme?" },
    { "id": "s03", "plantilla": "requisitos", "texto": "1. Agresión real", "tipo": "requisito",
      "props": { "requisitos": ["Agresión real", "Actual o inminente", "Sin derecho", "Necesidad", "Medios racionales"], "activo": 1 },
      "habla": "lex", "narracion": "Uno: una agresión real." }
  ]
}
```

Reglas:
- **Gancho (≤3 s, desde el cuadro 0):** un caso personal o pregunta que choque con la intuición, en primer plano con `"zoom"`. Usa `ataque`, `choque`, `dano` o `exterior`.
- **Estructura:** caso concreto → qué dice la norma → requisitos uno por uno (`requisitos` con `activo` que sube) → excepción (`tipo: excepcion`) → consecuencia (`falta` = hueco rojo, `completo` = verde) → caso resuelto.
- **Narración:** 1–2 frases por escena (2–6 s; en maestría hasta 8 s). Español latino neutro.
- **Texto en pantalla:** 1–4 palabras, máximo ~17 caracteres. En escenas con `cita` no pongas texto (se encima con la tarjeta).
- **Tipos y color:** `pregunta` blanco · `regla` dorado · `requisito` azul · `excepcion` naranja · `ilicito` rojo · `licito` verde · `cita` papel.
- **Qué plantilla según el momento:**
  - Hechos del caso: `ataque` / `choque` / `dano` / `exterior`.
  - Duda del estudiante: `clase`.
  - Explicar la regla: `explicacion` o `clase`.
  - Requisitos: `requisitos`.
  - Denuncia: `fiscalia`.
  - Juicio o sentencia: `audiencia`.
  - Cierre: volver al exterior del gancho o `audiencia` con `mazoEn`.
- **Rigor (obligatorio):** verifica cada artículo, fracción, plazo y criterio en fuente oficial: Cámara de Diputados, DOF, Semanario Judicial de la Federación o congresos estatales. Anótalos en `fuentes`. Busca reformas recientes. Si no puedes verificar algo, no lo cites.
- **Aviso:** "Contenido educativo, no es asesoría legal." El compositor ya lo pone.
- **Neutralidad:** en temas políticamente debatidos presenta las posturas sin tomar partido.

## 4. Voz

Un audio por escena en `public/audio/<id>.mp3`. **Acento:** español latino neutro (tipo doblaje), nunca de España ni extranjero. Cada escena lleva `"habla"` (si falta, narra `lex`) y opcional `"emocion"` (0.25 calmado · 0.5 normal · 0.8 expresivo).

1. **Chatterbox (gratis, principal).** Clona la voz desde `voces/<id>.wav`.
   - Se corre en Google Colab (el usuario tiene Pro; GPU **L4**) con `voces-kit/voces_colab.ipynb`. La laptop del usuario no tiene GPU NVIDIA.
   - El usuario sube un zip con `guion.json` + `voces/` y recibe `audios.zip` con los mp3 y `src/duraciones.json`.
   - Instalación: `pip install chatterbox-tts torchvision==0.21.0` y luego reiniciar la sesión. Sin ese `torchvision` falla con "operator torchvision::nms does not exist".
2. **ElevenLabs, si el usuario lo pide o una voz no sale bien.**
   - Siempre `generations_count: 1` y una voz fija por personaje.
   - Antes de un video largo, `estimate_only`.
   - Voces probadas: Lex = "Chris" (`dI0RrgrxoUdAtlJhJuTZ`), estudiante = "Jonathan" (`xcOFpEXg88SNzTTlsp3H`).
3. **Voz propia:** el usuario graba un archivo por escena.

**Voces listas en `voces/`:** `lex`, `estudiante`, `mp`, `victima`. Faltan: `juez`, `acusado`, `testigoMujer`, `testigoHombre`, `perita`, `policia`, `actuario` (en el notebook, celda 5 con `SOLO` = ids separados por espacio, sin comillas).

**Boca sincronizada (visemas):** con los mp3 listos, corre `python voces-kit/visemas.py guion.json public/audio` → `src/visemas.json` (por escena: `[[forma, amplitud]]` por cuadro a 30 fps; formas `X A B C D E F G` = reposo, m/b/p, i, e, a, o, u, f/v). Alinea el texto de la narración con la energía del audio; solo usa numpy/ffmpeg. En la plantilla: `boca={bocaEnCuadro(pista, frame)}` y `{...vida(frame, { activo, pista })}` para que cabeza y manos sigan la voz. Sin audio, la boca queda con la expresión de la cara.

Si falta la voz de un personaje en `voces/`, créala con `voces-kit/elenco_voces_colab.ipynb`: Qwen inventa el timbre, Chatterbox lo dice en buen español y el usuario elige entre 4 opciones. No clones voces reales sin permiso.

En la narración, los artículos van en palabras ("artículo quince"); en pantalla, en cifras. Duración de escena = audio + 0.3 s (+0.6 s si hay cita), en `src/duraciones.json`. **La voz manda el ritmo; nunca estires audios.**

## 5. Armar y renderizar (Remotion)

1. `npx create-video --yes --blank <nombre>`, `npm install`, `npx remotion skills add` y sigue remotion-best-practices.
2. Copia `paquete/src/*` a `src/` y `paquete/remotion/*` a `remotion/`. Registra `RemotionRoot` de `remotion/Root.tsx`.
3. Pon `guion.json` en la raíz, `src/duraciones.json` y `public/audio/<id>.mp3`.
4. El video completo sale de `VideoDerecho`: une escenas con barrido de entrada, audio por escena, música opcional (`musica.mp3`, volumen 0.1) y el aviso.
5. **Revisión antes del render:** `npx remotion still VideoDerecho --frame=N` en 3–4 momentos. Míralos y corrige textos cortados, personajes encimados y contraste. Revisa otra vez cada referencia legal.
6. Render: `npx remotion render VideoDerecho out/video.mp4 --codec=h264`.
7. Entrega el MP4, las fuentes y qué escenas convendría mejorar.

## Acabado del paquete (tres interruptores, ya activos)

- **Personajes "dibujado"** (`ESTILO_PERSONAJE` en `src/personajes/paleta.ts`): contorno ciruela grueso-delgado, sombra suave en media luna, cabeza con leve inclinación. Por escena: `<Personaje estilo="clasico" />`.
- **Animación "viva"** (`ANIMACION` en `src/animacion.ts`): cámara que respira (acercamiento lento, se frena en golpes), sacudida seca de 7 cuadros, parpadeo irregular de 4 cuadros. En el guion, `"enfasis": [cuadros]` da un empujón de cámara en las palabras clave. El texto grande va fuera de la cámara.
- **Atmósfera de clima** (`ATMOSFERA` y `FICHAS_CLIMA` en `src/escenarios/clima.ts`): cielo degradado, niebla de lejanía hacia el punto de fuga, sombras de color, tintes por clima piso mojado con reflejos en lluvia y **sol y sombra** (día: sol de lado, las casas, postes y árboles proyectan sombra, sombras de nubes que cruzan; atardecer: contraluz con sombras hacia la cámara y rayos en abanico; en ambos, luz cálida, rayos que respiran y polvo en la luz; los personajes proyectan su sombra). Todo color de clima y el sol se cambian en la ficha, no en los lugares. Qué proyecta sombra en cada lugar está en `PROYECTORES` (`exteriores.tsx`); al agregar un lugar, agrégalo ahí.
- Hojas de comparación: `scripts/hoja-estilo.tsx`, `scripts/hoja-clima.tsx`, `scripts/hoja-sol.tsx` (resultado en `salida/prueba-*.png`).

## Detalles que ya resolvimos (no repetir errores)

- **Fidelidad:** cada artículo se coteja con el texto oficial (Cámara de Diputados, DOF, SCJN). Si se simplifica (por ejemplo, de 15 derechos solo se explican 4), que no contradiga la ley.
- **Pantallas:** monitores y laptops se ven **por detrás** (la pantalla mira a quien está sentado). La laptop del despacho lleva el logo del canal en la tapa.
- **Logos:** van en los escenarios (emblema de PLM en el muro de madera del despacho; escuela CICAJU en la colonia), **no** como marca de agua bajo los títulos ni en tarjeta final. Están incrustados en `src/logos.ts` (no se rompen en el render).
- **Variar la calle:** alterna `lugar: "colonia"` (escuela CICAJU a la derecha) y `"coloniaB"` (la misma calle vista del otro lado, con farmacia, abarrotes, tacos y papelería).
- **Voz gratis rápida:** `edge-tts --voice es-MX-JorgeNeural --rate=+12%` por escena (duración = audio + 0.3 s, +0.6 s con cita) y luego `python voces-kit/visemas.py guion.json public/audio`.
- **Render en Windows:** si falla con `ERR_NETWORK_ACCESS_DENIED` o "asset download", repite con otro `--port` y `--concurrency=4`.
- **Música y sonidos:** `"musica": "tranquila"` (u otra pieza) y los efectos ya vienen activos; `"sonidos": false` los apaga.

## 6. Piezas (solo si ninguna plantilla sirve)

**Capas** (siempre en este orden):
1. `<Escenario tipo=… t={frame} />`, el fondo.
2. Personajes del fondo: juez, profesor, Lex o MP detrás de su escritorio.
3. `capa="medio"`: estrado, escritorios, pupitres. Solo interiores.
4. Personajes del medio.
5. `capa="frente"`: mesas cercanas, lluvia, tinte de noche.
6. Personajes delante.

**Perspectiva común:** horizonte en y=1000, punto de fuga x=540 y cámara a la altura de una persona. 1 m ≈ 350 unidades.
- **Interiores:** `{...enMundo(X, z, elev)}`. X lateral (0 = centro); z profundidad (1 = borde inferior); elev = lo que pisa.
- **Exteriores:** `{...enCalle(x, yPie)}`.
- Dibujo nuevo: `P3`/`muro`/`frente`/`plano`/`Caja`/`Cuarto3D` (interiores) y `P(X,z,h)` (exteriores).

**Animar:**
- **Vida (usar siempre):** `<Personaje {...vida(frame, { activo, pista, semilla })} />` junta `cabeza` (`cabezaViva`), `gesto` de manos (`gestoViva`), `peso` (`pesoViva`) y `aliento` (`respirar`). `gestos: false` si la pose ocupa las manos (juramento, mazo).
- **Caminar:** `const c = caminata(frame, x1, x2, inicio, dur)` → `<Personaje x={c.x} marcha={c} {...vidaCamina(frame, c, dur, {...})} />` (arranca y frena suave, pasos atados a la distancia, sin inclinarse). `caminar` es la versión vieja (deslizar con saltito); no usarla.
- **Boca:** `boca={bocaEnCuadro(pista, frame)}` (visemas) o `boca={0..1}` (apertura simple).
- Otras: `parpadeo(frame, semilla)`, `mezclarPose(a, b, t)` (ya limita t a 0–1), `easeOut`, `easeInOut`, `resorte`. `hablar(frame)` (rebote) quedó reemplazado por `vida`.
- Vista rápida de exteriores: `node build/vista-ext.cjs colonia,juzgado noche` (de `scripts/vista-ext.tsx`).
- Texto: `TextoPrincipal`, `TarjetaCita`, `DatoPro`.

**Efectos** (`src/efectos`): `sacudida`, `Impacto` (¡PUM!/¡CRASH!), `LineasImpacto`, `LineasVelocidad`, `Grietas` + `Fragmentos`, `Humo`, `Destello` (blanco golpe · rojo ilícito · verde lícito), `Lanzado` + `Piedra`, `Signo`. Para carros: `CarroAtras` y `CarroLado`.

## Catálogo de escenarios

### Interiores (3 capas)

- **`sala`:** plafón con lámparas, panel de madera, emblema, reloj, ventanas, pantalla, puerta y alfombra roja. Medio: estrado "JUEZ". Frente: mesas "FISCALÍA", "DEFENSA" y la del testigo.
  - Juez: `enMundo(0, 2.35, 350)` (antes de medio).
  - Testigo: `enMundo(0, 1.75)`.
  - MP: `enMundo(-600, 1.75)`.
  - Defensa: `enMundo(600, 1.75)`, con espejo.
- **`despacho`:** ventana a la ciudad, dos libreros, diplomas, tapete y sillón. Medio: escritorio con lámpara y laptop. Frente: silla de visita y planta.
  - Lex: `enMundo(0, 1.85)`.
  - Cliente: `enMundo(-650, 1.3)`, con espejo.
- **`aula`:** auditorio de facultad, con letrero "FACULTAD DE DERECHO", pizarrón, pantalla de proyector, reloj, tarima con atril y gradas con compañeros de espaldas. Props: `t`, `pantalla`, `tiza`.
  - Lex: `enMundo(150, 1.72, 250)` (antes de medio).
  - Estudiante: `enMundo(-420, 1.3, 140)` (entre medio y frente).
- **`fiscalia`:** letrero, corcho con hilo rojo, persianas, archiveros, escritorio con monitor y expedientes.
  - MP: `enMundo(420, 1.95)`.
  - Visitante: `enMundo(-480, 1.55)`.
  - Policía: `enMundo(-300, 2.5)`.
- **`neutro`:** crema, para diagramas y citas. Narrador en `x=540 y=1380-252*escala`, escala 1.6–2.

### Exteriores (`tipo="exterior"`, lugar × clima, siempre con `t={frame}`)

**Lugares:**
Todos los edificios tienen volumen (cara frontal más oscura, cornisa saliente, ventanas con marco, travesaños y sombra). Postes de luz dobles y altos: un brazo a la calle y otro a la banqueta (`Poste calle={±1}`).
- **`colonia`:** casas de colores con tinacos, antenas, balcones, rejas, puertas con perilla, postes dobles y cables. Para barrio, robo a casa, arrendamiento.
- **`comercial`:** farmacia, abarrotes, tacos y papelería con toldos, aparadores y el nombre pintado en la fachada en perspectiva (`TextoEnMuro`); oficinas enfrente y un carro. Para compraventa, Profeco y robo a negocio.
- **`parque`:** camino, árboles que se mecen, flores, dos bancas de hierro mirando al camino, postes dobles, hojas, pájaros y luciérnagas. Para vía pública, riña y testigos.
- **`juzgado`:** edificio neoclásico simétrico al fondo de una plaza: pórtico de 6 columnas, frontón con balanza, escalinata, alas de cantera de 2 pisos, farolas, calle transversal con cebra horizontal y jardín. **Sin nombre de institución** (friso azul vacío). Para llegar a la audiencia, sentencia o amparo.
  - Antes de ponerle nombre (prop `letrero`, p. ej. "Poder Judicial de la Federación" o el tribunal de un estado), **pregúntale al usuario** cuál quiere. Si no responde, se queda sin nombre.
  - Igual con cualquier escena que muestre a qué institución pertenece un lugar: no inventes ni asumas el nombre.
- **`cruce`:** semáforo de brazo sobre los carriles, ALTO (borde blanco) en la esquina del fondo, cebra y calle transversal. Para tránsito y daños.

**Climas:** `dia` · `atardecer` · `noche` (luces encendidas) · `lluvia` (charcos y gotas que caen). Usa el que diga el caso; si nada lo indica, `dia`.

**Posiciones:**
- Principal, cerca: `enCalle(250..350, 1740..1790)`.
- Segundo, atrás: `enCalle(450..640, 1330..1420)`.
- La calle es para carros; personas en la calle solo en `cruce`.

Cambio entre escenas: el compositor ya mete un barrido de entrada.

Si falta un escenario (notaría, reclusorio, oficialía de partes, hospital), agrégalo en `src/escenarios/` con `Cuarto3D` y `Caja`, en 3 capas y con el mismo estilo (plano, contorno `#111`, colores apagados). Ponle animación ambiental con `t`, súmalo a este catálogo y, si aplica, crea su plantilla.

## Ideas de temas

- **Básico:** pirámide normativa, qué es un contrato, persona física vs moral, nulidad vs inexistencia, legítima defensa, el amparo en 90 s, etapas del juicio oral penal, prescripción, quién es quién en una audiencia.
- **Maestría:** control de convencionalidad, interés legítimo en amparo, test de proporcionalidad, teoría del caso, cosa juzgada refleja, responsabilidad patrimonial del Estado.