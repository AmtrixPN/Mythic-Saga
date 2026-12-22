#!/usr/bin/env python3
"""Generates Android launcher icons and splash images from the asset registry.

Uses ChatGPT's `ui.app_icon` / `ui.app_icon_foreground` once they are delivered; until then it
draws a placeholder (a gold M on teal). Splash screens use `ui.logo` on the dark game background.
Run after `npm run build`, before the Gradle build: `python3 scripts/android-icons.py`.
"""
import json, os
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RES = os.path.join(ROOT, 'android/app/src/main/res')
REG = {a['id']: a for a in json.load(open(os.path.join(ROOT, 'docs/ASSET_REGISTRY.json')))['assets']}
USABLE = {'delivered', 'approved', 'integrated'}
TEAL, DARK, GOLD, GOLD_HI = (29, 85, 82), (11, 20, 32), (201, 165, 74), (243, 217, 138)

def asset(id_):
    a = REG.get(id_)
    if not a or a['status'] not in USABLE: return None
    p = os.path.join(ROOT, 'public', a['path'])
    return Image.open(p).convert('RGBA') if os.path.exists(p) else None

def gradient(size, top, bottom):
    img = Image.new('RGBA', (size, size))
    d = ImageDraw.Draw(img)
    for y in range(size):
        t = y / (size - 1)
        d.line([(0, y), (size, y)], fill=tuple(int(top[i] + (bottom[i] - top[i]) * t) for i in range(3)) + (255,))
    return img

def draw_m(size):
    """Blocky gold M with a dark outline and a soft teal glow, on transparency."""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    u = size / 32
    # M as pixel blocks on a 32 grid, centred in the middle 66%.
    blocks = [(8, 9, 3, 14), (21, 9, 3, 14), (11, 9, 2, 4), (12, 11, 2, 4), (13, 13, 2, 4), (14, 15, 4, 4), (17, 13, 2, 4), (18, 11, 2, 4), (19, 9, 2, 4)]
    glow = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    g = ImageDraw.Draw(glow)
    g.ellipse([size * 0.2, size * 0.2, size * 0.8, size * 0.8], fill=(88, 224, 200, 90))
    img.alpha_composite(glow.filter(ImageFilter.GaussianBlur(size / 14)))
    d = ImageDraw.Draw(img)
    for x, y, w, h in blocks:
        d.rectangle([(x - 1) * u, (y - 1) * u, (x + w + 1) * u - 1, (y + h + 1) * u - 1], fill=DARK + (255,))
    for x, y, w, h in blocks:
        d.rectangle([x * u, y * u, (x + w) * u - 1, (y + h) * u - 1], fill=GOLD + (255,))
        d.rectangle([x * u, y * u, (x + w) * u - 1, (y + 1) * u - 1], fill=GOLD_HI + (255,))
    return img

def full_icon(size):
    src = asset('ui.app_icon')
    if src: return src.resize((size, size), Image.LANCZOS)
    img = gradient(size, TEAL, DARK)
    d = ImageDraw.Draw(img)
    d.rectangle([size * 0.04, size * 0.04, size * 0.96 - 1, size * 0.96 - 1], outline=GOLD + (255,), width=max(1, size // 40))
    img.alpha_composite(draw_m(size))
    return img

def foreground(size):
    src = asset('ui.app_icon_foreground')
    if src: return src.resize((size, size), Image.LANCZOS)
    return draw_m(size)

def rounded(img):
    mask = Image.new('L', img.size, 0)
    ImageDraw.Draw(mask).ellipse([0, 0, img.size[0] - 1, img.size[1] - 1], fill=255)
    out = img.copy(); out.putalpha(mask); return out

for dens, s in {'mdpi': 48, 'hdpi': 72, 'xhdpi': 96, 'xxhdpi': 144, 'xxxhdpi': 192}.items():
    d = os.path.join(RES, f'mipmap-{dens}')
    os.makedirs(d, exist_ok=True)
    icon = full_icon(s * 4).resize((s, s), Image.LANCZOS)
    icon.save(os.path.join(d, 'ic_launcher.png'))
    rounded(icon).save(os.path.join(d, 'ic_launcher_round.png'))
    foreground(s * 9 // 4 * 4).resize((s * 9 // 4, s * 9 // 4), Image.LANCZOS).save(os.path.join(d, 'ic_launcher_foreground.png'))

with open(os.path.join(RES, 'values/ic_launcher_background.xml'), 'w') as f:
    f.write('<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#1D5552</color>\n</resources>\n')

logo = asset('ui.logo')
for root, _, files in os.walk(RES):
    for name in files:
        if name != 'splash.png': continue
        p = os.path.join(root, name)
        w, h = Image.open(p).size
        img = Image.new('RGBA', (w, h), DARK + (255,))
        if logo:
            lw = int(min(w, h) * 0.8)
            l = logo.resize((lw, int(lw * logo.height / logo.width)), Image.LANCZOS)
            img.alpha_composite(l, ((w - l.width) // 2, (h - l.height) // 2))
        img.convert('RGB').save(p)
print('android icons and splash written')
