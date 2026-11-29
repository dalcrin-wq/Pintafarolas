"""Música y ambiente de La Dolorosa, sintetizados (sin muestras de nadie).

  · Rumba flamenca: guitarra por Karplus-Strong (rasgueos, golpes apagados y una falseta en frigio),
    palmas (fuertes y sordas) y cajón. Cadencia andaluza: Lam – Sol – Fa – Mi.
  · Murmullo de bar: veinte y pico «voces» de mentira (pulso glotal + formantes de vocal + sílabas),
    vasos que chocan, cucharillas y alguna risa.

Uso: python3 tools/musica.py  → audio/rumba-sala.mp3, audio/rumba-bar.mp3, audio/murmullo.mp3
"""
import numpy as np, subprocess, pathlib, sys
from scipy.signal import lfilter, butter, sosfilt

SR = 44100
rng = np.random.default_rng(7)
OUT = pathlib.Path(__file__).resolve().parent.parent / "audio"
OUT.mkdir(exist_ok=True)

# ---------------------------------------------------------------- utilidades
def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], "band", fs=SR, output="sos"), x)
def lp(x, f, order=2):
    return sosfilt(butter(order, f, "low", fs=SR, output="sos"), x)
def hp(x, f, order=2):
    return sosfilt(butter(order, f, "high", fs=SR, output="sos"), x)
def add(buf, x, at):
    i = int(at * SR)
    if i >= len(buf): return
    n = min(len(x), len(buf) - i)
    buf[i:i + n] += x[:n]

def ks(freq, dur, bright=0.5, decay=0.996, amp=1.0):
    """Cuerda pulsada (Karplus-Strong con filtro promedio). bright: 0 apagado … 1 metálico."""
    n = int(dur * SR)
    N = max(2, int(round(SR / freq)))
    exc = rng.uniform(-1, 1, N)
    exc = lfilter([1 - (1 - bright) * 0.9], [1, -(1 - bright) * 0.9], exc)  # excitación más o menos brillante
    x = np.zeros(n); x[:N] = exc
    a = np.zeros(N + 2); a[0] = 1; a[N] = -decay * 0.5; a[N + 1] = -decay * 0.5
    y = lfilter([1], a, x)
    # pulgar / uña: un pelín de ataque
    y[:200] *= np.linspace(0.6, 1, 200)
    return y * amp

def env_exp(n, t):
    return np.exp(-np.arange(n) / (t * SR))

def body(x):
    """Caja de la guitarra: graves redondos, medios de madera y quitar algo de agudo."""
    y = x + 0.5 * bp(x, 90, 240) + 0.25 * bp(x, 400, 1200) + 0.2 * bp(x, 2000, 4000)
    return lp(y, 6500)

def reverb(x, secs=1.2, mix=0.18):
    n = int(secs * SR)
    ir = rng.normal(0, 1, n) * np.exp(-np.arange(n) / (0.28 * SR))
    ir = lp(ir, 5000); ir /= np.sqrt(np.sum(ir ** 2))
    from scipy.signal import fftconvolve
    wet = np.zeros(len(x) + n); c = fftconvolve(x, ir); wet[:min(len(c), len(wet))] = c[:len(wet)]
    out = np.zeros(len(x) + n); out[:len(x)] += x
    return out * (1 - mix) + wet * mix

def loop_wrap(x, length):
    """Pliega la cola sobre el principio para que el bucle empalme sin corte."""
    y = x[:length].copy()
    tail = x[length:]
    y[:len(tail)] += tail[:length]
    return y

# ---------------------------------------------------------------- guitarra
NOTE = lambda name: {"E2": 82.41, "F2": 87.31, "G2": 98.0, "A2": 110.0, "B2": 123.47, "C3": 130.81, "D3": 146.83, "E3": 164.81,
                     "F3": 174.61, "G3": 196.0, "G#3": 207.65, "A3": 220.0, "B3": 246.94, "C4": 261.63, "D4": 293.66, "E4": 329.63,
                     "F4": 349.23, "G4": 392.0, "G#4": 415.3, "A4": 440.0, "B4": 493.88, "C5": 523.25, "D5": 587.33, "E5": 659.26,
                     "F5": 698.46}[name]
