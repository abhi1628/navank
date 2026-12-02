import * as E from './engine.js?v=4';
import * as EN from './content.js?v=4';
import * as HI from './content.hi.js?v=4';
import { makeT, METHOD } from './i18n.js?v=4';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
};
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const SRC_MARK = { driver: 'D', conductor: 'C', kua: 'K' };
const NOW = new Date();

const qpLang = new URLSearchParams(location.search).get('lang');
if (qpLang === 'hi' || qpLang === 'en') store.set('navank-lang', qpLang);
let lang = store.get('navank-lang', document.documentElement.lang === 'hi' ? 'hi' : 'en');
let t = makeT(lang);
let C = lang === 'hi' ? HI : EN;
let state = null; // { input, result, partner, partnerResult, cal: {y, m}, nameWord }

const pn = (n) => C.PLANET_NAMES[E.PLANET[n]];
const elName = (e) => C.ELEMENT_NAMES[e];
const joinList = (arr) => (arr.length < 2 ? arr.join('') : `${arr.slice(0, -1).join(', ')} ${t('and')} ${arr.at(-1)}`);
const dateStr = (d, m, y) => `${d} ${t('months')[m - 1]} ${y}`;
const planesOf = (n) => E.PLANES.filter((p) => p.cells.includes(n) && p.kind !== 'diagonal').map((p) => C.PLANES[p.id].name);

// ================================================================ static page text
function applyStatic() {
  document.documentElement.lang = lang;
  $$('[data-i18n]').forEach((el) => (el.textContent = t(el.dataset.i18n)));
  $$('[data-i18n-ph]').forEach((el) => (el.placeholder = t(el.dataset.i18nPh)));
  $$('[data-i18n-aria]').forEach((el) => el.setAttribute('aria-label', t(el.dataset.i18nAria)));
  const M = METHOD[lang];
  $('#method-title').textContent = M.title;
  $('#method-body').innerHTML = `<dl>${M.items.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl><p class="disclaimer">${M.disclaimer}</p>`;
  const lb = $('.lang-toggle');
  lb.textContent = t('langSwitch');
  lb.setAttribute('aria-label', t('langSwitchLabel'));
  $$('.learn-link').forEach((a) => (a.href = lang === 'hi' ? 'hi/learn/' : 'learn/'));
  syncThemeButton();
  updateLive();
  renderSaved();
}

$('.lang-toggle').addEventListener('click', () => {
  lang = lang === 'hi' ? 'en' : 'hi';
  store.set('navank-lang', lang);
  t = makeT(lang);
  C = lang === 'hi' ? HI : EN;
  applyStatic();
  if (state) renderReport(true);
});

// ================================================================ theme
const themeBtn = $('.theme-toggle');
function syncThemeButton() {
  const dark = document.documentElement.dataset.theme === 'dark';
  themeBtn.setAttribute('aria-label', dark ? t('themeLight') : t('themeDark'));
}
themeBtn.addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem('navank-theme', next); } catch (e) {}
  syncThemeButton();
});

// ================================================================ grid rendering
const CELL_POS = {};
E.LO_SHU_LAYOUT.forEach((row, r) => row.forEach((n, c) => (CELL_POS[n] = [c * 100 + 50, r * 100 + 50])));
function planeLinesSVG() {
  return E.PLANES.map((p) => {
    const [a, , b] = p.cells.map((n) => CELL_POS[n]);
    const ext = (p1, p2, k) => [p1[0] + (p1[0] - p2[0]) * k, p1[1] + (p1[1] - p2[1]) * k];
    const s = ext(a, b, 0.32), e = ext(b, a, 0.32);
    return `<line data-plane="${p.id}" x1="${s[0]}" y1="${s[1]}" x2="${e[0]}" y2="${e[1]}"/>`;
  }).join('');
}

function gridHTML(counts, sources, { interactive = false, overlay = null } = {}) {
  return E.LO_SHU_LAYOUT.flat().map((n) => {
    let c = counts ? counts[n] : 0;
    let digits = '';
    if (overlay) {
      const [a, b] = overlay;
      c = a[n] + b[n];
      digits = `${Array(a[n]).fill(`<span class="d">${n}</span>`).join('')}${Array(b[n]).fill(`<span class="d d--them">${n}</span>`).join('')}`;
    } else if (sources) {
      digits = sources[n].map((s) => (s === 'date' ? `<span class="d">${n}</span>` : `<span class="d d--added">${n}<sub>${SRC_MARK[s]}</sub></span>`)).join('');
    }
    const tag = interactive ? 'button type="button"' : 'div';
    const end = interactive ? 'button' : 'div';
    return `<${tag} class="cell${c ? '' : ' cell--empty'}${c > 3 ? ' cell--dense' : ''}${c > 6 ? ' cell--xdense' : ''}" data-n="${n}" aria-label="${n}: ${c}">
      <span class="cell-ghost" aria-hidden="true">${n}</span><span class="cell-digits">${digits}</span></${end}>`;
  }).join('') + `<svg class="grid-lines" viewBox="0 0 300 300" aria-hidden="true">${planeLinesSVG()}</svg>`;
}

// ================================================================ landing: live grid
const liveGrid = $('#live-grid');
liveGrid.innerHTML = gridHTML(null, null);
const dIn = $('#f-d'), mIn = $('#f-m'), yIn = $('#f-y');

function updateLive() {
  const d = dIn.value, m = mIn.value, y = yIn.value;
  const digits = `${d}${m}${y}`.replace(/\D/g, '').split('').map(Number).filter(Boolean);
  const counts = Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => [n, 0]));
  digits.forEach((n) => counts[n]++);
  $$('.cell', liveGrid).forEach((cell) => {
    const n = Number(cell.dataset.n);
    const box = $('.cell-digits', cell);
    while (box.children.length < counts[n]) {
      const s = document.createElement('span');
      s.className = 'd' + (reduceMotion ? '' : ' d--drop');
      s.textContent = n;
      box.appendChild(s);
    }
    while (box.children.length > counts[n]) box.lastChild.remove();
    cell.classList.toggle('cell--empty', counts[n] === 0);
    cell.classList.toggle('cell--dense', counts[n] > 3);
  });
  liveGrid.classList.toggle('grid--started', digits.length > 0);
  const missing = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((n) => !counts[n]);
  $('#live-caption').textContent = !digits.length ? t('liveIdle') : y.length === 4 ? t('liveMissing', { list: missing.join(', ') || t('none') }) : t('livePlacing');
}

function wireDob(inputs, onChange) {
  inputs.forEach((inp, i, all) => {
    inp.addEventListener('input', () => {
      inp.value = inp.value.replace(/\D/g, '');
      if (inp.value.length === inp.maxLength && all[i + 1]) all[i + 1].focus();
      onChange?.();
    });
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Backspace' && !inp.value && all[i - 1]) all[i - 1].focus();
      if (['/', '.', '-'].includes(e.key)) { e.preventDefault(); all[i + 1]?.focus(); }
    });
  });
}
wireDob([dIn, mIn, yIn], () => { $('#dob-error').hidden = true; updateLive(); });

