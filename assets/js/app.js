import * as E from './engine.js';
import * as C from './content.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const SRC_LABEL = { date: 'date of birth', driver: 'Driver', conductor: 'Conductor', kua: 'Kua' };
const SRC_MARK = { driver: 'D', conductor: 'C', kua: 'K' };
const PLANE_OF = (n) => E.PLANES.filter((p) => p.cells.includes(n) && p.kind !== 'diagonal').map((p) => C.PLANES[p.id].name);

let state = null; // { input, result }

// ---------------------------------------------------------------- theme
const themeBtn = $('.theme-toggle');
function syncThemeButton() {
  const dark = document.documentElement.dataset.theme === 'dark';
  themeBtn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
}
themeBtn.addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem('navank-theme', next); } catch (e) {}
  syncThemeButton();
});
syncThemeButton();

// ---------------------------------------------------------------- grid rendering
function gridHTML(counts, sources, { live = false, interactive = false } = {}) {
  return E.LO_SHU_LAYOUT.flat().map((n) => {
    const c = counts ? counts[n] : 0;
    const srcs = sources ? sources[n] : [];
    const digits = srcs.map((s) => `<span class="d${s === 'date' ? '' : ' d--added'}"${s === 'date' ? '' : ` title="From the ${SRC_LABEL[s]}"`}>${n}${s === 'date' ? '' : `<sub>${SRC_MARK[s]}</sub>`}</span>`).join('');
    const label = c ? `${n}, present ${c} time${c > 1 ? 's' : ''}` : `${n}, missing`;
    const tag = interactive ? 'button type="button"' : 'div';
    const end = interactive ? 'button' : 'div';
    return `<${tag} class="cell${c ? '' : ' cell--empty'}${c > 3 ? ' cell--dense' : ''}" data-n="${n}" aria-label="${label}">
      <span class="cell-ghost" aria-hidden="true">${n}</span>
      <span class="cell-digits">${live && !c ? '' : digits}</span>
    </${end}>`;
  }).join('') + `<svg class="grid-lines" viewBox="0 0 300 300" aria-hidden="true">${planeLinesSVG()}</svg>`;
}

const CELL_POS = {};
E.LO_SHU_LAYOUT.forEach((row, r) => row.forEach((n, c) => (CELL_POS[n] = [c * 100 + 50, r * 100 + 50])));
function planeLinesSVG() {
  return E.PLANES.map((p) => {
    const [a, , b] = p.cells.map((n) => CELL_POS[n]);
    const ext = (p1, p2, k) => [p1[0] + (p1[0] - p2[0]) * k, p1[1] + (p1[1] - p2[1]) * k];
    const s = ext(a, b, 0.32);
    const e = ext(b, a, 0.32);
    return `<line data-plane="${p.id}" x1="${s[0]}" y1="${s[1]}" x2="${e[0]}" y2="${e[1]}"/>`;
  }).join('');
}

// ---------------------------------------------------------------- live preview on the landing page
const liveGrid = $('#live-grid');
liveGrid.innerHTML = gridHTML(null, null, { live: true });
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

function updateLive() {
  const d = $('#f-d').value, m = $('#f-m').value, y = $('#f-y').value;
  const digits = `${d}${m}${y}`.replace(/\D/g, '').split('').map(Number).filter(Boolean);
  const counts = Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => [n, 0]));
  digits.forEach((n) => counts[n]++);
  $$('.cell', liveGrid).forEach((cell) => {
    const n = Number(cell.dataset.n);
    const box = $('.cell-digits', cell);
    const have = box.children.length;
    if (have < counts[n]) {
      for (let i = have; i < counts[n]; i++) {
        const s = document.createElement('span');
        s.className = 'd' + (reduceMotion ? '' : ' d--drop');
        s.textContent = n;
        box.appendChild(s);
      }
    } else {
      while (box.children.length > counts[n]) box.lastChild.remove();
    }
    cell.classList.toggle('cell--empty', counts[n] === 0);
    cell.classList.toggle('cell--dense', counts[n] > 3);
  });
  const filled = digits.length > 0;
  liveGrid.classList.toggle('grid--started', filled);
  const missing = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((n) => !counts[n]);
  $('#live-caption').textContent = !filled
    ? 'The Lo Shu square. Every row, column and diagonal adds up to 15. Type a date and its digits will settle into their places.'
    : y.length === 4
      ? `Date digits only so far. Missing: ${missing.join(', ') || 'none'}. The full reading adds the core numbers.`
      : 'Placing digits…';
}

