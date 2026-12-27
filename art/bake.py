# Paints the trophies in art/trophies.js with the game's own drawing code and stores them in src/70-trophies.js.
# Usage: python3 art/bake.py   (needs playwright and pillow)
import base64, io, os
from PIL import Image
from playwright.sync_api import sync_playwright
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.dirname(here); CW, CH, N = 320, 384, 7
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.add_init_script('window.requestAnimationFrame=()=>0'); pg.goto('file://' + root + '/index.html'); pg.wait_for_timeout(700)
    pg.add_script_tag(path=here + '/trophies.js')
    ids = pg.evaluate("DEEDS.map(d => d.id)"); assert all(pg.evaluate("DEEDS.map(d => !!TROPHY[d.id])")), 'a deed has no trophy'
    sheet = Image.new('RGBA', (CW * N, CH * -(-len(ids) // N)))
    for i, t in enumerate(ids):
        u = pg.evaluate("id => { const [c, g] = layerOf(); TROPHY[id](g); return c.toDataURL('image/png'); }", t)
        sheet.paste(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).resize((CW, CH), Image.LANCZOS), ((i % N) * CW, (i // N) * CH))
    b.close(); assert not errs, errs
out = io.BytesIO(); sheet.save(out, 'WEBP', quality=80, method=6, alpha_quality=92); sheet.save('/tmp/trophies.png')
code = open(here + '/cabinet.js').read().replace('@@ORDER@@', ' '.join(ids)).replace('@@SHEET@@', base64.b64encode(out.getvalue()).decode())
open(root + '/src/70-trophies.js', 'w').write(code); print(len(ids), 'trophies,', len(out.getvalue()) // 1024, 'KB')
