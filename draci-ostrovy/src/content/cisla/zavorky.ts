// Závorky do 100 jako v pracovním sešitě 2. ročníku: (74 − 5) − 9,
// 19 + (12 − 8), 63 − (10 − 5). Na vyšší úrovni dvě závorky a závorka
// s násobilkou 2, 3, 5 a 10: 5 × (7 − 3).

import type { Rng } from '../../core/rng';
import type { Level, SkillDef } from '../../core/types';
import { mk, num, speakMath, type ItemParts } from './common';

const ID = 'cisla.zavorky';

/** Úloha se závorkou: `inner` se počítá první. */
function item(key: string, prompt: string, inner: string, innerValue: number, rest: string, result: number, difficulty = 0): ItemParts {
  return {
    key,
    prompt: `${prompt} = ?`,
    speak: speakMath(`${prompt.replace(/\(/g, 'závorka ').replace(/\)/g, ' konec závorky')} = ?`),
    answer: num(result),
    hints: ['Nejdřív spočítej, co je v závorce.', `${inner} = ${innerValue}. Teď spočítej ${rest}.`],
    explanation: `${inner} = ${innerValue} a ${rest} = ${result}.`,
    difficulty,
  };
}

function level2(rng: Rng): ItemParts | null {
  const kind = rng.int(0, 3);
  if (kind === 0) {
    // (74 − 5) − 9
    const a = rng.int(30, 99);
    const b = rng.int(2, 9);
    const c = rng.int(2, 9);
    const i = a - b;
    return item(`a(${a}-${b})-${c}`, `(${a} − ${b}) − ${c}`, `${a} − ${b}`, i, `${i} − ${c}`, i - c);
  }
  if (kind === 1) {
    // 19 + (12 − 8)
    const b = rng.int(11, 19);
    const c = rng.int(2, 9);
    const i = b - c;
    const a = rng.int(10, 100 - i);
    return item(`b${a}+(${b}-${c})`, `${a} + (${b} − ${c})`, `${b} − ${c}`, i, `${a} + ${i}`, a + i);
  }
  if (kind === 2) {
    // 63 − (10 − 5)
    const b = rng.int(10, 20);
    const c = rng.int(2, 9);
    const i = b - c;
    const a = rng.int(i + 10, 99);
    return item(`c${a}-(${b}-${c})`, `${a} − (${b} − ${c})`, `${b} − ${c}`, i, `${a} − ${i}`, a - i);
  }
  // (36 + 8) − 7
  const a = rng.int(20, 80);
  const b = rng.int(2, 9);
  const c = rng.int(2, 9);
  const i = a + b;
  if (i > 100) return null;
  return item(`d(${a}+${b})-${c}`, `(${a} + ${b}) − ${c}`, `${a} + ${b}`, i, `${i} − ${c}`, i - c);
}

function level3(rng: Rng): ItemParts | null {
  const kind = rng.int(0, 3);
  if (kind === 0) {
    // 5 × (7 − 3)
    const t = rng.pick([2, 3, 5, 10]);
    const x = rng.int(6, 15);
    const y = rng.int(1, x - 2);
    const i = x - y;
    if (i > 10) return null;
    return item(`e${t}*(${x}-${y})`, `${t} × (${x} − ${y})`, `${x} − ${y}`, i, `${t} × ${i}`, t * i, 0.2);
  }
  if (kind === 1) {
    // (3 × 6) + 25
    const t = rng.pick([2, 3, 5, 10]);
    const b = rng.int(2, 10);
    const i = t * b;
    const c = rng.int(5, 100 - i);
    if (c < 5) return null;
    const plus = rng.chance(0.6);
    if (!plus && c > i) return item(`f${c}-(${t}*${b})`, `${c} − (${t} × ${b})`, `${t} × ${b}`, i, `${c} − ${i}`, c - i, 0.2);
    return item(`g(${t}*${b})+${c}`, `(${t} × ${b}) + ${c}`, `${t} × ${b}`, i, `${i} + ${c}`, i + c, 0.1);
  }
  if (kind === 2) {
    // 40 : (7 − 2)
    const t = rng.pick([2, 3, 5, 10]);
    const q = rng.int(2, 10);
    const x = rng.int(t + 1, t + 9);
    const y = x - t;
    return item(`h${t * q}:(${x}-${y})`, `${t * q} : (${x} − ${y})`, `${x} − ${y}`, t, `${t * q} : ${t}`, q, 0.3);
  }
  // (45 + 15) − (30 − 12): dvě závorky
  const a = rng.int(20, 60);
  const b = rng.int(5, 30);
  const c = rng.int(15, 40);
  const d = rng.int(2, 14);
  const l = a + b;
  const r = c - d;
  if (l > 100 || r < 1 || l - r < 0) return null;
  return {
    key: `k(${a}+${b})-(${c}-${d})`,
    prompt: `(${a} + ${b}) − (${c} − ${d}) = ?`,
    speak: speakMath(`závorka ${a} + ${b} konec závorky − závorka ${c} − ${d} konec závorky = ?`),
    answer: num(l - r),
    hints: ['Spočítej nejdřív obě závorky.', `${a} + ${b} = ${l} a ${c} − ${d} = ${r}. Teď spočítej ${l} − ${r}.`],
    explanation: `${a} + ${b} = ${l}, ${c} − ${d} = ${r} a ${l} − ${r} = ${l - r}.`,
    difficulty: 0.3,
  };
}

function generate(level: Level, rng: Rng) {
  for (let i = 0; i < 50; i++) {
    const p = level <= 2 ? level2(rng) : level3(rng);
    if (p) return mk(ID, level, p);
  }
  throw new Error(`${ID}: nepodařilo se vytvořit úlohu úrovně ${level}`);
}

export const zavorky: SkillDef = {
  id: ID,
  island: 'cisla',
  name: 'Závorky',
  description: 'Příklady se závorkou do 100: nejdřív závorka, pak zbytek. Na vyšší úrovni dvě závorky a závorka s násobilkou.',
  levels: [2, 3],
  rvp: { 2: ['M-3-1-04'], 3: ['M-3-1-04'] },
  ability: 'pocetni',
  generate,
};
