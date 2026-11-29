"""Rumba flamenca de fondo para La Dolorosa: MIDI compuesto aquí y tocado con el banco de sonidos FluidR3 (licencia MIT).

Guitarra española (rasgueo de rumba con golpes), falseta en frigio de Mi, castañuelas con carretillas,
cajón, palmas y un bajo suave. Cadencia andaluza (Lam – Sol – Fa – Mi) y vamp frigio (Mi – Fa – Sol – Fa).

Uso: python3 tools/rumba.py  → audio/rumba-sala.mp3 (tranquila) y audio/rumba-bar.mp3 (de fiesta)
Necesita: fluidsynth, /usr/share/sounds/sf2/FluidR3_GM.sf2, mido.
"""
import mido, random, subprocess, pathlib, numpy as np

SF2 = "/usr/share/sounds/sf2/FluidR3_GM.sf2"
OUT = pathlib.Path(__file__).resolve().parent.parent / "audio"
TPQ = 480
E8, E16 = TPQ // 2, TPQ // 4
BAR = TPQ * 4

CH = {  # voicings de guitarra (de grave a agudo)
    "Am": [45, 52, 57, 60, 64], "G": [43, 47, 50, 55, 59, 67], "F": [41, 48, 53, 57, 60, 65],
    "E": [40, 47, 52, 56, 59, 64], "Fflam": [41, 48, 53, 57, 59, 64], "Dm": [50, 57, 62, 65],
}
ROOT = {"Am": 33, "G": 31, "F": 29, "E": 28, "Fflam": 29, "Dm": 38}
# Falsetas en frigio flamenco de Mi (mi fa sol# la si do re): (corchea dentro del compás, nota, duración en corcheas)
FALSETAS = [
    [(0, 76, 1), (1, 77, 1), (2, 76, 1), (3, 74, 1), (4, 72, 1), (5, 71, 1), (6, 72, 2)],
    [(0, 71, 1), (1, 69, 1), (2, 68, 1), (3, 69, 1), (4, 71, 2), (6, 69, 1), (7, 68, 1)],
    [(0, 65, 1), (1, 68, 1), (2, 69, 1), (3, 71, 1), (4, 72, 1), (5, 71, 1), (6, 69, 1), (7, 68, 1)],
    [(0, 64, 3), (4, 68, 1), (5, 71, 1), (6, 76, 2)],
]


class Track:
    def __init__(self):
        self.ev = []  # (tick, msg)

    def note(self, t, n, vel, dur, ch):
        t = max(0, int(t)); vel = max(1, min(127, int(vel)))
        self.ev.append((t, mido.Message("note_on", note=n, velocity=vel, channel=ch)))
        self.ev.append((t + max(10, int(dur)), mido.Message("note_off", note=n, velocity=0, channel=ch)))

    def to_midi_track(self, head=()):
        tr = mido.MidiTrack(list(head))
        last = 0
        for t, m in sorted(self.ev, key=lambda e: (e[0], e[1].type == "note_on")):
            tr.append(m.copy(time=t - last)); last = t
        return tr


