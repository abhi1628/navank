// Navank — calculation engine.
// Pure functions only: no DOM access, so it can be tested in Node.

export const LO_SHU_LAYOUT = [
  [4, 9, 2],
  [3, 5, 7],
  [8, 1, 6],
];

// Chaldean letter values (no letter carries 9).
export const CHALDEAN = {
  A: 1, I: 1, J: 1, Q: 1, Y: 1,
  B: 2, K: 2, R: 2,
  C: 3, G: 3, L: 3, S: 3,
  D: 4, M: 4, T: 4,
  E: 5, H: 5, N: 5, X: 5,
  U: 6, V: 6, W: 6,
  O: 7, Z: 7,
  F: 8, P: 8,
};

export const PLANET = { 1: 'Sun', 2: 'Moon', 3: 'Jupiter', 4: 'Rahu', 5: 'Mercury', 6: 'Venus', 7: 'Ketu', 8: 'Saturn', 9: 'Mars' };

// Natural (naisargika) friendships between grahas, as used in Vedic astrology.
// Each planet's own view of the others. Rahu and Ketu follow the common rule:
// friends Mercury, Venus, Saturn; enemies Sun, Moon, Mars; Jupiter neutral.
const FRIENDS = {
  Sun: { f: ['Moon', 'Mars', 'Jupiter'], e: ['Venus', 'Saturn', 'Rahu', 'Ketu'] },
  Moon: { f: ['Sun', 'Mercury'], e: ['Rahu', 'Ketu'] },
  Mars: { f: ['Sun', 'Moon', 'Jupiter'], e: ['Mercury', 'Rahu', 'Ketu'] },
  Mercury: { f: ['Sun', 'Venus', 'Rahu', 'Ketu'], e: ['Moon'] },
  Jupiter: { f: ['Sun', 'Moon', 'Mars'], e: ['Mercury', 'Venus'] },
  Venus: { f: ['Mercury', 'Saturn', 'Rahu', 'Ketu'], e: ['Sun', 'Moon'] },
  Saturn: { f: ['Mercury', 'Venus', 'Rahu', 'Ketu'], e: ['Sun', 'Moon', 'Mars'] },
  Rahu: { f: ['Mercury', 'Venus', 'Saturn'], e: ['Sun', 'Moon', 'Mars'] },
  Ketu: { f: ['Mercury', 'Venus', 'Saturn'], e: ['Sun', 'Moon', 'Mars'] },
};

export const ELEMENT = { 1: 'Water', 2: 'Earth', 3: 'Wood', 4: 'Wood', 5: 'Earth', 6: 'Metal', 7: 'Metal', 8: 'Earth', 9: 'Fire' };

export const PLANES = [
  { id: 'mental', cells: [4, 9, 2], kind: 'row' },
  { id: 'emotional', cells: [3, 5, 7], kind: 'row' },
  { id: 'practical', cells: [8, 1, 6], kind: 'row' },
  { id: 'thought', cells: [4, 3, 8], kind: 'column' },
  { id: 'will', cells: [9, 5, 1], kind: 'column' },
  { id: 'action', cells: [2, 7, 6], kind: 'column' },
  { id: 'golden', cells: [4, 5, 6], kind: 'diagonal' },
  { id: 'silver', cells: [2, 5, 8], kind: 'diagonal' },
];

export const COMBOS = [
  { id: 'prosperity', cells: [1, 6, 8] },
  { id: 'researcher', cells: [7, 9] },
  { id: 'creative', cells: [3, 6] },
  { id: 'visionary', cells: [1, 9] },
  { id: 'technician', cells: [4, 7] },
  { id: 'provider', cells: [6, 8] },
];

export const KARMIC_DEBT = [13, 14, 16, 19];
export const MASTER = [11, 22, 33];

// ---------- helpers ----------

export const digitSum = (n) => String(Math.abs(n)).split('').reduce((a, d) => a + Number(d), 0);

// Reduce a number to one digit, keeping every intermediate step.
export function reduceChain(n) {
  const chain = [n];
  while (n > 9) {
    n = digitSum(n);
    chain.push(n);
  }
  return chain;
}

export const reduce = (n) => reduceChain(n).at(-1);

