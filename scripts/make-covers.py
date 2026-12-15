"""Makes the small WebP covers the project pages load from the full-size PNG illustrations.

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
    if slug in OWN_PAGES or not img:
        continue
    png = img[1]
    src = root / 'dist' / 'images' / 'Portfolio Project Images' / png
    out = root / 'dist' / 'images' / 'projects' / slug / 'cover.webp'
    out.parent.mkdir(parents=True, exist_ok=True)
    # sharp YUV keeps thin coloured lines and small text crisp
    Image.open(src).convert('RGB').save(out, quality=88, method=6, use_sharp_yuv=True)
    print(f'{slug}: {src.stat().st_size // 1024} KB -> {out.stat().st_size // 1024} KB')
