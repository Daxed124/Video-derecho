"""Compone la música de fondo del paquete (original, sintetizada: sin muestras ni grabaciones de terceros).
Uso: python scripts/musica.py  ->  remotion/musica/*.mp3
Cada pieza dura un número exacto de cuadros (30 fps) + 3 s de cola: el compositor encima la siguiente vuelta y no se nota la unión."""
import pathlib, subprocess
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

SR, COLA = 44100, 3.0
SAL = pathlib.Path(__file__).resolve().parent.parent / "remotion" / "musica"
SAL.mkdir(parents=True, exist_ok=True)
rng = np.random.default_rng(21)
hz = lambda n: 440 * 2 ** ((n - 69) / 12)
T = lambda d: np.arange(int(d * SR)) / SR
def fil(x, f, tipo): return sosfilt(butter(2, f, tipo, fs=SR, output="sos"), x)
def env(d, a, s):  # ataque corto, caída suave y final sin clic
    t = T(d); return np.minimum(1, t / a) * np.exp(-t * s) * np.minimum(1, (d - t) / 0.03)

def piano(n, d, v=1):      # piano eléctrico suave
    t = T(d + 0.5); f = hz(n)
    return v * np.sin(2 * np.pi * f * t + 1.1 * np.exp(-t * 5) * np.sin(2 * np.pi * f * 2 * t)) * env(d + 0.5, 0.008, 1.5)
def marimba(n, d, v=1):
    t = T(0.7); f = hz(n)
    return v * (np.sin(2 * np.pi * f * t) * np.exp(-t * 7) + 0.3 * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t * 26)) * np.minimum(1, t / 0.003) * np.minimum(1, (0.7 - t) / 0.03)
def pizz(n, d, v=1):
    t = T(0.5); f = hz(n)
    return v * sum(np.sin(2 * np.pi * f * k * t) / k ** 1.5 * np.exp(-t * (7 + 5 * k)) for k in range(1, 6)) * np.minimum(1, t / 0.003) * np.minimum(1, (0.5 - t) / 0.03)
def bajo(n, d, v=1):
    t = T(d); f = hz(n)
    return v * (np.sin(2 * np.pi * f * t) + 0.25 * np.sin(4 * np.pi * f * t)) * env(d, 0.012, 1.6)
def colchon(n, d, v=1):    # cuerdas suaves
    t = T(d + 0.8); f = hz(n)
    x = sum(np.sin(2 * np.pi * f * m * k * t + rng.uniform(0, 6)) / k ** 2 for m in (0.998, 1.002) for k in (1, 2, 3))
    return v * x * np.minimum(1, t / 0.7) * np.minimum(1, (d + 0.8 - t) / 0.8) * 0.4
def bombo(v=1):
    t = T(0.3); return v * np.sin(2 * np.pi * np.cumsum(48 + 80 * np.exp(-t * 35)) / SR) * np.exp(-t * 14)
def caja(v=1):
    t = T(0.16); return v * (fil(rng.standard_normal(len(t)), [900, 4500], "bandpass") * np.exp(-t * 34) + 0.3 * np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30))
def plato(v=1):
    t = T(0.05); return v * fil(rng.standard_normal(len(t)), 7000, "highpass") * np.exp(-t * 90)