export function isValidDate(d, m, y) {
  if (!Number.isInteger(d) || !Number.isInteger(m) || !Number.isInteger(y)) return false;
  if (y < 1800 || y > 2200 || m < 1 || m > 12 || d < 1) return false;
  const dim = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return d <= dim;
}

// ---------- core numbers ----------

export function driver(day) {
  const chain = reduceChain(day);
  return { value: chain.at(-1), chain };
}

// Conductor: sum of every digit of the full date, then reduced.
export function conductor(d, m, y) {
  const digits = `${d}${m}${y}`.split('').map(Number);
  const total = digits.reduce((a, b) => a + b, 0);
  const chain = reduceChain(total);
  return { value: chain.at(-1), chain, digits: digits.filter((x) => x !== 0), total };
}

// ---------- Li Chun (start of the Chinese solar year) ----------
// Apparent solar longitude, low-precision method (Meeus ch. 25), good to ~0.01°,
// i.e. about 15 minutes in the time of the solar term.
function sunLongitude(ms) {
  const jd = ms / 86400000 + 2440587.5;
  const T = (jd - 2451545) / 36525;
  const rad = Math.PI / 180;
  const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
  const M = (357.52911 + 35999.05029 * T - 0.0001537 * T * T) * rad;
  const C = (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(M)
    + (0.019993 - 0.000101 * T) * Math.sin(2 * M) + 0.000289 * Math.sin(3 * M);
  const omega = (125.04 - 1934.136 * T) * rad;
  const lambda = L0 + C - 0.00569 - 0.00478 * Math.sin(omega);
  return ((lambda % 360) + 360) % 360;
}

// Moment (UTC milliseconds) when the Sun reaches 315°, early February.
export function liChun(year) {
  let lo = Date.UTC(year, 0, 30), hi = Date.UTC(year, 1, 8);
  const f = (t) => ((sunLongitude(t) - 315 + 540) % 360) - 180;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (f(mid) < 0) lo = mid; else hi = mid;
  }
  return Math.round((lo + hi) / 2);
}

// Li Chun as a local calendar date and clock time (default India, UTC+5:30).
export function liChunLocal(year, offsetMin = 330) {
  const t = new Date(liChun(year) + offsetMin * 60000);
  return {
    d: t.getUTCDate(), m: t.getUTCMonth() + 1,
    time: `${String(t.getUTCHours()).padStart(2, '0')}:${String(t.getUTCMinutes()).padStart(2, '0')}`,
  };
}

function kuaFromYear(solarYear, gender) {
  const yr = reduce(digitSum(solarYear));
  const raw = gender === 'male' ? 11 - yr : 4 + yr;
  let value = reduce(raw);
  let fromFive = false;
  if (value === 5) {
    fromFive = true;
    value = gender === 'male' ? 2 : 8;
  }
  return { value, yearReduced: yr, raw, fromFive };
}

// Kua uses the Chinese solar year, which starts at Li Chun (3, 4 or 5 February).
// On the Li Chun day itself the result depends on birth time: `cusp` is 'before' or 'after'.
export function kua(d, m, y, gender, cusp = 'after') {
  if (gender !== 'male' && gender !== 'female') return null;
  const lc = liChunLocal(y);
  const onCusp = m === lc.m && d === lc.d;
  const before = m < lc.m || (m === lc.m && d < lc.d) || (onCusp && cusp === 'before');
  const solarYear = before ? y - 1 : y;
  const res = kuaFromYear(solarYear, gender);
  const other = onCusp ? kuaFromYear(before ? y : y - 1, gender).value : null;
  return { ...res, solarYear, adjusted: before, onCusp, cusp: onCusp ? cusp : null, liChun: lc, otherValue: other, gender };
}

// ---------- the grid ----------
// method 'vedic': date digits + Driver (only when the day has two non-zero digits)
//                 + Conductor + Kua.  method 'classical': date digits only.
export function buildGrid({ d, m, y }, core, method = 'vedic') {
  const counts = Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => [n, 0]));
  const sources = Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => [n, []]));
  const add = (n, src) => {
    if (n < 1 || n > 9) return;
    counts[n] += 1;
    sources[n].push(src);
  };
  `${d}${m}${y}`.split('').map(Number).forEach((n) => add(n, 'date'));

  const added = { driver: false, conductor: false, kua: false };
  if (method === 'vedic') {
    const dayHasTwoDigits = d >= 11 && d % 10 !== 0;
    if (dayHasTwoDigits) {
      add(core.driver.value, 'driver');
      added.driver = true;
    }
    add(core.conductor.value, 'conductor');
    added.conductor = true;
    if (core.kua) {
      add(core.kua.value, 'kua');
      added.kua = true;
    }
  }
  return { counts, sources, added, method };
}