CHORDS = {
    "Am": ["A2", "E3", "A3", "C4", "E4"],
    "G": ["G2", "B2", "D3", "G3", "B3", "G4"],
    "F": ["F2", "C3", "F3", "A3", "C4", "F4"],
    "E": ["E2", "B2", "E3", "G#3", "B3", "E4"],
    "Dm": ["D3", "A3", "D4", "F4"],
}

def strum(chord, down=True, amp=1.0, dur=1.2, spread=0.011, muted=False):
    notes = CHORDS[chord] if down else CHORDS[chord][::-1]
    if not down: notes = notes[:4]  # los arriba solo rozan las agudas
    n = int((dur + 0.1) * SR)
    out = np.zeros(n)
    for i, nm in enumerate(notes):
        d = 0.09 if muted else dur
        s = ks(NOTE(nm), d + 0.05, bright=0.75 if muted else 0.55, decay=0.94 if muted else 0.9965,
               amp=amp * (0.75 + 0.25 * rng.random()) * (0.8 if not down else 1))
        if muted:
            s *= env_exp(len(s), 0.035)
        add(out, s, i * spread * (0.8 + 0.4 * rng.random()))
    if muted:  # el «chas» del golpe de la mano sobre las cuerdas
        ch = bp(rng.normal(0, 1, int(0.06 * SR)), 800, 5000) * env_exp(int(0.06 * SR), 0.012) * 0.6 * amp
        add(out, ch, 0)
    return out

def pluck(nm, amp=0.9, dur=0.9):
    s = ks(NOTE(nm), dur, bright=0.7, decay=0.997, amp=amp)
    return s

# ---------------------------------------------------------------- percusión
def palma(amp=1.0, sorda=False):
    n = int(0.12 * SR); out = np.zeros(n)
    for k in range(3):  # varias manos, milisegundos de diferencia
        b = rng.normal(0, 1, int(0.09 * SR)) * env_exp(int(0.09 * SR), 0.018 if not sorda else 0.03)
        add(out, b * (0.7 + 0.3 * rng.random()), k * 0.006 + rng.random() * 0.004)
    out = bp(out, 600, 2400) if sorda else bp(out, 1100, 4200)
    if sorda: out = lp(out, 1200) * 1.8
    return out * amp

def cajon_bajo(amp=1.0):
    n = int(0.35 * SR); t = np.arange(n) / SR
    f = 52 + 60 * np.exp(-t * 30)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 11)
    s += lp(rng.normal(0, 1, n), 900) * np.exp(-t * 60) * 0.3
    return s * amp

def cajon_slap(amp=1.0):
    n = int(0.2 * SR); t = np.arange(n) / SR
    s = bp(rng.normal(0, 1, n), 700, 6000) * np.exp(-t * 35)
    s += np.sin(2 * np.pi * 190 * t) * np.exp(-t * 40) * 0.4
    return s * amp

