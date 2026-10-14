# Misaq's portfolio

A responsive, static multi-page portfolio inspired by ayushworks.com. Run `node scripts/preview.cjs` to preview at http://127.0.0.1:4174.

- Homepage previews plus dedicated `/about/`, `/projects/`, and `/posts/` pages.
- Searchable two-column project grid and individual `/projects/<slug>/` pages.
- Two animated skills rows, pause control, and reduced-motion support.
- GitHub contribution image for binaryCoder-101 (provided by ghchart.rshah.org), with an explicit unavailable state.
- Projects use a saved public GitHub snapshot in `content/projects.json`, excluding forks and archives. Pages work without live API requests.
- Posts are an honest coming-soon state until real articles are supplied.
- Light/dark theme with local preference persistence.

Edit bio and homepage source in `content/home.html`, skills in `dist/app.js`, and styling in `dist/style.css`. Run `node scripts/build-pages.cjs` after content changes, then `node scripts/check-pages.cjs` to verify internal links and assets. No package dependencies.

To publish real posts, add objects to `content/posts.json` with `title`, `slug`, `date`, `excerpt`, and `paragraphs` (an array of plain text paragraphs). Building generates listing entries, homepage previews, and individual `/posts/<slug>/` article pages with reading time and back navigation. The collection is empty until articles are supplied.

Internal navigation now uses a small client-side router with a generated `dist/routes.js` content bundle (about 44 KB uncompressed). Clicking internal pages replaces the main content without a document request. Direct URLs and JavaScript-disabled browsing still use the generated HTML pages. Rebuild the route bundle with `node scripts/build-pages.cjs` after content changes.
