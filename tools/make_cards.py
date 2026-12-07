#!/usr/bin/env python3
"""Genera las tarjetas SVG (about, stats, projects, activity) a partir de data/profile.json.
Uso: python3 tools/make_cards.py [--data data/profile.json] [--out assets]
Sin JavaScript, sin fuentes ni imagenes externas: funciona como <img> en el README de GitHub.
"""
import argparse, colorsys, hashlib, json, os, textwrap
from xml.dom import minidom
from xml.sax.saxutils import escape
from pixelfont import FONT

CARD, BORDER, BG = "#161b22", "#30363d", "#0d1117"
GREEN, WHITE, GRAY = "#3fb950", "#ffffff", "#8b949e"
LEVELS = ["#1c2430", "#0e4429", "#006d32", "#26a641", "#39d353"]
MONO = "ui-monospace,SFMono-Regular,Menlo,Consolas,monospace"
SANS = "-apple-system,'Segoe UI',Helvetica,Arial,sans-serif"
LANG = {"Python": "#3572A5", "JavaScript": "#f1e05a", "TypeScript": "#3178c6", "Rust": "#dea584",
        "HTML": "#e34c26", "CSS": "#563d7c", "Shell": "#89e051", "C": "#888888", "C++": "#f34b7d",
        "Java": "#b07219", "Go": "#00ADD8", "PHP": "#4F5D95", "Lua": "#000080"}

def ptext(x, y, s, scale, color):
    """Texto en pixel art (cada pixel = scale x scale)."""
    out, cx = [], x
    for ch in s.upper():
        g = FONT.get(ch, FONT[" "])
        for j, row in enumerate(g):
            i = 0
            while i < 5:
                if row[i] == "#":
                    k = i
                    while k < 5 and row[k] == "#":
                        k += 1
                    out.append(f'<rect x="{cx+i*scale}" y="{y+j*scale}" width="{(k-i)*scale}" height="{scale}" fill="{color}"/>')
                    i = k
                else:
                    i += 1
        cx += 6 * scale
    return f'<g shape-rendering="crispEdges">{"".join(out)}</g>'

def pwidth(s, scale):
    return len(s) * 6 * scale - scale

def svg(w, h, body):
    s = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" role="img">{body}</svg>')
    minidom.parseString(s)                       # valida el XML
    return s

def card(w, h, x=0, y=0):
    return f'<rect x="{x+.5}" y="{y+.5}" width="{w-1}" height="{h-1}" rx="10" fill="{CARD}" stroke="{BORDER}"/>'

def hexcolor(h, s, l):
    r, g, b = colorsys.hls_to_rgb(h, l, s)
    return "#%02x%02x%02x" % (int(r * 255), int(g * 255), int(b * 255))

def identicon(seed, n, cell, x, y):
    """Avatar/icono pixel art simetrico generado a partir de un texto."""
    h = hashlib.md5(seed.encode()).digest()
    hue = h[0] / 255
    main, acc = hexcolor(hue, .6, .62), hexcolor((hue + .12) % 1, .5, .4)
    bits, half, out = int.from_bytes(h[1:], "big"), (n + 1) // 2, []
    for j in range(n):
        for i in range(half):
            b = (bits >> (2 * (j * half + i))) & 3
            if b == 0:
                continue
            c = acc if b == 1 else main
            for xi in sorted({i, n - 1 - i}):
                out.append(f'<rect x="{x+xi*cell}" y="{y+j*cell}" width="{cell}" height="{cell}" fill="{c}"/>')
    return f'<g shape-rendering="crispEdges">{"".join(out)}</g>'

def cut(s, n):
    s = (s or "").strip()
    return s if len(s) <= n else s[: n - 1].rstrip() + "\u2026"

def t(x, y, s, size, fill, family=SANS, weight="400", anchor="start"):
    return (f'<text x="{x}" y="{y}" font-family="{family}" font-size="{size}" font-weight="{weight}" '
            f'fill="{fill}" text-anchor="{anchor}">{escape(s)}</text>')

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AVATAR_N = 24      # pixeles por lado de la foto (24 = bloques grandes como la referencia, 32 = mas detalle)
AVATAR_COLORS = 48  # colores maximos (menos colores = mas pixel art y menos borroso)