class Pista:
    def __init__(s, cuadros_tiempo, compases):
        s.b = cuadros_tiempo / 30; s.n = compases; s.largo = compases * 4 * s.b
        s.x = np.zeros((2, int((s.largo + COLA) * SR)))
    def pon(s, compas, tiempo, y, pan=0.0):
        i = int((compas * 4 + tiempo) * s.b * SR); y = y[: s.x.shape[1] - i]
        s.x[0, i:i + len(y)] += y * np.sqrt((1 - pan) / 2) * 1.41; s.x[1, i:i + len(y)] += y * np.sqrt((1 + pan) / 2) * 1.41
    def guardar(s, nombre, sala=0.16):
        t = T(1.4); out = []
        for c in s.x:
            ir = fil(rng.standard_normal(len(t)), [250, 4500], "bandpass") * np.exp(-t * 5); ir /= np.sqrt((ir ** 2).sum())
            out.append(c + sala * fftconvolve(c, ir)[: len(c)])
        x = fil(np.array(out), 45, "highpass")
        x *= 10 ** (-20 / 20) / np.sqrt((x[:, : int(s.largo * SR)] ** 2).mean())
        x = np.tanh(x * 1.0)
        x *= np.minimum(1, np.arange(x.shape[1])[::-1] / (0.5 * SR))
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-b:a", "160k", str(SAL / f"{nombre}.mp3")], input=x.T.astype("<f4").tobytes(), check=True)
        print(nombre, "vuelta:", round(s.largo * 30), "cuadros", round(s.largo, 2), "s, pico", round(float(abs(x).max()), 2))

# ---------- TRANQUILA: lo-fi, 90 bpm, do mayor ----------
p = Pista(20, 32)
A = [(38, (53, 57, 60, 64)), (43, (53, 57, 59, 64)), (36, (52, 55, 59, 62)), (45, (52, 55, 60, 64))]   # Dm9 G13 Cmaj9 Am7
B = [(41, (52, 57, 60, 64)), (40, (50, 55, 59, 62)), (38, (53, 57, 60, 64)), (43, (53, 57, 59, 62))]   # Fmaj7 Em7 Dm9 G7
mel = {0: [(0.5, 76), (1.5, 74), (2, 72)], 1: [(1, 71), (2.5, 74)], 2: [(0.5, 76), (2, 79), (3, 76)], 3: [(1, 72), (2, 69)],
       4: [(0, 72), (1.5, 76), (2.5, 77)], 5: [(1, 74), (2, 71)], 6: [(0.5, 77), (1.5, 76), (2.5, 74)], 7: [(0, 74), (2, 71)]}
for c in range(32):
    fr = c // 8; r, ac = (A if fr % 2 == 0 else B)[c % 4]
    for k, n in enumerate(ac): p.pon(c, 0 + k * 0.02, piano(n + 12, 1.6, 0.30), -0.3 + 0.2 * k); p.pon(c, 2.5 + k * 0.015, piano(n + 12, 0.8, 0.20), -0.3 + 0.2 * k)
    p.pon(c, 0, bajo(r, 0.95, 0.42)); p.pon(c, 2.5, bajo(r if c % 2 else r + 12, 0.6, 0.3))
    p.pon(c, 0, bombo(0.42)); p.pon(c, 2.5, bombo(0.28)); p.pon(c, 1, caja(0.16)); p.pon(c, 3, caja(0.18))
    for q in range(8): p.pon(c, q * 0.5 + (0.08 if q % 2 else 0), plato(0.035 if q % 2 else 0.05), 0.35)
    if fr in (1, 2): [p.pon(c, t, piano(n + 12, 0.7, 0.20), 0.2) for t, n in mel[(c % 4) + (4 if fr == 1 else 0)]]
p.guardar("tranquila")

# ---------- CURIOSA: marimba y cuerdas punteadas, 100 bpm, fa mayor ----------
p = Pista(18, 32)
A = [(41, (65, 69, 72)), (38, (65, 69, 74)), (46, (65, 70, 74)), (36, (64, 67, 72))]                    # F Dm Bb C
B = [(43, (67, 70, 74)), (36, (64, 67, 70)), (41, (65, 69, 72)), (41, (65, 69, 72))]                    # Gm C7 F F
for c in range(32):
    fr = c // 8; r, ac = (B if fr == 2 else A)[c % 4]
    p.pon(c, 0, pizz(r, 0, 0.9)); p.pon(c, 1.5, pizz(r + 7, 0, 0.5)); p.pon(c, 2, pizz(r + 12, 0, 0.7)); p.pon(c, 3, pizz(r + 7, 0, 0.5))
    for q, i in ((0.5, 0), (1, 1), (1.5, 2), (2.5, 1), (3, 2), (3.5, 0)):
        if fr == 0 and q in (1.5, 3.5): continue
        p.pon(c, q, marimba(ac[i] + (12 if fr in (1, 3) and q == 3 else 0), 0, 0.42), -0.35 + 0.35 * i)
    if fr in (1, 3):
        for q, i in ((0, 2), (2, 1)): p.pon(c, q, marimba(ac[i] + 12, 0, 0.40), 0.25)
    if fr: p.pon(c, 1, caja(0.10), -0.2); p.pon(c, 3, caja(0.12), -0.2); p.pon(c, 0, bombo(0.4)); p.pon(c, 2, bombo(0.3))
