"""Crea los sonidos del paquete (ambientes y efectos) por síntesis: sin descargas ni licencias de terceros.
Uso: python scripts/sonidos.py   ->  remotion/sonidos/*.mp3     (numpy, scipy, ffmpeg)"""
import pathlib, subprocess
import numpy as np
from scipy.signal import butter, sosfilt

SR = 44100
SAL = pathlib.Path(__file__).resolve().parent.parent / "remotion" / "sonidos"
SAL.mkdir(parents=True, exist_ok=True)
rng = np.random.default_rng(7)
t_ = lambda s: np.arange(int(s * SR)) / SR

def filtro(x, lo=None, hi=None, orden=2):
    if lo and hi: sos = butter(orden, [lo, hi], "bandpass", fs=SR, output="sos")
    elif lo: sos = butter(orden, lo, "highpass", fs=SR, output="sos")
    else: sos = butter(orden, hi, "lowpass", fs=SR, output="sos")
    return sosfilt(sos, x)
ruido = lambda s: rng.standard_normal(int(s * SR))
def rosa(s):
    n = int(s * SR); f = np.fft.rfftfreq(n, 1 / SR); f[0] = 1
    x = np.fft.irfft(np.fft.rfft(rng.standard_normal(n)) / np.sqrt(f), n)
    return x / x.std()
def lento(s, per, a=0.3):
    """vaivén lento e irregular alrededor de 1"""
    t = t_(s)
    return 1 + a * (np.sin(2 * np.pi * t / per) * 0.6 + np.sin(2 * np.pi * t / (per * 0.37) + 1) * 0.4)
def poner(dst, x, en, vol=1.0, pan=0.0):
    """suma un sonido mono en un destino estéreo"""
    i = int(en * SR); x = x[: max(0, dst.shape[1] - i)]
    dst[0, i:i + len(x)] += x * vol * np.sqrt((1 - pan) / 2)
    dst[1, i:i + len(x)] += x * vol * np.sqrt((1 + pan) / 2)
def guardar(nombre, x, rms=None, pico=None):
    x = np.atleast_2d(np.asarray(x, float))
    if x.shape[0] == 1: x = np.vstack([x, x])
    x = x - x.mean(axis=1, keepdims=True)
    if rms is not None: x *= 10 ** (rms / 20) / np.sqrt((x ** 2).mean())
    if pico is not None: x *= 10 ** (pico / 20) / np.abs(x).max()
    x = np.clip(x, -0.98, 0.98)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-b:a", "128k", str(SAL / f"{nombre}.mp3")],
                   input=x.T.astype("<f4").tobytes(), check=True)

# ---------- AMBIENTES (20 s; el compositor los encadena con fundido) ----------
D = 20
def cama(lo, hi, a=0.25, per=9):
    return np.vstack([filtro(rosa(D), lo, hi) * lento(D, per + k, a) for k in (0, 1.7)])
def pajaro():
    """2–4 silbidos cortos con caída de tono"""
    out = np.zeros(int(1.0 * SR)); base = rng.uniform(2600, 4200); p = 0.0
    for _ in range(rng.integers(2, 5)):
        d = rng.uniform(0.06, 0.12); t = t_(d)
        f = base * (1 + rng.uniform(-0.25, 0.25) * t / d + 0.04 * np.sin(2 * np.pi * 28 * t))
        x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) ** 2
        i = int(p * SR); out[i:i + len(x)] += x[: len(out) - i]; p += d + rng.uniform(0.03, 0.1)
    return out
def aves(dst, n, vol):
    for k in range(n): poner(dst, pajaro(), (k + rng.uniform(0.1, 0.8)) * (D - 1.5) / n, vol * rng.uniform(0.4, 1), rng.uniform(-0.8, 0.8))
def coche(dst, en, vol):
    d = 5; t = t_(d); env = np.exp(-((t - d / 2) / 0.95) ** 2); x = filtro(rosa(d), 120, 900) * env
    s = rng.choice([-1, 1]); pan = s * np.linspace(-0.8, 0.8, len(t)); i = int(en * SR); x = x[: dst.shape[1] - i]; pan = pan[: len(x)]
    dst[0, i:i + len(x)] += x * vol * np.sqrt((1 - pan) / 2); dst[1, i:i + len(x)] += x * vol * np.sqrt((1 + pan) / 2)

