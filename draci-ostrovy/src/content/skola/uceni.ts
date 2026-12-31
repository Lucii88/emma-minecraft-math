// Učení slovíček na test: hra si u každého slova pamatuje, kam se hráčka
// dostala, a vede ji po žebříku – nejdřív se slovo naučí, teprve pak ho
// píše zpaměti:
//   1. opis: obrázek, velké psané slovo, poslech, česky – a opíše ho,
//   2. poznej: ze tří napsaných slov najde to, které slyší,
//   3. slož: poskládá ho z písmen (jen slova s pěti a víc písmeny),
//   4. zpaměti: napíše ho podle obrázku nebo českého slova.
// Správně napoprvé = o krok výš, chyba = o krok níž. Zpaměti se píše až
// v dalším letu (ne hned po opisu), umí-slova se vrací na opakování.

import { buildItem, type Spec } from '../../core/bank';
import type { Rng } from '../../core/rng';
import { PAUSE } from '../../core/speech';
import type { Item, LearnContext, LearnStep, Level, SkillDef, WordProgress } from '../../core/types';
import { knows, stepOf, stepsOf } from '../../core/words';
import { key } from './common';
import { WORDS, type Word } from './ucivo';

const ID = 'skola.uceni';

/** Slovíčka na test (12. 1.) přesně podle seznamu ze školy, v jeho pořadí. */
export const TEST_WORDS: readonly string[] = [
  'bag', 'book', 'chair', 'classroom', 'crayon', 'desk', 'pen', 'pencil', 'pencil case', 'rubber', 'teacher',
  'board', 'bookcase', 'cupboard', 'door', 'paper', 'playground', 'ruler', 'wall', 'window',
  'arm', 'body', 'ear', 'eye', 'face', 'foot', 'hair', 'hand', 'head', 'leg', 'mouth', 'nose', 'tail',
];

const MINUTE = 60 * 1000;
/** Zpaměti až v jiném letu než opis a skládání. */
const RECALL_GAP = 30 * MINUTE;
/** Slovo, které už umí, se vrátí na opakování po necelém dni, pak po
 *  dvou, čtyřech a nejvýš osmi dnech (podle počtu dalších úspěchů). */
const REVIEW_GAP = 20 * 60 * MINUTE;
const reviewGap = (en: string, p: WordProgress) => REVIEW_GAP * 2 ** Math.min(3, Math.max(0, (p.ok ?? 0) - stepsOf(en).length));
/** Kolik slov se najednou učí (po opisu, ještě ne zpaměti). */
const EARLY_MAX = 4;

const wordOf = (en: string): Word => {
  const w = WORDS.find((x) => x.en === en);
  if (!w) throw new Error(`${ID}: slovo ${en} chybí v učivu`);
  return w;
};

/** Slovo z id úlohy (`skola.uceni:1:poznej-pencil-case--pen--book` → pencil case). */
export function wordInId(id: string): string | undefined {
  const k = (id.split(':')[2] ?? '').split('--')[0]!.replace(/^(opis|poznej|sloz|zpameti)-/, '');
  return TEST_WORDS.find((en) => key(en) === k);
}

/** Které slovo a krok teď: nová slova po jednom, dokud se jich najednou
 *  neučí moc; slova, která čekají na psaní zpaměti, až po pauze; nedávná
 *  slova (poslední dvě úlohy) se hned neopakují. */