p.guardar("curiosa", 0.2)

# ---------- TENSION: para casos penales, 75 bpm, la menor ----------
p = Pista(24, 24)
A = [(33, (57, 60, 64)), (41, (57, 60, 65)), (38, (57, 62, 65)), (40, (56, 59, 64))]                    # Am F Dm E
for c in range(24):
    fr = c // 8; r, ac = A[(c // 2) % 4] if fr != 1 else A[c % 4]
    for k, n in enumerate(ac): p.pon(c, 0, colchon(n, 4 * p.b, 0.20), -0.5 + 0.5 * k)
    for q in range(8): p.pon(c, q * 0.5, bajo(r + 12, 0.22, 0.45 if q % 4 == 0 else 0.26))
    p.pon(c, 0, bombo(0.7)); p.pon(c, 0.5, bombo(0.4))
    for q, i in ((1, 2), (2, 1), (3, 0)) if fr else ((2, 2),): p.pon(c, q, piano(ac[i] + 12, 1.1, 0.24), 0.3 - 0.3 * i)
p.guardar("tension", 0.3)

# ==================== SEGUNDA TANDA ====================
from scipy.signal import lfilter, decimate

def cuerda(n, d=1.2, v=1, brillo=0.5, dura=0.996):
    """cuerda pulsada (Karplus-Strong) a 4x para que afine bien en agudos"""
    fs = SR * 4; N = int(round(fs / hz(n) - 0.5)); m = int(d * fs)
    x = np.zeros(m); golpe = rng.uniform(-1, 1, N); x[:N] = lfilter([brillo], [1, brillo - 1], golpe)
    a = np.zeros(N + 2); a[0] = 1; a[N] = a[N + 1] = -0.5 * dura ** (110 / hz(n) * 4)
    y = decimate(lfilter([1], a, x), 4); y = y / (np.abs(y).max() + 1e-9)
    t = np.arange(len(y)) / SR
    return v * y * np.minimum(1, (d - t) / 0.06).clip(0)
def pianoac(n, d, v=1):
    t = T(d + 1.2); f = hz(n)
    return v * sum(np.sin(2 * np.pi * f * k * (1 + 0.0004 * k * k) * t) / k ** 1.6 * np.exp(-t * (0.9 + 0.55 * k)) for k in range(1, 8)) * np.minimum(1, t / 0.004) * np.minimum(1, (d + 1.2 - t) / 0.2)
def acordeon(n, d, v=1):
    t = T(d); f = hz(n)
    return v * sum(np.sin(2 * np.pi * f * g * k * t) / k ** 1.3 for g in (0.997, 1.003) for k in range(1, 7)) * 0.4 * np.minimum(1, t / 0.015) * np.minimum(1, (d - t) / 0.03)
def silbido(n, d, v=1):
    t = T(d); return v * np.sin(2 * np.pi * hz(n) * t + 0.25 * np.sin(2 * np.pi * 5.2 * t) * np.minimum(1, t / 0.3)) * np.minimum(1, t / 0.05) * np.minimum(1, (d - t) / 0.08)
def palma(v=1):
    t = T(0.14); x = fil(rng.standard_normal(len(t)), [900, 3200], "bandpass"); return v * x * (np.exp(-t * 40) + 0.6 * np.exp(-((t - 0.012) / 0.004) ** 2))
