# Dry Powder Dispatch

*Follow the capital. Find the frontier.* A one-page site for a venture capital publication. Part of [komalkedarnath.wiki](https://komalkedarnath.wiki). Plain HTML, CSS and vanilla JS, no build step.

Live: https://dispatch.komalkedarnath.wiki/

## Structure
```
index.html            the one page: logo mark, title, world map, subscribe, venture web panel, footer
404.html              not-found page
css/tokens.css        palette + fonts copied from the main site (light + dark)
css/base.css          layout, header, clocks, footer, controls
css/pages.css         page-level styles, including the venture web panel (.fundweb, .fw-*)
js/site.js            theme sync, clocks, mobile nav, signup hand-off to Substack
js/fundweb.js         the venture web panel: scanning list, log and drifting 3D network on a canvas
assets/               brand files (assets/brand), og-card.png; sitemap.xml, robots.txt, llms.txt at root
```
Dark mode follows the main site: `data-theme` on `<html>`, saved in `localStorage["theme"]`.

## The venture web panel
`js/fundweb.js` draws it from a seeded random generator, so it looks the same on every load. Firm names are real; the links, hops and log lines are generated and are labelled illustrative on the page. Colours come from `--fw-*` variables on `.fundweb` (ink, stamp green for the active path, neon only for the active node with an ink ring), so it follows light and dark mode. It pauses off-screen and slows for reduced motion. It was adapted from `kodekave.github.io/public/fund-web/`. The second section is a placeholder for whatever goes there next.

## Preview locally
`python3 -m http.server 8000` then open http://localhost:8000/

## To do
- Signups go to Substack: the site's own form (it follows light and dark mode) hands the address to the Substack subscribe page; `SUBSTACK_URL` is in `js/site.js`. Substack's iframe embed is not used because it cannot follow the theme.
- `assets/og-card.png` is still the earlier wave design.

## Brand

The mark is a circular postmark: a double ring round a sea of sketched wave rows, with one neon node riding a crest. The strokes follow `currentColor` (so they flip in dark mode); the node is always neon with an ink ring. It sits beside a bold sans wordmark. Source files live in `assets/brand/`:
- `logo-mark.svg`: the small-size mark (three wave rows, heavy strokes, viewBox -204 -204 408 408). The drawing is a `<g id="m">`, so it works both as a standalone file and as a shared sprite.
- `favicon.svg`, `favicon.ico` (16, 32, 48), `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`: the crayon favicon, the full postmark (eight wave rows, text ring, stars, node) in stamp green `#1b6b45` on a pale tile `#f3f8f4`, drawn with an SVG wax-crayon filter. `favicon.svg` and the ICO use the small-size cut (heavier, almost no grain); the PNGs from 64 px up use the full cut. `site.webmanifest` lists the home-screen icons. Sources and the generator are in the `kodekave.github.io` repo under `docs/brand/dry-powder-dispatch/`.
- `assets/og-card.png` (1200x630): still the earlier wave design, not yet redone with the postmark.

The header and footer show the mark with `<svg class="brand-mark"><use href="...assets/brand/logo-mark.svg?v=...#m"/></svg>` on the home and 404 pages, so a logo change means editing `logo-mark.svg` once and bumping the token. The `<use>` path is relative to the page. When changing CSS, JS or icons, bump the `?v=` token (now `20261202a`) on the links in each page so browsers drop cached copies. Palette: ink `#0e2419`, paper `#ffffff`, olive `#1b6b45`, brass `#e9ff3e`.

## SEO and AI search

- Canonical host is `https://dispatch.komalkedarnath.wiki` (see `CNAME`). Keep canonicals, sitemap and `robots.txt` on that host.
- `llms.txt` and `sitemap.xml` list only the home page now.