// ---------------------------------------------------------------- form
const form = $('#reading-form');
const dIn = $('#f-d'), mIn = $('#f-m'), yIn = $('#f-y');
[dIn, mIn, yIn].forEach((inp, i, all) => {
  inp.addEventListener('input', () => {
    inp.value = inp.value.replace(/\D/g, '');
    if (inp.value.length === inp.maxLength && all[i + 1]) all[i + 1].focus();
    $('#dob-error').hidden = true;
    updateLive();
  });
  inp.addEventListener('keydown', (e) => {
    if (e.key === 'Backspace' && !inp.value && all[i - 1]) all[i - 1].focus();
    if (e.key === '/' || e.key === '.' || e.key === '-') {
      e.preventDefault();
      all[i + 1]?.focus();
    }
  });
});

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const d = Number(dIn.value), m = Number(mIn.value), y = Number(yIn.value);
  const err = $('#dob-error');
  if (!dIn.value || !mIn.value || yIn.value.length !== 4) {
    err.textContent = 'Enter the full date as day, month and a four-digit year.';
    err.hidden = false;
    (!dIn.value ? dIn : !mIn.value ? mIn : yIn).focus();
    return;
  }
  if (!E.isValidDate(d, m, y)) {
    err.textContent = `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${y} is not a real date. Check the day and month.`;
    err.hidden = false;
    dIn.focus();
    return;
  }
  const gender = form.gender.value;
  run({ name: $('#f-name').value.trim(), d, m, y, gender, method: 'vedic' }, true);
});

function run(input, pushUrl) {
  const result = E.compute({ ...input, year: new Date().getFullYear() });
  state = { input, result };
  renderReport();
  if (pushUrl) history.replaceState(null, '', `#r=${encodeState(input)}`);
  document.body.classList.add('has-report');
  $('#report').hidden = false;
  window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  $('#report h2')?.focus({ preventScroll: true });
}

function encodeState(i) {
  const s = JSON.stringify([i.name, i.d, i.m, i.y, i.gender, i.method]);
  return btoa(unescape(encodeURIComponent(s))).replace(/=+$/, '');
}
function decodeState(h) {
  try {
    const [name, d, m, y, gender, method] = JSON.parse(decodeURIComponent(escape(atob(h))));
    if (!E.isValidDate(d, m, y)) return null;
    return { name: String(name || ''), d, m, y, gender: ['male', 'female'].includes(gender) ? gender : '', method: method === 'classical' ? 'classical' : 'vedic' };
  } catch (e) { return null; }
}

// ---------------------------------------------------------------- report
function chainText(chain, digits) {
  const parts = [];
  if (digits) parts.push(`${digits.join(' + ')} = ${chain[0]}`);
  else if (chain.length > 1) parts.push(String(chain[0]));
  for (let i = 1; i < chain.length; i++) parts.push(`${String(chain[i - 1]).split('').join(' + ')} = ${chain[i]}`);
  return parts.join('<span class="arrow" aria-hidden="true"> › </span>') || String(chain[0]);
}

function dateStr(i) {
  return `${i.d} ${MONTHS[i.m - 1]} ${i.y}`;
}

function relationLine(a, b, label) {
  const r = E.relation(a, b);
  const t = C.RELATION[r.verdict];
  return `<div class="rel rel--${r.verdict}"><span class="rel-pair"><b>${a}</b><span>and</span><b>${b}</b></span><div><p class="rel-head">${esc(label)}: <strong>${t.label}</strong></p><p>${t.text} ${E.PLANET[a]} and ${E.PLANET[b]}.</p></div></div>`;
}

