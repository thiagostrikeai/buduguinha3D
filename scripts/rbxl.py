# Leitor de .rbxl/.rbxm binario (Roblox) -> lista de instancias com propriedades
import struct, zstandard, lz4.block, sys, math
def _decomp(b, cl, ul):
    if cl == 0: return b
    if b[:4] == b'\x28\xb5\x2f\xfd': return zstandard.ZstdDecompressor().decompress(b, max_output_size=ul)
    return lz4.block.decompress(b, uncompressed_size=ul)
def _unint(data, n, size=4):
    # bytes intercalados (big-endian por coluna)
    out = []
    for i in range(n):
        out.append(bytes(data[j * n + i] for j in range(size)))
    return out
def _ints(data, n):
    import numpy as np
    a = np.frombuffer(bytes(data[:n * 4]), np.uint8).reshape(4, n).T.copy()
    v = (a[:, 0].astype(np.uint32) << 24) | (a[:, 1].astype(np.uint32) << 16) | (a[:, 2].astype(np.uint32) << 8) | a[:, 3]
    v = v.astype(np.int64)
    return ((v >> 1) ^ -(v & 1)).tolist()
def _floats(data, n):
    import numpy as np
    a = np.frombuffer(bytes(data[:n * 4]), np.uint8).reshape(4, n).T.copy()
    v = (a[:, 0].astype(np.uint32) << 24) | (a[:, 1].astype(np.uint32) << 16) | (a[:, 2].astype(np.uint32) << 8) | a[:, 3]
    v = ((v >> 1) | ((v & 1) << 31)).astype(np.uint32)
    return v.view(np.float32).astype(float).tolist()
def _refs(data, n):
    r = _ints(data, n); acc = 0; o = []
    for x in r: acc += x; o.append(acc)
    return o
ROTS = {}
def _rotid():
    if ROTS: return ROTS
    import itertools
    axes = [(1,0,0),(0,1,0),(0,0,1),(-1,0,0),(0,-1,0),(0,0,-1)]
    def cross(a,b): return (a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0])
    for i,x in enumerate(axes):
        for j,y in enumerate(axes):
            if abs(sum(p*q for p,q in zip(x,y)))>0: continue
            z = cross(x,y); ROTS[6*i+j+2] = [x[0],y[0],z[0], x[1],y[1],z[1], x[2],y[2],z[2]]
    return ROTS
def read(path):
    b = open(path, 'rb').read()
    assert b[:8] == b'<roblox!'
    i = 32; classes = {}; inst = {}; sstr = []
    while i < len(b):
        name = b[i:i+4]; cl, ul, _ = struct.unpack('<III', b[i+4:i+16]); i += 16
        raw = b[i:i+(cl or ul)]; i += (cl or ul)
        d = memoryview(_decomp(raw, cl, ul))
        if name == b'END\x00': break
        if name == b'SSTR':
            p = 4; cnt = struct.unpack('<I', d[p:p+4])[0]; p += 4
            for _ in range(cnt):
                p += 16; L = struct.unpack('<I', d[p:p+4])[0]; p += 4; sstr.append(bytes(d[p:p+L])); p += L
        elif name == b'INST':
            cid, L = struct.unpack('<iI', d[:8]); cn = bytes(d[8:8+L]).decode(); p = 8 + L
            svc = d[p]; cnt = struct.unpack('<I', d[p+1:p+5])[0]; p += 5
            refs = _refs(d[p:], cnt)
            classes[cid] = (cn, refs)
            for r in refs: inst[r] = {'_c': cn, '_ref': r, '_kids': []}
        elif name == b'PROP':
            cid, L = struct.unpack('<iI', d[:8]); pn = bytes(d[8:8+L]).decode('utf8', 'replace'); p = 8 + L
            t = d[p]; p += 1; cn, refs = classes[cid]; n = len(refs); v = d[p:]
            try: vals = _prop(t, v, n, sstr)
            except Exception as e: vals = None
            if vals is not None:
                for r, x in zip(refs, vals): inst[r][pn] = x
        elif name == b'PRNT':
            cnt = struct.unpack('<I', d[1:5])[0]
            ch = _refs(d[5:], cnt); pa = _refs(d[5 + 4*cnt:], cnt)
            for c, pp in zip(ch, pa):
                inst[c]['_p'] = pp
                if pp in inst: inst[pp]['_kids'].append(c)
    return inst
