# The Emotes list faces (owner, Jan 1 2027: "sa mga emojis na button, parang yung sa emojis icon, yung mukha lang, tapos
# may text sa baba"): his Emotes face (emotes_face.aseprite: its `shape` and `nose` layers) with new eyes / eyebrows /
# mouth drawn per emote -> www/assets/ui/emote_<k>.png (22 x 20), used by ui/emotebtn.js.
# Run from the repo root: python3 art-source/ui/emote_faces.py
import sys
sys.path.insert(0, 'art-source/items')
import ase_read as A
from PIL import Image
a = A.read('art-source/ui/emotes_face.aseprite')
base = Image.fromarray(A.flat(a, 0, only=('shape', 'nose')))
W_ = '#f9fefb'; K = '#15344b'; B = '#bb7075'; M = '#7a2c34'; T = '#e8606a'; R = '#e83048'; R2 = '#ff8a9a'; TEAR = '#7fd0ff'
def face(fn):
    im = base.copy()
    px = im.load()
    def P(x, y, c):
        if 0 <= x < 22 and 0 <= y < 20:
            px[x, y] = tuple(int(c[k:k + 2], 16) for k in (1, 3, 5)) + (255,)
    def row(y, x0, x1, c):
        for x in range(x0, x1 + 1):
            P(x, y, c)
    fn(P, row)
    return im
def eyes_open(P, row, pup=(2, 9)):  # the original eyes
    for x0 in (1, 8):
        row(7, x0, x0 + 5, W_); row(8, x0, x0 + 5, W_); row(9, x0, x0 + 5, W_); row(10, x0 + 1, x0 + 4, W_)
    for x0 in pup:
        row(7, x0, x0 + 2, K); row(8, x0, x0 + 2, K)
def brows(P, row, y=5):
    row(y, 2, 5, B); row(y, 9, 13, B)
def smile(P, row):
    row(14, 3, 12, W_); row(15, 4, 11, W_)
def happy_eyes(P, row):  # ^ ^
    for x0 in (1, 8):
        P(x0, 9, K); P(x0 + 1, 8, K); P(x0 + 2, 7, K); P(x0 + 3, 7, K); P(x0 + 4, 8, K); P(x0 + 5, 9, K)
def closed_eyes(P, row, y=8):
    row(y, 1, 6, K); row(y, 8, 13, K)
def nice(P, row):
    happy_eyes(P, row); brows(P, row, 5); smile(P, row)
def love(P, row):
    for x0 in (1, 8):  # hearts
        P(x0, 7, R); P(x0 + 1, 7, R); P(x0 + 3, 7, R); P(x0 + 4, 7, R)
        row(8, x0, x0 + 4, R); row(9, x0 + 1, x0 + 3, R); P(x0 + 2, 10, R); P(x0, 7, R2)
    brows(P, row, 5); smile(P, row)
def omg(P, row):
    eyes_open(P, row, pup=(3, 10)); row(4, 2, 5, B); row(4, 9, 13, B)
    row(13, 5, 7, M); row(14, 4, 8, M); row(15, 4, 8, M); row(16, 5, 7, M); row(15, 5, 7, T)
def cry(P, row):
    closed_eyes(P, row, 9); P(2, 5, B); P(3, 5, B); P(4, 4, B); P(5, 4, B); P(9, 4, B); P(10, 4, B); P(11, 5, B); P(12, 5, B)
    for x in (2, 11):
        for y in range(10, 17):
            P(x, y, TEAR)
    row(15, 5, 9, M); P(4, 16, M); P(10, 16, M)
def angry(P, row):
    eyes_open(P, row, pup=(3, 9)); row(7, 1, 6, '#dc8d86'); row(7, 8, 13, '#dc8d86')  # half-shut
    P(2, 4, M); P(3, 4, M); P(4, 5, M); P(5, 6, M); P(9, 6, M); P(10, 5, M); P(11, 4, M); P(12, 4, M)
    row(15, 4, 10, M); P(3, 16, M); P(11, 16, M)
def sleep(P, row):
    closed_eyes(P, row, 9); brows(P, row, 6); row(15, 6, 8, M); row(14, 6, 8, M)
    # z z at the top right
    for (x, y, s) in ((15, 3, 3), (18, 0, 3)):
        row(y, x, x + s - 1, '#6a8cff'); P(x + 1, y + 1, '#6a8cff'); row(y + 2, x, x + s - 1, '#6a8cff')
def dance(P, row):
    happy_eyes(P, row); brows(P, row, 5)
    row(13, 4, 11, M); row(14, 4, 11, M); row(15, 5, 10, T); row(13, 4, 11, W_)
    # a music note at the top right
    for y in range(0, 5):
        P(19, y, '#6a3cc8')
    P(20, 0, '#6a3cc8'); P(21, 1, '#6a3cc8'); row(4, 17, 18, '#6a3cc8'); row(5, 17, 18, '#6a3cc8')
def troll(P, row):
    eyes_open(P, row, pup=(4, 11)); row(7, 1, 6, '#dc8d86'); P(2, 5, B); P(3, 5, B); P(4, 5, B); P(5, 5, B); row(3, 9, 13, B)
    row(13, 2, 14, M); row(14, 2, 14, W_); row(15, 3, 13, W_); row(16, 4, 12, M)
    for x in (4, 6, 8, 10, 12):
        P(x, 14, '#d8d0c8'); P(x, 15, '#d8d0c8')
for k, fn in (('nice', nice), ('love', love), ('omg', omg), ('cry', cry), ('angry', angry), ('sleep', sleep), ('dance', dance), ('troll', troll)):
    face(fn).save('www/assets/ui/emote_%s.png' % k)
print('ok')
