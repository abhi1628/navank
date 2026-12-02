# Maintaining Navank

## Changing reading text
- English: `assets/js/content.js`. Hindi: `assets/js/content.hi.js`. Interface labels: `assets/js/i18n.js`.
- After editing, rebuild the Learn pages so they match: `node scripts/build-pages.mjs`.

## Publishing an update
1. Upload the changed files.
2. Open `sw.js` and change `VERSION` (for example `navank-v2` to `navank-v3`). Without this, people who visited before keep the old cached version.

## Moving to a custom domain
1. Change `SITE` at the top of `scripts/build-pages.mjs`, and the three absolute URLs near the top of `index.html` (og:image, canonical, alternate).
2. Run `node scripts/build-pages.mjs` (updates the Learn pages, sitemap.xml and robots.txt).
3. Add a `CNAME` file containing the domain, set the DNS records, and enter the domain under Settings → Pages.

## Tests
`node tests/engine.test.mjs` checks the calculations (Kua for 1900–2099, Li Chun times, grid rules, names, calendar, compatibility).
