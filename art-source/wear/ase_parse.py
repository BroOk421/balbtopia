import struct, zlib, sys
from PIL import Image
def parse(fn):
    d=open(fn,'rb').read()
    size,magic,frames,w,h,depth=struct.unpack_from('<IHHHHH',d,0)
    off=128; layers=[]; cels=[]; pal=[None]*256
    for f in range(frames):
        fsize,fm,old,nf=struct.unpack_from('<IHHxxxxxx',d,off)[:4] if False else (0,0,0,0)
        fsize,fm,old=struct.unpack_from('<IHH',d,off); 
        new=struct.unpack_from('<I',d,off+12)[0]; n=new or old
        p=off+16
        for c in range(n):
            cs,ct=struct.unpack_from('<IH',d,p); body=p+6
            if ct==0x2004:
                flags,ltype,child,_,_,blend,op=struct.unpack_from('<HHHHHHB',d,body)
                nl=struct.unpack_from('<H',d,body+16)[0]; name=d[body+18:body+18+nl].decode()
                layers.append((name,flags,ltype,child))
            elif ct==0x2005:
                li,x,y,op,ctype=struct.unpack_from('<HhhBH',d,body)
                if ctype in(0,2):
                    cw,ch=struct.unpack_from('<HH',d,body+16)
                    raw=d[body+20:p+cs]
                    if ctype==2: raw=zlib.decompress(raw)
                    cels.append((f,li,x,y,cw,ch,raw))
            elif ct==0x2019:
                n0,a,b=struct.unpack_from('<III',d,body)
                for i in range(a,b+1):
                    fl=struct.unpack_from('<H',d,body+20+(i-a)*6)[0]
                    r,g,bb,al=struct.unpack_from('<BBBB',d,body+22+(i-a)*6); pal[i]=(r,g,bb,al)
            p+=cs
        off+=fsize
    return w,h,depth,frames,layers,cels,pal
if __name__=='__main__':
    for fn in sys.argv[1:]:
        w,h,dep,fr,layers,cels,pal=parse(fn)
        print(fn,w,h,dep,fr,[(i,l[0],l[1]&1) for i,l in enumerate(layers)])
        print([(c[0],c[1],c[2],c[3],c[4],c[5]) for c in cels][:40])
