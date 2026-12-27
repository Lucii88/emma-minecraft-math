// Násobilka 2, 3, 5 a 10 a dělení těmito čísly v oboru do 100 – přesně to,
// co se 2. ročník učí před pololetím. Příklady, chybějící činitel, řady
// násobků, vajíčka v hnízdech, slovní úlohy (násobení, rozdělování na
// stejné díly i po skupinách), „patří do násobilky?“ a „co je víc?“.

import { choice, count, form, type Forms } from '../../core/czech';
import type { Rng } from '../../core/rng';
import type { Level, SkillDef } from '../../core/types';
import { CHARACTERS, mk, N, num, speakMath, v, type ItemParts } from './common';
import { tableHints } from './nasobeni';

const ID = 'cisla.nasobilka';
const TABLES = [2, 3, 5, 10] as const;

/** „je“ / „jsou“ podle počtu: 1 je, 2–4 jsou, 5+ je. */
const jeJsou = (n: number) => (n >= 2 && n <= 4 ? 'jsou' : 'je');

function times(a: number, b: number, difficulty = 0): ItemParts {
  const prompt = `${a} × ${b} = ?`;
  const hints = a === 0 || b === 0 ? ['Nula skupin, nebo skupiny po nule – kolik je to dohromady?'] : tableHints(a, b);
  return { key: `x${a}*${b}`, prompt, speak: speakMath(prompt), answer: num(a * b), hints, explanation: `${a} × ${b} = ${a * b}.`, difficulty };
}

function divide(n: number, d: number, difficulty = 0.1): ItemParts {
  const prompt = `${n} : ${d} = ?`;
  return {
    key: `d${n}:${d}`,
    prompt,
    speak: speakMath(prompt),
    answer: num(n / d),
    hints: [`Kolikrát se ${d} vejde do ${n}?`, `Hledej v násobilce čísla ${d}: ${d} × ? = ${n}.`],
    explanation: `${d} × ${n / d} = ${n}, proto ${n} : ${d} = ${n / d}.`,
    difficulty,
  };
}

/** 3 × _ = 18 (chybějící činitel vlevo i vpravo). */
function missingFactor(rng: Rng, t: number): ItemParts {
  const b = rng.int(2, 10);
  const left = rng.chance(0.5);
  const prompt = left ? `${t} × _ = ${t * b}` : `_ × ${t} = ${t * b}`;
  return {
    key: `c${left ? 'l' : 'r'}${t}*${b}`,
    prompt,
    speak: left ? `${t} krát kolik se rovná ${t * b}` : `kolik krát ${t} se rovná ${t * b}`,
    answer: num(b),
    hints: [`Počítej po ${t}, dokud nedojdeš k ${t * b}.`, `Je to totéž jako ${t * b} : ${t}.`],
    explanation: `${t} × ${b} = ${t * b}.`,
    difficulty: 0.15,
  };
}

/** 3, 6, _, 12, 15 – řada násobků s mezerou. */
function series(rng: Rng, t: number): ItemParts {
  const start = rng.int(1, 6);
  const xs = Array.from({ length: 5 }, (_, i) => (start + i) * t);
  const gap = rng.int(1, 4);
  const shown = xs.map((x, i) => (i === gap ? '_' : String(x)));
  return {
    key: `r${t}-${start}-${gap}`,
    prompt: `Doplň číslo, které chybí: ${shown.join(', ')}`,
    speak: `Doplň číslo, které chybí: ${shown.map((s) => (s === '_' ? 'kolik' : s)).join(', ')}`,
    answer: num(xs[gap]!),
    hints: ['O kolik roste každé další číslo?', `Čísla rostou vždy o ${t}.`],
    explanation: `Je to řada násobků čísla ${t}: ${xs.join(', ')}.`,
    difficulty: -0.1,
  };
}

function eggs(rng: Rng): ItemParts {
  const a = rng.pick([2, 3, 5]);
  const g = rng.int(2, 6);
  return {
    key: `e${g}*${a}`,
    prompt: `Dračice má ${count(g, N.hnizdo.acc)}. V každém hnízdě ${jeJsou(a)} ${count(a, N.vejce.nom)}. Kolik vajec je ve všech hnízdech dohromady?`,
    visual: { type: 'eggs', groups: g, perGroup: a },
    answer: num(a * g),
    hints: ['Kolik je hnízd a kolik vajec je v jednom?', `Je to ${g} × ${a}.`],
    explanation: `${g} × ${a} = ${a * g}.`,
    difficulty: -0.2,
  };
}