function renderReport() {
  const { input: i, result: r } = state;
  const counts = r.grid.counts;
  const present = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((n) => counts[n]);
  const missing = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((n) => !counts[n]);
  const who = i.name ? esc(i.name) : 'Your reading';
  const k = r.core.kua;

  const sections = [
    ['core', 'Core numbers'],
    ['lines', 'Lines'],
    ['present', 'Your numbers'],
    ['missing', 'Missing'],
    ['elements', 'Elements'],
    ['kua', 'Directions'],
    ['name', 'Name'],
    ['affinity', 'Affinities'],
    ['years', 'Years ahead'],
    ['tools', 'Tools'],
  ];

  $('#report').innerHTML = `
  <div class="report-head">
    <div>
      <h2 tabindex="-1">${who}</h2>
      <p class="report-meta">Born ${dateStr(i)}${k ? `, Kua as ${k.gender}` : ''}</p>
    </div>
    <div class="report-actions">
      <button type="button" class="ghost" data-act="edit">Edit details</button>
      <button type="button" class="ghost" data-act="share">Copy link</button>
      <button type="button" class="ghost" data-act="print">Save as PDF</button>
    </div>
  </div>

  <nav class="toc" aria-label="Sections of the reading">
    ${sections.map(([id, t]) => `<a href="#s-${id}">${t}</a>`).join('')}
  </nav>

  <div class="report-body">
    <aside class="pinned" aria-label="Your grid">
      <div class="grid grid--report" id="report-grid">${gridHTML(counts, r.grid.sources, { interactive: true })}</div>
      <div class="method-switch" role="radiogroup" aria-label="Grid method">
        <button type="button" role="radio" aria-checked="${i.method === 'vedic'}" data-method="vedic">Indian method</button>
        <button type="button" role="radio" aria-checked="${i.method === 'classical'}" data-method="classical">Date only</button>
      </div>
      <p class="legend">${i.method === 'vedic'
        ? `Dark digits come from the date. Gold digits were added: <span class="d--added">D</span> Driver${r.grid.added.driver ? '' : ' (not added for this date)'}, <span class="d--added">C</span> Conductor, <span class="d--added">K</span> Kua${k ? '' : ' (skipped)'}.`
        : 'Only the digits of the date of birth are shown.'}</p>
      <dl class="pinned-core">
        <div><dt>Driver</dt><dd>${r.core.driver.value}</dd></div>
        <div><dt>Conductor</dt><dd>${r.core.conductor.value}</dd></div>
        <div><dt>Kua</dt><dd>${k ? k.value : '–'}</dd></div>
        <div><dt>Name</dt><dd>${r.name ? r.name.value : '–'}</dd></div>
      </dl>
    </aside>

    <div class="reading">
      ${coreSection(r, i)}
      ${linesSection(r)}
      ${presentSection(r, present)}
      ${missingSection(r, missing, i)}
      ${elementsSection(r)}
      ${kuaSection(r)}
      ${nameSection(r, i)}
      ${affinitySection(r)}
      ${yearsSection(r)}
      ${toolsSection()}
    </div>
  </div>`;

  wireReport();
}

function coreSection(r, i) {
  const { driver: dr, conductor: co, kua: k } = r.core;
  const D = C.DRIVER[dr.value], CO = C.CONDUCTOR[co.value];
  const flags = [];
  r.flags.master.forEach((f) => flags.push(`<li><strong>Master ${f.n}</strong> in the ${f.where}. ${C.MASTER_TEXT[f.n]}</li>`));
  r.flags.karmic.forEach((f) => flags.push(`<li><strong>Karmic debt ${f.n}</strong> in the ${f.where}, reducing to ${C.KARMIC_TEXT[f.n].reduces}. ${C.KARMIC_TEXT[f.n].debt}</li>`));
  return `
  <section class="block" id="s-core" aria-labelledby="h-core">
    <h3 id="h-core">Core numbers</h3>
    <div class="core-grid">
      <article class="core">
        <p class="core-num">${dr.value}</p>
        <div>
          <h4>Driver <span class="alt">Mulank</span></h4>
          <p class="work">${chainText(dr.chain)}</p>
          <p class="core-sub">${D.title}, ruled by ${E.PLANET[dr.value]}</p>
          <p>Your day-to-day nature: how you instinctively behave and come across.</p>
          <p><b>At best:</b> ${D.strength}</p>
          <p><b>Watch for:</b> ${D.challenge}</p>
        </div>
      </article>
      <article class="core">
        <p class="core-num">${co.value}</p>
        <div>
          <h4>Conductor <span class="alt">Bhagyank</span></h4>
          <p class="work">${chainText(co.chain, co.digits)}</p>
          <p class="core-sub">Life path, ruled by ${E.PLANET[co.value]}</p>
          <p><b>Direction:</b> ${CO.mission}</p>
          <p><b>Suited to:</b> ${CO.path}</p>
          <p><b>The lesson:</b> ${CO.lesson}</p>
        </div>
      </article>
      <article class="core">
        <p class="core-num">${k ? k.value : '–'}</p>
        <div>
          <h4>Kua</h4>
          ${k ? `<p class="work">${k.adjusted ? `Born before Li Chun, so solar year ${k.solarYear}. ` : ''}${String(k.solarYear).split('').join(' + ')} = ${E.digitSum(k.solarYear)}${E.digitSum(k.solarYear) > 9 ? ` › ${k.yearReduced}` : ''}; ${k.gender === 'male' ? `11 − ${k.yearReduced}` : `4 + ${k.yearReduced}`} = ${k.raw}${k.raw > 9 ? ` › ${E.reduce(k.raw)}` : ''}${k.fromFive ? ` › 5 becomes ${k.value}` : ''}</p>
          <p class="core-sub">${C.KUA_GROUP(k.value)}, element ${E.ELEMENT[k.value]}</p>
          <p>Your personal Feng Shui number. It sets your favourable directions and joins the grid in the Indian method.</p>
          ${k.nearCusp ? '<p class="note">Born within a day of Li Chun. The solar year can begin on 3, 4 or 5 February depending on the year and time zone, so check the exact date if your Kua matters to you.</p>' : ''}`
        : '<p>Skipped. Choose male or female under Edit details to include it.</p>'}
        </div>
      </article>
      <article class="core">
        <p class="core-num">${r.name ? r.name.value : '–'}</p>
        <div>
          <h4>Name number</h4>
          ${r.name ? `<p class="work">${chainText(r.name.chain)}</p>
          <p class="core-sub">How you come across, ruled by ${E.PLANET[r.name.value]}</p>
          <p>${C.NAME_NUMBER[r.name.value]}</p>
          <p><a href="#s-name">Letter-by-letter working</a></p>` : '<p>Add a name under Edit details to include it.</p>'}
        </div>
      </article>
    </div>
    ${flags.length ? `<div class="flags"><h4>Special numbers in your chains</h4><ul>${flags.join('')}</ul><p class="note">Master and karmic numbers come from Western and Chaldean practice. Lo Shu itself reads only the single digits, so treat these as extra colour rather than part of the grid.</p></div>` : ''}
  </section>`;
}