function readDob(dEl, mEl, yEl, errEl) {
  const d = Number(dEl.value), m = Number(mEl.value), y = Number(yEl.value);
  if (!dEl.value || !mEl.value || yEl.value.length !== 4) {
    errEl.textContent = t('errIncomplete');
    errEl.hidden = false;
    (!dEl.value ? dEl : !mEl.value ? mEl : yEl).focus();
    return null;
  }
  if (!E.isValidDate(d, m, y)) {
    errEl.textContent = t('errInvalid', { date: `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${y}` });
    errEl.hidden = false;
    dEl.focus();
    return null;
  }
  return { d, m, y };
}

$('#reading-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const dob = readDob(dIn, mIn, yIn, $('#dob-error'));
  if (!dob) return;
  const form = e.currentTarget;
  const prev = state?.input;
  const sameDate = prev && prev.d === dob.d && prev.m === dob.m && prev.y === dob.y;
  run({ name: $('#f-name').value.trim(), ...dob, gender: form.gender.value, method: prev?.method || 'vedic', cusp: sameDate ? prev.cusp : 'after' }, state?.partner || null, true);
});

// ================================================================ saved readings
const getProfiles = () => store.get('navank-profiles', []);
const sameInput = (a, b) => a.name === b.name && a.d === b.d && a.m === b.m && a.y === b.y && a.gender === b.gender;
function renderSaved() {
  const box = $('#saved');
  const list = getProfiles();
  if (!list.length) { box.hidden = true; return; }
  box.hidden = false;
  box.innerHTML = `<h2>${t('saved')}</h2><p class="hint">${t('savedHint')}</p><ul>${list.map((p, i) => `<li>
    <button type="button" class="saved-open" data-i="${i}"><strong>${esc(p.name || t('yourReading'))}</strong><span>${dateStr(p.d, p.m, p.y)}</span></button>
    <button type="button" class="saved-del" data-i="${i}" aria-label="${t('remove')}: ${esc(p.name)}">${t('remove')}</button></li>`).join('')}</ul>`;
}
$('#saved').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const list = getProfiles();
  const p = list[Number(b.dataset.i)];
  if (b.classList.contains('saved-del')) {
    list.splice(Number(b.dataset.i), 1);
    store.set('navank-profiles', list);
    renderSaved();
  } else if (p) {
    fillForm(p);
    run({ ...p, method: 'vedic', cusp: p.cusp || 'after' }, null, true);
  }
});

// ================================================================ run + URL state
function encodeState(i, p) {
  const arr = [i.name, i.d, i.m, i.y, i.gender, i.method, i.cusp];
  if (p) arr.push([p.name, p.d, p.m, p.y, p.gender]);
  return btoa(unescape(encodeURIComponent(JSON.stringify(arr)))).replace(/=+$/, '');
}
function decodeState(h) {
  try {
    const [name, d, m, y, gender, method, cusp, p] = JSON.parse(decodeURIComponent(escape(atob(h))));
    if (!E.isValidDate(d, m, y)) return null;
    const g = (x) => (['male', 'female'].includes(x) ? x : '');
    const input = { name: String(name || ''), d, m, y, gender: g(gender), method: method === 'classical' ? 'classical' : 'vedic', cusp: cusp === 'before' ? 'before' : 'after' };
    let partner = null;
    if (Array.isArray(p) && E.isValidDate(p[1], p[2], p[3])) partner = { name: String(p[0] || ''), d: p[1], m: p[2], y: p[3], gender: g(p[4]) };
    return { input, partner };
  } catch (e) { return null; }
}
const shareURL = () => `${location.origin}${location.pathname}#r=${encodeState(state.input, state.partner)}`;

function compute(input) { return E.compute({ ...input, year: NOW.getFullYear() }); }

function run(input, partner, scroll) {
  state = {
    input, result: compute(input),
    partner, partnerResult: partner ? compute({ ...partner, method: input.method, cusp: 'after' }) : null,
    cal: state?.cal || { y: NOW.getFullYear(), m: NOW.getMonth() + 1 },
    nameWord: 0,
  };
  history.replaceState(null, '', `#r=${encodeState(input, partner)}`);
  renderReport();
  document.body.classList.add('has-report');
  $('#report').hidden = false;
  if (scroll) {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    $('#report h2')?.focus({ preventScroll: true });
  }
}