export function pickLearnWord(ctx: LearnContext, rng: Rng): { en: string; step: LearnStep } {
  const recentWords = ctx.recent.slice(-2).map(wordInId).filter(Boolean) as string[];
  const fresh = (en: string) => !recentWords.includes(en);
  const p = (en: string) => ctx.words[en];
  const byLast = (a: string, b: string) => (p(a)?.last ?? 0) - (p(b)?.last ?? 0);
  const learning = (en: string) => !!p(en) && !knows(en, p(en));

  // Rozpracovaná slova: poznávání a skládání (hned za opisem).
  const early = TEST_WORDS.filter((en) => learning(en) && ['poznej', 'sloz'].includes(stepOf(en, p(en))));
  // Čekají na psaní zpaměti – až po pauze (v dalším letu).
  const recall = TEST_WORDS.filter((en) => learning(en) && stepOf(en, p(en)) === 'zpameti' && ctx.now - p(en)!.last >= RECALL_GAP).sort(byLast);
  // Umí – opakování s rostoucí pauzou (den, dva, čtyři…).
  const review = TEST_WORDS.filter((en) => knows(en, p(en)) && ctx.now - p(en)!.last >= reviewGap(en, p(en)!)).sort(byLast);
  const waiting = TEST_WORDS.filter((en) => !p(en) || stepOf(en, p(en)) === 'opis');

  const choose = (en: string) => ({ en, step: stepOf(en, p(en)) });
  const earlyFresh = early.filter(fresh).sort(byLast);
  const recallFresh = recall.filter(fresh);
  const reviewFresh = review.filter(fresh);
  const newWord = waiting.find(fresh);

  // Po seznámení s novým slovem radši procvičit rozpracované než další nové.
  const lastWasOpis = /:opis-/.test(ctx.recent[ctx.recent.length - 1] ?? '');
  if (recallFresh.length && rng.chance(0.6)) return choose(recallFresh[0]!);
  if (lastWasOpis && earlyFresh.length) return choose(earlyFresh[0]!);
  if (newWord && early.length < EARLY_MAX) return choose(newWord);
  if (earlyFresh.length) return choose(earlyFresh[0]!);
  if (recallFresh.length) return choose(recallFresh[0]!);
  if (reviewFresh.length && (rng.chance(0.3) || !newWord)) return choose(reviewFresh[0]!);
  if (newWord) return choose(newWord);
  if (reviewFresh.length) return choose(reviewFresh[0]!);
  // Všechno ostatní je nedávné nebo čeká na pauzu: zopakuj nejdéle neviděné.
  const any = TEST_WORDS.filter(fresh).sort(byLast);
  return choose(any[0] ?? TEST_WORDS[0]!);
}

/** Podobná slova ze seznamu (stejné první písmeno nebo podobná délka). */
function lookalikes(rng: Rng, target: string): string[] {
  const others = TEST_WORDS.filter((en) => en !== target);
  const score = (en: string) => (en[0] === target[0] ? 0 : 2) + Math.abs(en.length - target.length) * 0.5 + rng.next();
  return [...others].sort((a, b) => score(a) - score(b)).slice(0, 2);
}

/** Nápověda, která odliší správné slovo od ostatních (a neprozradí ho celé). */
function telltale(en: string, others: string[]): string {
  if (others.every((o) => o[0] !== en[0])) return `Začíná na ${en[0]}.`;
  const last = en[en.length - 1]!;
  if (others.every((o) => o[o.length - 1] !== last)) return `Končí na ${last}.`;
  const len = en.replace(/ /g, '').length;
  if (others.every((o) => o.replace(/ /g, '').length !== len)) return `Má ${len} ${len >= 2 && len <= 4 ? 'písmena' : 'písmen'}.`;
  return `Začíná na ${en.slice(0, 2)}.`;
}

const sayTwice = (en: string) => `${en}.${PAUSE}${en}.`;