export function analysePlanes(counts) {
  return PLANES.map((p) => {
    const present = p.cells.filter((n) => counts[n] > 0);
    const status = present.length === 3 ? 'full' : present.length === 0 ? 'empty' : 'partial';
    return { ...p, present, missing: p.cells.filter((n) => counts[n] === 0), status };
  });
}

export function analyseCombos(counts) {
  return COMBOS.map((c) => ({ ...c, active: c.cells.every((n) => counts[n] > 0) }));
}

export function elementBalance(counts) {
  const bal = { Water: 0, Wood: 0, Fire: 0, Earth: 0, Metal: 0 };
  for (let n = 1; n <= 9; n++) bal[ELEMENT[n]] += counts[n];
  return bal;
}

// ---------- name (Chaldean) ----------

export function nameNumber(fullName) {
  const clean = (fullName || '').toUpperCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const words = clean.split(/[^A-Z]+/).filter(Boolean);
  if (!words.length) return null;
  const parts = words.map((w) => {
    const letters = w.split('').map((ch) => ({ ch, v: CHALDEAN[ch] }));
    const total = letters.reduce((a, l) => a + l.v, 0);
    return { word: w, letters, total, reduced: reduce(total) };
  });
  const total = parts.reduce((a, p) => a + p.total, 0);
  const chain = reduceChain(total);
  // Compound meanings run 10–52; larger totals are reduced once to land in range.
  let compound = total;
  while (compound > 52) compound = digitSum(compound);
  const present = new Set(parts.flatMap((p) => p.letters.map((l) => l.v)));
  const missingInName = [1, 2, 3, 4, 5, 6, 7, 8].filter((n) => !present.has(n));
  return { parts, total, chain, value: chain.at(-1), compound: compound >= 10 ? compound : null, missingInName };
}

// ---------- relationships ----------

function view(a, b) {
  const pa = PLANET[a];
  const pb = PLANET[b];
  if (pa === pb) return 'same';
  if (FRIENDS[pa].f.includes(pb)) return 'friend';
  if (FRIENDS[pa].e.includes(pb)) return 'enemy';
  return 'neutral';
}

// Combine both planets' views into one verdict.
export function relation(a, b) {
  if (a === b) return { verdict: 'same', ab: 'same', ba: 'same' };
  const ab = view(a, b);
  const ba = view(b, a);
  const pair = [ab, ba].sort().join('+');
  const verdict = {
    'friend+friend': 'friendly',
    'friend+neutral': 'supportive',
    'neutral+neutral': 'neutral',
    'enemy+friend': 'mixed',
    'enemy+neutral': 'strained',
    'enemy+enemy': 'opposed',
  }[pair];
  return { verdict, ab, ba };
}

export function friendsOf(n) {
  return [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => x !== n && view(n, x) === 'friend');
}
export function enemiesOf(n) {
  return [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => x !== n && view(n, x) === 'enemy');
}

// ---------- time cycles ----------

// Personal year runs on the calendar year (the common Indian convention).
export function personalYear(d, m, year) {
  const total = digitSum(d) + digitSum(m) + digitSum(year);
  const chain = reduceChain(total);
  return { value: chain.at(-1), chain };
}

export function personalMonth(py, month) {
  return reduce(py + month);
}

// ---------- special numbers ----------

export function flags(core, name) {
  // Every step of each chain is checked, so a day of 29 (29 › 11 › 2) shows Master 11.
  const chains = [['driver', core.driver.chain], ['conductor', core.conductor.chain]];
  if (name) chains.push(['name', name.chain]);
  const find = (set) => chains.flatMap(([where, chain]) => chain.filter((n) => set.includes(n)).map((n) => ({ where, n })));
  return { karmic: find(KARMIC_DEBT), master: find(MASTER) };
}

