// Builds the static Learn pages (English and Hindi), the copyright page, sitemap.xml and robots.txt
// from the same content the app uses.
// Run from the repo root:  node scripts/build-pages.mjs
// After moving to a custom domain, change SITE below and run it again.

import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import * as EN from '../assets/js/content.js';
import * as HI from '../assets/js/content.hi.js';
import { CHALDEAN, PLANES, LO_SHU_LAYOUT, PLANET } from '../assets/js/engine.js';

const SITE = 'https://abhi1628.github.io/navank';
const YEAR = 2026;
const OWNER = 'Abhishek Singh';

const L = {
  en: {
    app: 'Open the calculator', learn: 'Learn', other: 'हिन्दी', otherLabel: 'हिन्दी में पढ़ें',
    once: 'Once', twice: 'Twice', thrice: 'Three times', four: 'Four or more times',
    repeats: 'How often it appears', missing: 'When {n} is missing', remedies: 'Traditional remedies',
    asDriver: 'As a Driver number (Mulank)', asConductor: 'As a Conductor number (Bhagyank)', asName: 'As a Name number', asYear: 'As a personal year',
    attrs: 'At a glance', planet: 'Planet', element: 'Element', direction: 'Direction', area: 'Life area', colours: 'Colours', trigram: 'Trigram', season: 'Season', polarity: 'Polarity',
    full: 'When the line is complete', partial: 'When it is partial', empty: 'When it is empty', lineNumbers: 'Numbers on this line',
    basics: 'The basics', numbers: 'The nine numbers', lines: 'The eight lines', number: 'Number {n}',
    strength: 'At best', challenge: 'Watch for', mission: 'Direction', path: 'Suited to', lesson: 'The lesson',
    kuaTable: 'Directions for each Kua', group: 'Group', good: 'Favourable (best first)', bad: 'Unfavourable (mildest first)',
    chart: 'Chaldean letter values', compounds: 'Compound numbers 10 to 52', standard: 'The standard Lo Shu square',
    footer: 'Readings are generated entirely on your device.', copyright: 'Copyright and terms', home: 'Home',
  },
  hi: {
    app: 'कैलकुलेटर खोलें', learn: 'सीखें', other: 'English', otherLabel: 'Read in English',
    once: 'एक बार', twice: 'दो बार', thrice: 'तीन बार', four: 'चार या अधिक बार',
    repeats: 'कितनी बार आता है', missing: 'जब {n} अनुपस्थित हो', remedies: 'पारंपरिक उपाय',
    asDriver: 'मूलांक के रूप में', asConductor: 'भाग्यांक के रूप में', asName: 'नामांक के रूप में', asYear: 'व्यक्तिगत वर्ष के रूप में',
    attrs: 'संक्षेप में', planet: 'ग्रह', element: 'तत्व', direction: 'दिशा', area: 'जीवन क्षेत्र', colours: 'रंग', trigram: 'त्रिग्राम', season: 'ऋतु', polarity: 'ध्रुवता',
    full: 'जब रेखा पूर्ण हो', partial: 'जब आंशिक हो', empty: 'जब रिक्त हो', lineNumbers: 'इस रेखा के अंक',
    basics: 'मूल बातें', numbers: 'नौ अंक', lines: 'आठ रेखाएँ', number: 'अंक {n}',
    strength: 'श्रेष्ठ रूप', challenge: 'ध्यान दें', mission: 'दिशा', path: 'उपयुक्त क्षेत्र', lesson: 'सीख',
    kuaTable: 'हर कुआ की दिशाएँ', group: 'समूह', good: 'अनुकूल (श्रेष्ठ पहले)', bad: 'प्रतिकूल (हल्की पहले)',
    chart: 'कैल्डियन अक्षर मान', compounds: 'संयुक्त अंक 10 से 52', standard: 'मानक लो शू वर्ग',
    footer: 'रीडिंग पूरी तरह आपके डिवाइस पर बनती है।', copyright: 'कॉपीराइट और शर्तें', home: 'मुख्य पृष्ठ',
  },
};

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fill = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '');
const pages = []; // for the sitemap

function write(path, html) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, html);
}