function spec(w: Word, step: LearnStep, rng: Rng): Spec {
  const pic = w.pic;
  const k = key(w.en);
  const letters = [...w.en].filter((c) => c !== ' ').join(' – ');
  const explain = `${w.cs} = ${w.en}: ${letters}.`;
  if (step === 'opis') {
    return {
      kind: 'spell',
      key: `opis-${k}`,
      prompt: 'Nové slovíčko! Poslechni si ho, prohlédni si, jak se píše, a opiš ho.',
      visual: { type: 'english', say: sayTwice(w.en), auto: true, show: w.en, cs: w.cs, ...(pic ? { pic } : {}) },
      correct: w.en,
      hints: ['Opisuj písmenka jedno po druhém podle slova nahoře.'],
      explain,
      sayAfter: w.en,
      difficulty: -0.5,
    };
  }
  if (step === 'poznej') {
    const wrong = lookalikes(rng, w.en);
    return {
      key: `poznej-${k}--${wrong.map(key).join('--')}`,
      prompt: pic ? 'Poslechni si slovo a najdi, které to je.' : `Poslechni si slovo a najdi, které znamená „${w.cs}“.`,
      visual: { type: 'english', say: sayTwice(w.en), auto: true, ...(pic ? { pic } : {}) },
      correct: w.en,
      wrong,
      hints: ['Poslechni si slovo ještě jednou a čti každé napsané slovo.', telltale(w.en, wrong)],
      explain,
      sayAfter: w.en,
      difficulty: -0.3,
    };
  }
  if (step === 'sloz') {
    return {
      kind: 'letters',
      key: `sloz-${k}`,
      prompt: pic ? 'Poskládej slovo z písmen.' : `Poskládej anglicky z písmen: ${w.cs}`,
      visual: { type: 'english', say: w.en, ...(pic ? { pic } : {}) },
      correct: w.en,
      hints: ['Poslechni si slovo – klepni na reproduktor.', `Začíná na ${w.en.slice(0, 2)}.`],
      explain,
      sayAfter: w.en,
    };
  }
  return {
    kind: 'spell',
    key: `zpameti-${k}`,
    prompt: pic ? 'Napiš anglicky, co je na obrázku.' : `Napiš anglicky: ${w.cs}`,
    visual: { type: 'english', say: w.en, ...(pic ? { pic } : {}) },
    correct: w.en,
    ...(w.accept ? { accept: w.accept } : {}),
    hints: ['Když si nevzpomeneš, klepni na reproduktor a poslechni si ho.', `Začíná na ${w.en.slice(0, 2)}.`],
    explain,
    sayAfter: w.en,
    difficulty: 0.2,
  };
}

const LEVEL: Record<LearnStep, Level> = { opis: 1, poznej: 1, sloz: 2, zpameti: 3 };

export function learnItem(en: string, step: LearnStep, rng: Rng): Item {
  const item = buildItem(ID, LEVEL[step], spec(wordOf(en), step, rng), rng);
  return { ...item, learn: { word: en, step } };
}

/** Pro kontroly a ukázky: náhodné slovo a krok podle úrovně. */
function generate(level: Level, rng: Rng): Item {
  // Úroveň 2 = skládání, to mají jen delší slova.
  const en = rng.pick(level === 2 ? TEST_WORDS.filter((x) => stepsOf(x).includes('sloz')) : TEST_WORDS);
  const step: LearnStep = level <= 1 ? rng.pick(['opis', 'poznej'] as const) : level === 2 ? 'sloz' : 'zpameti';
  return learnItem(en, step, rng);
}

export const uceniSkill: SkillDef = {
  id: ID,
  island: 'skola',
  name: 'Učení slovíček',
  description: 'Slovíčka na test krok za krokem: nejdřív seznámení a opis, pak poznat napsané slovo, poskládat ho a nakonec napsat zpaměti.',
  levels: [1, 2, 3],
  rvp: { 1: ['CJ-3-1-06'], 2: ['CJ-3-1-06'], 3: ['CJ-3-1-06', 'CJ-3-1-05'] },
  ability: 'slovni',
  priority: 2,
  generate,
  generateFor: (ctx, rng) => {
    const { en, step } = pickLearnWord(ctx, rng);
    return learnItem(en, step, rng);
  },
};

/** Přehled pro rodiče: kolik slov umí, učí se a ještě nezačala. */
export function learnSummary(words: Record<string, WordProgress> = {}) {
  const umi = TEST_WORDS.filter((en) => knows(en, words[en]));
  const uci = TEST_WORDS.filter((en) => words[en] && !knows(en, words[en]));
  const nove = TEST_WORDS.filter((en) => !words[en]);
  return { umi, uci, nove };
}