def avatar_art(x, y, n=AVATAR_N):
    """Tu foto de perfil en pixel art (n x n pixeles de colores). Necesita Pillow.
    Busca tools/avatar.png (manual, tiene prioridad) y despues data/avatar.png (la baja fetch_github.py).
    Devuelve '' si no hay imagen o no esta Pillow (entonces se usa el icono generado)."""
    path = next((os.path.join(ROOT, c) for c in ("tools/avatar.png", "tools/avatar.jpg", "data/avatar.png")
                 if os.path.exists(os.path.join(ROOT, c))), None)
    if not path:
        return ""
    try:
        from PIL import Image
        im = Image.open(path).convert("RGBA")
        im = Image.alpha_composite(Image.new("RGBA", im.size, (13, 17, 23, 255)), im).convert("RGB")
        w, h = im.size; m = min(w, h)                      # recorte cuadrado centrado
        from PIL import ImageEnhance, ImageFilter, ImageOps
        im = im.crop(((w - m) // 2, (h - m) // 2, (w - m) // 2 + m, (h - m) // 2 + m))
        im = im.resize((n * 8, n * 8), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=1, percent=60, threshold=4))
        im = im.resize((n, n), Image.BOX)                  # media de color por cuadrado
        im = ImageOps.autocontrast(im, cutoff=0)           # estira el rango sin quemar los blancos
        im = ImageEnhance.Color(im).enhance(1.2)
        im = im.quantize(colors=AVATAR_COLORS, method=Image.MEDIANCUT, dither=0).convert("RGB")  # paleta limitada
    except Exception as e:                                  # sin Pillow o imagen rota
        print("aviso: sin avatar pixelado (", e, ")")
        return ""
    cell = 96 // n                                         # el avatar ocupa 96x96
    px, out = im.load(), []
    for j in range(n):
        i = 0
        while i < n:
            c = tuple(v // 4 * 4 for v in px[i, j])        # agrupa colores casi iguales
            k = i
            while k < n and tuple(v // 4 * 4 for v in px[k, j]) == c:
                k += 1
            out.append(f'<rect x="{x+i*cell}" y="{y+j*cell}" width="{(k-i)*cell}" height="{cell}" fill="#%02x%02x%02x"/>' % c)
            i = k
    return f'<g shape-rendering="crispEdges">{"".join(out)}</g>'

# ---------------- tarjetas ----------------
def about(d):
    W, H = 700, 180
    b = card(W, H) + ptext(28, 24, "> ABOUT", 2, GREEN)
    b += t(28, 82, d["name"], 28, WHITE, weight="700")
    b += t(28, 110, cut(d.get("bio") or "Welcome to my profile.", 62), 14, GRAY)
    b += t(28, 152, f'{d["followers"]} followers \u00b7 {d["public_repos"]} repositories \u00b7 \u2605 {d["stars"]} stars', 12, GRAY, MONO)
    b += f'<rect x="564" y="38" width="104" height="104" fill="{WHITE}"/><rect x="568" y="42" width="96" height="96" fill="{BG}"/>'
    b += avatar_art(568, 42) or identicon(d["user"], 8, 12, 568, 42)
    return svg(W, H, b)

def stats(d):
    W, H = 700, 84
    s = d["stats"]
    items = [(s["commits"], "COMMITS"), (s["prs"], "PULL REQS"), (s["stars"], "STARS"), (f'{s["best_streak"]}D', "BEST STREAK")]
    b = card(W, H)
    for i, (v, lab) in enumerate(items):
        x = 28 + i * 166
        b += ptext(x, 14, str(v), 3, WHITE) + ptext(x, 52, lab, 2, GRAY)
    return svg(W, H, b)

def projects(d):
    W, CW, CH = 700, 342, 112
    ps = d["projects"][:6]
    rows = max(1, (len(ps) + 1) // 2)
    H = 40 + rows * (CH + 12)
    b = ptext(4, 6, "> PROJECTS", 3, GREEN)
    b += f'<line x1="{pwidth("> PROJECTS", 3)+20}" y1="17" x2="696" y2="17" stroke="#2a4a33" stroke-width="2" stroke-dasharray="2 5"/>'
    if not ps:
        b += card(W, 70, 0, 40) + t(28, 82, "No public repositories yet.", 13, GRAY, MONO)
        return svg(W, 120, b)
    for k, p in enumerate(ps):
        x, y = (k % 2) * (CW + 16), 40 + (k // 2) * (CH + 12)
        b += card(CW, CH, x, y)
        b += f'<rect x="{x+14}" y="{y+16}" width="56" height="56" rx="6" fill="#222a36"/>' + identicon(p["name"], 7, 8, x + 14, y + 16)
        b += t(x + 86, y + 30, cut(p["name"], 24), 13, WHITE, MONO, "700")
        lines = textwrap.wrap(p.get("description") or "A project in progress.", 36)
        if len(lines) > 3:
            lines = lines[:3]; lines[2] = cut(lines[2] + " ...", 36)
        for n, ln in enumerate(lines):
            b += t(x + 86, y + 50 + n * 14, ln, 11, GRAY)
        b += ptext(x + 86, y + 90, f'* {p["stars"]}', 2, GREEN)
        if p.get("language"):
            lw = len(p["language"]) * 6.6
            b += f'<rect x="{x+CW-14-lw-14:.0f}" y="{y+92}" width="8" height="8" fill="{LANG.get(p["language"], GRAY)}"/>'
            b += t(x + CW - 14, y + 100, p["language"], 11, GRAY, MONO, anchor="end")
    return svg(W, H, b)

def activity(d):
    W, H = 700, 200
    b = card(W, H) + ptext(28, 22, "> ACTIVITY", 2, GREEN)
    cal = d["calendar"]
    for c, week in enumerate(cal):
        for r, v in enumerate(week):
            if v is None:
                continue
            lv = 0 if v == 0 else 1 if v == 1 else 2 if v <= 3 else 3 if v <= 6 else 4
            b += f'<rect x="{28+c*15}" y="{56+r*15}" width="12" height="12" fill="{LEVELS[lv]}"/>'
    st = d["streak"]
    day = lambda n: f'{n} day{"" if n == 1 else "s"}'
    for i, (lab, val) in enumerate([("CURRENT STREAK", day(st["current"])), ("BEST STREAK", day(st["best"])), ("THIS YEAR", str(st["year"]))]):
        b += t(470, 62 + i * 46, lab, 11, GRAY, MONO) + t(470, 86 + i * 46, val, 22, WHITE, weight="700")
    return svg(W, H, b)

if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--data", default="data/profile.json"); ap.add_argument("--out", default="assets")
    a = ap.parse_args()
    d = json.load(open(a.data, encoding="utf-8"))
    os.makedirs(a.out, exist_ok=True)
    for name, fn in (("about", about), ("stats", stats), ("projects", projects), ("activity", activity)):
        s = fn(d)
        open(os.path.join(a.out, f"{name}.svg"), "w", encoding="utf-8").write(s)
        print(f"OK: {a.out}/{name}.svg ({len(s)//1024 or 1} KB)")