# ---------------------------------------------------------------- rumba
def rumba(bpm=110, bars=32, full=True, seed=1):
    global rng
    rng = np.random.default_rng(seed)
    beat = 60 / bpm; eighth = beat / 2; bar = beat * 4
    L = int(bars * bar * SR)
    gtr = np.zeros(L + SR * 3); per = np.zeros(L + SR * 3)
    prog = ["Am", "G", "F", "E"]
    # Rasgueo de rumba en corcheas: D  u  GOLPE  u  D  u  GOLPE  u
    pat = [("D", 1.0), ("u", 0.45), ("G", 0.85), ("u", 0.5), ("D", 0.8), ("u", 0.45), ("G", 0.9), ("u", 0.55)]
    # Falseta en frigio de Mi, para los compases de «solo» (corcheas; None = silencio)
    fals = [
        ["E5", "D5", "C5", "B4", "C5", "B4", "A4", None], ["B4", "A4", "G4", "F4", "G4", None, "A4", "G4"],
        ["F4", "G4", "A4", "G4", "F4", "E4", "F4", None], ["E4", None, "G#4", "B4", "E5", None, None, None],
    ]
    for b in range(bars):
        ch = prog[b % 4]
        t0 = b * bar
        swing = lambda i: (i * eighth + (0.018 if i % 2 else 0) + rng.normal(0, 0.004))
        section = (b // 8) % 4  # 0 rasgueo, 1 rasgueo+falseta suave, 2 a tope, 3 falseta
        solo = full and section in (1, 3)
        for i, (k, a) in enumerate(pat):
            at = t0 + max(0, swing(i))
            if solo and k == "D" and i == 4: continue  # deja hueco a la falseta
            amp = a * (0.55 if solo else 1.0) * (1.08 if section == 2 else 1)
            if k == "D": add(gtr, strum(ch, True, amp, dur=eighth * 2.2), at)
            elif k == "u": add(gtr, strum(ch, False, amp * 0.8, dur=eighth * 1.2), at)
            else: add(gtr, strum(ch, True, amp, muted=True), at)
        if solo:
            line = fals[b % 4]
            for i, nm in enumerate(line):
                if nm: add(gtr, pluck(nm, 0.75, dur=eighth * 3), t0 + i * eighth + 0.01)
        # bajo con el pulgar al principio de cada compás
        add(gtr, ks(NOTE(CHORDS[ch][0]), bar, bright=0.4, decay=0.998, amp=0.9), t0)
        # Percusión
        for q in range(4):
            tb = t0 + q * beat
            if q in (1, 3): add(per, palma(0.55 if full else 0.3), tb + rng.normal(0, 0.003))
            if full:
                add(per, palma(0.22, sorda=True), tb + eighth + rng.normal(0, 0.004))
                if q == 0: add(per, cajon_bajo(0.9), tb)
                if q == 2: add(per, cajon_bajo(0.6), tb + eighth)
                if q in (1, 3): add(per, cajon_slap(0.5), tb)
                if section == 2 and q == 3: add(per, cajon_slap(0.3), tb + eighth)
    g = body(gtr)
    g /= np.max(np.abs(g)) + 1e-9
    p = per / (np.max(np.abs(per)) + 1e-9)
    mixL = g * 0.85 + p * (0.55 if full else 0.35)
    mixR = np.roll(g, 220) * 0.8 + np.roll(p, 90) * (0.5 if full else 0.3)
    L2 = len(mixL)
    out = []
    for ch_ in (mixL, mixR):
        r = reverb(ch_, 1.4, 0.2)
        out.append(loop_wrap(r, L))
    st = np.stack(out, 1)
    return st / (np.max(np.abs(st)) + 1e-9) * 0.89

# ---------------------------------------------------------------- murmullo
VOWELS = {"a": (800, 1250, 2600), "e": (450, 1900, 2600), "i": (300, 2300, 3000), "o": (480, 900, 2500), "u": (330, 800, 2400)}

_FS = {}
def formant(x, f, bw):
    key = (int(f), int(bw))
    if key not in _FS: _FS[key] = butter(1, [max(60, f - bw), f + bw], "band", fs=SR, output="sos")
    return sosfilt(_FS[key], x)

def voz(dur, pitch, amp, laugh=False):
    """Una voz de mentira: sílabas con vocal, pitch que sube y baja, pausas."""
    n = int(dur * SR)
    out = np.zeros(n)
    t = 0.0
    while t < dur:
        if rng.random() < (0.2 if not laugh else 0.05):  # pausa
            t += rng.uniform(0.15, 0.9); continue
        sd = rng.uniform(0.09, 0.22) if not laugh else rng.uniform(0.08, 0.12)
        m = int(sd * SR)
        vw = "a" if laugh else rng.choice(list(VOWELS))
        p0 = pitch * (1 + 0.15 * np.sin(t * 1.7 + pitch)) * (1 + rng.normal(0, 0.04))
        ph = np.cumsum(np.full(m, p0) * (1 + 0.02 * np.sin(np.arange(m) / SR * 30))) / SR
        src = 2 * (ph % 1) - 1  # diente de sierra = pulso glotal barato
        src += rng.normal(0, 0.15, m)  # aire
        src = lfilter([1, -0.75], [1], src) * 2  # algo de realce: menos «zumbido», más voz
        y = sum(formant(src, f, 70 + 50 * k) * (1, 0.8, 0.45)[k] for k, f in enumerate(VOWELS[vw]))
        e = np.sin(np.linspace(0, np.pi, m)) ** 1.5
        if not laugh and rng.random() < 0.4:  # consonante: un soplo antes
            c = hp(rng.normal(0, 1, int(0.03 * SR)), 2500) * 0.3
            add(out, c * amp, t)
        add(out, y * e * amp, t + 0.02)
        t += sd + (rng.uniform(0.01, 0.06) if not laugh else 0.04)
    return out

def vaso(amp):
    n = int(0.8 * SR); tt = np.arange(n) / SR
    f0 = rng.uniform(2600, 4200)
    s = sum(np.sin(2 * np.pi * f0 * k * tt + rng.random() * 6) * np.exp(-tt * (6 + 5 * k)) / k for k in (1, 2.71, 5.1))
    return s * amp

def cucharilla(amp):
    out = np.zeros(int(0.6 * SR))
    for k in range(rng.integers(2, 5)):
        add(out, vaso(amp * 0.5)[: int(0.25 * SR)], k * rng.uniform(0.09, 0.14))
    return out

def murmullo(dur=64, voices=26, seed=3):
    global rng
    rng = np.random.default_rng(seed)
    L = int(dur * SR)
    st = np.zeros((L + SR * 3, 2))
    for v in range(voices):
        male = rng.random() < 0.55
        pitch = rng.uniform(95, 140) if male else rng.uniform(170, 250)
        amp = rng.uniform(0.25, 1.0)
        x = voz(dur + 1, pitch, amp)
        x = lp(x, rng.uniform(2000, 3000))  # lejos, entre la gente
        pan = rng.uniform(0.15, 0.85)
        n = min(len(x), len(st))
        st[:n, 0] += x[:n] * (1 - pan); st[:n, 1] += x[:n] * pan
    # risas sueltas
    for _ in range(int(dur / 7)):
        x = voz(rng.uniform(0.8, 1.6), rng.uniform(150, 260), rng.uniform(0.9, 1.6), laugh=True)
        x = lp(x, 3000); at = rng.uniform(0, dur - 2); pan = rng.random()
        i = int(at * SR); st[i:i + len(x), 0] += x * (1 - pan); st[i:i + len(x), 1] += x * pan
    # vasos y cucharillas
    for _ in range(int(dur * 0.9)):
        x = vaso(rng.uniform(0.08, 0.3)) if rng.random() < 0.6 else cucharilla(rng.uniform(0.06, 0.2))
        at = rng.uniform(0, dur); pan = rng.random(); i = int(at * SR)
        m = min(len(x), len(st) - i); st[i:i + m, 0] += x[:m] * (1 - pan); st[i:i + m, 1] += x[:m] * pan
    # el ruido de fondo de un bar (cafetera lejana, sillas, aire)
    room = bp(rng.normal(0, 1, (len(st), 2)).T, 150, 700).T * 0.02
    st += room
    out = np.stack([loop_wrap(reverb(st[:, c], 1.6, 0.35), L) for c in range(2)], 1)
    out = hp(out.T, 180).T
    return out / (np.max(np.abs(out)) + 1e-9) * 0.85

def save(name, st, kbps=128):
    pcm = (np.clip(st, -1, 1) * 32767).astype("<i2").tobytes()
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "s16le", "-ar", str(SR), "-ac", "2", "-i", "-",
                    "-af", "loudnorm=I=-18:TP=-1.5", "-ar", str(SR), "-b:a", f"{kbps}k", str(OUT / name)], input=pcm, check=True)
    print(name, f"{len(st) / SR:.1f} s")

if __name__ == "__main__":
    what = sys.argv[1:] or ["sala", "bar", "murmullo"]
    if "sala" in what: save("rumba-sala.mp3", rumba(bpm=100, bars=24, full=False, seed=11))
    if "bar" in what: save("rumba-bar.mp3", rumba(bpm=112, bars=32, full=True, seed=5))
    if "murmullo" in what: save("murmullo.mp3", murmullo(), kbps=96)