function miniGrid(cells, counts) {
  return `<svg class="mini" viewBox="0 0 30 30" aria-hidden="true">${E.LO_SHU_LAYOUT.flat().map((n, idx) => {
    const x = (idx % 3) * 10, y = Math.floor(idx / 3) * 10;
    const on = cells.includes(n);
    const has = counts[n] > 0;
    return `<rect x="${x + 1}" y="${y + 1}" width="8" height="8" rx="1" class="${on ? (has ? 'm-on' : 'm-gap') : 'm-off'}"/>`;
  }).join('')}</svg>`;
}

function linesSection(r) {
  const order = { full: 0, partial: 1, empty: 2 };
  const counts = r.grid.counts;
  const rows = [...r.planes].sort((a, b) => order[a.status] - order[b.status]).map((p) => {
    const P = C.PLANES[p.id];
    const status = { full: 'Complete', partial: 'Partial', empty: 'Empty' }[p.status];
    const extra = p.status === 'partial' ? ` Missing ${p.missing.map((n) => `${n} (${C.NUMBERS[n].title.toLowerCase()})`).join(' and ')}.` : '';
    return `<li class="line line--${p.status}" data-plane="${p.id}" tabindex="0">
      ${miniGrid(p.cells, counts)}
      <div>
        <p class="line-head"><strong>${P.name}</strong> <span class="nums">${p.cells.join('-')}</span> <span class="status">${status}</span></p>
        <p class="line-about">${P.about}</p>
        <p>${P[p.status]}${extra}</p>
      </div>
    </li>`;
  }).join('');
  const active = r.combos.filter((c) => c.active);
  return `
  <section class="block" id="s-lines" aria-labelledby="h-lines">
    <h3 id="h-lines">Lines</h3>
    <p class="block-intro">Three rows, three columns and two diagonals. A complete line is a strength; an empty one is a pattern to work with. Hover or focus a line to see it on your grid.</p>
    <ul class="lines">${rows}</ul>
    <h4 class="sub">Functional combinations</h4>
    ${active.length ? `<ul class="combos">${active.map((c) => `<li><p><strong>${C.COMBOS[c.id].name}</strong> <span class="nums">${c.cells.join('-')}</span></p><p>${C.COMBOS[c.id].text}</p></li>`).join('')}</ul>`
      : '<p class="empty-note">None of the six functional combinations (1-6-8, 7-9, 3-6, 1-9, 4-7, 6-8) is complete in your grid.</p>'}
  </section>`;
}

function attrs(n) {
  const N = C.NUMBERS[n];
  return `<dl class="attrs">
    <div><dt>Planet</dt><dd>${N.planet}</dd></div>
    <div><dt>Element</dt><dd>${N.element}</dd></div>
    <div><dt>Direction</dt><dd>${N.direction}</dd></div>
    <div><dt>Life area</dt><dd>${N.bagua}</dd></div>
    <div><dt>Colours</dt><dd>${N.colours}</dd></div>
    <div><dt>Trigram</dt><dd>${N.trigram}</dd></div>
  </dl>`;
}

