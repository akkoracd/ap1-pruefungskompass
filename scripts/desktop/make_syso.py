"""Erzeugt aus einer .ico-Datei eine Windows-Ressourcendatei (.syso) mit Programmsymbol.

Go bindet *.syso-Dateien im Paketordner beim Bauen für Windows automatisch ein.
Format: COFF-Objekt (x86-64) mit einem .rsrc-Abschnitt (RT_ICON + RT_GROUP_ICON).

Aufruf: python3 scripts/desktop/make_syso.py desktop/app.ico desktop/rsrc_windows_amd64.syso
"""
import struct
import sys

RT_ICON, RT_GROUP_ICON = 3, 14
LANG = 0x0409
IMAGE_REL_AMD64_ADDR32NB = 3


def read_ico(path: str):
    data = open(path, "rb").read()
    _, typ, count = struct.unpack_from("<HHH", data, 0)
    if typ != 1:
        raise SystemExit("keine .ico-Datei")
    images = []
    for i in range(count):
        w, h, colors, _, planes, bits, size, offset = struct.unpack_from("<BBBBHHII", data, 6 + 16 * i)
        images.append(dict(w=w, h=h, colors=colors, planes=planes, bits=bits, data=data[offset:offset + size]))
    return images


def align(n: int, a: int = 8) -> int:
    return (n + a - 1) // a * a


def build(images) -> bytes:
    group = struct.pack("<HHH", 0, 1, len(images)) + b"".join(
        struct.pack("<BBBBHHIH", im["w"], im["h"], im["colors"], 0, im["planes"] or 1, im["bits"] or 32, len(im["data"]), i + 1)
        for i, im in enumerate(images))

    # Baum: Wurzel → Typ → Name/ID → Sprache → Datenelement
    leaves = [(RT_ICON, i + 1, im["data"]) for i, im in enumerate(images)] + [(RT_GROUP_ICON, 1, group)]
    types = sorted({t for t, _, _ in leaves})

    def dir_size(n):
        return 16 + 8 * n

    off = dir_size(len(types))                      # Wurzel
    type_dirs = {}
    for t in types:
        type_dirs[t] = off
        off += dir_size(sum(1 for x in leaves if x[0] == t))
    name_dirs = {}
    for t, n, _ in leaves:
        name_dirs[(t, n)] = off
        off += dir_size(1)
    entries = {}
    for t, n, _ in leaves:
        entries[(t, n)] = off
        off += 16
    data_off = {}
    off = align(off)
    for t, n, d in leaves:
        data_off[(t, n)] = off
        off = align(off + len(d))
    buf = bytearray(off)

    def put_dir(at, items):  # items: list of (id, target, is_dir)
        struct.pack_into("<IIHHHH", buf, at, 0, 0, 0, 0, 0, len(items))
        for k, (ident, target, is_dir) in enumerate(items):
            struct.pack_into("<II", buf, at + 16 + 8 * k, ident, target | (0x80000000 if is_dir else 0))

    put_dir(0, [(t, type_dirs[t], True) for t in types])
    for t in types:
        put_dir(type_dirs[t], [(n, name_dirs[(t, n)], True) for tt, n, _ in leaves if tt == t])
    relocs = []
    for t, n, d in leaves:
        put_dir(name_dirs[(t, n)], [(LANG, entries[(t, n)], False)])
        struct.pack_into("<IIII", buf, entries[(t, n)], data_off[(t, n)], len(d), 0, 0)
        relocs.append(entries[(t, n)])          # OffsetToData braucht die RVA → Relokation
        buf[data_off[(t, n)]:data_off[(t, n)] + len(d)] = d

    raw = bytes(buf)
    hdr_size, sec_size = 20, 40
    ptr_raw = hdr_size + sec_size
    ptr_rel = ptr_raw + len(raw)
    ptr_sym = ptr_rel + 10 * len(relocs)
    out = bytearray()
    out += struct.pack("<HHIIIHH", 0x8664, 1, 0, ptr_sym, 1, 0, 0)
    out += struct.pack("<8sIIIIIIHHI", b".rsrc", 0, 0, len(raw), ptr_raw, ptr_rel, 0, len(relocs), 0, 0x40000040)
    out += raw
    for r in relocs:
        out += struct.pack("<IIH", r, 0, IMAGE_REL_AMD64_ADDR32NB)
    out += struct.pack("<8sIhHBB", b".rsrc", 0, 1, 0, 3, 0)  # Abschnittssymbol (STATIC)
    out += struct.pack("<I", 4)                              # leere String-Tabelle
    return bytes(out)


if __name__ == "__main__":
    ico, dst = sys.argv[1], sys.argv[2]
    open(dst, "wb").write(build(read_ico(ico)))
    print("Ressource geschrieben:", dst)
