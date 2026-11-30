"""
Envolvente de boca: convierte un audio en la apertura de la boca (0..1) por cuadro de video.

Uso:
  python envolvente.py public/audio            # todos los .mp3/.wav -> src/envolventes.json
  python envolvente.py voces/lex.wav -o lex.json

Salida: { "s01": [0, 0.33, 0.66, 1, ...], ... }  (un valor por cuadro, 30 fps, 4 niveles)
En Remotion:  <Personaje boca={envolventes[id][frame] ?? 0} />   (ver bocaDe en src/plantillas/util.tsx)
"""
import argparse, json, os, subprocess, sys
import numpy as np

FPS = 30
SR = 16000

def leer(path):
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", path, "-f", "s16le", "-ac", "1", "-ar", str(SR), "-"])
    return np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0

def envolvente(path, niveles=(0.0, 0.33, 0.66, 1.0)):
    x = leer(path)
    hop = SR // FPS
    n = len(x) // hop + 1
    ventana = int(SR * 0.045)
    rms = np.zeros(n)
    for i in range(n):
        c = i * hop + hop // 2
        seg = x[max(0, c - ventana // 2): c + ventana // 2]
        rms[i] = np.sqrt(np.mean(seg ** 2)) if len(seg) else 0
    db = 20 * np.log10(rms + 1e-6)
    tope = np.percentile(db[rms > 1e-4], 97) if np.any(rms > 1e-4) else 0
    piso = tope - 24                      # por debajo de esto = silencio = boca cerrada
    v = np.clip((db - piso) / (tope - piso), 0, 1)
    v = np.convolve(v, [0.25, 0.5, 0.25], mode="same")   # suaviza
    q = np.digitize(v, [0.22, 0.52, 0.80])               # 0..3
    # quita parpadeos de 1 cuadro (boca que salta y vuelve)
    for i in range(1, len(q) - 1):
        if q[i - 1] == q[i + 1] and q[i] != q[i - 1]:
            q[i] = q[i - 1]
    return [float(niveles[k]) for k in q]

if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("entrada")
    ap.add_argument("-o", "--salida", default="src/envolventes.json")
    a = ap.parse_args()
    if os.path.isdir(a.entrada):
        res = {os.path.splitext(f)[0]: envolvente(os.path.join(a.entrada, f))
               for f in sorted(os.listdir(a.entrada)) if f.lower().endswith((".mp3", ".wav"))}
    else:
        res = {os.path.splitext(os.path.basename(a.entrada))[0]: envolvente(a.entrada)}
    os.makedirs(os.path.dirname(a.salida) or ".", exist_ok=True)
    json.dump(res, open(a.salida, "w"))
    print(f"{len(res)} audio(s) -> {a.salida}")
