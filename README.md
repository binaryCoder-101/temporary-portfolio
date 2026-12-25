# Misaq's portfolio

A static portfolio for misaque.dev. The host serves `dist/` as is; there are no package dependencies.

## Where things live

- `src/index.html`: the home page, with its styles and scripts inline (the trail banner, sections, skills, ContextAnvil demo, command palette).
- `src/site.css` and `src/site.js`: the shared look and behaviour of the inner pages (theme, ridge header, phone menu, project filters, the ContextAnvil playground, reading progress).
- `scripts/project-art.cjs`: the animated drawings on the project cards, one function per project. The home page shows three of them and the all-projects page shows them all. `src/project-art.css` has what they share and the home page's three; `src/project-art-more.css` has the rest and is only on the all-projects page. The heart disease, Pokédex and Bookbot drawings read the recorded results in `content/`. A new project needs a drawing here.
- `scripts/build-pages.cjs`: the project data and page templates. It writes `dist/index.html`, `dist/projects/`, `dist/posts/`, `404.html`, the `/thanks/` page shown after the contact form, the `/about/` redirect, `rss.xml`, `sitemap.xml` and `robots.txt`, and copies the shared styles and scripts into `dist/`.
- `content/posts.json`: the writing. Full articles also have `"kind": "article"`, and can have a `series` and a `cover`; everything else is a note. Each post has `title`, `slug`, `date`, `tags`, `source` (the original post on X), `excerpt` and `blocks` (`["p", text]`, `["h2", text]`, `["code", text]`, `["quote", text]`, `["ol", [items]]`, `["ul", [items]]`, `["source", {url, site, title, text, img}]` for a clickable card with a picture from `dist/images/sources/`, plus the diagrams `fit`, `pack`, `bars`, `range`, `columns`, `ranking`, `chat` and `pieces`; links are written `[words](address)`).
- `content/projects.json`: the write-ups of the nine smaller projects (`about`, `how`, `decision`, `code`, `limits`, and `ways` for an extra section). Text is HTML; `code` is plain text.
- `src/project-demos.css` and `src/project-demos.js`: the piece at the top of each smaller project's page (a game, a recorded session or a drawing); `DEMOS` in the build script holds their markup.
- `content/project-demos.json`, `content/mini-shell-session.txt` and `content/blog-aggregator-session.txt`: what those pieces show, recorded by running the projects: Bookbot's report on *Frankenstein*, base experience from PokéAPI, the coding agent's four tools (no model involved), AetherX's answers, and the blog aggregator on a throwaway database. CineXplore's scores are examples.
- `content/heart-disease-maps.json`: the heart disease page's map. It uses the notebook's data and split (302 records once the repeats are dropped, 211 to train on and 91 to test), with the five models trained on age and highest heart rate only, so they fit on a map. It holds each setting's predictions over the map, which of the 91 people it got right, and the training records nearest to each of them. `at` is the setting each model starts on: the one the notebook saves. In this data, `target` 0 means heart disease.
- `content/originals/`: the full-size project illustrations. They are not published.
- `dist/images/` and `dist/icons/`: project covers, the profile photo and skill icons, used straight from `dist/`. Project pages load small WebP covers, and shared links show the 1200x630 pictures in `images/share/`; both are made from the PNG originals: after replacing a PNG, run `python scripts/make-covers.py` (needs Pillow) before the build.
- `dist/_headers`: how long browsers keep each kind of file, written by the build.

## Workflow

```
node scripts/build-pages.cjs   # build dist/ from src/, the project data and content/posts.json
node scripts/check-pages.cjs   # headings, every local link and asset, anchors, feeds
node scripts/preview.cjs       # serve dist/ at http://127.0.0.1:4174 (set PORT for another)
```

Edit `src/`, `content/` or the build script, never the generated pages in `dist/`: the next build overwrites them.

A new post only needs an entry in `content/posts.json`. Then run `python scripts/make-share.py` between two builds to give it its own share picture (needs Pillow, and Chrome or Edge); without it, the post uses the home page's. The home page fills itself in: the newest two articles and three notes, the "Latest writing" tile, and every post in its search (the numbers are `HOME_ARTICLES` and `HOME_NOTES` in `scripts/build-pages.cjs`). Article card styles are in `src/articles.css`.

## Visitor counter

The "Around here" box on the home page counts real people, not page views. The server side is a Cloudflare Pages Function, `functions/api/visits.js`, served at `/api/visits`, with a D1 database behind it.

A visit counts only when all of these hold:

- the page had real attention: 10 seconds in view, or 3 seconds plus a scroll, tap or key press;
- Cloudflare Turnstile (invisible) confirms a human, and the server checks that with Cloudflare;
- this browser hasn't been counted before, and the server hasn't counted the same IP address + browser in the last 30 days. It keeps only a salted hash of those, never the address, and deletes it after 30 days.

Your own visits never count: open `https://misaque.dev/?me` once on each of your devices (`?me=off` undoes it). Local previews never count. The box stays hidden until the count loads.

### One-time setup in the Cloudflare dashboard

1. **Database:** Storage & Databases → D1 → Create database (any name, e.g. `misaque-visits`). Open it → Console, paste the contents of `db/schema.sql`, and run it.
2. **Turnstile:** Turnstile → Add widget. Hostname `misaque.dev`, widget mode **Invisible**. Keep the site key and the secret key.
3. **Bind them to the site:** Workers & Pages → the site's Pages project → Settings.
   - Bindings → Add → D1 database: variable name `DB`, the database from step 1.
   - Variables and Secrets → Add → type Secret: name `TURNSTILE_SECRET`, value the Turnstile secret key.
4. **Site key:** put the Turnstile site key (it's public) in `TURNSTILE_SITEKEY` in `src/index.html`, then build, commit and push. The push redeploys the site, which also picks up the new bindings.
5. **Check:** `https://misaque.dev/api/visits` should answer `{"count":0}`. Then open `https://misaque.dev/?me` on your own devices.
