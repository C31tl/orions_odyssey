# Paints the trophies in art/trophies.js with the game's own drawing code and stores them in src/70-trophies.js.
# Usage: python3 art/bake.py   (needs playwright, numpy and pillow)
import base64, io, os
import numpy as np
from PIL import Image, ImageEnhance, ImageFilter
from playwright.sync_api import sync_playwright
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.dirname(here); N = 7
SMALL, BIG = (36, 43), (52, 62)                    # the shelf, and the close-up
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.add_init_script('window.requestAnimationFrame=()=>0'); pg.goto('file://' + root + '/index.html'); pg.wait_for_timeout(700)
    pg.add_script_tag(path=here + '/trophies.js')
    ids = pg.evaluate("DEEDS.map(d => d.id)"); assert all(pg.evaluate("DEEDS.map(d => !!TROPHY[d.id])")), 'a deed has no trophy'
    art = [Image.open(io.BytesIO(base64.b64decode(pg.evaluate("id => { const [c, g] = layerOf(); TROPHY[id](g); return c.toDataURL('image/png'); }", t).split(',')[1]))).convert('RGBA') for t in ids]
    b.close(); assert not errs, errs

def pixels(im, w, h, colours):
    """A true pixel drawing: averaged onto a small grid, few colours, no soft edges, a dark line all round."""
    im = np.asarray(im.convert('RGBa').resize((w - 2, h - 2), Image.BOX)).astype(float); a = im[..., 3:4]; rgb = np.where(a > 0, im[..., :3] * 255 / np.maximum(a, 1), 0); solid = a[..., 0] > 118
    small = Image.fromarray(np.uint8(np.clip(rgb, 0, 255))); small = small.filter(ImageFilter.UnsharpMask(1, 55, 0)); small = ImageEnhance.Contrast(ImageEnhance.Color(small).enhance(1.2)).enhance(1.12)
    flat = np.asarray(small).copy(); inside = flat[solid]; pal = Image.fromarray(inside.reshape(1, -1, 3)).quantize(colours, Image.MEDIANCUT, kmeans=3, dither=Image.NONE); flat[solid] = np.asarray(pal.convert('RGB')).reshape(-1, 3)
    out = np.zeros((h, w, 4), np.uint8); out[1:-1, 1:-1][solid] = np.dstack([flat, np.full(flat.shape[:2], 255, np.uint8)])[solid]
    m = out[..., 3] > 0; near = np.zeros_like(m); near[1:] |= m[:-1]; near[:-1] |= m[1:]; near[:, 1:] |= m[:, :-1]; near[:, :-1] |= m[:, 1:]; out[near & ~m] = (30, 16, 34, 255)
    return Image.fromarray(out)

sheets = []
for (w, h), colours in ((SMALL, 20), (BIG, 28)):
    sheet = Image.new('RGBA', (w * N, h * -(-len(ids) // N)))
    for i, im in enumerate(art): sheet.paste(pixels(im, w, h, colours), ((i % N) * w, (i // N) * h))
    f = io.BytesIO(); sheet.save(f, 'PNG'); sheets.append(f.getvalue()); sheet.save('/tmp/trophies_%d.png' % w)
code = open(here + '/cabinet.js').read().replace('@@ORDER@@', ' '.join(ids))
for tag, data in zip(('@@SMALL@@', '@@BIG@@'), sheets): code = code.replace(tag, base64.b64encode(data).decode())
open(root + '/src/70-trophies.js', 'w').write(code); print(len(ids), 'trophies,', sum(map(len, sheets)) // 1024, 'KB')