const KORUNA: Forms = ['koruna', 'koruny', 'korun'];

/** Slovní úlohy: násobení, rozdělování na stejné díly a po skupinách. */
function story(rng: Rng): ItemParts {
  const c = rng.pick(CHARACTERS);
  const t = rng.pick(TABLES);
  const k = rng.int(2, 10);
  const kind = rng.int(0, 5);
  if (kind === 0) {
    return {
      key: `s-jablka-${c.name}-${k}x${t}`,
      prompt: `${c.name} ${v(c, ['přinesl', 'přinesla'])} košíky s jablky. Košíků je ${k} a v každém ${jeJsou(t)} ${count(t, N.jablko.nom)}. Kolik jablek ${v(c, ['přinesl', 'přinesla'])}?`,
      answer: num(k * t),
      hints: ['Kolik je košíků a kolik jablek je v jednom?', `Násob: ${k} × ${t}.`],
      explanation: `${k} × ${t} = ${k * t}. ${c.name} ${v(c, ['přinesl', 'přinesla'])} ${count(k * t, N.jablko.acc)}.`,
    };
  }
  if (kind === 1) {
    return {
      key: `s-lode-${k}x${t}`,
      prompt: `K ostrovu plují lodě. Je jich ${k} a na každé sedí ${count(t, N.viking.nom)}. Kolik Vikingů pluje k ostrovu?`,
      answer: num(k * t),
      hints: ['Kolik je lodí a kolik Vikingů je na jedné?', `Násob: ${k} × ${t}.`],
      explanation: `${k} × ${t} = ${k * t}. K ostrovu pluje ${count(k * t, N.viking.nom)}.`,
    };
  }
  if (kind === 2) {
    const coin = rng.pick([2, 5, 10]);
    return {
      key: `s-mince-${c.name}-${k}x${coin}`,
      prompt: `${c.name} platí mincemi po ${coin} korunách. Dá jich ${k}. Kolik korun zaplatí?`,
      answer: num(k * coin, 'Kč'),
      hints: ['Kolik mincí dá a kolik korun má jedna mince?', `Násob: ${k} × ${coin}.`],
      explanation: `${k} × ${coin} = ${k * coin}. ${c.name} zaplatí ${count(k * coin, KORUNA)}.`,
    };
  }
  if (kind === 3) {
    // rozdělování na stejné díly
    const n = k * t;
    return {
      key: `s-kose-${c.name}-${n}:${t}`,
      prompt: `${c.name} ${v(c, ['rozdělil', 'rozdělila'])} ${count(n, N.jablko.acc)} spravedlivě do ${t} košů. Kolik jablek je v jednom koši?`,
      answer: num(k),
      hints: ['Všechny koše mají stejně. Na kolik dílů dělíš?', `Děl: ${n} : ${t}.`],
      explanation: `${n} : ${t} = ${k}, protože ${t} × ${k} = ${n}.`,
      difficulty: 0.2,
    };
  }
  if (kind === 4) {
    // po skupinách
    const n = k * t;
    return {
      key: `s-rady-${c.name}-${n}:${t}`,
      prompt: `${c.name} ${v(c, ['rovnal', 'rovnala'])} ${count(n, N.kaminek.acc)} do řad po ${t}. Kolik řad ${v(c, ['udělal', 'udělala'])}?`,
      answer: num(k),
      hints: [`Kolikrát se ${t} vejde do ${n}?`, `Děl: ${n} : ${t}.`],
      explanation: `${n} : ${t} = ${k}. ${c.name} ${v(c, ['udělal', 'udělala'])} ${k} ${form(k, ['řadu', 'řady', 'řad'])}.`,
      difficulty: 0.2,
    };
  }
  const n = k * t;
  return {
    key: `s-ryby-${n}:${t}`,
    prompt: `Dráčata dostala ${count(n, N.ryba.acc)}. Dráčat je ${t} a každé dostane stejně. Kolik ryb dostane jedno dráče?`,
    answer: num(k),
    hints: ['Ryby se dělí spravedlivě. Na kolik dílů?', `Děl: ${n} : ${t}.`],
    explanation: `${n} : ${t} = ${k}. Každé dráče dostane ${count(k, N.ryba.acc)}.`,
    difficulty: 0.2,
  };
}

