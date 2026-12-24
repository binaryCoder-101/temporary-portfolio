"""Makes the 1200x630 picture shown when someone shares a post (dist/images/share/posts/<slug>.jpg): the title, and for an
article the artwork from its card. Takes both from the built writing page, so after adding or renaming a post:

    node scripts/build-pages.cjs && python scripts/make-share.py && node scripts/build-pages.cjs

The second build puts the new pictures in the pages. Needs Pillow, and Chrome or Edge to draw with (set CHROME to use another).
"""
import concurrent.futures, html, json, os, pathlib, re, shutil, subprocess, sys, tempfile
from PIL import Image

root = pathlib.Path(__file__).resolve().parent.parent
found = [os.environ.get('CHROME'), shutil.which('chrome'), shutil.which('google-chrome'), shutil.which('chromium'), shutil.which('msedge'),
         r'C:\Program Files\Google\Chrome\Application\chrome.exe', r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',
         '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome']
browser = next((b for b in found if b and pathlib.Path(b).exists()), None) or sys.exit('Chrome or Edge not found; set CHROME to its path')
posts = json.loads((root / 'content' / 'posts.json').read_text(encoding='utf-8'))
listing = (root / 'dist' / 'posts' / 'index.html').read_text(encoding='utf-8')
styles = (root / 'src' / 'site.css').read_text(encoding='utf-8') + (root / 'src' / 'articles.css').read_text(encoding='utf-8')
fonts = re.search(r'<link href="(https://fonts\.googleapis\.com[^"]+)"', listing)[1]
out = root / 'dist' / 'images' / 'share' / 'posts'
out.mkdir(parents=True, exist_ok=True)

PAGE = '''<!doctype html><html lang="en"><meta charset="utf-8"><link rel="stylesheet" href="{fonts}"><style>{styles}
html,body{{width:1200px;height:630px;overflow:hidden}}*{{transition:none!important;animation:none!important}}
.card{{position:relative;width:1200px;height:630px;padding:64px 68px;display:grid;grid-template-columns:{cols};gap:56px;align-items:center}}
.hills{{position:absolute;left:0;bottom:0;width:100%;height:210px;z-index:-1}}
.words{{display:flex;flex-direction:column;height:100%}}.words .k{{font:500 20px/1.4 var(--mono);letter-spacing:.12em;text-transform:uppercase;color:var(--{tone})}}
.words h1{{font:400 {size}px/1.02 var(--serif);letter-spacing:-.015em;margin:26px 0 20px;text-wrap:balance}}.words p{{font-size:25px;line-height:1.45;color:var(--muted);margin:0;max-width:30em}}
.words .by{{margin-top:auto;font:400 38px/1 var(--serif)}}.by i{{font-style:normal;color:var(--brand)}}.by small{{font:18px var(--mono);color:var(--muted);margin-left:16px}}
.art-cover{{border:1px solid var(--line);border-radius:20px;padding:34px;gap:30px;font-size:14px}}
</style><div class="card"><svg class="hills" viewBox="0 0 1200 210" preserveAspectRatio="none"><path fill="#14181d" d="M0 120L130 70 260 118 420 40 560 112 700 74 860 130 1010 52 1200 126V210H0z"/><path fill="#101419" d="M0 170L180 128 350 172 540 120 760 176 940 134 1200 180V210H0z"/></svg>
<div class="words"><div class="k">{kind}</div><h1>{title}</h1><p>{text}</p><div class="by">Misaq<i>.</i><small>misaque.dev</small></div></div>{cover}</div></html>'''

def draw(post):
    slug = post['slug']
    card = re.search(rf'<li class="reveal"><a class="(?:art[^"]*)?"? ?(?:href)?[^>]*{re.escape(slug)}/">([\s\S]*?)</a></li>', listing) or re.search(rf'href="{re.escape(slug)}/">([\s\S]*?)</a></li>', listing)
    body = card[1]
    title = html.unescape(re.sub(r'<[^>]+>', '', re.search(r'<span class="ttl">([\s\S]*?)(?:<span class="ex">|</span>)', body)[1]))
    cover = re.search(r'<span class="art-cover"[\s\S]*</span>$', body.strip())
    series = post.get('series')
    kind = f"{series['name']} · {series['part']} of {series['of']}" if series else 'Note · ' + ' · '.join(post['tags'][:2])
    page = PAGE.format(fonts=fonts, styles=styles, cols='minmax(0,1fr) 500px' if cover else 'minmax(0,1fr)', tone='c-gold' if series else 'c-rose',
                       size=(80 if len(title) < 32 else 70) if cover else 92, kind=html.escape(kind), title=html.escape(title),
                       text='' if cover else html.escape(post['excerpt']), cover=cover[0] if cover else '')
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmp:
        tmp = pathlib.Path(tmp)
        (tmp / 'card.html').write_text(page, encoding='utf-8')
        subprocess.run([browser, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', f'--user-data-dir={tmp / "profile"}', '--window-size=1200,900',
                        '--virtual-time-budget=6000', f'--screenshot={tmp / "card.png"}', (tmp / 'card.html').as_uri()], check=True, capture_output=True, timeout=60)
        with Image.open(tmp / 'card.png') as shot:
            shot.convert('RGB').crop((0, 0, 1200, 630)).save(out / f'{slug}.jpg', quality=88, subsampling=0, optimize=True)
    return f'{slug}: {(out / f"{slug}.jpg").stat().st_size // 1024} KB'

with concurrent.futures.ThreadPoolExecutor(3) as pool:
    for line in pool.map(draw, posts):
        print(line)