def _prop(t, v, n, sstr):
    if t == 0x01:  # string
        o = []; p = 0
        for _ in range(n):
            L = struct.unpack('<I', v[p:p+4])[0]; p += 4; o.append(bytes(v[p:p+L])); p += L
        r = []
        for x in o:
            try: r.append(x.decode('utf8') if len(x) < 400 else x)
            except UnicodeDecodeError: r.append(x)
        return r
    if t == 0x02: return [bool(x) for x in v[:n]]
    if t == 0x03: return _ints(v, n)
    if t == 0x04: return _floats(v, n)
    if t == 0x05: return [struct.unpack('<d', v[8*k:8*k+8])[0] for k in range(n)]
    if t == 0x0C:
        r, g, bb = _floats(v, n), _floats(v[4*n:], n), _floats(v[8*n:], n); return list(zip(r, g, bb))
    if t == 0x0E:
        x, y, z = _floats(v, n), _floats(v[4*n:], n), _floats(v[8*n:], n); return list(zip(x, y, z))
    if t == 0x10:
        R = _rotid(); p = 0; rots = []
        for _ in range(n):
            idd = v[p]; p += 1
            if idd: rots.append(R.get(idd, [1,0,0,0,1,0,0,0,1]))
            else: rots.append(list(struct.unpack('<9f', v[p:p+36]))); p += 36
        x, y, z = _floats(v[p:], n), _floats(v[p+4*n:], n), _floats(v[p+8*n:], n)
        return [list(pos) + rot for pos, rot in zip(zip(x, y, z), rots)]
    if t == 0x12:
        a = _unint(v, n); return [struct.unpack('>I', q)[0] for q in a]
    if t == 0x13: return _refs(v, n)
    if t == 0x1A: return [(v[k], v[n+k], v[2*n+k]) for k in range(n)]
    if t == 0x1C:
        a = _unint(v, n); return [sstr[struct.unpack('>I', q)[0]] for q in a]
    if t == 0x0B:
        a = _unint(v, n); return [struct.unpack('>I', q)[0] for q in a]
    if t == 0x22:  # Content: tipos intercalados, depois lista de uris
        tipos = _ints(v, n); p = 4 * n
        cnt = struct.unpack('<I', v[p:p+4])[0]; p += 4; uris = []
        for _ in range(cnt):
            L = struct.unpack('<I', v[p:p+4])[0]; p += 4; uris.append(bytes(v[p:p+L]).decode('utf8','replace')); p += L
        it = iter(uris); out = []
        for k in tipos:
            out.append(next(it, '') if k == 1 else '')
        return out
    return None
def path(inst, r):
    o = []
    while r in inst:
        o.append(inst[r].get('Name', inst[r]['_c'])); r = inst[r].get('_p', -1)
    return '.'.join(reversed(o))
if __name__ == '__main__':
    import collections
    I = read(sys.argv[1]); c = collections.Counter(x['_c'] for x in I.values())
    print(len(I)); print(c.most_common(40))

def attrs(x):
    b = x.get('AttributesSerialize')
    if not isinstance(b, (bytes, bytearray)):
        if isinstance(b, str): b = b.encode('utf8')
        else: return {}
    o = {}; p = 0
    try:
        n = struct.unpack('<I', b[p:p+4])[0]; p += 4
        for _ in range(n):
            L = struct.unpack('<I', b[p:p+4])[0]; p += 4; k = b[p:p+L].decode('utf8', 'replace'); p += L
            t = b[p]; p += 1
            if t == 0x02:
                L = struct.unpack('<I', b[p:p+4])[0]; p += 4; v = b[p:p+L].decode('utf8', 'replace'); p += L
            elif t == 0x03: v = bool(b[p]); p += 1
            elif t == 0x05: v = struct.unpack('<f', b[p:p+4])[0]; p += 4
            elif t == 0x06: v = struct.unpack('<d', b[p:p+8])[0]; p += 8
            elif t == 0x0F or t == 0x11: v = list(struct.unpack('<3f', b[p:p+12])); p += 12
            elif t == 0x14:
                pos = list(struct.unpack('<3f', b[p:p+12])); p += 12; rid = b[p]; p += 1
                if rid == 0: rot = list(struct.unpack('<9f', b[p:p+36])); p += 36
                else: rot = _rotid().get(rid, [1,0,0,0,1,0,0,0,1])
                v = pos + rot
            elif t == 0x09:  # UDim
                p += 8; v = None
            elif t == 0x0A: p += 16; v = None
            elif t == 0x10: p += 8; v = None  # Vector2
            elif t == 0x15:  # NumberSequence
                c = struct.unpack('<I', b[p:p+4])[0]; p += 4 + 12 * c; v = None
            elif t == 0x19:
                c = struct.unpack('<I', b[p:p+4])[0]; p += 4 + 20 * c; v = None
            elif t == 0x1B: p += 8; v = None
            else: break
            o[k] = v
    except Exception: pass
    return o
