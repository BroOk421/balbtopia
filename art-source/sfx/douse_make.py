# NOT USED ANY MORE (Dec 8 2026): the owner sent his own sound (art-source/sfx/douse-original.mp3, a switch click; the
# first click is cut out into www/assets/sfx/douse.mp3 with ffmpeg, see CLAUDE.md). Running this would overwrite it.
# (Dec 8 2026) putting out a Torch / Campfire, made in code. First a "pssshh"; owner: "pangit, dapat wind" -> now a
# short gust of WIND, like blowing the flame out: noise through a soft band-pass whose centre rises then falls
# (~500 -> 1100 -> 450 Hz), swelling in (~0.18 s) and dying away (~0.7 s in all), with a slow flutter.
# -> www/assets/sfx/douse.mp3 (ffmpeg)
#   Run:  python3 art-source/sfx/douse_make.py <project root>
import numpy as np, subprocess, sys, wave
ROOT = sys.argv[1]
SR = 44100
T = 0.75
t = np.arange(int(SR * T)) / SR
rng = np.random.default_rng(5)
noise = rng.standard_normal(len(t))
out = np.zeros_like(t)
y1 = y2 = 0.0
for i, x in enumerate(noise):
    u = t[i] / T
    f = 500 + 600 * np.sin(np.pi * min(u * 1.3, 1)) - 50 * u  # Hz: up, then down
    r = 0.965  # narrow: a whistly gust
    w = 2 * np.pi * f / SR
    y = x * (1 - r) + 2 * r * np.cos(w) * y1 - r * r * y2
    y2, y1 = y1, y
    out[i] = y
out /= np.abs(out).max() + 1e-9
# a second, wider and lower layer (the body of the gust)
body = np.convolve(rng.standard_normal(len(t)), np.hanning(60) / 30, 'same')
body /= np.abs(body).max() + 1e-9
env = np.where(t < 0.18, (t / 0.18) ** 1.5, np.exp(-(t - 0.18) / 0.2))
env *= 0.88 + 0.12 * np.sin(2 * np.pi * 7 * t + 1)
mix = (0.75 * out + 0.35 * body) * env
mix = mix / np.abs(mix).max() * 0.9
tmp = '/tmp/douse.wav'
with wave.open(tmp, 'wb') as wv:
    wv.setnchannels(1)
    wv.setsampwidth(2)
    wv.setframerate(SR)
    wv.writeframes((mix * 32767).astype(np.int16).tobytes())
out = ROOT + '/www/assets/sfx/douse.mp3'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', 'loudnorm=I=-18:TP=-2', '-ar', '44100', '-b:a', '96k', out], check=True)
print('douse.mp3')