def chasquido(v=1):
    t = T(0.1); return v * (fil(rng.standard_normal(len(t)), [1600, 4200], "bandpass") * np.exp(-t * 75) + 0.4 * np.sin(2 * np.pi * 1900 * t) * np.exp(-t * 90))
def campanita(v=1):
    t = T(0.12); return v * (np.sin(2 * np.pi * 620 * t) + 0.7 * np.sin(2 * np.pi * 930 * t)) * np.exp(-t * 38)

# ---------- ALEGRE: ukelele, palmas y silbido, 112 bpm, do mayor ----------
p = Pista(16, 32)
AC = [(48, (60, 64, 67, 72)), (43, (62, 67, 71, 74)), (45, (60, 64, 69, 72)), (41, (60, 65, 69, 72))]   # C G Am F
MEL = [[(0, 76, 1), (1.5, 79, .5), (2, 76, 1.4)], [(0, 74, 1), (1.5, 71, .5), (2, 74, 1.4)], [(0, 72, 1), (1.5, 76, .5), (2, 72, 1.4)], [(0, 77, .9), (1, 76, .9), (2, 74, 1.4)]]
for c in range(32):
    fr = c // 8; r, ac = AC[c % 4]
    for q, v, arriba in ((0, 1, 0), (1, .75, 0), (1.5, .5, 1), (2.5, .5, 1), (3, .8, 0), (3.5, .5, 1)):
        for k, n in enumerate(ac[::-1] if arriba else ac): p.pon(c, q + k * 0.028, cuerda(n, 0.55, 0.30 * v, 0.6, 0.990), -0.25)
    p.pon(c, 0, cuerda(r, 0.9, 0.55, 0.25)); p.pon(c, 2, cuerda(r, 0.9, 0.45, 0.25))
    if fr: p.pon(c, 1, palma(0.22), 0.2); p.pon(c, 3, palma(0.25), 0.2); p.pon(c, 0, bombo(0.35)); p.pon(c, 2, bombo(0.28))
    if fr in (1, 3): [p.pon(c, q, silbido(n, d * p.b, 0.11), 0.3) for q, n, d in MEL[c % 4]]
p.guardar("alegre", 0.14)

# ---------- URBANA: hip-hop relajado, 82 bpm, re menor ----------
p = Pista(22, 24)
AC = [(38, (62, 65, 69, 72)), (34, (62, 65, 69, 70)), (43, (62, 65, 67, 70)), (45, (61, 64, 67, 69))]   # Dm7 Bbmaj7 Gm7 A7
for c in range(24):
    fr = c // 8; r, ac = AC[c % 4]
    for q, d, v in ((0, 1.2, .34), (1.66, .4, .2), (2.5, .8, .28)):
        for k, n in enumerate(ac): p.pon(c, q, piano(n, d * p.b, v), -0.35 + 0.22 * k)
    for q, d, v in ((0, 1.2, .8), (1.66, .5, .5), (2.66, .9, .65)): p.pon(c, q, bajo(r if r > 35 else r + 12, d * p.b, v))
    for q, v in ((0, .95), (1.66, .5), (2.5, .75)): p.pon(c, q, bombo(v))
    p.pon(c, 1, caja(0.30)); p.pon(c, 3, caja(0.32))
    for q in range(8): p.pon(c, q * 0.5 + (0.16 if q % 2 else 0), plato(0.04 if q % 2 else 0.07), 0.3)
    if fr == 1: [p.pon(c, q, cuerda(n, 0.9, 0.30, 0.35), 0.35) for q, n in ((0.5, ac[3]), (1, ac[2]), (2, ac[1] + 12), (3.16, ac[2]))]
p.guardar("urbana", 0.12)

