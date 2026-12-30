"""Crée les 3 icônes PNG (un bouclier) sans aucune bibliothèque externe."""
import struct
import zlib
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "extension" / "icons"

def chunk(kind, data):
    crc = zlib.crc32(kind + data)
    return struct.pack(">I", len(data)) + kind + data + struct.pack(">I", crc)

def pixel(x, y):
    """x et y entre 0 et 1. Renvoie (rouge, vert, bleu, opacité)."""
    half = 0.42 if y < 0.55 else 0.42 * max(0, (0.95 - y) / 0.40)
    if 0.08 <= y and abs(x - 0.5) <= half:
        if abs(x - 0.5) < 0.07 and (0.25 < y < 0.55 or 0.63 < y < 0.75):
            return (255, 255, 255, 255) # point d'exclamation
        return (198, 40, 40, 255)
    return (0, 0, 0, 0)

def make_png(size):
    rows = b""
    for j in range(size):
        rows += b"\x00"
        for i in range(size):
            rows += bytes(pixel((i + 0.5) / size, (j + 0.5) / size))
    header = struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0)
    return (b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", header) + chunk(b"IDAT", zlib.compress(rows)) + chunk(b"IEND", b""))

OUT.mkdir(parents=True, exist_ok=True)
for size in (16, 48, 128):
    (OUT / f"icon{size}.png").write_bytes(make_png(size))
    print(f"icon{size}.png créé")