function presentSection(r, present) {
  const counts = r.grid.counts;
  const items = present.map((n) => {
    const N = C.NUMBERS[n];
    const c = counts[n];
    const srcs = r.grid.sources[n].filter((s) => s !== 'date');
    const fromDate = r.grid.sources[n].filter((s) => s === 'date').length;
    const origin = srcs.length ? `<p class="origin">${fromDate ? `${fromDate} from the date, ` : ''}${srcs.map((s) => `1 from the ${SRC_LABEL[s]}`).join(', ')}.</p>` : '';
    return `<article class="num" id="n-${n}" data-n="${n}">
      <header><p class="num-big">${n}</p><div><h4>${N.title}</h4><p class="num-count">${c === 1 ? 'Once' : c === 2 ? 'Twice' : `${c} times`}<span> on the ${PLANE_OF(n).join(' and ')}</span></p></div></header>
      <p class="num-reading">${N.counts[Math.min(c, 4)]}</p>
      ${origin}
      <details><summary>About ${n}</summary><p>${N.essence}</p>${attrs(n)}</details>
    </article>`;
  }).join('');
  return `
  <section class="block" id="s-present" aria-labelledby="h-present">
    <h3 id="h-present">Your numbers</h3>
    <p class="block-intro">How often a number appears changes its meaning. Once is usually its natural expression, twice is strong, and three or more times it can tip into excess.</p>
    <div class="nums-list">${items}</div>
  </section>`;
}