function rerender() {
  state.result = compute(state.input);
  if (state.partner) state.partnerResult = compute({ ...state.partner, method: state.input.method, cusp: 'after' });
  history.replaceState(null, '', `#r=${encodeState(state.input, state.partner)}`);
  renderReport(true);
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

// ================================================================ shared fragments
function chainText(chain, digits) {
  const parts = [];
  if (digits) parts.push(`${digits.join(' + ')} = ${chain[0]}`);
  else if (chain.length > 1) parts.push(String(chain[0]));
  for (let i = 1; i < chain.length; i++) parts.push(`${String(chain[i - 1]).split('').join(' + ')} = ${chain[i]}`);
  return parts.join('<span class="arrow" aria-hidden="true"> › </span>') || String(chain[0]);
}

function relationLine(a, b, label) {
  const r = E.relation(a, b);
  const R = C.RELATION[r.verdict];
  return `<div class="rel rel--${r.verdict}"><span class="rel-pair"><b>${a}</b><span>${t('and2')}</span><b>${b}</b></span><div><p class="rel-head">${esc(label)}: <strong>${R.label}</strong></p><p>${R.text} ${pn(a)}, ${pn(b)}.</p></div></div>`;
}

function miniGrid(cells, counts) {
  return `<svg class="mini" viewBox="0 0 30 30" aria-hidden="true">${E.LO_SHU_LAYOUT.flat().map((n, idx) => {
    const x = (idx % 3) * 10, y = Math.floor(idx / 3) * 10;
    const cls = cells.includes(n) ? (counts[n] > 0 ? 'm-on' : 'm-gap') : 'm-off';
    return `<rect x="${x + 1}" y="${y + 1}" width="8" height="8" rx="1.5" class="${cls}"/>`;
  }).join('')}</svg>`;
}

const section = (id, title, body, intro = '') => `
  <section class="block" id="s-${id}" aria-labelledby="h-${id}">
    <h3 id="h-${id}">${title}</h3>${intro ? `<p class="block-intro">${intro}</p>` : ''}${body}
  </section>`;

// ================================================================ report
const SECTIONS = [
  ['core', 'secCore'], ['lines', 'secLines'], ['present', 'secPresent'], ['missing', 'secMissing'], ['elements', 'secElements'],
  ['kua', 'secKua'], ['name', 'secName'], ['affinity', 'secAffinity'], ['compat', 'secCompat'], ['calendar', 'secCalendar'],
  ['years', 'secYears'], ['tools', 'secTools'],
];

function renderReport(keepScroll) {
  const y = window.scrollY;
  const { input: i, result: r } = state;
  const k = r.core.kua;
  const brand = store.get('navank-brand', {});
  const legend = i.method === 'vedic'
    ? t('legendVedic', {
      d: '<span class="d--added">D</span>', c: '<span class="d--added">C</span>', k: '<span class="d--added">K</span>',
      dn: r.grid.added.driver ? '' : t('legendNotAdded'), kn: k ? '' : t('legendSkipped'),
    })
    : t('legendClassical');

  $('#report').innerHTML = `
  ${brand.on && (brand.name || brand.logo) ? `<div class="print-brand">${brand.logo ? `<img src="${brand.logo}" alt="">` : ''}<div><p>${t('proPreparedBy')}</p><strong>${esc(brand.name)}</strong><span>${esc([brand.contact, brand.site].filter(Boolean).join('   '))}</span></div></div>` : ''}
  <header class="report-hero">
    <div class="report-hero-inner">
      <div>
        <h2 tabindex="-1">${i.name ? esc(i.name) : t('yourReading')}</h2>
        <p class="report-meta">${t('born', { date: dateStr(i.d, i.m, i.y) })}${k ? `. ${t('kuaAs', { g: t(k.gender) })}` : ''}</p>
      </div>
      <dl class="hero-core">
        <div><dt>${t('pinDriver')}</dt><dd>${r.core.driver.value}</dd></div>
        <div><dt>${t('pinConductor')}</dt><dd>${r.core.conductor.value}</dd></div>
        <div><dt>${t('pinKua')}</dt><dd>${k ? k.value : '–'}</dd></div>
        <div><dt>${t('pinName')}</dt><dd>${r.name ? r.name.value : '–'}</dd></div>
      </dl>
    </div>
    <div class="report-actions">
      <button type="button" class="chip" data-act="edit">${t('actEdit')}</button>
      <button type="button" class="chip" data-act="save">${getProfiles().some((p) => sameInput(p, i)) ? t('actSaved') : t('actSave')}</button>
      <button type="button" class="chip chip--accent" data-act="image">${t('actImage')}</button>
      <button type="button" class="chip" data-act="share">${t('actLink')}</button>
      <button type="button" class="chip" data-act="print">${t('actPdf')}</button>
    </div>
  </header>

  <nav class="toc" aria-label="${t('yourReading')}">${SECTIONS.map(([id, key]) => `<a href="#s-${id}">${t(key)}</a>`).join('')}</nav>

  <div class="report-body">
    <aside class="pinned">
      <div class="grid grid--report" id="report-grid">${gridHTML(r.grid.counts, r.grid.sources, { interactive: true })}</div>
      <div class="method-switch" role="radiogroup">
        <button type="button" role="radio" aria-checked="${i.method === 'vedic'}" data-method="vedic">${t('methodIndian')}</button>
        <button type="button" role="radio" aria-checked="${i.method === 'classical'}" data-method="classical">${t('methodDate')}</button>
      </div>
      <p class="legend">${legend}</p>
    </aside>
    <div class="reading">
      ${coreSection(r, i)}${linesSection(r)}${presentSection(r)}${missingSection(r, i)}${elementsSection(r)}
      ${kuaSection(r)}${nameSection(r, i)}${affinitySection(r)}${compatSection()}${calendarSection()}
      ${yearsSection(r)}${toolsSection()}${proSection(brand)}
    </div>
  </div>`;

  wireReport();
  if (keepScroll) window.scrollTo(0, y);
}

// ---------------------------------------------------------------- core
function coreSection(r, i) {
  const { driver: dr, conductor: co, kua: k } = r.core;
  const D = C.DRIVER[dr.value], CO = C.CONDUCTOR[co.value];
  const where = { driver: t('whereDriver'), conductor: t('whereConductor'), name: t('whereName') };
  const flags = [
    ...r.flags.master.map((f) => t('flagMaster', { n: f.n, where: where[f.where], text: C.MASTER_TEXT[f.n] })),
    ...r.flags.karmic.map((f) => t('flagKarmic', { n: f.n, where: where[f.where], r: C.KARMIC_TEXT[f.n].reduces, text: C.KARMIC_TEXT[f.n].debt })),
  ];
  let kuaBody;
  if (k) {
    const ys = E.digitSum(k.solarYear);
    const work = `${k.adjusted && !k.onCusp ? t('kuaBefore', { y: k.solarYear }) : ''}${String(k.solarYear).split('').join(' + ')} = ${ys}${ys > 9 ? ` › ${k.yearReduced}` : ''}; ${k.gender === 'male' ? `11 − ${k.yearReduced}` : `4 + ${k.yearReduced}`} = ${k.raw}${k.raw > 9 ? ` › ${E.reduce(k.raw)}` : ''}${k.fromFive ? ` › 5 → ${k.value}` : ''}`;
    const cusp = k.onCusp ? `<div class="cusp"><p>${t('kuaCusp', { date: dateStr(k.liChun.d, k.liChun.m, i.y), time: k.liChun.time })}</p>
      <div class="seg-small" role="radiogroup">
        <button type="button" role="radio" data-cusp="before" aria-checked="${k.cusp === 'before'}">${t('kuaCuspBefore', { time: k.liChun.time })}</button>
        <button type="button" role="radio" data-cusp="after" aria-checked="${k.cusp === 'after'}">${t('kuaCuspAfter', { time: k.liChun.time })}</button>
      </div></div>` : '';
    kuaBody = `<p class="work">${work}</p><p class="core-sub">${t('kuaSub', { group: C.KUA_GROUP(k.value), el: elName(E.ELEMENT[k.value]) })}</p><p>${t('kuaAbout')}</p>${cusp}`;
  } else kuaBody = `<p>${t('kuaSkipped')}</p>`;

  return section('core', t('secCore'), `
    <div class="core-grid">
      <article class="core"><p class="core-num">${dr.value}</p><div>
        <h4>${t('driver')} <span class="alt">${t('driverAlt')}</span></h4>
        <p class="work">${chainText(dr.chain)}</p>
        <p class="core-sub">${t('driverSub', { title: D.title, planet: pn(dr.value) })}</p>
        <p>${t('driverAbout')}</p><p><b>${t('atBest')}</b> ${D.strength}</p><p><b>${t('watchFor')}</b> ${D.challenge}</p>
      </div></article>
      <article class="core"><p class="core-num">${co.value}</p><div>
        <h4>${t('conductor')} <span class="alt">${t('conductorAlt')}</span></h4>
        <p class="work">${chainText(co.chain, co.digits)}</p>
        <p class="core-sub">${t('conductorSub', { planet: pn(co.value) })}</p>
        <p><b>${t('direction')}</b> ${CO.mission}</p><p><b>${t('suitedTo')}</b> ${CO.path}</p><p><b>${t('lesson')}</b> ${CO.lesson}</p>
      </div></article>
      <article class="core"><p class="core-num">${k ? k.value : '–'}</p><div><h4>${t('kua')}</h4>${kuaBody}</div></article>
      <article class="core"><p class="core-num">${r.name ? r.name.value : '–'}</p><div>
        <h4>${t('nameNumber')}</h4>
        ${r.name ? `<p class="work">${chainText(r.name.chain)}</p><p class="core-sub">${t('nameSub', { planet: pn(r.name.value) })}</p><p>${C.NAME_NUMBER[r.name.value]}</p><p><a href="#s-name">${t('nameWorking')}</a></p>`
    : `<p>${i.name ? t('nameLatin') : t('nameAdd')}</p>`}
      </div></article>
    </div>
    ${flags.length ? `<div class="flags"><h4>${t('flagsTitle')}</h4><ul>${flags.map((f) => `<li>${f}</li>`).join('')}</ul><p class="note">${t('flagsNote')}</p></div>` : ''}`);
}

// ---------------------------------------------------------------- lines
function linesSection(r) {
  const order = { full: 0, partial: 1, empty: 2 };
  const counts = r.grid.counts;
  const st = { full: t('stFull'), partial: t('stPartial'), empty: t('stEmpty') };
  const rows = [...r.planes].sort((a, b) => order[a.status] - order[b.status]).map((p) => {
    const P = C.PLANES[p.id];
    const extra = p.status === 'partial' ? ` ${t('missingList', { list: joinList(p.missing.map((n) => `${n} (${C.NUMBERS[n].title})`)) })}` : '';
    return `<li class="line line--${p.status}" data-plane="${p.id}" tabindex="0">${miniGrid(p.cells, counts)}<div>
      <p class="line-head"><strong>${P.name}</strong> <span class="nums">${p.cells.join('-')}</span> <span class="status">${st[p.status]}</span></p>
      <p class="line-about">${P.about}</p><p>${P[p.status]}${extra}</p></div></li>`;
  }).join('');
  const active = r.combos.filter((c) => c.active);
  return section('lines', t('secLines'), `<ul class="lines">${rows}</ul>
    <h4 class="sub">${t('combosTitle')}</h4>
    ${active.length ? `<ul class="combos">${active.map((c) => `<li><p><strong>${C.COMBOS[c.id].name}</strong> <span class="nums">${c.cells.join('-')}</span></p><p>${C.COMBOS[c.id].text}</p></li>`).join('')}</ul>` : `<p class="empty-note">${t('combosNone')}</p>`}`,
  t('linesIntro'));
}

// ---------------------------------------------------------------- numbers present / missing
function attrs(n) {
  const N = C.NUMBERS[n];
  return `<dl class="attrs">${[['aPlanet', N.planet], ['aElement', N.element], ['aDirection', N.direction], ['aArea', N.bagua], ['aColours', N.colours], ['aTrigram', N.trigram]]
    .map(([k, v]) => `<div><dt>${t(k)}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
}
function presentSection(r) {
  const counts = r.grid.counts;
  const srcName = { driver: t('srcDriver'), conductor: t('srcConductor'), kua: t('srcKua') };
  const items = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((n) => counts[n]).map((n) => {
    const N = C.NUMBERS[n];
    const c = counts[n];
    const added = r.grid.sources[n].filter((s) => s !== 'date');
    const fromDate = r.grid.sources[n].length - added.length;
    const origin = added.length ? `<p class="origin">${[fromDate ? t('fromDate', { n: fromDate }) : '', ...added.map((s) => t('fromSrc', { src: srcName[s] }))].filter(Boolean).join(', ')}.</p>` : '';
    const countWord = c === 1 ? t('once') : c === 2 ? t('twice') : t('times', { n: c });
    return `<article class="num" data-n="${n}"><header><p class="num-big">${n}</p><div><h4>${N.title}</h4>
      <p class="num-count">${countWord}<span>${t('onPlanes', { list: joinList(planesOf(n)) })}</span></p></div></header>
      <p class="num-reading">${N.counts[Math.min(c, 4)]}</p>${origin}
      <details><summary>${t('about', { n })}</summary><p>${N.essence}</p>${attrs(n)}</details></article>`;
  }).join('');
  return section('present', t('secPresent'), `<div class="nums-list">${items}</div>`, t('presentIntro'));
}

function missingSection(r, i) {
  const missing = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((n) => !r.grid.counts[n]);
  const gen = i.y >= 1900 && i.y <= 1999 ? `<p class="note">${t('gen1900')}</p>` : i.y >= 2000 ? `<p class="note">${t('gen2000')}</p>` : '';
  const items = missing.map((n) => {
    const N = C.NUMBERS[n];
    return `<article class="miss" data-n="${n}"><header><p class="num-big num-big--ghost">${n}</p><div><h4>${N.title}</h4>
      <p class="num-count">${t('missingFrom', { list: joinList(planesOf(n)) })}</p></div></header>
      <p>${N.missing}</p><h5>${t('remediesTitle')}</h5><ul>${N.remedies.map((x) => `<li>${x}</li>`).join('')}</ul></article>`;
  }).join('');
  const body = missing.length
    ? `<p class="block-intro">${t('missingIntro', { n: missing.length, five: missing.includes(5) ? t('missingFive') : '' })}</p><div class="miss-list">${items}</div><p class="note">${t('remediesNote')}</p>`
    : `<p class="block-intro">${t('allPresent')}</p>`;
  return section('missing', t('secMissing'), body + gen);
}

// ---------------------------------------------------------------- elements
function elementsSection(r) {
  const bal = r.elements;
  const max = Math.max(...Object.values(bal), 1);
  const absent = C.ELEMENT_ORDER.filter((e) => !bal[e]);
  const top = C.ELEMENT_ORDER.filter((e) => bal[e] === max && max > 0);
  const bars = C.ELEMENT_ORDER.map((e) => `<li class="el el--${e.toLowerCase()}"><span class="el-name">${elName(e)}</span>
    <span class="el-bar" aria-hidden="true"><span style="width:${(bal[e] / max) * 100}%"></span></span><span class="el-count">${bal[e]}</span>
    <span class="el-q">${C.ELEMENTS[e].quality} ${t('elNumbers', { list: C.ELEMENTS[e].numbers.join(', ') })}</span></li>`).join('');
  const summary = (top.length ? t('elStrongest', { list: joinList(top.map(elName)) }) : '')
    + (absent.length ? t('elAbsent', { list: joinList(absent.map(elName)), feeds: absent.map((e) => t('elFedBy', { a: elName(e), b: elName(C.ELEMENTS[e].generatedBy) })).join('; ') }) : t('elAll'));
  return section('elements', t('secElements'), `<ul class="elements">${bars}</ul><p class="el-summary">${summary}</p>`, t('elementsIntro'));
}

// ---------------------------------------------------------------- kua
function compassSVG(k) {
  const dirs = C.KUA_DIRECTIONS[k];
  const pos = { N: -90, NE: -45, E: 0, SE: 45, S: 90, SW: 135, W: 180, NW: -135 };
  const wedges = Object.entries(pos).map(([d, ang]) => {
    const good = dirs.good.indexOf(d), bad = dirs.bad.indexOf(d);
    const a0 = ((ang - 22.5) * Math.PI) / 180, a1 = ((ang + 22.5) * Math.PI) / 180;
    const R = 92, r0 = 34;
    const p = (rad, a) => `${100 + rad * Math.cos(a)},${100 + rad * Math.sin(a)}`;
    const cls = good >= 0 ? `w-good w-g${good}` : `w-bad w-b${bad}`;
    const lx = 100 + 64 * Math.cos((ang * Math.PI) / 180), ly = 100 + 64 * Math.sin((ang * Math.PI) / 180);
    const dark = good >= 2 || (bad >= 0 && bad <= 1);
    return `<path class="${cls}" d="M${p(r0, a0)} L${p(R, a0)} A${R},${R} 0 0 1 ${p(R, a1)} L${p(r0, a1)} A${r0},${r0} 0 0 0 ${p(r0, a0)} Z"/><text x="${lx}" y="${ly}" class="w-label${dark ? ' w-label--dark' : ''}">${d}</text>`;
  }).join('');
  return `<svg class="compass" viewBox="0 0 200 200" role="img" aria-label="${dirs.good.join(', ')}">${wedges}<text x="100" y="104" class="w-center">${k}</text></svg>`;
}
function kuaSection(r) {
  const k = r.core.kua;
  if (!k) return section('kua', t('secKua'), '', t('kuaNone'));
  const dirs = C.KUA_DIRECTIONS[k.value];
  const row = (list, meta) => list.map((d, idx) => `<li><span class="dir">${C.DIRECTION_NAMES[d]}</span><span><strong>${meta[idx].use}</strong> <span class="trad">${meta[idx].name}</span><br>${meta[idx].tip}</span></li>`).join('');
  return section('kua', t('secKua'), `<div class="kua-wrap">${compassSVG(k.value)}<div class="kua-lists">
    <h4>${t('kuaGood')}</h4><ol class="dirs dirs--good">${row(dirs.good, C.KUA_GOOD)}</ol>
    <h4>${t('kuaBad')}</h4><ol class="dirs dirs--bad">${row(dirs.bad, C.KUA_BAD)}</ol></div></div>`,
  t('kuaIntro', { k: k.value, group: C.KUA_GROUP(k.value) }));
}

// ---------------------------------------------------------------- name
function nameWorking(nm) {
  return `<div class="name-working">${nm.parts.map((p) => `<div class="word"><table><caption>${esc(p.word)} <span>= ${p.total}</span></caption>
    <tr>${p.letters.map((l) => `<th scope="col">${l.ch}</th>`).join('')}</tr><tr>${p.letters.map((l) => `<td>${l.v}</td>`).join('')}</tr></table></div>`).join('')}</div>`;
}
function nameResult(nm, r) {
  return `<p class="name-total">${t('total')} ${nm.total}${nm.chain.length > 1 ? ` › ${nm.chain.slice(1).join(' › ')}` : ''}</p>
    <p>${nm.compound ? `<b>${t('compound', { n: nm.compound })}</b> ${C.COMPOUND[nm.compound]}` : nm.total > 52 ? t('compoundBeyond') : ''}</p>
    <p><b>${t('nameNumberIs', { n: nm.value })}</b> ${C.NAME_NUMBER[nm.value]}</p>
    <div class="rels">${relationLine(nm.value, r.core.driver.value, t('withDriver'))}${relationLine(nm.value, r.core.conductor.value, t('withConductor'))}</div>`;
}
function suggestionsHTML(r, i) {
  const res = E.nameSuggestions(i.name, r.core.driver.value, r.core.conductor.value, state.nameWord);
  if (!res) return '';
  const words = res.words.map((w, idx) => `<button type="button" class="pill${idx === state.nameWord ? ' is-on' : ''}" data-word="${idx}" aria-pressed="${idx === state.nameWord}">${esc(w)}</button>`).join('');
  res.suggestions = res.suggestions.filter((s) => s.score > 0);
  const list = res.suggestions.length
    ? `<ol class="suggest-list">${res.suggestions.map((s) => {
      const rd = E.relation(s.nm.value, r.core.driver.value).verdict, rc = E.relation(s.nm.value, r.core.conductor.value).verdict;
      return `<li><button type="button" class="suggest" data-name="${esc(s.name)}">
        <span class="sg-name">${esc(s.word)}</span>
        <span class="sg-num">${s.nm.total}${s.nm.compound ? '' : ''} › ${s.nm.value}</span>
        <span class="sg-tags"><span class="tag tag--${rd}">${t('pinDriver')}: ${C.RELATION[rd].label}</span><span class="tag tag--${rc}">${t('pinConductor')}: ${C.RELATION[rc].label}</span></span>
        <span class="sg-score">${t('suggestScore', { s: s.score > 0 ? `+${s.score}` : s.score })}</span></button></li>`;
    }).join('')}</ol>`
    : `<p class="empty-note">${t('suggestNone')}</p>`;
  return `<div class="suggest-box"><h4>${t('suggestTitle')}</h4><p>${t('suggestIntro', { d: r.core.driver.value, c: r.core.conductor.value })}</p>
    <p class="word-pick"><span>${t('suggestWord')}:</span> ${words}</p>
    <p class="note">${t('suggestCurrent', { n: res.base.nm.value, s: res.base.score > 0 ? `+${res.base.score}` : res.base.score })}</p>
    ${list}<p class="note">${t('suggestNote')}</p></div>`;
}
function nameSection(r, i) {
  const nm = r.name;
  const main = nm
    ? `${nameWorking(nm)}${nameResult(nm, r)}${nm.missingInName.length ? `<p class="note">${t('lettersAbsent', { list: nm.missingInName.join(', ') })}</p>` : ''}<div id="suggest-wrap">${suggestionsHTML(r, i)}</div>`
    : `<p class="${i.name ? 'note' : ''}">${i.name ? t('nameUnreadable') : t('nameNone')}</p>`;
  return section('name', t('secName'), `${main}
    <div class="lab"><h4>${t('labTitle')}</h4><p>${t('labIntro')}</p>
      <label class="visually-hidden" for="lab-input">${t('labTitle')}</label>
      <input id="lab-input" type="text" placeholder="${t('labPh')}" value="${esc(i.name)}" spellcheck="false" autocomplete="off">
      <div id="lab-out" aria-live="polite"></div></div>`, t('nameIntro'));
}

// ---------------------------------------------------------------- affinities
function affinitySection(r) {
  const dv = r.core.driver.value, cv = r.core.conductor.value;
  const P = C.PLANET_INFO[E.PLANET[dv]];
  const p = pn(dv);
  return section('affinity', t('secAffinity'), `
    <div class="rels">${dv === cv ? `<p>${t('affSame', { n: dv })}</p>` : relationLine(dv, cv, t('affDC'))}</div>
    <dl class="aff">
      <div><dt>${t('affFriends')}</dt><dd>${E.friendsOf(dv).join(', ') || t('none')}</dd><dd class="aff-note">${t('affFriendsNote', { p })}</dd></div>
      <div><dt>${t('affEnemies')}</dt><dd>${E.enemiesOf(dv).join(', ') || t('none')}</dd><dd class="aff-note">${t('affEnemiesNote', { p })}</dd></div>
      <div><dt>${t('affDay')}</dt><dd>${P.day}</dd></div>
      <div><dt>${t('affColours')}</dt><dd>${P.colours}</dd></div>
      <div><dt>${t('affGem')}</dt><dd>${P.gem}</dd><dd class="aff-note">${t('affGemNote', { p })}</dd></div>
    </dl>`);
}

// ---------------------------------------------------------------- compatibility
function compatSection() {
  const profiles = getProfiles().filter((p) => !sameInput(p, state.input));
  const pr = state.partner;
  const form = `<form class="compat-form" id="compat-form" novalidate>
    <div class="field"><label for="c-name">${t('compatTheirName')}</label><input id="c-name" type="text" value="${esc(pr?.name || '')}" placeholder="${t('fNamePh')}" spellcheck="false" autocomplete="off"></div>
    <fieldset class="field"><legend>${t('fDob')}</legend><div class="dob">
      <input id="c-d" inputmode="numeric" maxlength="2" placeholder="DD" aria-label="${t('fDay')}" value="${pr ? String(pr.d).padStart(2, '0') : ''}"><span aria-hidden="true">/</span>
      <input id="c-m" inputmode="numeric" maxlength="2" placeholder="MM" aria-label="${t('fMonth')}" value="${pr ? String(pr.m).padStart(2, '0') : ''}"><span aria-hidden="true">/</span>
      <input id="c-y" inputmode="numeric" maxlength="4" placeholder="YYYY" aria-label="${t('fYear')}" value="${pr ? pr.y : ''}"></div>
      <p class="error" id="c-error" role="alert" hidden></p></fieldset>
    <fieldset class="field"><legend>${t('fKua')}</legend><div class="segmented">
      <input type="radio" id="cg-m" name="cgender" value="male"${pr?.gender === 'male' ? ' checked' : ''}><label for="cg-m">${t('fMale')}</label>
      <input type="radio" id="cg-f" name="cgender" value="female"${pr?.gender === 'female' ? ' checked' : ''}><label for="cg-f">${t('fFemale')}</label>
      <input type="radio" id="cg-n" name="cgender" value=""${!pr?.gender ? ' checked' : ''}><label for="cg-n">${t('fSkip')}</label></div></fieldset>
    ${profiles.length ? `<div class="field"><label for="c-pick">${t('compatPick')}</label><select id="c-pick"><option value="">${t('compatPickNone')}</option>${profiles.map((p, idx) => `<option value="${idx}">${esc(p.name || t('yourReading'))}, ${dateStr(p.d, p.m, p.y)}</option>`).join('')}</select></div>` : ''}
    <div class="compat-actions"><button class="primary" type="submit">${t('compatRun')}</button>${pr ? `<button class="chip" type="button" data-act="compat-clear">${t('compatClear')}</button>` : ''}</div>
  </form>`;
  return section('compat', t('secCompat'), `${form}<div id="compat-out">${pr ? compatResult() : ''}</div>`, t('compatIntro'));
}

function compatResult() {
  const a = state.result, b = state.partnerResult;
  const bn = state.partner.name ? esc(state.partner.name.split(' ')[0]) : t('compatThem');
  const an = state.input.name ? esc(state.input.name.split(' ')[0]) : t('compatYou');
  const c = E.compatibility(a, b);
  const L = C.COMPAT_LEVEL[c.level];
  const pairLabel = (id) => C.COMPAT_PAIR[id].replace('{a}', an).replace('{b}', bn);
  const lines = c.newLines.map((id) => C.PLANES[id].name);
  return `<div class="compat-head">
      <div class="meter" style="--v:${c.score}"><span class="meter-num">${c.score}</span><span class="meter-of">/100</span></div>
      <div><p class="compat-level compat-level--${c.level}">${L.label}</p><p>${L.text}</p></div>
    </div>
    <h4 class="sub">${t('compatPairs')}</h4>
    <div class="rels">${c.pairs.map((p) => relationLine(p.a, p.b, pairLabel(p.id))).join('')}</div>
    <h4 class="sub">${t('compatOverlay')}</h4>
    <div class="overlay-wrap">
      <div class="grid grid--overlay">${gridHTML(null, null, { overlay: [a.grid.counts, b.grid.counts] })}</div>
      <div class="overlay-notes">
        <p class="overlay-legend"><span class="d">1</span> ${an} <span class="d d--them">1</span> ${bn}</p>
        ${c.aGets.length ? `<p>${t('compatYouGet', { b: bn, list: joinList(c.aGets.map(String)) })}</p>` : ''}
        ${c.bGets.length ? `<p>${t('compatTheyGet', { b: bn, list: joinList(c.bGets.map(String)) })}</p>` : ''}
        ${c.neither.length ? `<p>${t('compatNeither', { list: joinList(c.neither.map(String)) })}</p>` : ''}
        ${lines.length ? `<p><strong>${t('compatNewLines', { list: joinList(lines) })}</strong></p>` : ''}
      </div>
    </div>
    <p class="note">${t('compatNote')}</p>`;
}

// ---------------------------------------------------------------- calendar
function calendarSection() {
  return section('calendar', t('secCalendar'), `<div id="cal">${calendarHTML()}</div>`, t('calIntro', { d: state.result.core.driver.value }));
}
function calendarHTML() {
  const { y, m } = state.cal;
  const cal = E.monthCalendar(y, m, { d: state.input.d, m: state.input.m, driver: state.result.core.driver.value });
  const isThisMonth = y === NOW.getFullYear() && m === NOW.getMonth() + 1;
  const blanks = Array(cal.firstWeekday).fill('<li class="cal-blank" aria-hidden="true"></li>').join('');
  const days = cal.days.map((d) => `<li class="cal-day cal--${d.rating}${isThisMonth && d.day === NOW.getDate() ? ' is-today' : ''}" title="${C.DATE_RATING[d.rating].label}. ${t('calDay', { a: d.dayNum, b: d.total, c: d.personalDay })}">
    <span class="cal-n">${d.day}</span><span class="cal-pd">${d.dayNum}·${d.total}</span><span class="visually-hidden">${C.DATE_RATING[d.rating].label}</span></li>`).join('');
  const best = cal.days.filter((d) => d.rating === 'best').map((d) => d.day);
  return `<div class="cal-head">
      <button type="button" class="chip" data-cal="-1" aria-label="${t('calPrev')}">‹</button>
      <p class="cal-title"><strong>${t('months')[m - 1]} ${y}</strong><span>${t('calPersonal', { py: cal.personalYear, pm: cal.personalMonth })}</span></p>
      <button type="button" class="chip" data-cal="1" aria-label="${t('calNext')}">›</button>
    </div>
    <ol class="cal-grid">${t('weekdays').map((w) => `<li class="cal-wd" aria-hidden="true">${w}</li>`).join('')}${blanks}${days}</ol>
    <ul class="cal-legend">${['best', 'good', 'neutral', 'avoid'].map((k) => `<li class="cal--${k}"><span></span><b>${C.DATE_RATING[k].label}</b> ${C.DATE_RATING[k].text}</li>`).join('')}</ul>
    <p>${best.length ? t('calBest', { list: joinList(best.map(String)) }) : t('calNoBest')}</p>`;
}

// ---------------------------------------------------------------- years, tools, practitioners
function yearsSection(r) {
  const nowM = NOW.getMonth() + 1;
  return section('years', t('secYears'), `
    <ol class="years">${r.personalYears.map((p, idx) => `<li${idx === 0 ? ' class="now"' : ''}><p class="yr"><span>${p.year}</span><b>${p.value}</b></p><p>${C.PERSONAL_YEAR[p.value]}</p></li>`).join('')}</ol>
    <h4 class="sub">${t('monthsOf', { y: r.personalYears[0].year })}</h4>
    <ol class="months">${r.months.map((m) => `<li${m.month === nowM ? ' class="now" aria-current="date"' : ''}><span class="mo">${t('months')[m.month - 1].slice(0, 3)}</span><b>${m.value}</b><span class="mw">${C.MONTH_WORD[m.value]}</span></li>`).join('')}</ol>`,
  t('yearsIntro'));
}
function toolsSection() {
  return section('tools', t('toolsTitle'), `<label class="visually-hidden" for="num-input">${t('toolsTitle')}</label>
    <input id="num-input" type="text" inputmode="numeric" placeholder="${t('toolsPh')}" autocomplete="off"><div id="num-out" aria-live="polite"></div>`, t('toolsIntro'));
}
function proSection(b) {
  return `<details class="pro" id="s-pro"><summary>${t('proTitle')}</summary>
    <p>${t('proIntro')}</p>
    <div class="pro-grid">
      <div class="field"><label for="p-name">${t('proName')}</label><input id="p-name" type="text" value="${esc(b.name || '')}"></div>
      <div class="field"><label for="p-contact">${t('proContact')}</label><input id="p-contact" type="text" value="${esc(b.contact || '')}"></div>
      <div class="field"><label for="p-site">${t('proSite')}</label><input id="p-site" type="text" value="${esc(b.site || '')}"></div>
      <div class="field"><label for="p-logo">${t('proLogo')}</label><input id="p-logo" type="file" accept="image/png,image/jpeg,image/svg+xml,image/webp">${b.logo ? `<img class="pro-logo" src="${b.logo}" alt=""><button type="button" class="chip" data-act="logo-clear">${t('proClear')}</button>` : ''}</div>
    </div>
    <label class="check"><input type="checkbox" id="p-on"${b.on ? ' checked' : ''}> ${t('proOn')}</label>
  </details>`;
}

// ================================================================ report interactions
function wireReport() {
  const rep = $('#report');
  const grid = $('#report-grid');
  const r = state.result;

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
  $$('.cell', grid).forEach((cell) => cell.addEventListener('click', () => {
    const target = $(`.num[data-n="${cell.dataset.n}"], .miss[data-n="${cell.dataset.n}"]`, rep);
    if (!target) return;
    target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
    target.classList.remove('flash');
    void target.offsetWidth;
    target.classList.add('flash');
  }));

  const lab = $('#lab-input');
  const labRun = () => {
    const nm = E.nameNumber(lab.value);
    $('#lab-out').innerHTML = nm ? nameWorking(nm) + nameResult(nm, r) : '';
  };
  lab.addEventListener('input', labRun);
  if (!r.name) labRun();

  $('#num-input').addEventListener('input', (e) => {
    const res = E.numberCheck(e.target.value);
    $('#num-out').innerHTML = res ? `<p class="name-total">${res.digits.split('').join(' + ')} = ${res.total}${res.chain.length > 1 ? ` › ${res.chain.slice(1).join(' › ')}` : ''}</p>
      <div class="rels">${relationLine(res.value, r.core.driver.value, t('withDriver'))}${relationLine(res.value, r.core.conductor.value, t('withConductor'))}</div>` : '';
  });

  // compatibility form
  const cf = $('#compat-form');
  const cIns = [$('#c-d'), $('#c-m'), $('#c-y')];
  wireDob(cIns, () => ($('#c-error').hidden = true));
  $('#c-pick')?.addEventListener('change', (e) => {
    const p = getProfiles().filter((x) => !sameInput(x, state.input))[Number(e.target.value)];
    if (!p) return;
    $('#c-name').value = p.name;
    cIns[0].value = String(p.d).padStart(2, '0');
    cIns[1].value = String(p.m).padStart(2, '0');
    cIns[2].value = p.y;
    const g = $(`input[name="cgender"][value="${p.gender}"]`, cf);
    if (g) g.checked = true;
  });
  cf.addEventListener('submit', (e) => {
    e.preventDefault();
    const dob = readDob(...cIns, $('#c-error'));
    if (!dob) return;
    state.partner = { name: $('#c-name').value.trim(), ...dob, gender: cf.cgender.value };
    rerender();
    $('#s-compat').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
  });

  // practitioner branding
  const saveBrand = (patch) => {
    const b = { ...store.get('navank-brand', {}), ...patch };
    store.set('navank-brand', b);
    return b;
  };
  ['name', 'contact', 'site'].forEach((f) => $(`#p-${f}`).addEventListener('change', (e) => saveBrand({ [f]: e.target.value.trim() })));
  $('#p-on').addEventListener('change', (e) => { saveBrand({ on: e.target.checked }); renderReport(true); $('#s-pro').open = true; });
  $('#p-logo').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file || file.size > 600000) return;
    const fr = new FileReader();
    fr.onload = () => { saveBrand({ logo: fr.result }); renderReport(true); $('#s-pro').open = true; };
    fr.readAsDataURL(file);
  });
}