# Solo exteriores. El ruido de fondo va casi oculto: lo que se oye son aves, grillos o gotas. Los interiores no llevan ambiente.
x = cama(150, 900) * 0.10; [coche(x, e, 0.45) for e in (3, 12)]; aves(x, 8, 1.2); guardar("amb-calle", x, rms=-32)
x = cama(300, 2000, 0.45, 6) * 0.08; aves(x, 13, 1.2); guardar("amb-parque", x, rms=-31)
x = cama(80, 420) * 0.06
for f, pan, ini in ((4300, -0.6, 0.2), (4700, 0.5, 0.75)):           # grillos: 3 pulsos y pausa
    t = t_(0.03); p = np.sin(2 * np.pi * f * t) * np.sin(np.pi * t / 0.03)
    for g in np.arange(ini, D - 0.5, 0.62 if pan < 0 else 0.81):
        for k in range(3): poner(x, p, g + k * 0.05, 0.55, pan)
guardar("amb-noche", x, rms=-35)
x = cama(900, 6000, 0.15, 5) * 0.3
for _ in range(420):                                                  # gotas cercanas
    t = t_(0.025); poner(x, np.sin(2 * np.pi * rng.uniform(1500, 4200) * t) * np.exp(-t * 190), rng.uniform(0, D - 0.1), rng.uniform(0.3, 1.3), rng.uniform(-0.9, 0.9))
guardar("amb-lluvia", x, rms=-31)

# ---------- EFECTOS ----------
def campana(f, d, parciales=((1, 1), (2.01, 0.35), (3.02, 0.12)), caida=6):
    t = t_(d); return sum(a * np.sin(2 * np.pi * f * m * t) * np.exp(-t * caida * m) for m, a in parciales) * np.minimum(1, t / 0.004)
def juntar(d, *partes):
    out = np.zeros(int(d * SR))
    for en, x in partes: i = int(en * SR); x = x[: len(out) - i]; out[i:i + len(x)] += x
    return out
def madera(f, d=0.18, caida=34):
    t = t_(d); return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.7 * t) * np.exp(-t * 60)) * np.exp(-t * caida) + filtro(ruido(d), 800, 5000) * np.exp(-t * 160) * 0.5

d = 0.45; t = t_(d); n = ruido(d); barrido = sum(filtro(n, lo, hi) * np.exp(-((t / d - c) / 0.17) ** 2) for lo, hi, c in ((250, 700, 0.25), (700, 1600, 0.42), (1600, 3600, 0.58)))
guardar("cambio", barrido * np.sin(np.pi * t / d), pico=-8)           # barrido entre escenarios
guardar("bloque", madera(330), pico=-6)                               # encaja un requisito
t = t_(0.14); guardar("fila", np.sin(2 * np.pi * np.cumsum(420 + 520 * t / 0.14) / SR) * np.sin(np.pi * t / 0.14) ** 1.5, pico=-8)   # fila de tabla
d = 0.4; t = t_(d); guardar("papel", filtro(ruido(d), 1800, 8000) * (np.exp(-((t - 0.1) / 0.05) ** 2) + 0.6 * np.exp(-((t - 0.24) / 0.06) ** 2)), pico=-9)   # cita
guardar("bien", juntar(1.1, (0, campana(659, 1.0)), (0.11, campana(988, 0.95))), pico=-7)
guardar("mal", juntar(0.6, (0, filtro(np.sign(np.sin(2 * np.pi * 196 * t_(0.2))), hi=900) * np.hanning(int(0.2 * SR))), (0.2, filtro(np.sign(np.sin(2 * np.pi * 147 * t_(0.34))), hi=800) * np.hanning(int(0.34 * SR)))), pico=-9)
guardar("duda", juntar(0.5, (0, campana(523, 0.4, caida=12)), (0.1, campana(698, 0.4, caida=12))), pico=-9)
def mazo():
    t = t_(0.5); return madera(150, 0.5, 18) * 1.2 + np.sin(2 * np.pi * 78 * t) * np.exp(-t * 16)