function missingSection(r, missing, i) {
  const gen = i.y >= 1900 && i.y <= 1999
    ? '<p class="note">Everyone born from 1900 to 1999 has a 1 and a 9 from the year, so these two are rarely missing for that generation. From 2000 onwards, 2 is almost always present and 1 and 9 can be missing.</p>'
    : i.y >= 2000 ? '<p class="note">From 2000 onwards the year always adds a 2, while 1 and 9 can now be missing, which was rare for people born in the 1900s.</p>' : '';
  const items = missing.map((n) => {
    const N = C.NUMBERS[n];
    return `<article class="miss" data-n="${n}">
      <header><p class="num-big num-big--ghost">${n}</p><div><h4>${N.title}</h4><p class="num-count">Missing from the ${PLANE_OF(n).join(' and ')}</p></div></header>
      <p>${N.missing}</p>
      <h5>Traditional remedies</h5>
      <ul>${N.remedies.map((x) => `<li>${x}</li>`).join('')}</ul>
    </article>`;
  }).join('');
  return `
  <section class="block" id="s-missing" aria-labelledby="h-missing">
    <h3 id="h-missing">Missing numbers</h3>
    ${missing.length ? `<p class="block-intro">A missing number is a quality you were not born with and develop through effort. You are missing ${missing.length} of the nine${missing.includes(5) ? ', including 5, the centre, which affects four lines' : ''}.</p>
    <div class="miss-list">${items}</div>
    <p class="note">Remedies are the usual ones in Lo Shu and Vastu practice: placing the missing element in its direction, the planet's traditional observances, and a daily habit that builds the quality directly. The habit does the most work.</p>`
    : '<p class="block-intro">All nine numbers are present, which is rare. The work is balance between repeated numbers rather than filling gaps.</p>'}
    ${gen}
  </section>`;
}

function elementsSection(r) {
  const bal = r.elements;
  const max = Math.max(...Object.values(bal), 1);
  const absent = C.ELEMENT_ORDER.filter((e) => !bal[e]);
  const top = C.ELEMENT_ORDER.filter((e) => bal[e] === max && max > 0);
  const bars = C.ELEMENT_ORDER.map((e) => `<li class="el el--${e.toLowerCase()}">
    <span class="el-name">${e}</span>
    <span class="el-bar" aria-hidden="true"><span style="width:${(bal[e] / max) * 100}%"></span></span>
    <span class="el-count">${bal[e]}</span>
    <span class="el-q">${C.ELEMENTS[e].quality} Numbers ${C.ELEMENTS[e].numbers.join(', ')}.</span>
  </li>`).join('');
  return `
  <section class="block" id="s-elements" aria-labelledby="h-elements">
    <h3 id="h-elements">Elements</h3>
    <p class="block-intro">Each number belongs to one of the five Chinese elements. Counting them shows which kind of energy dominates your grid and which is absent.</p>
    <ul class="elements">${bars}</ul>
    <p>${top.length ? `Strongest: <strong>${top.join(' and ')}</strong>. ` : ''}${absent.length
      ? `Absent: <strong>${absent.join(', ')}</strong>. In the generating cycle (Water feeds Wood, Wood feeds Fire, Fire feeds Earth, Earth feeds Metal, Metal feeds Water), an absent element is supported by adding it directly or by adding the element that feeds it: ${absent.map((e) => `${e} is fed by ${C.ELEMENTS[e].generatedBy}`).join('; ')}.`
      : 'All five elements are present.'}</p>
  </section>`;
}

function compassSVG(k) {
  const dirs = C.KUA_DIRECTIONS[k];
  const pos = { N: -90, NE: -45, E: 0, SE: 45, S: 90, SW: 135, W: 180, NW: -135 };
  const wedges = Object.entries(pos).map(([d, ang]) => {
    const good = dirs.good.indexOf(d);
    const bad = dirs.bad.indexOf(d);
    const a0 = ((ang - 22.5) * Math.PI) / 180, a1 = ((ang + 22.5) * Math.PI) / 180;
    const R = 92, r0 = 34;
    const p = (rad, a) => `${100 + rad * Math.cos(a)},${100 + rad * Math.sin(a)}`;
    const cls = good >= 0 ? `w-good w-g${good}` : `w-bad w-b${bad}`;
    const lx = 100 + 64 * Math.cos((ang * Math.PI) / 180), ly = 100 + 64 * Math.sin((ang * Math.PI) / 180);
    return `<path class="${cls}" d="M${p(r0, a0)} L${p(R, a0)} A${R},${R} 0 0 1 ${p(R, a1)} L${p(r0, a1)} A${r0},${r0} 0 0 0 ${p(r0, a0)} Z"/>
      <text x="${lx}" y="${ly}" class="w-label${good >= 2 || (bad >= 0 && bad <= 1) ? ' w-label--dark' : ''}">${d}</text>`;
  }).join('');
  return `<svg class="compass" viewBox="0 0 200 200" role="img" aria-label="Favourable directions ${dirs.good.join(', ')}; unfavourable ${dirs.bad.join(', ')}">${wedges}<text x="100" y="104" class="w-center">${k}</text></svg>`;
}

function kuaSection(r) {
  const k = r.core.kua;
  if (!k) {
    return `<section class="block" id="s-kua" aria-labelledby="h-kua"><h3 id="h-kua">Directions</h3>
      <p class="block-intro">Kua was skipped, so personal directions can't be worked out. Use Edit details and choose male or female to add it.</p></section>`;
  }
  const dirs = C.KUA_DIRECTIONS[k.value];
  const row = (list, meta) => list.map((d, idx) => `<li><span class="dir">${C.DIRECTION_NAMES[d]}</span><span><strong>${meta[idx].use}</strong> <span class="trad">${meta[idx].name}</span><br>${meta[idx].tip}</span></li>`).join('');
  return `
  <section class="block" id="s-kua" aria-labelledby="h-kua">
    <h3 id="h-kua">Directions</h3>
    <p class="block-intro">Kua ${k.value} belongs to the ${C.KUA_GROUP(k.value)}. The four directions of your group support you; the other four drain you. Use them for the way you face at your desk and where your head points when you sleep.</p>
    <div class="kua-wrap">
      ${compassSVG(k.value)}
      <div class="kua-lists">
        <h4>Favourable, best first</h4><ol class="dirs dirs--good">${row(dirs.good, C.KUA_GOOD)}</ol>
        <h4>Unfavourable, mildest first</h4><ol class="dirs dirs--bad">${row(dirs.bad, C.KUA_BAD)}</ol>
      </div>
    </div>
  </section>`;
}

function nameWorking(nm) {
  return nm.parts.map((p) => `<div class="word">
      <table><caption>${esc(p.word)} <span>= ${p.total}</span></caption>
      <tr>${p.letters.map((l) => `<th scope="col">${l.ch}</th>`).join('')}</tr>
      <tr>${p.letters.map((l) => `<td>${l.v}</td>`).join('')}</tr></table>
    </div>`).join('');
}

function nameResult(nm, r) {
  return `<p class="name-total">Total ${nm.total}${nm.chain.length > 1 ? ` › ${nm.chain.slice(1).join(' › ')}` : ''}</p>
    ${nm.compound ? `<p><b>Compound ${nm.compound}.</b> ${C.COMPOUND[nm.compound]}</p>` : ''}
    <p><b>Name number ${nm.value}.</b> ${C.NAME_NUMBER[nm.value]}</p>
    <div class="rels">
      ${relationLine(nm.value, r.core.driver.value, 'With your Driver')}
      ${relationLine(nm.value, r.core.conductor.value, 'With your Conductor')}
    </div>`;
}