/** Které číslo patří do násobilky t? Chybné možnosti do násobilky t nepatří. */
function belongs(rng: Rng): ItemParts {
  const t = rng.pick(TABLES);
  const correct = t * rng.int(2, 10);
  const pool: number[] = [];
  for (let x = Math.max(4, correct - 12); x <= Math.min(100, correct + 12); x++) if (x % t !== 0) pool.push(x);
  const wrong = rng.shuffle(pool).slice(0, 3);
  const hint =
    t === 2 ? 'V násobilce dvou jsou jen sudá čísla.' : t === 5 ? 'Čísla z násobilky pěti končí na 0 nebo na 5.' : t === 10 ? 'Čísla z násobilky deseti končí nulou.' : 'Zkus u každého čísla, jestli ho poskládáš z trojic.';
  return {
    key: `b${t}-${correct}-${[...wrong].sort((x, y) => x - y).join('.')}`,
    prompt: `Které číslo patří do násobilky ${t}?`,
    answer: choice(rng, String(correct), wrong.map(String)),
    hints: [hint],
    explanation: `${correct} = ${t} × ${correct / t}. Ostatní čísla do násobilky ${t} nepatří.`,
    difficulty: 0.1,
  };
}

/** Co je víc: 3 × 7, nebo 2 × 10? */
function compare(rng: Rng): ItemParts | null {
  const a = rng.pick(TABLES);
  const b = rng.int(2, 10);
  const c = rng.pick(TABLES);
  const d = rng.int(2, 10);
  if (a === c || (a === d && b === c)) return null;
  const x = a * b;
  const y = c * d;
  if (Math.abs(x - y) > 8) return null;
  const left = `${a} × ${b}`;
  const right = `${c} × ${d}`;
  const same = 'Obojí stejně';
  const correct = x > y ? left : y > x ? right : same;
  return {
    key: `v${a}*${b}-${c}*${d}`,
    prompt: `Co je víc: ${left}, nebo ${right}?`,
    speak: `Co je víc: ${speakMath(left)}, nebo ${speakMath(right)}?`,
    answer: choice(rng, correct, [left, right, same].filter((o) => o !== correct)),
    hints: ['Spočítej obě násobení zvlášť a pak porovnej.'],
    explanation: `${left} = ${x} a ${right} = ${y}. ${x === y ? 'Vyjde to stejně.' : `Víc je ${x > y ? left : right}.`}`,
    difficulty: 0.1,
  };
}

function attempt(level: Level, rng: Rng): ItemParts | null {
  const r = rng.int(0, 99);
  const t = rng.pick(TABLES);
  if (level <= 2) {
    if (r < 32) {
      const b = rng.chance(0.06) ? 0 : rng.int(1, 10);
      return rng.chance(0.5) ? times(t, b) : times(b, t);
    }
    if (r < 55) return divide(t * rng.int(1, 10), t);
    if (r < 70) return missingFactor(rng, t);
    if (r < 85) return eggs(rng);
    return series(rng, t);
  }
  // L3: všechno promíchané, slovní úlohy a úvahy
  if (r < 15) {
    const b = rng.int(2, 10);
    return rng.chance(0.5) ? times(t, b, 0.1) : divide(t * b, t, 0.2);
  }
  if (r < 25) {
    // chybějící dělitel: 40 : _ = 8
    const q = rng.int(2, 10);
    const n = t * q;
    return {
      key: `dc${n}:${t}`,
      prompt: `${n} : _ = ${q}`,
      speak: `${n} děleno kolik se rovná ${q}`,
      answer: num(t),
      hints: [`Kterým číslem vynásobíš ${q}, aby vyšlo ${n}?`],
      explanation: `${n} : ${t} = ${q}, protože ${t} × ${q} = ${n}.`,
      difficulty: 0.3,
    };
  }
  if (r < 60) return story(rng);
  if (r < 75) return belongs(rng);
  if (r < 90) return compare(rng);
  return missingFactor(rng, t);
}

function generate(level: Level, rng: Rng) {
  for (let i = 0; i < 50; i++) {
    const p = attempt(level, rng);
    if (p) return mk(ID, level, p);
  }
  throw new Error(`${ID}: nepodařilo se vytvořit úlohu úrovně ${level}`);
}

export const nasobilka: SkillDef = {
  id: ID,
  island: 'cisla',
  name: 'Násobilka 2, 3, 5 a 10',
  description: 'Násobení a dělení čísly 2, 3, 5 a 10 do 100: příklady, chybějící číslo, řady násobků, vajíčka v hnízdech a slovní úlohy.',
  levels: [2, 3],
  rvp: { 2: ['M-3-1-04'], 3: ['M-3-1-04', 'M-3-1-05'] },
  ability: 'pocetni',
  generate,
};
