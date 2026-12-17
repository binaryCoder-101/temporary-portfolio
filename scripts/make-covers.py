"""Makes two pictures from each full-size PNG illustration: the small WebP cover its project page loads, and the
1200x630 JPEG shown when someone shares the link (dist/images/share/). share/home.jpg and share/contextanvil.jpg
were rendered from the home page banner, so this leaves them alone.

The PNGs in "dist/images/Portfolio Project Images/" stay as the originals. After replacing one, run this
(needs Pillow), then build the pages:  python scripts/make-covers.py
"""
import pathlib, re
from PIL import Image

root = pathlib.Path(__file__).resolve().parent.parent
pages = (root / 'scripts' / 'build-pages.cjs').read_text(encoding='utf-8')
OWN_PAGES = {'contextanvil', 'neurograd', 'inquira'}  # these have their own layouts, without a cover
for project in re.split(r"(?=\{slug:')", pages)[1:]:
    slug, img = re.match(r"\{slug:'([^']+)'", project)[1], re.search(r"img:'([^']+\.png)'", project)
    if not img or slug == 'contextanvil':
        continue
    src = root / 'dist' / 'images' / 'Portfolio Project Images' / img[1]
    art = Image.open(src).convert('RGB')
    h = round(art.width * 630 / 1200)
    top = (art.height - h) // 2
    share = root / 'dist' / 'images' / 'share' / f'{slug}.jpg'
    share.parent.mkdir(parents=True, exist_ok=True)
    art.crop((0, top, art.width, top + h)).resize((1200, 630), Image.LANCZOS).save(share, quality=88, subsampling=0, optimize=True)
    if slug in OWN_PAGES:
        continue
    out = root / 'dist' / 'images' / 'projects' / slug / 'cover.webp'
    out.parent.mkdir(parents=True, exist_ok=True)
    # sharp YUV keeps thin coloured lines and small text crisp
    art.save(out, quality=88, method=6, use_sharp_yuv=True)
    print(f'{slug}: {src.stat().st_size // 1024} KB -> {out.stat().st_size // 1024} KB')
