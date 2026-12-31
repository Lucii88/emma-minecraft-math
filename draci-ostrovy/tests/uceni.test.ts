// Učení slovíček na test: žebřík po slovech (opis → poznej → slož → zpaměti).
// Simulace hráčky ověřuje, že hra slovo nejdřív naučí a teprve pak ho
// nechá psát zpaměti, a že se všech 33 slov dá stihnout do testu.

import { describe, expect, it } from 'vitest';
import { SKILL_BY_ID } from '../src/content';
import { TEST_WORDS, learnItem, learnSummary, pickLearnWord, wordInId } from '../src/content/skola/uceni';
import { WORDS } from '../src/content/skola/ucivo';
import { missionForSkill, nextItem } from '../src/core/planner';
import { createRng } from '../src/core/rng';
import { defaultProfile } from '../src/core/storage';
import type { Item, LearnStep, WordProgress } from '../src/core/types';
import { advance, knows, stepOf, stepsOf } from '../src/core/words';

const MIN = 60 * 1000;
const HOUR = 60 * MIN;

/** Seznam ze školy (test 12. 1.), napsaný znovu nezávisle na obsahu. */
const SCHOOL_LIST =
  'bag book chair classroom crayon desk pen pencil pencil_case rubber teacher board bookcase cupboard door paper playground ruler wall window arm body ear eye face foot hair hand head leg mouth nose tail'
    .split(' ')
    .map((w) => w.replace('_', ' '));

type Outcome = 'first' | 'later' | 'failed';

/** Odehraje let: `count` úloh, odpovědi podle `answer`, mezi úlohami minuta. */
function session(words: Record<string, WordProgress>, recent: string[], start: number, count: number, answer: (en: string, step: LearnStep) => Outcome, seed: number) {
  const items: Item[] = [];
  let now = start;
  for (let i = 0; i < count; i++) {
    const rng = createRng(seed * 100 + i);
    const { en, step } = pickLearnWord({ words, recent, now }, rng);
    const item = learnItem(en, step, rng);
    items.push(item);
    words[en] = advance(en, words[en], answer(en, step), now);
    recent.push(item.id);
    now += MIN;
  }
  return items;
}

describe('Učení slovíček: seznam a žebřík', () => {
  it('slova na test jsou přesně ze školního seznamu a všechna jsou v učivu', () => {
    expect([...TEST_WORDS]).toEqual(SCHOOL_LIST);
    for (const en of TEST_WORDS) expect(WORDS.some((w) => w.en === en), en).toBe(true);
    // Škola učí „rubber“; americké eraser se jen uzná, samostatně se nezkouší.
    expect(WORDS.some((w) => w.en === 'eraser')).toBe(false);
    expect(WORDS.find((w) => w.en === 'rubber')!.accept).toContain('eraser');
  });

  it('krátká slova a slova s mezerou se neskládají z písmen', () => {
    expect(stepsOf('pen')).toEqual(['opis', 'poznej', 'zpameti']);
    expect(stepsOf('pencil case')).toEqual(['opis', 'poznej', 'zpameti']);
    expect(stepsOf('pencil')).toEqual(['opis', 'poznej', 'sloz', 'zpameti']);
  });

  it('napoprvé o krok výš, po chybě o krok níž, na druhý pokus stejně; umí-slovo po zaváhání ještě jednou zpaměti', () => {
    let p = advance('pencil', undefined, 'later', 0);
    expect(stepOf('pencil', p)).toBe('poznej'); // opis se dopsal
    p = advance('pencil', p, 'first', 1);
    expect(stepOf('pencil', p)).toBe('sloz');
    p = advance('pencil', p, 'later', 2);
    expect(stepOf('pencil', p)).toBe('sloz');
    p = advance('pencil', p, 'failed', 3);
    expect(stepOf('pencil', p)).toBe('poznej');
    p = advance('pencil', p, 'failed', 4);
    expect(stepOf('pencil', p)).toBe('opis'); // znovu seznámení
    expect(advance('pencil', p, 'failed', 5).stage).toBe(0);
    const umi = { stage: 4, last: 0, n: 5, wrong: 0 };
    expect(knows('pencil', umi)).toBe(true);
    expect(knows('pencil', advance('pencil', umi, 'first', 6))).toBe(true);
    expect(stepOf('pencil', advance('pencil', umi, 'later', 6))).toBe('zpameti');
    expect(knows('pencil', advance('pencil', umi, 'later', 6))).toBe(false);
    expect(stepOf('pencil', advance('pencil', umi, 'failed', 6))).toBe('sloz');
  });

  it('úlohy: opis ukazuje slovo i český význam, poznej nabízí tři různá slova ze seznamu, zpaměti slovo neprozradí', () => {
    for (const en of TEST_WORDS) {
      const w = WORDS.find((x) => x.en === en)!;
      for (const step of stepsOf(en)) {
        const item = learnItem(en, step, createRng(en.length * 7 + step.length));
        expect(item.learn).toEqual({ word: en, step });
        expect(wordInId(item.id), item.id).toBe(en);
        const v = item.visual;
        expect(v?.type).toBe('english');
        if (v?.type !== 'english') continue;
        if (step === 'opis') {
          expect(v.show).toBe(en);
          expect(v.cs).toBe(w.cs);
          expect(item.answer).toMatchObject({ kind: 'spell', correct: en });
        } else {
          expect(v.show).toBeUndefined();
          expect(item.prompt.toLowerCase(), item.id).not.toContain(en);
        }
        if (step === 'poznej') {
          expect(item.answer.kind).toBe('choice');
          if (item.answer.kind !== 'choice') continue;
          const labels = item.answer.options.map((o) => o.label);
          expect(labels).toHaveLength(3);
          expect(new Set(labels).size).toBe(3);
          expect(labels[item.answer.correct]).toBe(en);
          for (const l of labels) expect(TEST_WORDS).toContain(l);
        }
        if (step === 'zpameti') expect(item.answer).toMatchObject({ kind: 'spell', correct: en });
        if (step !== 'opis') for (const h of item.hints) expect(h, item.id).not.toMatch(new RegExp(`\\b${en}\\b`));
        if (!w.pic && step !== 'opis') expect(item.prompt, item.id).toContain(w.cs);
      }
    }
  });
});

