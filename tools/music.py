#!/usr/bin/env python3
"""
Free, royalty-free background music generator (numpy + ffmpeg only).
Everything is synthesized from scratch, so the result is 100% yours: no licence, no credit, no Content ID claims.

  python3 tools/music.py                      # quirky track, length = the video (src/timing.json)
  python3 tools/music.py --style suspense --bpm 96 --seed 3
  python3 tools/music.py --style upbeat --seconds 45 --out public/music.mp3

Styles:
  quirky   – marimba + plucked bass + snaps, playful "curious explainer" (default; fits the reference style)
  upbeat   – brighter, faster, four-on-the-floor kick, for hype/list videos
  suspense – minor key, sparse low pulses + ticking, for mystery / "wait for it" moments
Change --seed for a different melody with the same style.
"""
import argparse, json, os, subprocess, tempfile, wave
import numpy as np

SR = 44100

def note_hz(midi):
    return 440.0 * 2 ** ((midi - 69) / 12)

def env(n, decay, attack=0.004):
    t = np.arange(n) / SR
    a = np.minimum(1, t / attack)
    return a * np.exp(-t / decay)

def marimba(f, dur):
    n = int(dur * SR); t = np.arange(n) / SR
    body = np.sin(2 * np.pi * f * t) * env(n, 0.35)
    bar = 0.35 * np.sin(2 * np.pi * f * 3.93 * t) * env(n, 0.06)     # marimba's inharmonic overtone
    click = 0.15 * np.sin(2 * np.pi * f * 9.2 * t) * env(n, 0.008)
    return body + bar + click

def pluck_bass(f, dur):
    n = int(dur * SR); t = np.arange(n) / SR
    s = sum(np.sin(2 * np.pi * f * k * t) / k * np.exp(-t * (3 + 4 * k)) for k in range(1, 7))
    return s * np.minimum(1, t / 0.003)

def pad(freqs, dur):
    n = int(dur * SR); t = np.arange(n) / SR
    s = sum(np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t + 0.5) for f in freqs)
    fade = np.minimum(1, np.minimum(t / 0.25, (dur - t) / 0.25))
    return s * np.clip(fade, 0, 1) / len(freqs)

def kick(dur=0.35):
    n = int(dur * SR); t = np.arange(n) / SR
    f = 45 + 90 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.12, 0.001)

def noise_hit(dur, decay, bright=True, rng=None):
    n = int(dur * SR)
    x = rng.standard_normal(n)
    if bright:
        x = np.diff(x, prepend=0)          # crude high-pass = crisp hat / snap
    return x * env(n, decay, 0.001)

def place(buf, sig, at, gain=1.0):
    i = int(at * SR)
    if i >= len(buf): return
    j = min(len(buf), i + len(sig))
    buf[i:j] += gain * sig[: j - i]

STYLES = {
    #            key  scale (semitones)          progression (scale degrees)  bpm
    'quirky':   (60, [0, 2, 4, 7, 9],           [0, 5, 3, 4],               112),
    'upbeat':   (62, [0, 2, 4, 7, 9],           [0, 4, 5, 3],               124),
    'suspense': (57, [0, 3, 5, 7, 10],          [0, 0, 5, 4],               96),
}
MAJOR = [0, 2, 4, 5, 7, 9, 11]
MINOR = [0, 2, 3, 5, 7, 8, 10]

