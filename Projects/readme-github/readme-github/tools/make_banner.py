#!/usr/bin/env python3
"""Genera assets/banner.svg en pixel art (cuadricula 140x71, cada pixel = 5x5).
Uso: python3 tools/make_banner.py [--preview] [--name 02KENZZ] [--commits commits.txt] [--out assets/banner.svg]
--commits: fichero de texto con un commit por linea (p. ej. "e1f2a3b feat: algo").
"""
import argparse, os, sys
from xml.dom import minidom

GW, GH, U = 140, 71, 5
FLOOR, TABLE_TOP = 56, 36          # fila donde empieza el suelo / el tablero
out, defs, grid, objs = [], [], {}, {}

def R(x, y, w, h, c):
    assert 0 <= x and 0 <= y and x + w <= GW and y + h <= GH, f"fuera de la cuadricula: {(x, y, w, h)}"
    out.append(f'<rect x="{x*U}" y="{y*U}" width="{w*U}" height="{h*U}" fill="{c}"/>')
    for j in range(y, y + h):
        for i in range(x, x + w):
            grid[(i, j)] = c

def sprite(x, y, rows, pal):
    assert len({len(r) for r in rows}) == 1, "sprite con filas de distinta longitud"
    for j, row in enumerate(rows):
        i = 0
        while i < len(row):
            ch = row[i]
            if pal.get(ch):
                k = i
                while k < len(row) and row[k] == ch:
                    k += 1
                R(x + i, y + j, k - i, 1, pal[ch]); i = k
            else:
                i += 1

def obj(name, x, y, w, h):
    objs[name] = (x, y, w, h)

def begin(extra=""): out.append(f"<g {extra}>")
def end(anim=""): out.append(anim + "</g>")

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pixelfont import FONT   # fuente 5x7 compartida con las tarjetas
def text(x, y, s, c):
    for n, ch in enumerate(s):
        sprite(x + n * 6, y, FONT.get(ch, FONT[' ']), {'#': c})

# ---- paleta ----
WALL, STRIPE = '#1c2233', '#212a3d'
WOOD, WOOD_D, WOOD_L = '#8b5a2b', '#5c3a1e', '#a06a35'
METAL, METAL_D = '#4a4f58', '#2d3138'

