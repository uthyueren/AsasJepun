"""Rebuilds public/fonts. Only needed when a page uses new Japanese characters
(the build prints a warning when that happens).

    pip install fonttools brotli
    npm install --no-save @expo-google-fonts/noto-sans-jp @fontsource-variable/nunito
    python scripts/build-fonts.py

Then raise VERSION here and in styles.css + index.html, because browsers keep fonts for a year.
"""
import pathlib, shutil, subprocess, sys

VERSION = 'v1'
root = pathlib.Path(__file__).resolve().parent.parent
modules = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else root / 'node_modules'
out = root / 'public' / 'fonts'
out.mkdir(parents=True, exist_ok=True)

# Everything the site shows, plus the kanji taught in Japanese grades 1 and 2
GRADE_1_2 = (
    '一右雨円王音下火花貝学気九休玉金空月犬見五口校左三山子四糸字耳七車手十出女小上森人水正生青夕石赤千川先早草足村大男竹中虫町天田土二日入年白八百文木本名目立力林六'
    '引羽雲園遠何科夏家歌画回会海絵外角楽活間丸岩顔汽記帰弓牛魚京強教近兄形計元言原戸古午後語工公広交光考行高黄合谷国黒今才細作算止市矢姉思紙寺自時室社弱首秋週春書少場色食心新親図数西声星晴切雪船線前組走多太体台地池知茶昼長鳥朝直通弟店点電刀冬当東答頭同道読内南肉馬売買麦半番父風分聞米歩母方北毎妹万明鳴毛門夜野友用曜来里理話'
)
sources = ['app.js', 'content.js', 'kana-data.js', 'index.html', 'translations/en.js', 'translations/my.js']
used = set(GRADE_1_2) | {c for f in sources for c in (root / f).read_text('utf8') if ord(c) >= 0x2E80 and ord(c) < 0xFE30 or 0xFF00 <= ord(c) <= 0xFFEF}
kana = {chr(c) for c in [*range(0x3000, 0x3100), *range(0xFF01, 0xFF60)]} | set('0123456789+-=/→≠ ()?!.,abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ')
kanji = used - kana

def subset(source, target, chars):
    listing = out / 'chars.tmp'
    listing.write_text(''.join(sorted(chars)), 'utf8')
    subprocess.run([sys.executable, '-m', 'fontTools.subset', str(source), f'--text-file={listing}',
                    f'--output-file={target}', '--flavor=woff2', '--layout-features=kern,palt,ccmp,mark,mkmk', '--no-hinting'], check=True)
    listing.unlink()

noto = modules / '@expo-google-fonts' / 'noto-sans-jp'
for weight, name in ((400, '400Regular'), (500, '500Medium'), (700, '700Bold')):
    source = next((noto / name).glob('*.ttf'))
    subset(source, out / f'noto-jp-kana-{weight}-{VERSION}.woff2', kana)
    subset(source, out / f'noto-jp-kanji-{weight}-{VERSION}.woff2', kanji)
for part in ('latin', 'latin-ext'):
    shutil.copy(modules / '@fontsource-variable' / 'nunito' / 'files' / f'nunito-{part}-wght-normal.woff2', out / f'nunito-{part}-{VERSION}.woff2')
(root / 'scripts' / 'font-kanji.txt').write_text(''.join(sorted(kanji)), 'utf8')
print(len(kana), 'kana file characters,', len(kanji), 'kanji file characters')
