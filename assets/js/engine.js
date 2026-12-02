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

// Kua uses the Chinese solar year, which starts at Li Chun (around 4 February).
export function kua(d, m, y, gender) {
  if (gender !== 'male' && gender !== 'female') return null;
  const beforeLiChun = m === 1 || (m === 2 && d < 4);
  const solarYear = beforeLiChun ? y - 1 : y;
  const yr = reduce(digitSum(solarYear));
  let raw = gender === 'male' ? 11 - yr : 4 + yr;
  let value = reduce(raw);
  let fromFive = false;
  if (value === 5) {
    fromFive = true;
    value = gender === 'male' ? 2 : 8;
  }
  const nearCusp = m === 2 && d >= 3 && d <= 5;
  return { value, solarYear, yearReduced: yr, raw, fromFive, adjusted: beforeLiChun, nearCusp, gender };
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
  const karmic = [];
  if (KARMIC_DEBT.includes(core.driver.chain[0])) karmic.push({ where: 'driver', n: core.driver.chain[0] });
  core.conductor.chain.forEach((n) => KARMIC_DEBT.includes(n) && karmic.push({ where: 'conductor', n }));
  if (name) name.chain.forEach((n) => KARMIC_DEBT.includes(n) && karmic.push({ where: 'name', n }));

  const master = [];
  if (MASTER.includes(core.driver.chain[0])) master.push({ where: 'driver', n: core.driver.chain[0] });
  core.conductor.chain.forEach((n) => MASTER.includes(n) && master.push({ where: 'conductor', n }));
  if (name) name.chain.forEach((n) => MASTER.includes(n) && master.push({ where: 'name', n }));
  return { karmic, master };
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

export function compute({ name, d, m, y, gender, method = 'vedic', year = new Date().getFullYear() }) {
  if (!isValidDate(d, m, y)) throw new Error('invalid-date');
  const core = { driver: driver(d), conductor: conductor(d, m, y), kua: kua(d, m, y, gender) };
  const grid = buildGrid({ d, m, y }, core, method);
  const nm = nameNumber(name);
  const py = [0, 1, 2].map((i) => ({ year: year + i, ...personalYear(d, m, year + i) }));
  return {
    input: { name, d, m, y, gender, method, year },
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