# ---------- DOCUMENTAL: piano y cuerdas que crecen, 75 bpm, re mayor ----------
p = Pista(24, 24)
AC = [(38, (62, 66, 69, 74)), (45, (61, 64, 69, 73)), (47, (62, 66, 71, 74)), (43, (62, 67, 71, 74))]   # D A Bm G
for c in range(24):
    fr = c // 8; r, ac = AC[c % 4]
    for q, i in enumerate((0, 1, 2, 3, 2, 1, 2, 1)): p.pon(c, q * 0.5, pianoac(ac[i], 0.5, 0.24 if q % 4 else 0.32), -0.3 + 0.2 * i)
    p.pon(c, 0, pianoac(r, 2.5, 0.34), -0.2)
    if fr: [p.pon(c, 0, colchon(n, 4 * p.b, 0.11 if fr == 1 else 0.14), -0.5 + 0.35 * k) for k, n in enumerate(ac)]
    if fr == 2: [p.pon(c, q, pianoac(n + 12, 1.5, 0.22), 0.3) for q, n in ((0, ac[2]), (2, ac[1]), (3, ac[2]))]
    if fr: p.pon(c, 0, bombo(0.35))
p.guardar("documental", 0.35)

# ---------- CUMBIA: acordeón, bajo y cencerro, 100 bpm, la menor ----------
p = Pista(18, 32)
AC = [(45, (60, 64, 69)), (43, (59, 62, 67)), (41, (60, 65, 69)), (40, (59, 62, 64, 68))]               # Am G F E7
RIF = [[(0, 76), (.5, 74), (1, 72), (2, 69)], [(0, 74), (.5, 72), (1, 71), (2, 67)], [(0, 72), (.5, 71), (1, 69), (2, 72)], [(0, 71), (.5, 74), (1, 71), (2, 68)]]
for c in range(32):
    fr = c // 8; r, ac = AC[c % 4]
    for q, n, v in ((0, r, .30), (2, r + 7, .24), (3, r + (4 if c % 4 in (1, 2, 3) else 3), .24)): p.pon(c, q, bajo(n, 0.8 * p.b, v))
    for q in (0.5, 1.5, 2.5, 3.5): [p.pon(c, q, acordeon(n, 0.28 * p.b, 0.13), -0.3 + 0.25 * k) for k, n in enumerate(ac)]
    for q in range(4): p.pon(c, q, campanita(0.14 if q % 2 == 0 else 0.08), 0.35); p.pon(c, q + 0.5, plato(0.06), -0.35); p.pon(c, q + 0.75, plato(0.04), -0.35)
    p.pon(c, 0, bombo(0.26)); p.pon(c, 2, bombo(0.2))
    if fr in (1, 3): [p.pon(c, q, acordeon(n, 0.42 * p.b, 0.24), 0.15) for q, n in RIF[c % 4]]
    if fr == 2: [p.pon(c, q, cuerda(n, 0.7, 0.34, 0.5), 0.25) for q, n in RIF[c % 4]]
p.guardar("cumbia", 0.12)

# ---------- MISTERIO: bajo que camina, chasquidos y vibráfono, 112 bpm, mi menor ----------
p = Pista(16, 32)
CAM = [(40, 43, 45, 46), (47, 45, 43, 42), (45, 48, 52, 51), (47, 45, 42, 39)]                          # Em Em Am B7
AC = [(64, 67, 71), (64, 67, 71), (64, 69, 72), (63, 66, 69)]
for c in range(32):
    fr = c // 8; ac = AC[c % 4]
    for q, n in enumerate(CAM[c % 4]): p.pon(c, q, cuerda(n, 0.6, 0.75, 0.3, 0.994)); p.pon(c, q, bajo(n, 0.4, 0.22))
    p.pon(c, 1, chasquido(0.32), 0.25); p.pon(c, 3, chasquido(0.35), 0.25)
    if fr and c % 2 == 0: [p.pon(c, q, marimba(n + 12, 0, 0.34), 0.3) for q, n in ((0.66, ac[2]), (1.66, ac[1]), (2, ac[0]))]
    if fr >= 2: [p.pon(c, 2.66, piano(n, 0.35, 0.17), -0.3) for n in ac]
    for q in range(4): p.pon(c, q + (0.66 if q % 2 else 0), plato(0.045), -0.3)
p.guardar("misterio", 0.22)
