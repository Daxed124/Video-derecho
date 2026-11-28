"""
Genera la voz de cada escena del guion con Chatterbox Multilingual (gratis, MIT).

Entrada:
  guion.json          -> escenas con "id", "narracion", "habla" (id del personaje) y opcional "emocion" (0.25–1.0)
  voces/<personaje>.wav -> 10–20 s de voz de referencia por personaje (propia o con permiso)
Salida:
  public/audio/<id>.mp3
  src/duraciones.json   -> segundos por escena (audio + 0.3 s)

Uso:
  python generar_voces.py                 # usa GPU si hay, si no CPU
  python generar_voces.py --solo s03 s07  # regenerar solo algunas escenas
"""
import argparse, json, os, subprocess, sys

import torch
import torchaudio as ta
from chatterbox.mtl_tts import ChatterboxMultilingualTTS

p = argparse.ArgumentParser()
p.add_argument("--guion", default="guion.json")
p.add_argument("--voces", default="voces")
p.add_argument("--salida", default="public/audio")
p.add_argument("--duraciones", default="src/duraciones.json")
p.add_argument("--narrador", default="lex", help="voz si la escena no dice 'habla'")
p.add_argument("--solo", nargs="*", help="ids de escena a regenerar")
a = p.parse_args()

if torch.cuda.is_available():
    device = "cuda"
elif getattr(torch.backends, "mps", None) and torch.backends.mps.is_available():
    device = "mps"
else:
    device = "cpu"
    torch.set_num_threads(os.cpu_count() or 4)
print(f"Dispositivo: {device}" + ("  (CPU = lento, ten paciencia)" if device == "cpu" else ""))

modelo = ChatterboxMultilingualTTS.from_pretrained(device=device)
guion = json.load(open(a.guion, encoding="utf-8"))
os.makedirs(a.salida, exist_ok=True)
os.makedirs(os.path.dirname(a.duraciones) or ".", exist_ok=True)
dur = json.load(open(a.duraciones)) if os.path.exists(a.duraciones) else {}

# Emoción sugerida por personaje si la escena no la da
EMOCION_BASE = {"lex": 0.5, "estudiante": 0.6, "juez": 0.35, "mp": 0.55, "acusado": 0.7,
                "victima": 0.6, "testigoMujer": 0.55, "testigoHombre": 0.5, "perita": 0.4,
                "policia": 0.4, "actuario": 0.35}

for e in guion["escenas"]:
    if a.solo and e["id"] not in a.solo:
        continue
    quien = e.get("habla", a.narrador)
    ref = os.path.join(a.voces, f"{quien}.wav")
    if not os.path.exists(ref):
        sys.exit(f"Falta la voz de referencia: {ref}")
    emo = float(e.get("emocion", EMOCION_BASE.get(quien, 0.5)))
    print(f"[{e['id']}] {quien} (emoción {emo}): {e['narracion'][:60]}…")
    wav = modelo.generate(
        e["narracion"], language_id="es", audio_prompt_path=ref,
        exaggeration=emo, cfg_weight=0.3 if emo > 0.6 else 0.5,
    )
    tmp = os.path.join(a.salida, f"{e['id']}.wav")
    mp3 = os.path.join(a.salida, f"{e['id']}.mp3")
    ta.save(tmp, wav, modelo.sr)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", tmp, "-b:a", "192k", mp3], check=True)
    os.remove(tmp)
    seg = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                         "-of", "csv=p=0", mp3]).decode().strip())
    extra = 0.6 if e.get("tipo") == "cita" else 0.3
    dur[e["id"]] = round(seg + extra, 2)
    json.dump(dur, open(a.duraciones, "w"), indent=2)

print("Listo:", a.salida, "y", a.duraciones)
