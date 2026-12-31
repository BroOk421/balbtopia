# The fade loop for a Picture Machine video, frame-exact (art-source/background/picvid_cut.sh calls this).
# ffmpeg's own cross-fade filters line their two inputs up by timestamps and came out a frame or more off, so the
# file's last frame was not the frame just before its first one: a small jump at the restart (owner: "nag-glitch
# konti after fade"). Here the frames are counted by hand:
#   out = src[NF .. M-NF-1]  then  mix(src[M-NF+i], src[i]) for i = 0 .. NF-1, weight of src[i] = i / (NF-1)
# so the last frame IS src[NF-1] and the next (the file's first) is src[NF].
# Usage: python3 picvid_loop.py <src> <out.mp4> <filters> <w> <h> <fade seconds> <crf>
import subprocess, sys
import numpy as np
src, out, vf, W, H, F, Q = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]), int(sys.argv[5]), float(sys.argv[6]), sys.argv[7]
M = int(subprocess.run(['ffprobe', '-v', 'error', '-count_frames', '-select_streams', 'v:0', '-show_entries', 'stream=nb_read_frames', '-of', 'csv=p=0', src], capture_output=True, text=True).stdout.strip())
# the seam goes where the source itself moves smoothly: some of the owner's videos have a small jump of their own every
# 2 s (frames 59->60, 119->120 ...); a fade length landing on one put that jump right at the restart. So NF is picked
# in 0.75 .. 1.25 x the asked length, at the calmest src[NF-1] -> src[NF] step.
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-vf', 'scale=96:58,format=gray', '-f', 'rawvideo', '-'], capture_output=True).stdout
lo = np.frombuffer(raw, np.uint8).reshape(-1, 58, 96).astype(np.float32)
step = np.abs(np.diff(lo, axis=0)).mean(axis=(1, 2))
want = round(F * 30)
NF = min(range(max(8, round(want * 0.75)), round(want * 1.25) + 1), key=lambda k: (step[k - 1], abs(k - want)))
print('picvid_loop: fade %d frames (asked %d), step there %.2f, median %.2f' % (NF, want, step[NF - 1], float(np.median(step))))
FS = W * H * 3 // 2  # one yuv420p frame
dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', src, '-vf', vf, '-vsync', 'passthrough', '-f', 'rawvideo', '-pix_fmt', 'yuv420p', '-'], stdout=subprocess.PIPE, bufsize=FS * 2)
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'yuv420p', '-s', '%dx%d' % (W, H), '-r', '30', '-i', '-',
                        '-an', '-c:v', 'libx264', '-preset', 'slow', '-tune', 'film', '-crf', Q, '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], stdin=subprocess.PIPE)
head = []
n = 0
while True:
    b = dec.stdout.read(FS)
    if len(b) < FS:
        break
    if n < NF:
        head.append(np.frombuffer(b, np.uint8))
    elif n < M - NF:
        enc.stdin.write(b)
    else:
        i = n - (M - NF)
        w = i / (NF - 1)
        f = np.frombuffer(b, np.uint8).astype(np.float32) * (1 - w) + head[i].astype(np.float32) * w
        enc.stdin.write(np.clip(f + 0.5, 0, 255).astype(np.uint8).tobytes())
    n += 1
enc.stdin.close()
enc.wait()
dec.wait()
if n != M:
    sys.exit('picvid_loop: counted %d frames, expected %d' % (n, M))
print('picvid_loop: %s, %d frames in, %d out' % (out, M, M - NF))
