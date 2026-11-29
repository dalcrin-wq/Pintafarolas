"""Ambiente de bar realista a partir de grabaciones de ElevenLabs.

Entradas (en audio/fuentes/):
  · bar-*.mp3         tomas de «bar español lleno» (efectos de sonido): se encadenan con fundidos.
  · camareros-*.mp3   tomas de voz con varias frases de camarero separadas por pausas
                      («¡Marchando!», «¡Otra de pulpo!»…): se cortan por los silencios.
Salida: audio/murmullo.mp3, un bucle de ~2 minutos: la gente en primer plano y los camareros
de fondo, lejos, con eco de local, cada 4-9 s, entendiéndose pero sin molestar.

Uso: python3 tools/ambiente.py [segundos]
"""
import subprocess, pathlib, random, re, sys, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

SR = 44100
D = pathlib.Path(__file__).resolve().parent.parent / "audio"
SRC = D / "fuentes"
rnd = random.Random(5); rng = np.random.default_rng(5)

def load(f):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(f), "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, "<f4").reshape(-1, 2).astype(float)

def trozos_de_voz(f, min_sil=0.35, thr="-38dB"):
    """Corta una toma con varias frases por sus silencios."""
    log = subprocess.run(["ffmpeg", "-i", str(f), "-af", f"silencedetect=noise={thr}:d={min_sil}", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", log)]
    ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", log)]
    x = load(f); dur = len(x) / SR
    cuts = [0.0] + [(a + b) / 2 for a, b in zip(starts, ends)] + [dur]
    out = []
    for a, b in zip(cuts, cuts[1:]):
        seg = x[int(a * SR):int(b * SR)]
        if len(seg) > 0.3 * SR and np.abs(seg).max() > 0.02:
            e = np.abs(seg).mean(1); idx = np.where(e > 0.01)[0]
            seg = seg[max(0, idx[0] - 800): idx[-1] + 2000]
            out.append(seg)
    return out

def build(secs):
    L = int(secs * SR)
    bars = sorted(SRC.glob("bar-*.mp3"))
    if not bars: sys.exit("Falta audio/fuentes/bar-*.mp3")
    # Gente: tomas encadenadas con fundidos de 3 s hasta cubrir el bucle (+ cola para empalmar)
    fade = int(3 * SR); crowd = np.zeros((0, 2))
    while len(crowd) < L + fade:
        t = load(rnd.choice(bars))
        t = t[int(rng.uniform(0, max(1, len(t) - 20 * SR))):]
        if not len(crowd): crowd = t; continue
        r = np.linspace(0, 1, fade)[:, None]
        crowd = np.concatenate([crowd[:-fade], crowd[-fade:] * (1 - r) + t[:fade] * r, t[fade:]])
    head, tail = crowd[:fade], crowd[L:L + fade]
    crowd = crowd[:L].copy(); r = np.linspace(0, 1, fade)[:, None]
    crowd[:fade] = tail * (1 - r) + head * r  # empalme sin corte
    crowd /= np.abs(crowd).max() + 1e-9
    # Camareros de fondo
    voces = [seg for f in sorted(SRC.glob("camareros-*.mp3")) for seg in trozos_de_voz(f)]
    print(f"{len(voces)} frases de camarero")
    wait = np.zeros((L + 10 * SR, 2))
    t = rng.uniform(1, 4)
    ultima = None
    while voces and t < secs - 2:
        i = rnd.randrange(len(voces))
        if i == ultima and len(voces) > 1: continue
        ultima = i
        v = voces[i].mean(1)
        lejos = rng.uniform(0.45, 0.8)                 # más o menos al fondo
        v = sosfilt(butter(2, 2600 + 2400 * lejos, "low", fs=SR, output="sos"), v)
        v = sosfilt(butter(2, 220, "high", fs=SR, output="sos"), v)
        v = v / (np.abs(v).max() + 1e-9) * lejos
        pan = rng.uniform(0.2, 0.8)
        a = int(t * SR); n = len(v)
        wait[a:a + n, 0] += v * (1 - pan); wait[a:a + n, 1] += v * pan
        t += n / SR + rng.uniform(4, 9)
    # Eco de bar (azulejo y barra): a los camareros mucho, a la gente poco
    n = int(1.1 * SR)
    ir = rng.normal(0, 1, n) * np.exp(-np.arange(n) / (0.22 * SR)); ir = sosfilt(butter(2, 5000, "low", fs=SR, output="sos"), ir)
    ir /= np.sqrt((ir ** 2).sum())
    wet = np.stack([fftconvolve(wait[:, c], ir)[:len(wait)] for c in range(2)], 1)
    wait = wait * 0.55 + wet * 0.6
    loopw = wait[:L].copy(); loopw[:len(wait) - L] += wait[L:]
    mix = crowd * 0.8 + loopw * 0.32                   # de fondo: se entienden, pero no tapan
    return mix / (np.abs(mix).max() + 1e-9) * 0.9

if __name__ == "__main__":
    secs = float(sys.argv[1]) if len(sys.argv) > 1 else 120
    x = build(secs)
    pcm = (np.clip(x, -1, 1) * 32767).astype("<i2").tobytes()
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "s16le", "-ar", str(SR), "-ac", "2", "-i", "-",
                    "-af", "loudnorm=I=-20:TP=-2", "-ar", str(SR), "-b:a", "112k", str(D / "murmullo.mp3")], input=pcm, check=True)
    print("murmullo.mp3", f"{len(x) / SR:.0f} s")
