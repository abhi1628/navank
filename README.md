# Navank

A Lo Shu numerology web app. Enter a name, date of birth and (optionally) gender, and get a complete grid reading with every calculation shown.

Plain HTML, CSS and JavaScript. No build step, no tracking, no external requests: fonts are self-hosted and everything is computed in the browser.

## What a reading includes

- Lo Shu grid, with an Indian method (date + Driver + Conductor + Kua) and a date-only method, switchable
- Driver (Mulank), Conductor (Bhagyank), Kua and Chaldean Name number, each with its working
- Master numbers (11, 22, 33) and karmic debt (13, 14, 16, 19) found in the chains
- The eight lines (3 rows, 3 columns, Golden and Silver Yog) as complete, partial or empty, plus six functional combinations
- Each present number read by how often it appears (1×, 2×, 3×, 4×+)
- Missing numbers with traditional remedies
- Five-element balance with the generating cycle
- Kua directions (Eight Mansions) with a compass
- Name analysis letter by letter, compound number (10–52), friendliness with Driver and Conductor, and a live spelling tester
- Planet friendships, supportive numbers, day, colours and gemstone
- Personal year for this year and the next two, and personal months
- A checker for phone, house or vehicle numbers
- Shareable link (the data sits in the URL hash, which never reaches a server), print/PDF layout, light and dark themes

## Files

```
index.html
assets/css/style.css
assets/js/engine.js    all calculations (pure functions, tested)
assets/js/content.js   all reading text: edit this to change interpretations
assets/js/app.js       rendering and interaction
assets/fonts/          Marcellus and Hanken Grotesk (SIL Open Font License)
tests/engine.test.mjs  run with: node tests/engine.test.mjs
```

## Deploy on GitHub Pages

1. Create a repository and push these files to the `main` branch.
2. Settings → Pages → Source: *Deploy from a branch*, branch `main`, folder `/ (root)`.
3. The site appears at `https://<username>.github.io/<repo>/`.

### Custom domain

1. Add a file named `CNAME` at the repo root containing only your domain, e.g. `navank.in`.
2. At your DNS provider:
   - subdomain: a `CNAME` record pointing to `<username>.github.io`
   - apex domain: `A` records to `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
3. In Settings → Pages, enter the domain and tick *Enforce HTTPS* once the certificate is issued.

## Renaming

The brand name appears in `index.html` (title, masthead, footer) and `BRAND` in `content.js`.

## Conventions used

See the "How it's calculated" section of the site. In short: Conductor is the sum of all date digits; Kua uses the solar year starting 4 February; the Driver joins the grid only when the day has two non-zero digits; names use Chaldean values with Cheiro's compound numbers; number friendships follow the natural friendships of the Vedic grahas.