function shell({ lang, path, title, desc, body, alt }) {
  const depth = path.split('/').length - 1;
  const root = '../'.repeat(depth);
  const t = L[lang];
  const url = `${SITE}/${path.replace(/index\.html$/, '')}`;
  pages.push(url);
  const altPath = alt ? `${root}${alt}` : null;
  return `<!doctype html>
<html lang="${lang}" data-theme="light">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)} | Navank</title>
  <meta name="description" content="${esc(desc)}">
  <link rel="canonical" href="${url}">
  ${alt ? `<link rel="alternate" hreflang="${lang === 'en' ? 'hi' : 'en'}" href="${SITE}/${alt.replace(/index\.html$/, '')}">
  <link rel="alternate" hreflang="${lang}" href="${url}">` : ''}
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(desc)}">
  <meta property="og:image" content="${SITE}/assets/og.png">
  <meta name="theme-color" content="#075e4b">
  <link rel="icon" href="${root}assets/favicon.svg" type="image/svg+xml">
  <link rel="manifest" href="${root}manifest.webmanifest">
  <link rel="stylesheet" href="${root}assets/css/style.css">
  <script>try{const t=localStorage.getItem('navank-theme')||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');document.documentElement.dataset.theme=t}catch(e){}</script>
</head>
<body class="page">
  <header class="masthead"><div class="masthead-inner">
    <a class="brand" href="${root}${lang === 'hi' ? '?lang=hi' : ''}"><svg class="seal" viewBox="0 0 32 32" aria-hidden="true"><rect x="1.5" y="1.5" width="29" height="29" rx="7" fill="currentColor"/><g fill="#075e4b"><circle cx="9" cy="9" r="2.2"/><circle cx="16" cy="9" r="2.2"/><circle cx="23" cy="9" r="2.2"/><circle cx="9" cy="16" r="2.2"/><circle cx="16" cy="16" r="3.2"/><circle cx="23" cy="16" r="2.2"/><circle cx="9" cy="23" r="2.2"/><circle cx="16" cy="23" r="2.2"/><circle cx="23" cy="23" r="2.2"/></g></svg><span>Navank</span></a>
    <nav class="masthead-nav" aria-label="Site">
      <a href="${root}${lang === 'hi' ? 'hi/' : ''}learn/">${t.learn}</a>
      ${altPath ? `<a class="lang-toggle" href="${altPath}" lang="${lang === 'en' ? 'hi' : 'en'}" aria-label="${t.otherLabel}">${t.other}</a>` : ''}
      <a class="chip chip--accent" href="${root}${lang === 'hi' ? '?lang=hi' : ''}">${t.app}</a>
    </nav>
  </div></header>
  <main id="main" class="article">${body}</main>
  <footer class="footer"><div class="footer-inner">
    <p><strong>Navank</strong>. ${t.footer}</p>
    <p class="footer-links"><a href="${root}${lang === 'hi' ? 'hi/' : ''}learn/">${t.learn}</a><a href="${root}copyright.html">${t.copyright}</a></p>
    <p class="copy">© ${YEAR} ${OWNER}</p>
  </div></footer>
</body>
</html>
`;
}

function staticGrid(highlight = [], dim = []) {
  return `<div class="grid grid--static" aria-hidden="true">${LO_SHU_LAYOUT.flat().map((n) => `<div class="cell${highlight.includes(n) ? ' is-hl' : ''}${dim.includes(n) ? ' is-dim' : ''}"><span class="cell-digits"><span class="d">${n}</span></span></div>`).join('')}</div>`;
}

const cta = (lang, root) => `<p class="cta"><a class="primary primary--hero" href="${root}${lang === 'hi' ? '?lang=hi' : ''}">${EN.LEARN && (lang === 'hi' ? HI.LEARN.cta : EN.LEARN.cta)}</a></p>`;