guardar("mazo", juntar(1.0, (0, mazo()), (0.07, filtro(mazo(), hi=900) * 0.18), (0.15, filtro(mazo(), hi=600) * 0.09)), pico=-4)
d = 0.35; t = t_(d); guardar("golpe", np.sin(2 * np.pi * np.cumsum(60 + 110 * np.exp(-t * 30)) / SR) * np.exp(-t * 13) + filtro(ruido(d), 300, 3000) * np.exp(-t * 45) * 0.5, pico=-4)
d = 1.4; t = t_(d); choque = np.sin(2 * np.pi * np.cumsum(45 + 90 * np.exp(-t * 18)) / SR) * np.exp(-t * 7) + filtro(ruido(d), 200, 5000) * np.exp(-t * 9) * 0.6
def vidrio(d=1.2, k=46):
    out = np.zeros(int(d * SR))
    for _ in range(k):
        e = rng.exponential(0.16)
        if e < d - 0.2: x = campana(rng.uniform(2600, 7800), 0.18, ((1, 1), (1.53, 0.5)), 24) * rng.uniform(0.2, 1) * np.exp(-e * 2); i = int(e * SR); out[i:i + len(x)] += x
    return out
guardar("choque", juntar(1.6, (0, choque), (0.05, vidrio() * 0.16)), pico=-4)
guardar("vidrio", juntar(1.4, (0, filtro(ruido(0.12), 1500, 9000) * np.exp(-t_(0.12) * 40) * 0.8), (0, vidrio() * 0.5)), pico=-5)

def trazo(d, lo, hi, grano):
    """roce de una punta sobre papel o pizarrón: ruido con grano irregular"""
    t = t_(d); g = filtro(np.abs(ruido(d)), hi=grano); g = g / g.max()
    return filtro(ruido(d), lo, hi) * (0.35 + 0.65 * g) * np.minimum(1, t / 0.03) * np.minimum(1, (d - t) / 0.06)
x = trazo(1.33, 1300, 5200, 28); t = t_(1.33)
x = x / np.abs(x).max() + 0.10 * np.sin(2 * np.pi * np.cumsum(900 + 500 * t / 1.33) / SR) * np.minimum(1, t / 0.1) * np.minimum(1, (1.33 - t) / 0.1)
guardar("subrayado", x, pico=-4)                                      # marcador: dura lo mismo que la raya dorada (40 cuadros)
x = trazo(0.68, 2600, 8500, 45); x /= np.abs(x).max()
guardar("gis", juntar(0.75, (0, madera(1500, 0.05, 120) * 0.7), (0.02, x * 0.8)), pico=-6)
guardar("paso", juntar(0.2, (0, madera(170, 0.16, 40)), (0.025, filtro(ruido(0.05), 900, 4000) * np.exp(-t_(0.05) * 90) * 0.4)), pico=-6)
t = t_(0.12); guardar("titulo", np.sin(2 * np.pi * np.cumsum(300 + 500 * np.exp(-t * 45)) / SR) * np.exp(-t * 32) * np.minimum(1, t / 0.002), pico=-6)
guardar("dato", juntar(0.9, *[(k * 0.055, campana(f, 0.6, caida=8) * 0.8) for k, f in enumerate((1047, 1319, 1568, 2093))]), pico=-8)
d = 0.3; t = t_(d); guardar("mano", filtro(ruido(d), 700, 3200) * np.sin(np.pi * t / d) ** 2, pico=-10)
t = t_(0.45); guardar("cae", np.sin(2 * np.pi * np.cumsum(720 - 480 * t / 0.45) / SR) * np.sin(np.pi * t / 0.45), pico=-9)
claxon = lambda d: filtro(sum(np.sign(np.sin(2 * np.pi * f * t_(d))) for f in (415, 523)), 300, 1500) * np.minimum(1, t_(d) / 0.01) * np.minimum(1, (d - t_(d)) / 0.03)
guardar("claxon", juntar(0.7, (0, claxon(0.12)), (0.2, claxon(0.28))), pico=-10)
guardar("cierre", juntar(2.2, *[(k * 0.09, campana(f, 1.8, caida=2.6)) for k, f in enumerate((523, 659, 784, 1047))]), pico=-6)

print(len(list(SAL.glob("*.mp3"))), "sonidos en", SAL)
