# Crea los iconos de Android y la pantalla de inicio a partir de logo.png
import os, glob
from PIL import Image, ImageDraw

RES = 'android/app/src/main/res'
logo = Image.open('logo.png').convert('RGBA')
dens = {'mdpi': 1, 'hdpi': 1.5, 'xhdpi': 2, 'xxhdpi': 3, 'xxxhdpi': 4}
for d, s in dens.items():
    folder = f'{RES}/mipmap-{d}'
    os.makedirs(folder, exist_ok=True)
    n = int(48 * s)
    logo.resize((n, n), Image.LANCZOS).save(f'{folder}/ic_launcher.png')
    m = Image.new('L', (n * 4, n * 4), 0)
    ImageDraw.Draw(m).ellipse((0, 0, n * 4 - 1, n * 4 - 1), fill=255)
    m = m.resize((n, n), Image.LANCZOS)
    bg = Image.new('RGBA', (n, n), (247, 169, 200, 255))
    lg = logo.resize((int(n * .86), int(n * .86)), Image.LANCZOS)
    bg.alpha_composite(lg, ((n - lg.width) // 2, (n - lg.height) // 2))
    r = Image.new('RGBA', (n, n), (0, 0, 0, 0))
    r.paste(bg, (0, 0), m)
    r.save(f'{folder}/ic_launcher_round.png')
    f = int(108 * s)
    fg = Image.new('RGBA', (f, f), (0, 0, 0, 0))
    inner = int(f * .60)
    l2 = logo.resize((inner, inner), Image.LANCZOS)
    fg.alpha_composite(l2, ((f - inner) // 2, (f - inner) // 2))
    fg.save(f'{folder}/ic_launcher_foreground.png')

os.makedirs(f'{RES}/mipmap-anydpi-v26', exist_ok=True)
os.makedirs(f'{RES}/values', exist_ok=True)
adaptive = '''<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/rinconcito_pink"/>
    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>
</adaptive-icon>
'''
for name in ('ic_launcher.xml', 'ic_launcher_round.xml'):
    open(f'{RES}/mipmap-anydpi-v26/{name}', 'w').write(adaptive)
open(f'{RES}/values/rinconcito_colors.xml', 'w').write(
    '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="rinconcito_pink">#F7A9C8</color>\n</resources>\n')

# Pantalla de inicio: mismo tamano que las de Capacitor, pero lisa y rosada
for path in glob.glob(f'{RES}/**/splash.png', recursive=True):
    w, h = Image.open(path).size
    Image.new('RGB', (w, h), (255, 234, 243)).save(path)
print('Iconos y splash listos')