function build(lang) {
  const C = lang === 'hi' ? HI : EN;
  const t = L[lang];
  const base = lang === 'hi' ? 'hi/learn/' : 'learn/';
  const other = lang === 'hi' ? 'learn/' : 'hi/learn/';
  const root = (p) => '../'.repeat(p.split('/').length - 1);
  const page = (file, title, desc, inner) => {
    const path = base + file;
    write(path, shell({ lang, path, title, desc, alt: other + file, body: `<div class="article-inner">
      <nav class="crumbs"><a href="${root(path)}${lang === 'hi' ? '?lang=hi' : ''}">${t.home}</a> › <a href="./">${t.learn}</a></nav>
      <h1>${esc(title)}</h1>${inner}${cta(lang, root(path))}</div>` }));
  };
  const P = (arr) => arr.map((x) => `<p>${x}</p>`).join('');
  const pname = (n) => C.PLANET_NAMES[PLANET[n]];

  // hub
  const basics = [['lo-shu-grid.html', C.LEARN.grid.title], ['driver-number.html', C.LEARN.driver.title], ['conductor-number.html', C.LEARN.conductor.title],
    ['kua-number.html', C.LEARN.kua.title], ['name-number.html', C.LEARN.name.title], ['personal-year.html', C.LEARN.year.title]];
  const hubPath = base + 'index.html';
  write(hubPath, shell({ lang, path: hubPath, title: C.LEARN.hubTitle, desc: C.LEARN.hubIntro, alt: other + 'index.html', body: `<div class="article-inner">
    <h1>${C.LEARN.hubTitle}</h1><p class="lede-dark">${C.LEARN.hubIntro}</p>
    <h2>${t.basics}</h2><ul class="hub">${basics.map(([f, ti]) => `<li><a href="${f}">${ti}</a></li>`).join('')}</ul>
    <h2>${t.numbers}</h2><ul class="hub hub--nums">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<li><a href="number-${n}.html"><b>${n}</b><span>${C.NUMBERS[n].title}</span></a></li>`).join('')}</ul>
    <h2>${t.lines}</h2><ul class="hub">${PLANES.map((p) => `<li><a href="plane-${p.id}.html">${C.PLANES[p.id].name} <span class="nums">${p.cells.join('-')}</span></a></li>`).join('')}</ul>
    ${cta(lang, root(hubPath))}</div>` }));

  // grid
  page('lo-shu-grid.html', C.LEARN.grid.title, C.LEARN.grid.desc,
    `<figure class="article-grid">${staticGrid()}<figcaption>${t.standard}: 4 9 2 / 3 5 7 / 8 1 6</figcaption></figure>${P(C.LEARN.grid.body)}
     <h2>${t.lines}</h2><ul class="hub">${PLANES.map((p) => `<li><a href="plane-${p.id}.html">${C.PLANES[p.id].name} <span class="nums">${p.cells.join('-')}</span></a></li>`).join('')}</ul>
     <h2>${t.numbers}</h2><ul class="hub hub--nums">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<li><a href="number-${n}.html"><b>${n}</b><span>${C.NUMBERS[n].title}</span></a></li>`).join('')}</ul>`);

  // numbers
  for (let n = 1; n <= 9; n++) {
    const N = C.NUMBERS[n];
    const title = `${fill(C.LEARN.numbers.title, { n })}: ${N.title}`;
    const desc = fill(C.LEARN.numbers.desc, { n, keywords: N.keywords });
    page(`number-${n}.html`, title, desc, `
      <div class="article-split"><div>${P([N.essence])}
        <h2>${t.attrs}</h2><dl class="attrs attrs--wide">
          ${[[t.planet, N.planet], [t.element, N.element], [t.direction, N.direction], [t.area, N.bagua], [t.colours, N.colours], [t.trigram, N.trigram], [t.season, N.season], [t.polarity, N.polarity]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}
        </dl></div><figure class="article-grid article-grid--small">${staticGrid([n])}</figure></div>
      <h2>${t.repeats}</h2><dl class="counts">${[[t.once, N.counts[1]], [t.twice, N.counts[2]], [t.thrice, N.counts[3]], [t.four, N.counts[4]]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
      <h2>${fill(t.missing, { n })}</h2><p>${N.missing}</p>
      <h3>${t.remedies}</h3><ul>${N.remedies.map((x) => `<li>${x}</li>`).join('')}</ul>
      <h2>${t.asDriver}</h2><p><b>${C.DRIVER[n].title}.</b> <b>${t.strength}:</b> ${C.DRIVER[n].strength} <b>${t.challenge}:</b> ${C.DRIVER[n].challenge}</p>
      <h2>${t.asConductor}</h2><p><b>${t.mission}:</b> ${C.CONDUCTOR[n].mission} <b>${t.path}:</b> ${C.CONDUCTOR[n].path} <b>${t.lesson}:</b> ${C.CONDUCTOR[n].lesson}</p>
      <h2>${t.asName}</h2><p>${C.NAME_NUMBER[n]}</p>
      <h2>${t.asYear}</h2><p>${C.PERSONAL_YEAR[n]}</p>
      <nav class="pager">${n > 1 ? `<a href="number-${n - 1}.html">‹ ${fill(t.number, { n: n - 1 })}</a>` : '<span></span>'}${n < 9 ? `<a href="number-${n + 1}.html">${fill(t.number, { n: n + 1 })} ›</a>` : ''}</nav>`);
  }

  // planes
  for (const p of PLANES) {
    const Pl = C.PLANES[p.id];
    const cells = p.cells.join('-');
    page(`plane-${p.id}.html`, fill(C.LEARN.planes.title, { name: Pl.name, cells }), fill(C.LEARN.planes.desc, { name: Pl.name, cells }), `
      <div class="article-split"><div><p class="lede-dark">${Pl.about}</p>
        <h2>${t.full}</h2><p>${Pl.full}</p><h2>${t.partial}</h2><p>${Pl.partial}</p><h2>${t.empty}</h2><p>${Pl.empty}</p></div>
        <figure class="article-grid article-grid--small">${staticGrid(p.cells)}</figure></div>
      <h2>${t.lineNumbers}</h2><ul class="hub hub--nums">${p.cells.map((n) => `<li><a href="number-${n}.html"><b>${n}</b><span>${C.NUMBERS[n].title}</span></a></li>`).join('')}</ul>`);
  }

  // core number pages
  page('driver-number.html', C.LEARN.driver.title, C.LEARN.driver.desc, `${P(C.LEARN.driver.body)}
    <dl class="counts">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<div><dt><a href="number-${n}.html">${n}</a> ${C.DRIVER[n].title} (${pname(n)})</dt><dd><b>${t.strength}:</b> ${C.DRIVER[n].strength}<br><b>${t.challenge}:</b> ${C.DRIVER[n].challenge}</dd></div>`).join('')}</dl>`);
  page('conductor-number.html', C.LEARN.conductor.title, C.LEARN.conductor.desc, `${P(C.LEARN.conductor.body)}
    <dl class="counts">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<div><dt><a href="number-${n}.html">${n}</a> (${pname(n)})</dt><dd><b>${t.mission}:</b> ${C.CONDUCTOR[n].mission}<br><b>${t.path}:</b> ${C.CONDUCTOR[n].path}<br><b>${t.lesson}:</b> ${C.CONDUCTOR[n].lesson}</dd></div>`).join('')}</dl>`);
  page('kua-number.html', C.LEARN.kua.title, C.LEARN.kua.desc, `${P(C.LEARN.kua.body)}
    <h2>${t.kuaTable}</h2><div class="table-wrap"><table class="data"><thead><tr><th>Kua</th><th>${t.group}</th><th>${t.good}</th><th>${t.bad}</th></tr></thead><tbody>
    ${[1, 2, 3, 4, 6, 7, 8, 9].map((k) => `<tr><td><b>${k}</b></td><td>${C.KUA_GROUP(k)}</td><td>${C.KUA_DIRECTIONS[k].good.map((d) => C.DIRECTION_NAMES[d]).join(', ')}</td><td>${C.KUA_DIRECTIONS[k].bad.map((d) => C.DIRECTION_NAMES[d]).join(', ')}</td></tr>`).join('')}
    </tbody></table></div>`);
  const byVal = {};
  Object.entries(CHALDEAN).forEach(([ch, v]) => (byVal[v] = (byVal[v] || []).concat(ch)));
  page('name-number.html', C.LEARN.name.title, C.LEARN.name.desc, `${P(C.LEARN.name.body)}
    <h2>${t.chart}</h2><div class="table-wrap"><table class="data data--chart"><thead><tr>${[1, 2, 3, 4, 5, 6, 7, 8].map((v) => `<th>${v}</th>`).join('')}</tr></thead>
    <tbody><tr>${[1, 2, 3, 4, 5, 6, 7, 8].map((v) => `<td>${byVal[v].join(' ')}</td>`).join('')}</tr></tbody></table></div>
    <h2>${t.compounds}</h2><dl class="counts counts--compact">${Object.entries(C.COMPOUND).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`);
  page('personal-year.html', C.LEARN.year.title, C.LEARN.year.desc, `${P(C.LEARN.year.body)}
    <dl class="counts">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<div><dt>${n}</dt><dd>${C.PERSONAL_YEAR[n]}</dd></div>`).join('')}</dl>`);
}

build('en');
build('hi');

// ---------------------------------------------------------------- copyright page
const copyright = shell({
  lang: 'en', path: 'copyright.html', title: 'Copyright, terms of use and privacy',
  desc: 'Copyright notice, terms of use, privacy statement and disclaimer for Navank, the Lo Shu grid calculator.',
  body: `<div class="article-inner legal">
  <nav class="crumbs"><a href="./">Home</a></nav>
  <h1>Copyright, terms of use and privacy</h1>
  <p class="lede-dark">Last updated 2 December ${YEAR}.</p>

  <h2>Copyright</h2>
  <p>© ${YEAR} ${OWNER}. All rights reserved.</p>
  <p>Navank, including its design, source code, reading texts in English and Hindi, calculation methods as implemented here, Learn articles, graphics and the Navank name and logo, is the work of ${OWNER} and is protected by copyright under the Copyright Act, 1957 (India) and international copyright treaties.</p>
  <p>The source code is published on GitHub so that the calculations can be inspected. Being able to see the code does not grant a licence to copy, modify or redistribute it.</p>

  <h2>What you may do</h2>
  <ul>
    <li>Use Navank free of charge for your own readings and for readings of family, friends and clients.</li>
    <li>Share links to Navank and to individual readings.</li>
    <li>Share the images and PDF reports that Navank generates for you, including in your own consultations.</li>
    <li>Quote short passages (up to a few sentences) with a credit and a link to Navank.</li>
  </ul>

  <h2>What you may not do without written permission</h2>
  <ul>
    <li>Copy, republish or translate the reading texts or Learn articles, in whole or in substantial part, on another website, app, book, course or social media account.</li>
    <li>Copy, modify or redistribute the source code, or use it to build another product or service.</li>
    <li>Present Navank, or a copy of it, as your own work, or use the Navank name or logo for another product.</li>
    <li>Scrape or bulk-download the site's content.</li>
  </ul>
  <p>For permission, licensing or collaboration, contact ${OWNER} through <a href="https://github.com/abhi1628">GitHub</a>.</p>

  <h2>Third-party material</h2>
  <ul>
    <li>Fonts: Marcellus (Astigmatic), Hanken Grotesk (Alfredo Marco Pradil), Tiro Devanagari Hindi (Tiro Typeworks) and Hind (Indian Type Foundry), each under the SIL Open Font License 1.1.</li>
    <li>The Lo Shu square, the Chaldean letter values and the traditional meanings of numbers belong to long-standing traditions and are not claimed by Navank. The wording used to explain them here is original.</li>
  </ul>

  <h2>Privacy</h2>
  <p>Navank does not collect personal data. Names and dates of birth are processed only inside your browser and are never sent to a server. There are no accounts, no analytics, no advertising and no cookies.</p>
  <p>If you use "Save", practitioner branding, the theme or the language switch, those settings are kept in your browser's local storage on your device only. You can remove them at any time by clearing this site's data in your browser.</p>
  <p>A shared reading link contains the details of that reading in the part of the address after the # sign. Browsers do not send that part to the web server, but anyone you give the link to can see the details, so share links only with people you trust.</p>
  <p>The site is hosted on GitHub Pages, which may keep standard technical logs (such as IP addresses) as described in GitHub's own privacy statement.</p>

  <h2>Disclaimer</h2>
  <p>Numerology is a traditional interpretive system, not a science. Readings are offered for reflection and personal interest. They are not predictions and are not a substitute for medical, psychological, financial, legal or other professional advice. Decisions you make using Navank are your own responsibility.</p>
  <p>Navank is provided "as is", without warranties of any kind. To the extent permitted by law, ${OWNER} is not liable for any loss arising from its use.</p>

  <h2>हिन्दी में सारांश</h2>
  <p>© ${YEAR} ${OWNER}। सर्वाधिकार सुरक्षित। आप नवांक का निःशुल्क उपयोग अपने, परिवार, मित्रों और ग्राहकों के लिए कर सकते हैं, और लिंक, छवियाँ व PDF रिपोर्ट साझा कर सकते हैं। लिखित अनुमति के बिना रीडिंग पाठ, लेख या सोर्स कोड की नकल, पुनर्प्रकाशन या अनुवाद नहीं किया जा सकता। नवांक कोई व्यक्तिगत जानकारी एकत्र नहीं करता; सारी गणना आपके ब्राउज़र में होती है। अंकशास्त्र एक पारंपरिक व्याख्यात्मक पद्धति है, विज्ञान नहीं, और यह पेशेवर सलाह का विकल्प नहीं है।</p>
</div>` });
write('copyright.html', copyright);

// ---------------------------------------------------------------- sitemap + robots
pages.unshift(`${SITE}/`);
const today = new Date().toISOString().slice(0, 10);
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...new Set(pages)].map((u) => `  <url><loc>${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`);
write('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`built ${pages.length} pages`);