function highlight(planeId, cells) {
  const grid = $('#report-grid');
  grid.classList.add('is-focus');
  $$('.cell', grid).forEach((c) => c.classList.toggle('is-lit', cells.includes(Number(c.dataset.n))));
  $$('line', grid).forEach((l) => l.classList.toggle('is-lit', l.dataset.plane === planeId));
}
function clearHighlight() {
  const grid = $('#report-grid');
  grid?.classList.remove('is-focus');
  $$('.is-lit', grid || document).forEach((c) => c.classList.remove('is-lit'));
}

$('#report').addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn || !state) return;
  if (btn.dataset.method) { state.input.method = btn.dataset.method; rerender(); $(`[data-method="${btn.dataset.method}"]`).focus(); return; }
  if (btn.dataset.cusp) { state.input.cusp = btn.dataset.cusp; rerender(); $(`[data-cusp="${btn.dataset.cusp}"]`)?.focus(); return; }
  if (btn.dataset.word) { state.nameWord = Number(btn.dataset.word); $('#suggest-wrap').innerHTML = suggestionsHTML(state.result, state.input); $(`[data-word="${btn.dataset.word}"]`).focus(); return; }
  if (btn.dataset.name) {
    const lab = $('#lab-input');
    lab.value = btn.dataset.name;
    lab.dispatchEvent(new Event('input'));
    $('.lab').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
    return;
  }
  if (btn.dataset.cal) {
    let { y, m } = state.cal;
    m += Number(btn.dataset.cal);
    if (m < 1) { m = 12; y--; } else if (m > 12) { m = 1; y++; }
    state.cal = { y, m };
    $('#cal').innerHTML = calendarHTML();
    $(`[data-cal="${btn.dataset.cal}"]`).focus();
    return;
  }
  const act = btn.dataset.act;
  if (act === 'edit') {
    document.body.classList.remove('has-report');
    $('#report').hidden = true;
    fillForm(state.input);
    window.scrollTo({ top: 0 });
    $('#f-name').focus();
  } else if (act === 'save') {
    const list = getProfiles().filter((p) => !sameInput(p, state.input));
    const { name, d, m, y, gender, cusp } = state.input;
    list.unshift({ name, d, m, y, gender, cusp });
    store.set('navank-profiles', list.slice(0, 30));
    btn.textContent = t('actSaved');
    renderSaved();
  } else if (act === 'share') {
    const url = shareURL();
    const done = () => { btn.textContent = t('actLinkDone'); setTimeout(() => (btn.textContent = t('actLink')), 2000); };
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(done, () => prompt('', url)); else prompt('', url);
  } else if (act === 'print') {
    $$('#report details:not(.pro)').forEach((d) => (d.open = true));
    window.print();
  } else if (act === 'image') {
    shareImage(btn);
  } else if (act === 'compat-clear') {
    state.partner = null;
    state.partnerResult = null;
    rerender();
  } else if (act === 'logo-clear') {
    store.set('navank-brand', { ...store.get('navank-brand', {}), logo: '' });
    renderReport(true);
    $('#s-pro').open = true;
  }
});