// Any number (phone, house, vehicle): total of its digits.
export function numberCheck(str) {
  const digits = (str || '').replace(/\D/g, '');
  if (!digits) return null;
  const total = digits.split('').reduce((a, b) => a + Number(b), 0);
  const chain = reduceChain(total);
  return { digits, total, chain, value: chain.at(-1) };
}

// ---------- everything at once ----------

export function compute({ name, d, m, y, gender, method = 'vedic', cusp = 'after', year = new Date().getFullYear() }) {
  if (!isValidDate(d, m, y)) throw new Error('invalid-date');
  const core = { driver: driver(d), conductor: conductor(d, m, y), kua: kua(d, m, y, gender, cusp) };
  const grid = buildGrid({ d, m, y }, core, method);
  const nm = nameNumber(name);
  const py = [0, 1, 2].map((i) => ({ year: year + i, ...personalYear(d, m, year + i) }));
  return {
    input: { name, d, m, y, gender, method, cusp, year },
    core,
    grid,
    planes: analysePlanes(grid.counts),
    combos: analyseCombos(grid.counts),
    elements: elementBalance(grid.counts),
    name: nm,
    flags: flags(core, nm),
    relations: {
      driverConductor: relation(core.driver.value, core.conductor.value),
      nameDriver: nm ? relation(nm.value, core.driver.value) : null,
      nameConductor: nm ? relation(nm.value, core.conductor.value) : null,
    },
    personalYears: py,
    months: Array.from({ length: 12 }, (_, i) => ({ month: i + 1, value: personalMonth(py[0].value, i + 1) })),
  };
}

// ---------- scoring helpers ----------

export const VERDICT_SCORE = { friendly: 2, same: 2, supportive: 1, neutral: 0, mixed: 0, strained: -1, opposed: -2 };
const vs = (a, b) => VERDICT_SCORE[relation(a, b).verdict];

// ---------- lucky dates ----------
// A date is rated by how its day number (day reduced) and its full total
// (all digits of the date reduced) relate to the person's Driver.
export function rateDate(day, month, year, driverValue) {
  const dayNum = reduce(day);
  const total = reduce(digitSum(day) + digitSum(month) + digitSum(year));
  const score = vs(dayNum, driverValue) + vs(total, driverValue);
  const rating = score >= 3 ? 'best' : score >= 1 ? 'good' : score <= -2 ? 'avoid' : 'neutral';
  return { dayNum, total, score, rating };
}

export function monthCalendar(year, month, person) {
  const days = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const firstWeekday = new Date(Date.UTC(year, month - 1, 1)).getUTCDay(); // 0 = Sunday
  const py = personalYear(person.d, person.m, year).value;
  const pm = personalMonth(py, month);
  return {
    year, month, firstWeekday, personalYear: py, personalMonth: pm,
    days: Array.from({ length: days }, (_, i) => ({
      day: i + 1,
      personalDay: reduce(pm + i + 1),
      ...rateDate(i + 1, month, year, person.driver),
    })),
  };
}

// ---------- two-person compatibility ----------

export function compatibility(a, b) {
  const A = a.core, B = b.core;
  const pairs = [
    { id: 'driver', a: A.driver.value, b: B.driver.value },
    { id: 'conductor', a: A.conductor.value, b: B.conductor.value },
    { id: 'aDriverBConductor', a: A.driver.value, b: B.conductor.value },
    { id: 'bDriverAConductor', a: B.driver.value, b: A.conductor.value },
  ].map((p) => ({ ...p, ...relation(p.a, p.b) }));
  // Driver pair counts double: it is the day-to-day chemistry.
  const weights = [2, 1, 1, 1];
  const raw = pairs.reduce((s, p, i) => s + VERDICT_SCORE[p.verdict] * weights[i], 0);
  const score = Math.round(((raw + 10) / 20) * 100); // -10..10 -> 0..100
  const level = score >= 75 ? 'strong' : score >= 60 ? 'good' : score >= 45 ? 'workable' : score >= 30 ? 'effort' : 'hard';

  const ca = a.grid.counts, cb = b.grid.counts;
  const all = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  const combined = Object.fromEntries(all.map((n) => [n, ca[n] + cb[n]]));
  const aGets = all.filter((n) => !ca[n] && cb[n]);
  const bGets = all.filter((n) => ca[n] && !cb[n]);
  const neither = all.filter((n) => !ca[n] && !cb[n]);
  const pa = analysePlanes(ca), pb = analysePlanes(cb), pc = analysePlanes(combined);
  const newLines = pc.filter((p, i) => p.status === 'full' && pa[i].status !== 'full' && pb[i].status !== 'full').map((p) => p.id);
  return { pairs, score, level, combined, aGets, bGets, neither, newLines };
}

