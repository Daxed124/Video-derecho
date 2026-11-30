"""
Visemas: alinea el TEXTO de una frase con su AUDIO y saca qué forma de boca toca en cada cuadro.
Sin modelos ni internet: el español se pronuncia como se escribe, así que usamos las letras
(vocales a e i o u, labiales m b p v, f) y el audio (energía y pausas) para el tiempo.

Formas (como Rhubarb):  X reposo · A labiales (m b p) · B consonante/“i” · C “e” · D “a” · E “o” · F “u” · G “f”
Uso:
  python visemas.py guion.json public/audio          # una pista por escena -> src/visemas.json
  python visemas.py --audio voces/lex.wav --texto "Hola, soy Lex." -o lex-vis.json
Salida: { "s01": [[forma, amplitud], ...] }  forma 0..7 = XABCDEFG, amplitud 0..1, 30 fps
"""
import argparse, json, os, re, subprocess, unicodedata
import numpy as np

FPS, SR = 30, 16000
FORMAS = "XABCDEFG"

# ---------- texto -> unidades ----------
def _norm(t):
    t = t.lower()
    t = t.replace("ü", "u")
    t = unicodedata.normalize("NFD", t)
    t = "".join(c for c in t if unicodedata.category(c) != "Mn" or c == "̃")  # quita acentos, deja ñ
    t = unicodedata.normalize("NFC", t)
    return t

def unidades(frase):
    """lista de (forma, peso) de una frase (sin puntuación)."""
    t = _norm(frase)
    t = re.sub(r"[^a-zñ ]", " ", t)
    t = re.sub(r"qu", "k", t)
    t = re.sub(r"g(?=[ei])", "g", t)  # "gue/gui": la u ya se quitó arriba si aplica
    t = re.sub(r"gu(?=[ei])", "g", t)
    t = t.replace("ll", "y").replace("ch", "c").replace("rr", "r")
    t = re.sub(r"c(?=[ei])", "s", t).replace("z", "s").replace("h", "").replace("w", "u").replace("x", "ks")
    t = t.replace("v", "b").replace("j", "g").replace("ñ", "n")
    out = []
    pal = t.split()
    for w in pal:
        for i, ch in enumerate(w):
            if ch in "aeiou":
                out.append(("DCBEF"["aeiou".index(ch)] if ch != "i" else "B", 2.0 if ch in "aeo" else 1.4))
            elif ch == "y":
                out.append(("B", 1.4) if (len(w) == 1 or i == len(w) - 1) else (None, 0.6))
            elif ch in "mbp":
                out.append(("A", 0.9))
            elif ch == "f":
                out.append(("G", 0.9))
            else:
                out.append((None, 0.55))      # otra consonante: ocupa tiempo, no tiene forma propia
        out.append((None, 0.25))               # espacio entre palabras
    return out

def frases(texto):
    partes = [p.strip() for p in re.split(r"[,.;:¿?¡!…]+", texto)]
    return [p for p in partes if re.search(r"[A-Za-zÁÉÍÓÚáéíóúñÑ]", p)]

# ---------- audio ----------
def leer(path):
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", path, "-f", "s16le", "-ac", "1", "-ar", str(SR), "-"])
    return np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0

def energia(x, hop_ms=10, win_ms=25):
    hop, win = SR * hop_ms // 1000, SR * win_ms // 1000
    n = len(x) // hop
    e = np.array([np.sqrt(np.mean(x[i * hop:i * hop + win] ** 2) + 1e-12) for i in range(n)])
    return 20 * np.log10(e + 1e-6), hop_ms / 1000.0

def tramos(db, dt, rel=-30, pausa_min=0.09):
    tope = np.percentile(db, 97)
    voz = db > tope - abs(rel)
    # une huecos cortos (< pausa_min) dentro de la voz
    runs, i, n = [], 0, len(voz)
    while i < n:
        if voz[i]:
            j = i
            while j < n and voz[j]: j += 1
            runs.append([i, j]); i = j
        else: i += 1
    fus = []
    for r in runs:
        if fus and (r[0] - fus[-1][1]) * dt < pausa_min: fus[-1][1] = r[1]
        else: fus.append(r)
    return [(a * dt, b * dt) for a, b in fus], tope

# ---------- alineación ----------
def picos(suave, dt, tope):
    """máximos locales de energía = núcleos de sílaba."""
    out = []
    w = int(0.06 / dt); w2 = int(0.12 / dt)
    for i in range(w, len(suave) - w):
        if suave[i] < tope - 22: continue
        if suave[i] == suave[i - w:i + w + 1].max() and (i == 0 or suave[i] > suave[i - 1] - 1e-9):
            valle = min(suave[max(0, i - w2):i].min() if i > 0 else suave[i], suave[i + 1:i + w2 + 1].min())
            if suave[i] - valle >= 2.5:
                out.append(i * dt)
    return out