def song(bpm, bars_rep, fiesta, seed, reps=3):
    rnd = random.Random(seed)
    hum = lambda s=4: rnd.randint(-s, s)
    g, fal, bass, per = Track(), Track(), Track(), Track()
    prog_a = ["Am", "G", "F", "E"]
    prog_b = ["E", "Fflam", "G", "Fflam", "E", "Fflam", "E", "E"]
    loop = []
    for i in range(bars_rep):
        loop.append(("a", prog_a[i % 4]) if (i // 8) % 2 == 0 else ("b", prog_b[i % 8]))
    total = bars_rep * reps
    for bi in range(total):
        sec, ch = loop[bi % bars_rep]
        t0 = bi * BAR
        notes = CH[ch]
        soft = 0.75 if not fiesta else 1.0
        if fiesta:
            # Rumba: D  u  GOLPE  u  D  u  GOLPE  u  (con su swing)
            pat = [("D", 92), ("u", 58), ("G", 70), ("u", 60), ("D", 80), ("u", 58), ("G", 74), ("u", 64)]
        else:
            pat = [("D", 70), ("u", 45), ("A", 0), ("u", 48), ("D", 62), ("A", 0), ("A", 0), ("u", 50)]
        with_falseta = sec == "b" and (bi // bars_rep) % 2 == 0
        for k, (kind, vel) in enumerate(pat):
            t = t0 + k * E8 + (24 if k % 2 else 0) + hum()
            vel = vel * soft * (0.72 if with_falseta else 1)
            if kind == "D":
                for j, n in enumerate(notes):
                    g.note(t + j * 9, n, vel + hum(6), E8 * 2.2, 0)
            elif kind == "u":
                for j, n in enumerate(reversed(notes[-4:])):
                    g.note(t + j * 7, n, vel * 0.85 + hum(6), E8 * 1.1, 0)
            elif kind == "G":  # golpe: rasgueo apagado
                for j, n in enumerate(notes):
                    g.note(t + j * 5, n, vel * 0.7, 45, 0)
            elif kind == "A":  # arpegio suave (versión tranquila)
                for j, n in enumerate(notes[-3:]):
                    g.note(t + j * E16 * 0.66, n, 46 + hum(5), E8 * 1.5, 0)
        if with_falseta:
            for (pos, n, d) in FALSETAS[bi % 4]:
                fal.note(t0 + pos * E8 + (24 if pos % 2 else 0) + hum(3), n, 92 * soft + hum(6), d * E8 * 0.95, 1)
        # bajo: tumbao suave
        r = ROOT[ch]
        bass.note(t0 + hum(2), r, 72 * soft, E8 * 1.8, 2)
        bass.note(t0 + 3 * E8 + 24 + hum(2), r + 7 if ch != "E" else r + 7, 58 * soft, E8, 2)
        bass.note(t0 + 4 * E8 + hum(2), r + 12 if fiesta else r, 64 * soft, E8 * 1.8, 2)
        # Percusión (canal 10 → 9)
        for q in range(4):
            tb = t0 + q * TPQ
            # Castañuelas: golpe en cada pulso y en las contras, carretilla antes del 1
            per.note(tb + hum(3), 85, (70 if q in (1, 3) else 52) * soft + hum(6), 60, 9)
            per.note(tb + E8 + 24 + hum(3), 85, 46 * soft + hum(6), 60, 9)
            if q == 3 and (fiesta or bi % 2 == 1):
                for s in range(1, 4):
                    per.note(tb + s * E16 + hum(2), 85, 40 + s * 8 + hum(4), 40, 9)
            if q in (1, 3):  # palmas
                per.note(tb + hum(4), 39, (66 if fiesta else 40) + hum(6), 60, 9)
                if fiesta: per.note(tb + 6 + hum(3), 39, 48 + hum(6), 60, 9)
            if fiesta:  # cajón: grave en 1 y en el «y» del 2, golpe agudo en 2 y 4, fantasmas
                if q == 0: per.note(tb + hum(2), 36, 76 + hum(5), 120, 9)
                if q == 1: per.note(tb + E8 + 24 + hum(2), 36, 60 + hum(5), 120, 9)
                if q in (1, 3): per.note(tb + hum(2), 62, 78 + hum(5), 60, 9)
                per.note(tb + E16 + hum(2), 63, 26 + hum(4), 40, 9)
                per.note(tb + 3 * E16 + hum(2), 62, 22 + hum(4), 40, 9)
    mid = mido.MidiFile(ticks_per_beat=TPQ)
    head = [mido.MetaMessage("set_tempo", tempo=mido.bpm2tempo(bpm), time=0)]
    def prog(ch, p, vol, pan, rev=50):
        return [mido.Message("program_change", program=p, channel=ch, time=0),
                mido.Message("control_change", control=7, value=vol, channel=ch, time=0),
                mido.Message("control_change", control=10, value=pan, channel=ch, time=0),
                mido.Message("control_change", control=91, value=rev, channel=ch, time=0)]
    mid.tracks.append(g.to_midi_track(head + prog(0, 24, 112, 52)))
    mid.tracks.append(fal.to_midi_track(prog(1, 24, 118, 70, 60)))
    mid.tracks.append(bass.to_midi_track(prog(2, 32, 82 if fiesta else 70, 64, 30)))
    mid.tracks.append(per.to_midi_track([mido.Message("control_change", control=7, value=100 if fiesta else 80, channel=9, time=0),
                                         mido.Message("control_change", control=91, value=40, channel=9, time=0)]))
    return mid, bars_rep * BAR * 60 / bpm / TPQ  # segundos de un bucle


def render(name, bpm, bars, fiesta, seed):
    reps = 3
    mid, loop_s = song(bpm, bars, fiesta, seed, reps)
    tmp = pathlib.Path("/tmp") / f"{name}.mid"; mid.save(tmp)
    wav = pathlib.Path("/tmp") / f"{name}.wav"
    subprocess.run(["fluidsynth", "-ni", "-q", "-g", "0.6", "-r", "44100", "-R", "1", "-C", "0", "-F", str(wav), SF2, str(tmp)], check=True,
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    # Nos quedamos con la repetición del medio: empieza con la cola de la anterior y empalma con la siguiente.
    out = OUT / f"{name}.mp3"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(wav), "-ss", f"{loop_s:.4f}", "-t", f"{loop_s:.4f}",
                    "-af", "loudnorm=I=-18:TP=-1.5,aresample=44100", "-b:a", "128k", str(out)], check=True)
    print(out.name, f"{loop_s:.1f} s")


if __name__ == "__main__":
    render("rumba-sala", 100, 16, False, 3)
    render("rumba-bar", 118, 32, True, 7)
