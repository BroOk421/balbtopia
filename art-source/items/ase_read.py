# (Dec 1 2026) generic .aseprite reader (32-bit, 8-bit indexed, grayscale): frames x layers (RGBA, 32-bit only) incl. linked cels, cel + layer opacity
import struct, zlib, sys
import numpy as np
def read(path):
    d = open(path,'rb').read()
    _, magic, nf, W, H, depth = struct.unpack_from('<IHHHHH', d, 0)
    assert magic == 0xA5E0, path
    pal = None
    pos = 128; L = []; frames = []; durs=[]
    for fi in range(nf):
        fsize, fm, old, dur = struct.unpack_from('<IHHH', d, pos)
        n = struct.unpack_from('<I', d, pos+12)[0] or old
        p = pos+16; cels = {}
        for _ in range(n):
            cs, ct = struct.unpack_from('<IH', d, p); b = d[p+6:p+cs]
            if ct == 0x2004:
                fl, lt, child = struct.unpack_from('<HHH', b, 0); op = b[12]
                nl = struct.unpack_from('<H', b, 16)[0]
                L.append(dict(name=b[18:18+nl].decode(), vis=bool(fl&1), op=op, type=lt, child=child))
            elif ct == 0x2005:
                li, x, y, cop, c = struct.unpack_from('<HhhBH', b, 0)
                if c in (0,2):
                    w, h = struct.unpack_from('<HH', b, 16)
                    raw = b[20:] if c==0 else zlib.decompress(b[20:])
                    if depth == 32:
                        img = np.frombuffer(raw, np.uint8)[:w*h*4].reshape(h,w,4).copy()
                    elif depth == 8:
                        idx = np.frombuffer(raw, np.uint8)[:w*h].reshape(h,w)
                        img = pal[idx].copy()
                    else:
                        g = np.frombuffer(raw, np.uint8)[:w*h*2].reshape(h,w,2)
                        img = np.dstack([g[...,0],g[...,0],g[...,0],g[...,1]])
                    a = np.zeros((H,W,4),np.uint8)
                    x0,y0,x1,y1 = max(0,x),max(0,y),min(W,x+w),min(H,y+h)
                    a[y0:y1,x0:x1] = img[y0-y:y1-y, x0-x:x1-x]
                    a[...,3] = (a[...,3].astype(int)*cop//255).astype(np.uint8)
                    cels[li] = a
                elif c == 1:
                    lf = struct.unpack_from('<H', b, 16)[0]
                    cels[li] = ('link', lf)
            elif ct == 0x2019:
                ns, f0, f1 = struct.unpack_from('<III', b, 0)
                pal = np.zeros((max(256,ns),4),np.uint8)
                q = 20
                for k in range(f0, f1+1):
                    fl = struct.unpack_from('<H', b, q)[0]
                    pal[k] = list(b[q+2:q+6]); q += 6
                    if fl & 1:
                        nl = struct.unpack_from('<H', b, q)[0]; q += 2+nl
            p += cs
        for li,v in list(cels.items()):
            if isinstance(v, tuple):
                cels[li] = frames[v[1]].get(li)
        frames.append(cels); durs.append(dur)
        pos += fsize
    return dict(W=W,H=H,layers=L,frames=frames,durs=durs,depth=depth)
def flat(A, fi, only=None, skip=()):
    out = np.zeros((A['H'],A['W'],4),np.float32)
    for li,l in enumerate(A['layers']):
        if l['type']!=0 or not l['vis'] or l['name'] in skip: continue
        if only and l['name'] not in only: continue
        c = A['frames'][fi].get(li)
        if c is None: continue
        s = c.astype(np.float32)/255; s[...,3] *= l['op']/255
        a = s[...,3:4]
        out[...,:3] = s[...,:3]*a + out[...,:3]*(1-a)
        out[...,3:4] = a + out[...,3:4]*(1-a)
    # straight (not premultiplied) colours out
    a = out[...,3:4]
    out[...,:3] = np.where(a > 0, out[...,:3] / np.maximum(a, 1e-6), 0)
    return (np.clip(out*255+0.5,0,255)).astype(np.uint8)
if __name__ == '__main__':
    A = read(sys.argv[1])
    print(A['W'],A['H'],'frames',len(A['frames']),A['durs'],'depth',A['depth'])
    for l in A['layers']: print(' ', l)
