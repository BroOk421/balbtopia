# minimal .aseprite writer: one or more RGBA layers, one frame (32-bit colour)
import struct, zlib
import numpy as np
def write(path, layers, dur=100):
    """layers: [(name, HxWx4 uint8 array)], bottom first"""
    H, W = layers[0][1].shape[:2]
    chunks = []
    def chunk(t, body):
        chunks.append(struct.pack('<IH', len(body) + 6, t) + body)
    for name, _ in layers:
        nb = name.encode()
        chunk(0x2004, struct.pack('<HHHHHHB3s', 3, 0, 0, 0, 0, 0, 255, b'\0' * 3) + struct.pack('<H', len(nb)) + nb)
    for i, (_, a) in enumerate(layers):
        raw = zlib.compress(np.ascontiguousarray(a, np.uint8).tobytes())
        chunk(0x2005, struct.pack('<HhhBHh5s', i, 0, 0, 255, 2, 0, b'\0' * 5) + struct.pack('<HH', W, H) + raw)
    body = b''.join(chunks)
    frame = struct.pack('<IHHH2sI', 16 + len(body), 0xF1FA, min(len(chunks), 0xFFFF), dur, b'\0\0', len(chunks)) + body
    hdr = struct.pack('<IHHHHHIHIIB3sHBBhhHH', 128 + len(frame), 0xA5E0, 1, W, H, 32, 1, 100, 0, 0, 0, b'\0' * 3, 0, 1, 1, 0, 0, 16, 16)
    hdr += b'\0' * (128 - len(hdr))
    open(path, 'wb').write(hdr + frame)
