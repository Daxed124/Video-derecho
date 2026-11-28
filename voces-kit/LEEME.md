# Voces gratis — Chatterbox Multilingual

## Opción A: Google Colab (recomendada, GPU gratis)
1. Abre https://colab.research.google.com → Archivo → Subir notebook → `voces_colab.ipynb`.
2. Entorno de ejecución → Cambiar tipo → GPU T4.
3. Ejecuta las celdas en orden. En la celda 2 sube un zip con `guion.json` + `voces/*.wav`.
4. Al final se descarga `audios.zip` → copiar `public/audio` y `src/duraciones.json` al proyecto Remotion.

## Opción B: en tu laptop (CPU, lento pero sin internet)
Requisitos: Python 3.11, ffmpeg (`winget install ffmpeg`).
```
py -3.11 -m venv venv
venv\Scripts\activate
pip install chatterbox-tts
python generar_voces.py
```
Úsalo para corregir 1–2 escenas: `python generar_voces.py --solo s03`.

## Sin grabar: elenco_voces_colab.ipynb (recomendado)
Qwen inventa el timbre con una descripción; Chatterbox lo dice en buen español latino neutro.
1. Abrir en Colab, GPU L4. Celda 1 → Reiniciar sesión → celdas 2 a 8 en orden.
2. Escuchar 4 opciones por personaje, elegir en la celda 7.
3. Guardar `voces/` en `modelos-derecho/voces/`.
Lex usa la voz propia de Chatterbox (`default`).

## (Alternativa) Grabar las voces de referencia
- 10–20 s por personaje, WAV, sin ruido ni música, micrófono cerca.
- Lee en el tono del personaje (Lex amable, juez serio, acusado nervioso).
- Solo tu voz o de personas que den permiso. Nada de famosos ni voces de otras plataformas.
- Nombres = id del elenco: `lex.wav`, `estudiante.wav`, `juez.wav`, `mp.wav`, `acusado.wav`, `victima.wav`, `testigoMujer.wav`, `testigoHombre.wav`, `perita.wav`, `policia.wav`, `actuario.wav`.
- Guárdalas en el paquete `modelos-derecho/voces/` para que todos los videos suenen igual.

Texto sugerido para grabar (Lex):
"Hola, soy Lex. Hoy te voy a explicar, paso a paso y sin complicaciones, cómo funciona una figura del derecho que seguro te ha tocado escuchar."

## Campos del guion
- `habla`: id del personaje que dice la línea (si falta, narra `lex`).
- `emocion`: 0.25 calmado · 0.5 normal · 0.8 muy expresivo.