function nameSection(r, i) {
  const nm = r.name;
  return `
  <section class="block" id="s-name" aria-labelledby="h-name">
    <h3 id="h-name">Name</h3>
    <p class="block-intro">The grid is what you were born with; the name is how you present it. That is why the name is read separately and never added to the grid. A name is considered well matched when its number is friendly to your Driver and Conductor.</p>
    ${nm ? `<div class="name-working">${nameWorking(nm)}</div>${nameResult(nm, r)}
      ${nm.missingInName.length ? `<p class="note">Letter values absent from your name: ${nm.missingInName.join(', ')}. Some practitioners read these as qualities the name does not carry.</p>` : ''}`
    : '<p>No name was entered.</p>'}
    <div class="lab">
      <h4>Try a spelling</h4>
      <p>Compare variations before changing how you write your name. The result updates as you type.</p>
      <label class="visually-hidden" for="lab-input">Name to test</label>
      <input id="lab-input" type="text" placeholder="Type a name or spelling" value="${esc(i.name)}" spellcheck="false">
      <div id="lab-out" aria-live="polite"></div>
    </div>
  </section>`;
}

function affinitySection(r) {
  const dv = r.core.driver.value, cv = r.core.conductor.value;
  const P = C.PLANET_INFO[E.PLANET[dv]];
  const fr = E.friendsOf(dv), en = E.enemiesOf(dv);
  return `
  <section class="block" id="s-affinity" aria-labelledby="h-affinity">
    <h3 id="h-affinity">Affinities</h3>
    <div class="rels">${dv === cv ? `<p>Your Driver and Conductor are both ${dv}. Nature and path pull the same way, which is focused but one-sided.</p>` : relationLine(dv, cv, 'Driver and Conductor')}</div>
    <dl class="aff">
      <div><dt>Supportive numbers</dt><dd>${fr.join(', ') || 'None'}</dd><dd class="aff-note">Numbers whose planets ${E.PLANET[dv]} counts as friends. Good choices for dates, house numbers and phone totals.</dd></div>
      <div><dt>Numbers to be careful with</dt><dd>${en.join(', ') || 'None'}</dd><dd class="aff-note">Planets ${E.PLANET[dv]} counts as enemies.</dd></div>
      <div><dt>Day of your planet</dt><dd>${P.day}</dd></div>
      <div><dt>Colours of your planet</dt><dd>${P.colours}</dd></div>
      <div><dt>Gemstone</dt><dd>${P.gem}</dd><dd class="aff-note">The traditional association for ${E.PLANET[dv]}. Gems are normally prescribed from a full horoscope, not from a number alone.</dd></div>
    </dl>
  </section>`;
}

function yearsSection(r) {
  const nowM = new Date().getMonth() + 1;
  return `
  <section class="block" id="s-years" aria-labelledby="h-years">
    <h3 id="h-years">Years ahead</h3>
    <p class="block-intro">Personal years run in a nine-year cycle from 1 to 9. Each calendar year carries one theme.</p>
    <ol class="years">${r.personalYears.map((p, idx) => `<li${idx === 0 ? ' class="now"' : ''}><p class="yr"><span>${p.year}</span><b>${p.value}</b></p><p>${C.PERSONAL_YEAR[p.value]}</p></li>`).join('')}</ol>
    <h4 class="sub">Months of ${r.personalYears[0].year}</h4>
    <ol class="months">${r.months.map((m) => `<li${m.month === nowM ? ' class="now" aria-current="date"' : ''}><span class="mo">${MONTHS[m.month - 1].slice(0, 3)}</span><b>${m.value}</b><span class="mw">${C.MONTH_WORD[m.value]}</span></li>`).join('')}</ol>
  </section>`;
}

function toolsSection() {
  return `
  <section class="block" id="s-tools" aria-labelledby="h-tools">
    <h3 id="h-tools">Check any number</h3>
    <p class="block-intro">Mobile, house, vehicle or account number. The digits are totalled and compared with your Driver and Conductor.</p>
    <label class="visually-hidden" for="num-input">Number to check</label>
    <input id="num-input" type="text" inputmode="numeric" placeholder="e.g. 98260 41537">
    <div id="num-out" aria-live="polite"></div>
  </section>`;
}

