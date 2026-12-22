"""Rebuilds the logo files and share pictures in public/. Only needed if the logo changes.

    pip install fonttools playwright pillow
    npm install --no-save @expo-google-fonts/noto-sans-jp
    python scripts/build-logo.py [folder holding noto-sans-jp]
"""
import base64, io, pathlib, sys
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.boundsPen import BoundsPen
from PIL import Image
from playwright.sync_api import sync_playwright

root = pathlib.Path(__file__).resolve().parent.parent
public = root / 'public'
modules = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else root / 'node_modules'
font = TTFont(next((modules / '@expo-google-fonts/noto-sans-jp/700Bold').glob('*.ttf')))
glyphs = font.getGlyphSet()
name = font.getBestCmap()[ord('あ')]
pen, box = SVGPathPen(glyphs, ntos=lambda v: str(round(v))), BoundsPen(glyphs)
glyphs[name].draw(pen)
glyphs[name].draw(box)
x0, y0, x1, y1 = box.bounds


def svg(radius, size=0.64):
    """The あ is drawn as a shape, so it looks the same without the font."""
    k = 512 * size / max(x1 - x0, y1 - y0)
    move = f'translate({256 - k * (x0 + x1) / 2:.2f} {256 + k * (y0 + y1) / 2:.2f}) scale({k:.4f} {-k:.4f})'
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">'
            '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#4F46E5"/><stop offset="1" stop-color="#A5B4FC"/></linearGradient></defs>'
            f'<rect width="512" height="512" rx="{radius}" fill="url(#g)"/><path fill="#fff" transform="{move}" d="{pen.getCommands()}"/></svg>')


(public / 'logo.svg').write_text(svg(114), 'utf8')
nunito = base64.b64encode((public / 'fonts/nunito-latin-v1.woff2').read_bytes()).decode()
share = {
    'my': ('Belajar Bahasa Jepun', 'dari kosong, dengan cara yang betul'),
    'en': ('Learn Japanese', 'from zero, the right way'),
}
with sync_playwright() as p:
    browser = p.chromium.launch()

    def shot(html, w, h, out=None):
        page = browser.new_page(viewport={'width': w, 'height': h})
        page.set_content(html)
        page.evaluate('document.fonts.ready')
        page.wait_for_timeout(200)
        data = page.screenshot(omit_background=True)
        page.close()
        if out:
            (public / out).write_bytes(data)
        return data

    def icon(px, radius, out=None, size=0.64):
        return shot(f'<style>*{{margin:0}}svg{{display:block;width:{px}px}}</style>{svg(radius, size)}', px, px, out)

    icon(512, 114, 'logo.png')
    icon(192, 42 * 512 / 192, 'favicon-192.png', 0.7)
    icon(180, 0, 'apple-touch-icon.png')  # iPhones round the corners themselves
    big = Image.open(io.BytesIO(icon(192, 80, size=0.76)))
    big.save(public / 'favicon.ico', sizes=[(16, 16), (32, 32), (48, 48)])

    mark = f'<svg class="big" viewBox="{x0} {-y1} {x1 - x0} {y1 - y0}"><path transform="scale(1 -1)" fill="#4F46E5" d="{pen.getCommands()}"/></svg>'
    for lang, (title, sub) in share.items():
        shot(f'''<style>@font-face{{font-family:N;font-weight:200 1000;src:url(data:font/woff2;base64,{nunito})}}
        *{{margin:0;box-sizing:border-box}}body{{width:1200px;height:630px;background:#F8FAFC;font-family:N;padding:76px 80px;position:relative;overflow:hidden}}
        .big{{position:absolute;right:-40px;top:20px;height:640px;opacity:.09}}.top{{display:flex;align-items:center;gap:22px;font-size:44px;font-weight:800;color:#1E293B}}
        .top svg{{width:84px}}.top b{{color:#4338CA}}h1{{font-size:98px;font-weight:900;color:#4338CA;margin-top:88px;letter-spacing:-2px;line-height:1.1}}
        p{{font-size:44px;font-weight:600;color:#475569;margin-top:14px}}.tag{{display:inline-block;margin-top:56px;background:#FFE08A;border:2px solid #E3B341;color:#2A1E00;font-size:30px;font-weight:800;padding:12px 28px;border-radius:18px}}</style>
        {mark}<div class="top">{svg(114)}<span>Asas<b>Jepun</b></span></div><h1>{title}</h1><p>{sub}</p><span class="tag">Hiragana · Katakana · Kanji · JLPT</span>''', 1200, 630, f'og-image-{lang}.png')
    browser.close()