describe('Učení slovíček: výběr slov', () => {
  it('první let: začne seznámením, nová slova po jednom, zpaměti ještě nic a slovo hned dvakrát za sebou nepřijde', () => {
    const words: Record<string, WordProgress> = {};
    const items = session(words, [], Date.UTC(2027, 0, 1, 9), 8, () => 'first', 1);
    expect(items[0]!.learn).toEqual({ word: 'bag', step: 'opis' });
    expect(items.filter((i) => i.learn!.step === 'zpameti')).toHaveLength(0);
    expect(items.filter((i) => i.learn!.step === 'opis').length).toBeLessThanOrEqual(5);
    for (let i = 1; i < items.length; i++) expect(items[i]!.learn!.word, `úloha ${i}`).not.toBe(items[i - 1]!.learn!.word);
    // Každé slovo, které přišlo, začalo opisem.
    const first = new Map<string, LearnStep>();
    for (const i of items) if (!first.has(i.learn!.word)) first.set(i.learn!.word, i.learn!.step);
    for (const [en, step] of first) expect(step, en).toBe('opis');
  });

  it('zpaměti až v dalším letu a jen po předchozích krocích', () => {
    const words: Record<string, WordProgress> = {};
    const seen: Record<string, LearnStep[]> = {};
    let t = Date.UTC(2027, 0, 1, 9);
    for (let s = 0; s < 6; s++) {
      for (const i of session(words, [], t, 8, () => 'first', s + 10)) {
        const { word, step } = i.learn!;
        if (step === 'zpameti' && !(seen[word] ?? []).includes('zpameti')) {
          const steps = stepsOf(word);
          expect(seen[word], word).toEqual(steps.slice(0, -1));
        }
        (seen[word] ??= []).push(step);
      }
      t += 5 * HOUR;
    }
  });

  it('po chybě v poznávání přijde slovo znovu jako seznámení', () => {
    const words: Record<string, WordProgress> = {};
    const items = session(words, [], Date.UTC(2027, 0, 1, 9), 12, (en, step) => (en === 'bag' && step === 'poznej' ? 'failed' : 'first'), 3);
    const bag = items.filter((i) => i.learn!.word === 'bag').map((i) => i.learn!.step);
    expect(bag.slice(0, 3)).toEqual(['opis', 'poznej', 'opis']);
  });

  it('dva lety denně po 8 úlohách: bez chyb umí všech 33 slov za 8 dní, s chybou v každé páté odpovědi do testu skoro všechna', () => {
    const run = (mistakes: boolean, days: number) => {
      const words: Record<string, WordProgress> = {};
      const recent: string[] = [];
      let n = 0;
      for (let day = 0; day < days; day++) {
        for (const hour of [9, 17]) {
          session(words, recent, Date.UTC(2027, 0, 1 + day, hour), 8, (_en, step) => (mistakes && step !== 'opis' && n++ % 5 === 4 ? 'failed' : 'first'), day * 10 + hour);
        }
      }
      return learnSummary(words);
    };
    expect(run(false, 8).umi.length).toBe(TEST_WORDS.length);
    const withMistakes = run(true, 11);
    expect(withMistakes.nove).toEqual([]); // všechna slova aspoň viděla a opsala
    expect(withMistakes.umi.length).toBeGreaterThanOrEqual(28);
  });

  it('plánovač bere úlohy podle pokroku hráčky', () => {
    const p = { ...defaultProfile(), words: { bag: { stage: 1, last: 0, n: 1, wrong: 0 } } };
    const mission = missionForSkill(SKILL_BY_ID['skola.uceni']!);
    const item = nextItem(p, mission, 0, 7);
    expect(item.skillId).toBe('skola.uceni');
    expect(item.learn).toBeDefined();
    // Bag už má seznámení za sebou: buď ho teď pozná, nebo přijde nové slovo.
    if (item.learn!.word === 'bag') expect(item.learn!.step).toBe('poznej');
    else expect(item.learn!.step).toBe('opis');
  });

  it('přehled pro rodiče: umí, učí se, ještě nezačala', () => {
    const s = learnSummary({ bag: { stage: 3, last: 0, n: 3, wrong: 0 }, pencil: { stage: 2, last: 0, n: 2, wrong: 1 } });
    expect(s.umi).toEqual(['bag']);
    expect(s.uci).toEqual(['pencil']);
    expect(s.nove.length).toBe(TEST_WORDS.length - 2);
  });
});
