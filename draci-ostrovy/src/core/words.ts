// Žebřík slovíčka (učení slovíček na Školním ostrově): kroky, stav slova
// a posun po odpovědi. Výběr slov a úlohy jsou v content/skola/uceni.ts.

import type { LearnStep, WordProgress } from './types';

/** Žebřík slova: skládání z písmen jen u delších slov bez mezery. */
export function stepsOf(en: string): LearnStep[] {
  return en.length >= 5 && !en.includes(' ') ? ['opis', 'poznej', 'sloz', 'zpameti'] : ['opis', 'poznej', 'zpameti'];
}

/** Krok, který slovo čeká (umí-slovo se opakuje zpaměti). */
export function stepOf(en: string, p?: WordProgress): LearnStep {
  const steps = stepsOf(en);
  return steps[Math.min(p?.stage ?? 0, steps.length - 1)]!;
}

/** Slovo už umí (prošlo celý žebřík). */
export const knows = (en: string, p?: WordProgress) => (p?.stage ?? 0) >= stepsOf(en).length;

/** Nový stav slova po odpovědi: napoprvé o krok výš, po chybě o krok níž,
 *  správně až na druhý pokus = zůstává. Opis posune vždy, když ho dopíše. */
export function advance(en: string, p: WordProgress | undefined, outcome: 'first' | 'later' | 'failed' | 'open', now: number): WordProgress {
  const steps = stepsOf(en);
  const stage = Math.min(p?.stage ?? 0, steps.length);
  const step = steps[Math.min(stage, steps.length - 1)];
  let next = stage;
  if (step === 'opis') next = outcome === 'failed' ? 0 : 1;
  else if (outcome === 'first') next = Math.min(steps.length, stage + 1);
  else if (outcome === 'failed') next = Math.max(0, Math.min(stage, steps.length - 1) - 1);
  // Umí-slovo napsané až na druhý pokus: ještě jednou zpaměti, než zase „umí“.
  else if (stage >= steps.length) next = steps.length - 1;
  const first = outcome === 'first' ? 1 : 0;
  return { stage: next, last: now, n: (p?.n ?? 0) + 1, wrong: (p?.wrong ?? 0) + 1 - first, ok: (p?.ok ?? 0) + first };
}

