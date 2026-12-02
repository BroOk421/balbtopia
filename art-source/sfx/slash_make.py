# (Dec 2 2026) a blade slash made in code (owner: "yung mga blade na sword gawing sound lang blade kapag nag break"):
# a quick swoosh (noise swept high -> low through a band-pass) and a short metal "shing" (a few high partials, fast
# decay). -> www/assets/sfx/slash.mp3 (ffmpeg)
import numpy as np, subprocess, os, wave
SR = 44100
T = 0.42
t = np.arange(int(SR * T)) / SR
rng = np.random.default_rng(7)
# swoosh: white noise through a moving one-pole band (cheap: a resonant filter whose centre slides)
noise = rng.standard_normal(len(t))
out = np.zeros_like(t)
y1 = y2 = 0.0
for i, x in enumerate(noise):
    u = t[i] / 0.2
    f = 5200 * (1 - min(u, 1)) + 900  # Hz, sliding down
    r = 0.93
    w = 2 * np.pi * f / SR
    y = x * (1 - r) + 2 * r * np.cos(w) * y1 - r * r * y2
    y2, y1 = y1, y
    out[i] = y
env = np.clip(t / 0.015, 0, 1) * np.exp(-np.maximum(t - 0.03, 0) / 0.06)
swoosh = out / (np.abs(out).max() + 1e-9) * env
# shing: metal partials
shing = np.zeros_like(t)
for f, a in [(3150, 1), (4730, 0.7), (6210, 0.5), (8040, 0.3), (2380, 0.4)]:
    shing += a * np.sin(2 * np.pi * f * t + rng.random() * 6)
st = 0.035
senv = np.where(t < st, 0, np.clip((t - st) / 0.004, 0, 1) * np.exp(-(t - st) / 0.09))
shing = shing / 3 * senv
mix = 0.85 * swoosh + 0.45 * shing
mix = mix / np.abs(mix).max() * 0.9
HERE = os.path.dirname(os.path.abspath(__file__))
wav = os.path.join(HERE, 'slash.wav')
with wave.open(wav, 'wb') as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((mix * 32767).astype('<i2').tobytes())
mp3 = os.path.join(HERE, '..', '..', 'www', 'assets', 'sfx', 'slash.mp3')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-codec:a', 'libmp3lame', '-b:a', '96k', mp3], check=True)
print('ok', mp3)