// ================================================================ share image (canvas)
async function shareImage(btn) {
  const { input: i, result: r } = state;
  const W = 1080, H = 1350;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const x = cv.getContext('2d');
  const cs = getComputedStyle(document.documentElement);
  const col = (v) => cs.getPropertyValue(v).trim();
  const hi = lang === 'hi';
  const disp = hi ? '"Tiro Devanagari Hindi", Marcellus, serif' : 'Marcellus, serif';
  const text = hi ? '"Hind", "Hanken Grotesk", sans-serif' : '"Hanken Grotesk", sans-serif';
  try { await Promise.all([document.fonts.load('80px Marcellus'), document.fonts.load('600 30px "Hanken Grotesk"'), hi ? document.fonts.load('40px "Tiro Devanagari Hindi"') : null]); } catch (e) {}

  // background
  x.fillStyle = '#064a3c'; x.fillRect(0, 0, W, H);
  x.fillStyle = '#0a6b55'; x.fillRect(0, 0, W, 300);
  // brand
  x.fillStyle = '#ffb627';
  x.font = `600 30px ${text}`; x.textBaseline = 'alphabetic';
  x.fillText('NAVANK', 80, 100);
  x.fillStyle = '#ffffff';
  x.font = `68px ${disp}`;
  const nm = i.name || t('yourReading');
  x.fillText(nm.length > 24 ? nm.slice(0, 23) + '…' : nm, 80, 190);
  x.fillStyle = 'rgba(255,255,255,0.78)';
  x.font = `32px ${text}`;
  x.fillText(dateStr(i.d, i.m, i.y), 80, 245);

  // grid
  const cell = 236, gx = (W - cell * 3) / 2, gy = 350;
  x.fillStyle = '#ffffff';
  x.beginPath(); x.roundRect(gx - 8, gy - 8, cell * 3 + 16, cell * 3 + 16, 18); x.fill();
  E.LO_SHU_LAYOUT.flat().forEach((n, idx) => {
    const cx = gx + (idx % 3) * cell, cy = gy + Math.floor(idx / 3) * cell;
    x.fillStyle = r.grid.counts[n] ? '#ffffff' : '#fbeff3';
    x.fillRect(cx + 2, cy + 2, cell - 4, cell - 4);
    const srcs = r.grid.sources[n];
    x.textAlign = 'center'; x.textBaseline = 'middle';
    if (!srcs.length) {
      x.fillStyle = 'rgba(194,24,91,0.28)'; x.font = `135px Marcellus, serif`;
      x.fillText(String(n), cx + cell / 2, cy + cell / 2 + 6);
    } else {
      const size = srcs.length > 3 ? 62 : srcs.length > 1 ? 86 : 118;
      x.font = `${size}px Marcellus, serif`;
      const gap = size * 0.72;
      const perRow = srcs.length > 3 ? 3 : srcs.length;
      srcs.forEach((s, k) => {
        const row = Math.floor(k / perRow), colI = k % perRow;
        const rowCount = Math.min(perRow, srcs.length - row * perRow);
        const rows = Math.ceil(srcs.length / perRow);
        const px = cx + cell / 2 + (colI - (rowCount - 1) / 2) * gap;
        const py = cy + cell / 2 + (row - (rows - 1) / 2) * size * 0.95 + 6;
        x.fillStyle = s === 'date' ? '#0b2f29' : '#d98a00';
        x.fillText(String(n), px, py);
      });
    }
  });
  x.strokeStyle = '#064a3c'; x.lineWidth = 4;
  for (let k = 1; k < 3; k++) {
    x.beginPath(); x.moveTo(gx + k * cell, gy); x.lineTo(gx + k * cell, gy + cell * 3); x.stroke();
    x.beginPath(); x.moveTo(gx, gy + k * cell); x.lineTo(gx + cell * 3, gy + k * cell); x.stroke();
  }

  // core numbers
  const core = [[t('pinDriver'), r.core.driver.value], [t('pinConductor'), r.core.conductor.value], [t('pinKua'), r.core.kua ? r.core.kua.value : '–'], [t('pinName'), r.name ? r.name.value : '–']];
  x.textAlign = 'center';
  core.forEach(([label, v], k) => {
    const cx = 80 + (W - 160) / 8 + k * ((W - 160) / 4);
    x.fillStyle = '#ffb627'; x.font = `110px Marcellus, serif`; x.textBaseline = 'alphabetic';
    x.fillText(String(v), cx, 1215);
    x.fillStyle = 'rgba(255,255,255,0.8)'; x.font = `28px ${text}`;
    x.fillText(label, cx, 1262);
  });
  x.textAlign = 'left';
  x.fillStyle = 'rgba(255,255,255,0.6)'; x.font = `24px ${text}`;
  x.textAlign = 'center';
  x.fillText(location.host + location.pathname.replace(/index\.html$/, ''), W / 2, 1320);
  x.textAlign = 'left';

  const blob = await new Promise((res) => cv.toBlob(res, 'image/png'));
  const file = new File([blob], t('shareFile'), { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: t('shareTitle'), text: `${t('shareText')}: ${shareURL()}` }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = t('shareFile');
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

// ================================================================ install (PWA)
let installEvt = null;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  installEvt = e;
  $('.install-btn').hidden = false;
});
$('.install-btn').addEventListener('click', async () => {
  if (!installEvt) return;
  installEvt.prompt();
  await installEvt.userChoice;
  installEvt = null;
  $('.install-btn').hidden = true;
});
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}

// ================================================================ start
function loadFromHash() {
  const m = location.hash.match(/^#r=([A-Za-z0-9+/]+)/);
  if (!m) return;
  const s = decodeState(m[1]);
  if (s) { fillForm(s.input); run(s.input, s.partner, false); }
}
window.addEventListener('hashchange', loadFromHash);
applyStatic();
loadFromHash();
