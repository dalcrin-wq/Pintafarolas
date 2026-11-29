"""Murmullo de bar español para La Dolorosa.

Mesas que charlan de verdad en castellano (voces sintéticas espeak-ng / MBROLA, muchas a la vez, lejos y con eco
de local), más vasos, cucharillas, platos y el rumor de fondo. Mezcladas así no se entiende ninguna frase:
solo queda «bar lleno», que es lo que queremos.

Uso: python3 tools/murmullo.py → audio/murmullo.mp3
"""
import subprocess, pathlib, random, numpy as np, sys
from scipy.signal import butter, sosfilt, fftconvolve

SR = 44100
OUT = pathlib.Path(__file__).resolve().parent.parent / "audio"
rnd = random.Random(11); rng = np.random.default_rng(11)

FRASES = """¿Pero tú has visto lo que ha pedido este?|Ponme otra caña, anda.|Que no, que no, que esta la pago yo.
|¿Y al final qué pasó con tu cuñado?|Pues eso le dije yo, tal cual.|Madre mía, qué calor hace aquí dentro.
|¿Habéis pedido ya las bravas?|Oye, ¿y el partido del domingo?|Mañana madrugo, eh, la última y me voy.
|¡No me digas! ¿En serio?|Esto está buenísimo, pruébalo.|Camarero, ¿nos trae un poco más de pan?
|Yo es que el pulpo no lo perdono.|Pues mi suegra dice que esto se hace con vino blanco.|¿A qué hora habíais quedado?
|Que sí, hombre, que sí, que ya te lo devuelvo.|¿Tú qué vas a tomar?|Una caña y unas aceitunas.
|Ay, que me parto, de verdad.|Venga, va, otra ronda y nos vamos.|¿Te acuerdas de aquel verano en Cádiz?
|Pues el jefe se ha enterado, claro.|Esto antes era una ferretería, ¿sabes?|Mira quién ha venido.
|¡Hombre! ¿Qué haces tú por aquí?|Nada, aquí, tomando algo.|Pásame la sal, porfa.|Están de muerte las croquetas.
|Yo invito, que el otro día pagaste tú.|Ni hablar, ni hablar.|¿Y vosotros cuándo os vais de vacaciones?
|A mí el tinto de verano con limón.|Bueno, bueno, bueno, menuda historia.|Eso no se lo cree nadie.
|Mañana te mando las fotos.|Oye, ¿esto picaba?|Pues a mí me encanta este sitio.|Siempre está lleno, ¿eh?""".replace("\n", "").split("|")
VOCES = [("mb-es4", 0.9), ("mb-es3", 0.9), ("es+m3", 0.6), ("es+m1", 0.6), ("es+f2", 0.55), ("es+m7", 0.5), ("es+f4", 0.5), ("es", 0.5)]

def tts(text, voice, speed, pitch):
    p = subprocess.run(["espeak-ng", "-v", voice, "-s", str(speed), "-p", str(pitch), "--stdout", text],
                       capture_output=True, check=True).stdout
    a = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", "-", "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
                       input=p, capture_output=True, check=True).stdout
    return np.frombuffer(a, "<f4").astype(float)

sos = lambda kind, f, o=2: butter(o, f, kind, fs=SR, output="sos")

def vaso(amp):
    n = int(0.8 * SR); t = np.arange(n) / SR; f0 = rng.uniform(2600, 4200)
    return sum(np.sin(2 * np.pi * f0 * k * t + rng.random() * 6) * np.exp(-t * (6 + 5 * k)) / k for k in (1, 2.71, 5.1)) * amp

def plato(amp):
    n = int(0.3 * SR); t = np.arange(n) / SR
    x = sosfilt(sos("band", [900, 4000]), rng.normal(0, 1, n)) * np.exp(-t * 25)
    return (x + np.sin(2 * np.pi * rng.uniform(1100, 1600) * t) * np.exp(-t * 18) * 0.4) * amp

def build(dur=64.0):
    L = int(dur * SR)
    st = np.zeros((L + SR * 8, 2))
    cache = []
    # Mesas: cada una con sus 2-4 voces, a su distancia y su lado
    for mesa in range(11):
        pan = rnd.uniform(0.1, 0.9); dist = rnd.uniform(0.35, 1.0)
        cut = 1800 + 2600 * dist
        gente = [(v, rnd.randint(150, 205), rnd.randint(25, 75)) for v, _ in rnd.choices(VOCES, weights=[w for _, w in VOCES], k=rnd.randint(2, 4))]
        t = rnd.uniform(-3, 2)
        while t < dur + 2:
            v, sp, pi = rnd.choice(gente)
            txt = rnd.choice(FRASES)
            try: x = tts(txt, v, sp, pi)
            except Exception: t += 1; continue
            x = sosfilt(sos("low", cut), x) * dist * rnd.uniform(0.6, 1.0)
            x = sosfilt(sos("high", 160), x)
            i = int(max(0, t) * SR)
            if t < 0: x = x[int(-t * SR):]
            m = min(len(x), len(st) - i)
            if m > 0:
                st[i:i + m, 0] += x[:m] * (1 - pan) * 1.2; st[i:i + m, 1] += x[:m] * pan * 1.2
            t += len(x) / SR + rnd.uniform(0.05, 0.9) - (0.4 if rnd.random() < 0.25 else 0)  # a veces se pisan
    for _ in range(int(dur * 0.8)):
        x = vaso(rng.uniform(0.05, 0.18)) if rng.random() < 0.65 else plato(rng.uniform(0.04, 0.12))
        i = int(rng.uniform(0, dur) * SR); pan = rng.random(); m = min(len(x), len(st) - i)
        st[i:i + m, 0] += x[:m] * (1 - pan); st[i:i + m, 1] += x[:m] * pan
    st += sosfilt(sos("band", [120, 600]), rng.normal(0, 1, (len(st), 2)).T).T * 0.015  # rumor del local
    # Eco de bar (sala pequeña, paredes de azulejo)
    n = int(0.9 * SR)
    ir = rng.normal(0, 1, n) * np.exp(-np.arange(n) / (0.16 * SR)); ir = sosfilt(sos("low", 4500), ir); ir /= np.sqrt((ir ** 2).sum())
    wet = np.stack([fftconvolve(st[:, c], ir)[:len(st)] for c in range(2)], 1)
    mix = st * 0.6 + wet * 0.55
    # Bucle sin corte: se pliega la cola sobre el principio
    loop = mix[:L].copy(); tail = mix[L:]; loop[:len(tail)] += tail[:L]
    # y un fundido cruzado corto para las frases que cruzan el final
    return loop / (np.abs(loop).max() + 1e-9) * 0.85

if __name__ == "__main__":
    x = build()
    pcm = (np.clip(x, -1, 1) * 32767).astype("<i2").tobytes()
    out = OUT / "murmullo.mp3"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "s16le", "-ar", str(SR), "-ac", "2", "-i", "-",
                    "-af", "loudnorm=I=-20:TP=-2", "-ar", str(SR), "-b:a", "96k", str(out)], input=pcm, check=True)
    print(out.name, f"{len(x) / SR:.1f} s")