def emparejar(esp, pk):
    """DP monótona: vocales esperadas (esp) <-> picos (pk). Devuelve para cada vocal el tiempo del pico o None."""
    S, P = len(esp), len(pk)
    INF = 1e9
    D = np.full((S + 1, P + 1), INF); D[0, :] = 0.0   # saltar picos iniciales es gratis
    for i in range(1, S + 1): D[i, 0] = D[i - 1, 0] + 0.9
    B = np.zeros((S + 1, P + 1), dtype=int)
    for i in range(1, S + 1):
        for j in range(1, P + 1):
            d = min(abs(pk[j - 1] - esp[i - 1]) / 0.12, 3.0)
            opciones = [D[i - 1, j - 1] + d, D[i - 1, j] + 0.9, D[i, j - 1] + 0.5]   # emparejar / vocal sin pico / pico sin vocal
            k = int(np.argmin(opciones)); D[i, j] = opciones[k]; B[i, j] = k
    # recuperar
    i, j = S, int(np.argmin(D[S]))
    res = [None] * S
    while i > 0 and j > 0:
        k = B[i, j]
        if k == 0: res[i - 1] = pk[j - 1]; i -= 1; j -= 1
        elif k == 1: i -= 1
        else: j -= 1
    return res

def alinear(texto, audio):
    x = leer(audio)
    db, dt = energia(x)
    voz, tope = tramos(db, dt)
    if not voz:
        return [], db, dt, tope
    u = []
    for fr in re.split(r"[,.;:¿?¡!…]+", texto):
        u += unidades(fr)
    pesos = np.array([w for _, w in u]); cum = np.concatenate([[0], np.cumsum(pesos)]) / pesos.sum()
    # 1) tiempo nominal: reparte las unidades en el tiempo HABLADO (ignora silencios)
    habla = np.cumsum(np.where(db > tope - 30, dt, 0.0))
    ini = float(np.searchsorted(habla, 1e-6)) * dt
    tot = habla[-1]
    nom = np.array([float(np.searchsorted(habla, c * tot)) * dt for c in cum])
    # 2) ancla cada vocal a un pico de energía (DP)
    suave = np.convolve(db, np.ones(3) / 3, mode="same")
    pk = picos(suave, dt, tope)
    idx_voc = [i for i, (f, _) in enumerate(u) if f in tuple("BCDEF")]
    esp = [(nom[i] + nom[i + 1]) / 2 for i in idx_voc]
    asign = emparejar(esp, pk) if esp and pk else [None] * len(esp)
    anclas_n, anclas_r = [nom[0]], [nom[0]]
    for i, t in zip(idx_voc, asign):
        if t is not None:
            n = (nom[i] + nom[i + 1]) / 2
            if n > anclas_n[-1] + 1e-3 and t > anclas_r[-1] + 1e-3:
                anclas_n.append(n); anclas_r.append(t)
    anclas_n.append(nom[-1]); anclas_r.append(max(nom[-1], anclas_r[-1] + 1e-3))
    real = np.interp(nom, anclas_n, anclas_r)      # deformación lineal por tramos entre anclas
    pistas = []
    for k, (forma, _) in enumerate(u):
        if forma is None: continue
        t0, t1 = float(real[k]), float(real[k + 1])
        if forma in "BCDEF":                       # la vocal se queda hasta antes de la siguiente
            t1 = max(t1, t0 + 0.06)
        pistas.append((t0, t1, forma))
    return pistas, db, dt, tope

def por_cuadro(pistas, db, dt, tope):
    n = int(len(db) * dt * FPS) + 1
    piso = tope - 24
    out = []
    for f in range(n):
        t = (f + 0.5) / FPS
        forma = "X"
        for t0, t1, fm in pistas:
            if t0 <= t < t1: forma = fm; break
        i = min(len(db) - 1, int(t / dt))
        amp = float(np.clip((np.mean(db[max(0, i - 1):i + 2]) - piso) / (tope - piso), 0, 1))
        out.append([FORMAS.index(forma), round(amp if forma != "X" else 0.0, 2)])
    return out

def pista(texto, audio):
    return por_cuadro(*alinear(texto, audio))

if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("guion", nargs="?"); ap.add_argument("carpeta", nargs="?")
    ap.add_argument("--audio"); ap.add_argument("--texto"); ap.add_argument("-o", "--salida", default="src/visemas.json")
    a = ap.parse_args()
    res = {}
    if a.audio:
        res[os.path.splitext(os.path.basename(a.audio))[0]] = pista(a.texto, a.audio)
    else:
        for e in json.load(open(a.guion, encoding="utf-8"))["escenas"]:
            for ext in (".mp3", ".wav"):
                p = os.path.join(a.carpeta, e["id"] + ext)
                if os.path.exists(p): res[e["id"]] = pista(e["narracion"], p); break
    os.makedirs(os.path.dirname(a.salida) or ".", exist_ok=True)
    json.dump(res, open(a.salida, "w")); print(len(res), "pista(s) ->", a.salida)
