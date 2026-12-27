// Fotky hub pro poznávání (Ostrov světa – Houby). Zdroj: pozorování
// iNaturalist s ověřeným určením (research grade), jen fotky s volnou
// licencí CC0, CC BY nebo CC BY-SA. Zmenšeno na 480 px, bez metadat.
// Autor a licence se ukazují pod fotkou; odkaz na pozorování je tady.

import type { HoubaId } from '../../core/types';

export interface HoubaFoto {
  /** Soubor v public/houby/. */
  file: string;
  /** Autor fotky (u CC0 prázdné). */
  autor: string;
  licence: 'CC0' | 'CC BY' | 'CC BY-SA';
  /** Pozorování na iNaturalist. */
  zdroj: string;
  /** Vědecké jméno, jak je určené na iNaturalist. */
  taxon: string;
}

export const HOUBA_FOTO: Record<HoubaId, readonly HoubaFoto[]> = {
  'muchomurka-zelena': [
    { file: 'muchomurka-zelena-1.jpg', autor: '', licence: 'CC0', zdroj: 'https://www.inaturalist.org/observations/44167193', taxon: 'Amanita phalloides' },
    { file: 'muchomurka-zelena-2.jpg', autor: 'Myles McSweeney', licence: 'CC BY', zdroj: 'https://www.inaturalist.org/observations/136465579', taxon: 'Amanita phalloides' },
  ],
  'muchomurka-cervena': [
    { file: 'muchomurka-cervena-1.jpg', autor: 'Davide Puddu', licence: 'CC BY', zdroj: 'https://www.inaturalist.org/observations/334382481', taxon: 'Amanita muscaria' },
    { file: 'muchomurka-cervena-2.jpg', autor: 'Jarro Nevsbaru', licence: 'CC BY', zdroj: 'https://www.inaturalist.org/observations/316848962', taxon: 'Amanita muscaria' },
  ],
  'muchomurka-tygrovana': [
    { file: 'muchomurka-tygrovana-1.jpg', autor: 'Alessia Guggisberg', licence: 'CC BY', zdroj: 'https://www.inaturalist.org/observations/137679971', taxon: 'Amanita pantherina' },
    { file: 'muchomurka-tygrovana-2.jpg', autor: 'Davide Puddu', licence: 'CC BY', zdroj: 'https://www.inaturalist.org/observations/334382473', taxon: 'Amanita pantherina' },
  ],
  'hrib-satan': [
    { file: 'hrib-satan-1.jpg', autor: 'Björn Sothmann', licence: 'CC BY-SA', zdroj: 'https://www.inaturalist.org/observations/402133171', taxon: 'Rubroboletus satanas' },
    { file: 'hrib-satan-2.jpg', autor: 'Daniel Ghyselinck', licence: 'CC BY', zdroj: 'https://www.inaturalist.org/observations/397457986', taxon: 'Rubroboletus satanas' },
  ],
  lysohlavka: [
    { file: 'lysohlavka-1.jpg', autor: '', licence: 'CC0', zdroj: 'https://www.inaturalist.org/observations/146475741', taxon: 'Psilocybe semilanceata' },
    { file: 'lysohlavka-2.jpg', autor: 'Jon Mortin', licence: 'CC BY', zdroj: 'https://www.inaturalist.org/observations/59605825', taxon: 'Psilocybe semilanceata' },
  ],
  hrib: [
    { file: 'hrib-1.jpg', autor: 'pmgaspar', licence: 'CC BY', zdroj: 'https://www.inaturalist.org/observations/245736172', taxon: 'Boletus edulis' },
    { file: 'hrib-2.jpg', autor: 'Dave', licence: 'CC BY', zdroj: 'https://www.inaturalist.org/observations/141254641', taxon: 'Boletus edulis' },
  ],
  bedla: [
    { file: 'bedla-1.jpg', autor: 'Kostas Zontanos', licence: 'CC BY', zdroj: 'https://www.inaturalist.org/observations/8388707', taxon: 'Macrolepiota procera' },
    { file: 'bedla-2.jpg', autor: 'Nils', licence: 'CC BY', zdroj: 'https://www.inaturalist.org/observations/93609935', taxon: 'Macrolepiota procera' },
  ],
  liska: [
    { file: 'liska-1.jpg', autor: '', licence: 'CC0', zdroj: 'https://www.inaturalist.org/observations/241726630', taxon: 'Cantharellus cibarius' },
    { file: 'liska-2.jpg', autor: 'Eugene Popov', licence: 'CC BY', zdroj: 'https://www.inaturalist.org/observations/130291634', taxon: 'Cantharellus cibarius' },
  ],
  klouzek: [
    { file: 'klouzek-1.jpg', autor: 'Michal Torma', licence: 'CC BY', zdroj: 'https://www.inaturalist.org/observations/395511540', taxon: 'Suillus luteus' },
    { file: 'klouzek-2.jpg', autor: 'Petr Harant', licence: 'CC BY', zdroj: 'https://www.inaturalist.org/observations/252524936', taxon: 'Suillus luteus' },
  ],
};

/** Popisek pod fotkou: „Foto: Davide Puddu · CC BY“. */
export function fotoCredit(f: HoubaFoto): string {
  return `Foto: ${f.autor ? `${f.autor} · ` : ''}${f.licence} · iNaturalist`;
}
