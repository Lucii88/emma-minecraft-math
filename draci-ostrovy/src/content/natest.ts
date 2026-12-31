// „Na test“: co se ve škole píše a do kdy. Dnešní let do data testu
// (včetně) zařadí misi s těmito dovednostmi – angličtinu jako první misi
// Školního ostrova, ostatní místo běžné mise na rozvoj (střídají se po
// dnech). Po datu testu se plán vrátí do běžného režimu sám.
// Data jsou podle školních podkladů; matika bez pevného data do pololetí.

import type { IslandId } from '../core/types';

export interface NaTest {
  title: string;
  island: IslandId;
  skillIds: string[];
  /** Poslední den cvičení (den testu), RRRR-MM-DD, místní čas. */
  until: string;
  /** Počet úloh mise (výchozí 5). */
  count?: number;
}

export const NA_TEST: NaTest[] = [
  { title: 'Houby na test', island: 'svet', skillIds: ['svet.houby'], until: '2027-01-07' },
  // Slovíčka: učení po krocích (skola/uceni.ts) – nejdřív naučit, pak zkoušet.
  { title: 'Slovíčka na test', island: 'skola', skillIds: ['skola.uceni'], until: '2027-01-12', count: 8 },
  { title: 'Násobilka a závorky', island: 'cisla', skillIds: ['cisla.nasobilka', 'cisla.zavorky'], until: '2027-01-31' },
];