def build(name, commits):
    # 1. pared y rayas
    R(0, 0, GW, 55, WALL)
    for x in range(4, GW, 10):
        R(x, 0, 2, 55, STRIPE)
    # cono de luz de la lampara (color plano, queda detras de todo)
    for y in range(23, 40):
        w = 6 + (y - 23) * 2
        R(38 - w // 2, y, w, 1, '#262f48')
    # 2. suelo de tablas
    R(0, 55, GW, 1, '#3a2a1a')
    R(0, FLOOR, GW, 15, WOOD)
    for b, y in enumerate((56, 59, 62, 65, 68)):
        R(0, y + 2, GW, 1, '#6b4423')
        for x in range((b * 37) % 23, GW, 23):
            R(x, y, 1, 2, '#6b4423')

    # 3. ventana (x6-33, y4-27) con sol y nube
    R(6, 4, 28, 24, '#7a5230')
    for (x, y) in ((8, 6), (21, 6), (8, 17), (21, 17)):
        R(x, y, 11, 9, '#6ec1ff')
    R(23, 8, 4, 4, '#ffd54a')                       # sol
    begin()                                          # nube (se mueve)
    R(10, 10, 6, 2, '#ffffff'); R(12, 9, 3, 1, '#ffffff')
    end('<animateTransform attributeName="transform" type="translate" values="0 0;5 0;0 0" dur="10s" calcMode="discrete" repeatCount="indefinite"/>')
    R(4, 28, 32, 2, WOOD_L); R(4, 30, 32, 1, WOOD_D)
    obj("ventana", 6, 4, 28, 24)

    # 4. cartel con el nombre (x42-89, y2-12)
    R(42, 2, 48, 11, '#c9b38a'); R(43, 3, 46, 9, '#f1e6cf')
    name = name[:7]                                  # el cartel admite 7 letras
    text(45, 4, name, '#2b2b2b')
    obj("cartel", 42, 2, 48, 11)

    # 5. reloj (x93-106, y3-16)
    sprite(93, 3, [
        "....oooooo....", "..oowwwwwwoo..", ".owwwwwwwwwwo.", ".owwwwkkwwwwo.",
        "owwwwwkkwwwwwo", "owwwwwkkwwwwwo", "owwwwwkkkkkwwo", "owwwwwkkwwwwwo",
        "owwwwwwwwwwwwo", "owwwwwwwwwwwwo", ".owwwwwwwwwwo.", ".owwwwwwwwwwo.",
        "..oowwwwwwoo..", "....oooooo...."],
        {'o': '#2b2f3a', 'w': '#f5f5f5', 'k': '#2b2f3a'})
    obj("reloj", 93, 3, 14, 14)

    # 6. estantes (x107-138) con un libro por lenguaje
    books = [(108, 11, '#e07b1f'), (114, 10, '#2f6fd0'), (120, 11, '#8e44ad'), (126, 9, '#7f8c8d'), (132, 10, '#f1c40f')]
    for x, h, c in books:
        R(x, 22 - h, 5, h, c)
        R(x, 22 - h, 5, 1, '#ffffff22' if False else '#ffffff')  # borde superior claro
        R(x + 1, 22 - h + 3, 3, 1, '#00000055' if False else '#222222')  # etiqueta
    R(107, 22, 32, 2, WOOD_L); R(107, 24, 32, 1, WOOD_D)
    R(110, 32, 10, 2, '#2f6fd0'); R(112, 30, 8, 2, '#e07b1f')   # libros tumbados
    R(107, 34, 32, 2, WOOD_L); R(107, 36, 32, 1, WOOD_D)
    obj("estantes", 107, 22, 32, 15)

    # 7. silla (a la derecha de la mesa, no tapa la pantalla)
    C = '#2d3340'
    R(110, 38, 2, 10, C); R(109, 37, 4, 2, '#3a4150'); R(101, 46, 11, 2, C)
    R(102, 48, 2, 8, C); R(109, 48, 2, 8, C)
    obj("silla", 101, 37, 12, 19)

    # 8. mesa (x30-101)
    R(30, 36, 72, 2, WOOD_L); R(30, 38, 72, 2, WOOD); R(30, 40, 72, 1, WOOD_D)
    R(32, 41, 3, 15, WOOD_D); R(97, 41, 3, 15, WOOD_D)
    obj("mesa", 30, 36, 72, 20)

    # 9. monitor (x46-89, y8-31) y pantalla
    R(46, 14, 44, 18, METAL); R(47, 15, 42, 16, METAL_D); R(48, 16, 40, 14, '#0a1624')
    R(86, 31, 1, 1, '#3fb950')                       # led
    R(65, 32, 6, 2, METAL); R(60, 34, 16, 2, '#3b3f47')
    obj("monitor", 46, 14, 44, 22)
    # texto de la pantalla, recortado a la pantalla (px: x240-440, y80-150)
    defs.append('<clipPath id="scr"><rect x="240" y="80" width="200" height="68"/></clipPath>')
    lines = ["$ git log --oneline"] + commits
    n, LH = len(lines), 11
    def esc(s): return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
    def cut(s): return s if len(s) <= 36 else s[:35] + "\u2026"
    vals = ";".join(f"0 -{k*LH}" for k in range(n + 1))
    out.append('<g clip-path="url(#scr)"><g font-family="monospace" font-size="8" fill="#4ade80" xml:space="preserve">')
    out.append('<g>')
    for k in range(2 * n):                            # lista duplicada = bucle sin saltos
        s = lines[k % n]
        fill = ' fill="#a7f3d0"' if s.startswith("$") else ""
        out.append(f'<text x="246" y="{89 + k*LH}"{fill}>{esc(cut(s))}</text>')
    out.append(f'<animateTransform attributeName="transform" type="translate" values="{vals}" dur="{n*1.3:.1f}s" calcMode="discrete" repeatCount="indefinite"/></g></g></g>')

    # 10. lampara (sobre la mesa, a la izquierda) con luz plana
    R(35, 34, 6, 2, '#3b3f47'); R(37, 24, 2, 10, '#6b7280')
    R(36, 19, 4, 1, '#f2c94c'); R(35, 20, 6, 1, '#f2c94c'); R(34, 21, 8, 2, '#f2c94c')
    obj("lampara", 34, 19, 8, 17)

    # 11. taza con vapor (sobre la mesa, a la derecha)
    R(93, 30, 5, 6, '#f0f0f0'); R(94, 30, 3, 1, WOOD_D)
    R(98, 31, 2, 1, '#f0f0f0'); R(99, 32, 1, 1, '#f0f0f0'); R(98, 33, 2, 1, '#f0f0f0')
    begin()
    R(95, 27, 1, 1, '#6b7590'); R(96, 25, 1, 1, '#6b7590')
    end('<animate attributeName="opacity" values="1;0.2;1" dur="3s" repeatCount="indefinite"/>')
    obj("taza", 93, 30, 7, 6)

    # 12. planta (en el suelo, a la izquierda)
    R(14, 35, 2, 12, '#2e7d32')
    for (x, y, w) in ((12, 32, 6), (7, 36, 7), (16, 37, 8), (9, 41, 6), (16, 42, 7)):
        R(x, y, w, 3, '#3fa34d'); R(x, y + 3, w, 1, '#2e7d32')
    R(9, 47, 12, 2, '#b8663a'); R(10, 49, 10, 7, '#a0522d')
    obj("maceta", 9, 47, 12, 9)

    # 13. gato dormido, pequeno (20x8) tumbado en el suelo
    ox, oy = 114, 60
    O, D, K, P = '#f5a54a', '#d9822b', '#2b1d12', '#e9a3a3'
    R(ox + 1, oy + 8, 20, 1, '#6b4423')                 # sombra
    for (x, y, w, h, c) in [
        (3, 3, 11, 5, O), (5, 2, 7, 1, O),               # cuerpo y lomo
        (0, 4, 3, 3, O), (0, 3, 1, 1, O), (1, 4, 1, 3, D),  # cola
        (6, 3, 1, 4, D), (9, 3, 1, 4, D),                # rayas
        (13, 1, 6, 6, O), (13, 0, 2, 1, O), (17, 0, 2, 1, O),  # cabeza y orejas
        (14, 3, 1, 1, K), (17, 3, 1, 1, K), (15, 4, 2, 1, P),  # ojos cerrados y nariz
        (13, 7, 4, 1, '#ffd9a8')]:                        # patita
        R(ox + x, oy + y, w, h, c)
    obj("gato", ox, oy, 20, 9)
    begin()                                              # "z" que parpadea
    sprite(133, 54, ["###", "..#", ".#.", "#..", "###"], {'#': '#8b95a8'})
    end('<animate attributeName="opacity" values="1;0.2;1" dur="2s" repeatCount="indefinite"/>')

def checks():
    """Comprobaciones por codigo (sin ver imagenes)."""
    for nm in ("maceta", "silla"):
        x, y, w, h = objs[nm]; assert y + h == FLOOR, f"{nm} no toca el suelo"
    for nm in ("monitor", "lampara", "taza"):
        x, y, w, h = objs[nm]; assert y + h == TABLE_TOP, f"{nm} no apoya en la mesa"
    x, y, w, h = objs["gato"]; assert y >= FLOOR, "el gato debe estar sobre el suelo"
    mx, my, mw, mh = objs["monitor"]
    for nm in ("lampara", "taza"):
        x, y, w, h = objs[nm]; assert x + w <= mx or x >= mx + mw, f"{nm} se solapa con el monitor"

def preview():
    chars, legend = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789", {}
    for j in range(GH):
        row = ""
        for i in range(GW):
            c = grid.get((i, j), "#000000")
            legend.setdefault(c, chars[len(legend) % len(chars)])
            row += legend[c]
        print(row)
    print({v: k for k, v in legend.items()})

if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--preview", action="store_true"); ap.add_argument("--name", default="02KENZZ")
    ap.add_argument("--commits"); ap.add_argument("--out", default="assets/banner.svg")
    a = ap.parse_args()
    commits = ["e1f2a3b feat: pixel art shelves", "c4d5e6f refactor: desk layout", "a9b8c7d feat: cat animation",
               "f3e2d1c fix: monitor clipping", "a1b2c3d feat: add animated banner", "f4e5d6c fix: terminal scroll",
               "b7a8c9d chore: update deps", "d0e1f2a docs: update readme"]
    if a.commits:
        commits = [l.strip() for l in open(a.commits, encoding="utf-8") if l.strip()]
    build(a.name.upper(), commits); checks()
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {GW*U} {GH*U}" width="{GW*U}" height="{GH*U}" '
           f'shape-rendering="crispEdges" role="img" aria-label="Banner pixel art"><defs>'
           f'<clipPath id="round"><rect width="{GW*U}" height="{GH*U}" rx="12"/></clipPath>{"".join(defs)}</defs>'
           f'<g clip-path="url(#round)">{"".join(out)}</g></svg>')
    minidom.parseString(svg)                              # valida el XML
    if a.preview: preview()
    os.makedirs(os.path.dirname(a.out) or ".", exist_ok=True)
    open(a.out, "w", encoding="utf-8").write(svg)
    print(f"OK: {a.out} ({len(svg)//1024} KB, {len(out)} elementos)")