// ---------------------------------------------------------------- report interactions
function wireReport() {
  const rep = $('#report');
  const grid = $('#report-grid');
  const r = state.result;

  rep.addEventListener('click', onReportClick);

  // lines highlight the grid
  $$('.line', rep).forEach((li) => {
    const on = () => highlight(li.dataset.plane, E.PLANES.find((p) => p.id === li.dataset.plane).cells);
    li.addEventListener('mouseenter', on);
    li.addEventListener('focus', on);
    li.addEventListener('mouseleave', clearHighlight);
    li.addEventListener('blur', clearHighlight);
  });
  $$('.num, .miss', rep).forEach((el) => {
    el.addEventListener('mouseenter', () => highlight(null, [Number(el.dataset.n)]));
    el.addEventListener('mouseleave', clearHighlight);
  });

  // grid cell click scrolls to its reading
  $$('.cell', grid).forEach((cell) => cell.addEventListener('click', () => {
    const n = cell.dataset.n;
    const target = $(`.num[data-n="${n}"], .miss[data-n="${n}"]`, rep);
    if (target) {
      target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
      target.classList.remove('flash');
      void target.offsetWidth;
      target.classList.add('flash');
    }
  }));

  const lab = $('#lab-input');
  const labOut = $('#lab-out');
  const labRun = () => {
    const nm = E.nameNumber(lab.value);
    labOut.innerHTML = nm ? `<div class="name-working">${nameWorking(nm)}</div>${nameResult(nm, r)}` : '';
  };
  lab.addEventListener('input', labRun);
  if (!r.name) labRun();

  const num = $('#num-input');
  num.addEventListener('input', () => {
    const res = E.numberCheck(num.value);
    $('#num-out').innerHTML = res ? `<p class="name-total">${res.digits.split('').join(' + ')} = ${res.total}${res.chain.length > 1 ? ` › ${res.chain.slice(1).join(' › ')}` : ''}</p>
      <div class="rels">${relationLine(res.value, r.core.driver.value, 'With your Driver')}${relationLine(res.value, r.core.conductor.value, 'With your Conductor')}</div>` : '';
  });
}

function highlight(planeId, cells) {
  const grid = $('#report-grid');
  if (!grid) return;
  grid.classList.add('is-focus');
  $$('.cell', grid).forEach((c) => c.classList.toggle('is-lit', cells.includes(Number(c.dataset.n))));
  $$('line', grid).forEach((l) => l.classList.toggle('is-lit', l.dataset.plane === planeId));
}
function clearHighlight() {
  const grid = $('#report-grid');
  if (!grid) return;
  grid.classList.remove('is-focus');
  $$('.is-lit', grid).forEach((c) => c.classList.remove('is-lit'));
}

function onReportClick(e) {
  const btn = e.target.closest('button');
  if (!btn) return;
  if (btn.dataset.method && state) {
    state.input.method = btn.dataset.method;
    const y = window.scrollY;
    state.result = E.compute({ ...state.input, year: new Date().getFullYear() });
    renderReport();
    history.replaceState(null, '', `#r=${encodeState(state.input)}`);
    window.scrollTo(0, y);
    $(`[data-method="${btn.dataset.method}"]`).focus();
    return;
  }
  const act = btn.dataset.act;
  if (act === 'edit') {
    document.body.classList.remove('has-report');
    $('#report').hidden = true;
    fillForm(state.input);
    window.scrollTo({ top: 0 });
    $('#f-name').focus();
  } else if (act === 'share') {
    const url = `${location.origin}${location.pathname}#r=${encodeState(state.input)}`;
    const done = () => { btn.textContent = 'Link copied'; setTimeout(() => (btn.textContent = 'Copy link'), 2000); };
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(done, () => prompt('Copy this link', url));
    else prompt('Copy this link', url);
  } else if (act === 'print') {
    $$('#report details').forEach((d) => (d.open = true));
    window.print();
  }
}

function fillForm(i) {
  $('#f-name').value = i.name;
  dIn.value = String(i.d).padStart(2, '0');
  mIn.value = String(i.m).padStart(2, '0');
  yIn.value = String(i.y);
  const g = $(`input[name="gender"][value="${i.gender}"]`);
  if (g) g.checked = true;
  updateLive();
}

// ---------------------------------------------------------------- start
function loadFromHash() {
  const m = location.hash.match(/^#r=([A-Za-z0-9+/]+)/);
  if (!m) return;
  const input = decodeState(m[1]);
  if (input) {
    fillForm(input);
    run(input, false);
  }
}
window.addEventListener('hashchange', loadFromHash);
loadFromHash();