// ---------- name spelling suggestions ----------

const VOWELS = new Set(['A', 'E', 'I', 'O', 'U']);
// Cheiro's compounds read as fortunate / cautionary.
export const COMPOUND_GOOD = [10, 14, 15, 19, 21, 23, 24, 27, 32, 33, 36, 37, 41, 42, 45, 46, 50];
export const COMPOUND_CAUTION = [12, 16, 18, 22, 26, 28, 29, 35, 38, 43, 44, 47, 52];

function spellingEdits(word) {
  const w = word.toUpperCase();
  const out = new Set();
  for (let i = 0; i < w.length; i++) {
    const ch = w[i];
    // double a letter (not a third copy)
    if (w[i + 1] !== ch && w[i - 1] !== ch && ch !== 'H' && w[i + 1] !== 'H' && 'AEIOULMNRST'.includes(ch)) out.add(w.slice(0, i + 1) + ch + w.slice(i + 1));
    // drop one letter of a doubled pair
    if (w[i + 1] === ch) out.add(w.slice(0, i) + w.slice(i + 1));
    // add an H after a consonant (Bharat / Bhaarat style transliterations)
    if (!VOWELS.has(ch) && ch !== 'H' && w[i + 1] !== 'H' && 'BDGJKT'.includes(ch)) out.add(w.slice(0, i + 1) + 'H' + w.slice(i + 1));
    // drop an H that follows a consonant
    if (ch === 'H' && i > 0 && !VOWELS.has(w[i - 1])) out.add(w.slice(0, i) + w.slice(i + 1));
  }
  const swaps = [['EE', 'I'], ['I', 'EE'], ['OO', 'U'], ['U', 'OO'], ['W', 'V'], ['V', 'W'], ['Y', 'I'], ['I', 'Y'], ['C', 'K'], ['AA', 'A'], ['A', 'AA']];
  for (const [from, to] of swaps) {
    let idx = w.indexOf(from);
    while (idx !== -1) {
      out.add(w.slice(0, idx) + to + w.slice(idx + from.length));
      idx = w.indexOf(from, idx + 1);
    }
  }
  if (!VOWELS.has(w.at(-1))) out.add(w + 'A');
  if (w.endsWith('A') && w.length > 3) out.add(w.slice(0, -1));
  out.delete(w);
  return [...out].filter((x) => x.length >= 2);
}

const titleCase = (s) => s.charAt(0) + s.slice(1).toLowerCase();

export function scoreName(fullName, driverValue, conductorValue) {
  const nm = nameNumber(fullName);
  if (!nm) return null;
  const tone = nm.compound && COMPOUND_GOOD.includes(nm.compound) ? 1 : nm.compound && COMPOUND_CAUTION.includes(nm.compound) ? -2 : 0;
  const score = vs(nm.value, driverValue) + vs(nm.value, conductorValue) + tone;
  return { nm, score, tone };
}

export function nameSuggestions(fullName, driverValue, conductorValue, wordIndex = 0, limit = 8) {
  const words = (fullName || '').trim().split(/\s+/).filter(Boolean);
  if (!words.length || !words[wordIndex] || !/^[A-Za-z]+$/.test(words[wordIndex])) return null;
  const base = scoreName(fullName, driverValue, conductorValue);
  const seen = new Set();
  const list = [];
  for (const edit of spellingEdits(words[wordIndex])) {
    const variantWord = titleCase(edit);
    const variant = words.map((w, i) => (i === wordIndex ? variantWord : w)).join(' ');
    if (seen.has(variant)) continue;
    seen.add(variant);
    const r = scoreName(variant, driverValue, conductorValue);
    if (r && r.score > base.score) list.push({ name: variant, word: variantWord, ...r });
  }
  list.sort((a, b) => b.score - a.score || a.word.length - b.word.length);
  return { base, words, wordIndex, suggestions: list.slice(0, limit) };
}