def triad(root_midi, degree, minor):
    sc = MINOR if minor else MAJOR
    return [root_midi + sc[(degree + k) % 7] + 12 * ((degree + k) // 7) for k in (0, 2, 4)]

def build(style, seconds, bpm, seed):
    rng = np.random.default_rng(seed)
    key, penta, prog, default_bpm = STYLES[style]
    bpm = bpm or default_bpm
    minor = style == 'suspense'
    beat = 60 / bpm
    bar = 4 * beat
    total = int((seconds + 2) * SR)
    mel, bass, drums, padb = (np.zeros(total) for _ in range(4))

    # a 2-bar motif in eighth notes, reused as A A B A so it is catchy, not random noodling
    def motif():
        steps = []
        for i in range(16):
            if rng.random() < (0.55 if style != 'suspense' else 0.25):
                steps.append(int(rng.integers(0, len(penta) * 2)))
            else:
                steps.append(None)
        steps[0] = 0
        return steps
    A, B = motif(), motif()
    form = [A, A, B, A]

    n_bars = int(np.ceil(seconds / bar)) + 1
    for b in range(n_bars):
        t0 = b * bar
        deg = prog[b % len(prog)]
        chord = triad(key - 12, deg, minor)
        # bass: root on 1, fifth on the "and" of 2, root on 3 (bouncy)
        root = chord[0] - 12
        pattern = [(0, root), (1.5, root + 7), (2, root), (3.5, root + 12)] if style != 'suspense' else [(0, root), (2, root)]
        for off, m in pattern:
            place(bass, pluck_bass(note_hz(m), beat * 1.2), t0 + off * beat, 0.9)
        # soft pad under everything
        place(padb, pad([note_hz(m) for m in chord], bar), t0, 0.18 if style != 'suspense' else 0.28)
        # melody
        steps = form[(b // 2) % len(form)]
        half = (b % 2) * 8
        for i in range(8):
            s = steps[half + i]
            if s is None: continue
            octave, idx = divmod(s, len(penta))
            m = key + 12 + penta[idx] + 12 * octave
            place(mel, marimba(note_hz(m), beat), t0 + i * beat / 2, 0.55)
        # drums
        for q in range(4):
            tq = t0 + q * beat
            if style == 'upbeat' or (style == 'quirky' and q in (0, 2)) or (style == 'suspense' and q == 0):
                place(drums, kick(), tq, 0.9 if style != 'suspense' else 0.6)
            if style != 'suspense' and q in (1, 3):
                place(drums, noise_hit(0.15, 0.03, True, rng), tq, 0.35)        # snap
            for e in (0, 0.5):                                                    # hats / ticks
                place(drums, noise_hit(0.05, 0.008, True, rng), tq + e * beat, 0.12 if style != 'suspense' else 0.18)

    # tiny "room" so it doesn't sound dry
    def room(x):
        y = x.copy()
        for d, g in ((0.031, 0.25), (0.067, 0.18), (0.113, 0.12)):
            k = int(d * SR); y[k:] += g * x[:-k]
        return y
    mix = room(mel) * 0.9 + bass * 0.8 + drums * 0.7 + room(padb)
    mix = mix[: int(seconds * SR)]
    # fades + normalize to -1 dBFS
    n = len(mix); t = np.arange(n) / SR
    mix *= np.minimum(1, t / 0.15) * np.clip((seconds - t) / 1.5, 0, 1)
    mix = np.tanh(mix / (np.max(np.abs(mix)) + 1e-9) * 1.2) * 0.89
    return mix, bpm

def video_seconds():
    p = os.path.join(os.path.dirname(__file__), '..', 'src', 'timing.json')
    if os.path.exists(p):
        return sum(s['durationSec'] for s in json.load(open(p))) + 0.5
    return 60.0

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--style', choices=STYLES, default='quirky')
    ap.add_argument('--seconds', type=float, default=None, help='default: length of the current video')
    ap.add_argument('--bpm', type=int, default=None)
    ap.add_argument('--seed', type=int, default=7)
    ap.add_argument('--out', default='public/music.mp3')
    a = ap.parse_args()
    secs = a.seconds or video_seconds()
    mix, bpm = build(a.style, secs, a.bpm, a.seed)
    stereo = np.stack([mix, np.roll(mix, int(0.012 * SR)) * 0.97], axis=1)   # slight width
    pcm = (stereo * 32767).astype(np.int16)
    with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as f:
        tmp = f.name
    with wave.open(tmp, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    os.makedirs(os.path.dirname(a.out) or '.', exist_ok=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-b:a', '192k', a.out], check=True)
    os.remove(tmp)
    print(f'{a.out}  style={a.style} bpm={bpm} seed={a.seed} length={secs:.1f}s  (royalty-free, no credit needed)')

if __name__ == '__main__':
    main()
