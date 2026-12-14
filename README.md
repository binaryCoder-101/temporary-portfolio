# Misaq's portfolio

A static portfolio for misaque.dev. The host serves `dist/` as is; there are no package dependencies.

## Where things live

- `src/index.html`: the home page, with its styles and scripts inline (the trail banner, sections, skills, ContextAnvil demo, command palette).
- `src/site.css` and `src/site.js`: the shared look and behaviour of the inner pages (theme, ridge header, project filters, the ContextAnvil playground, reading progress).
- `scripts/build-pages.cjs`: the project data and page templates. It writes `dist/index.html`, `dist/projects/`, `dist/posts/`, the `/about/` redirect, `rss.xml`, `sitemap.xml` and `robots.txt`, and copies `site.css` and `site.js` into `dist/`.
- `content/posts.json`: the writing. Each post has `title`, `slug`, `date`, `tags`, `source` (the original post on X), `excerpt` and `blocks` (`["p", text]`, `["h2", text]`, `["code", text]`, `["quote", text]`, `["ol", [items]]`).
- `dist/images/` and `dist/icons/`: project illustrations, the profile photo and skill icons, used straight from `dist/`.

## Workflow

```
node scripts/build-pages.cjs   # build dist/ from src/, the project data and content/posts.json
node scripts/check-pages.cjs   # headings, every local link and asset, anchors, feeds
node scripts/preview.cjs       # serve dist/ at http://127.0.0.1:4174
```

Edit `src/`, `content/` or the build script, never the generated pages in `dist/`: the next build overwrites them.

When you add a post, also add it to the Writing list and the "Latest writing" tile in `src/index.html`; those are written by hand.
