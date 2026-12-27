// Houby: stavba těla houby a poznávání jedlých a jedovatých hub podle
// obrázku (2. ročník prvouky). Jedlé: hřib, bedla, liška, klouzek.
// Jedovaté: muchomůrka červená, zelená a tygrovaná, hřib satan, lysohlávka.
// Kresby hub viz ui/visuals/HoubaVisuals.tsx, fotky z lesa viz houbyFoto.ts. Bezpečnost: houby sbíráme
// a jíme jen s dospělým, který je bezpečně pozná – obrázek ve hře nestačí.

import { bankSkill, type ChoiceSpec, type FixedSpec, type Spec } from '../../core/bank';
import type { Rng } from '../../core/rng';
import type { HoubaId, HoubaPart, KnowledgeCard } from '../../core/types';
import { q } from './common';
import { HOUBA_FOTO } from './houbyFoto';

const ID = 'svet.houby';

interface Houba {
  name: string;
  /** 4. pád: „muchomůrku zelenou“. */
  acc: string;
  /** Rod jména (hřib, klouzek = mužský). */
  rod: 'm' | 'f';
  jedla: boolean;
  smrtelna?: true;
  spodek: 'lupeny' | 'rourky' | 'listy';
  prsten?: true;
  /** Podle čeho ji poznáš (pro vysvětlení). */
  poznas: string;
  /** Hlavní znak krátce (možnost v otázce „Co je typické…“). */
  znak: string;
  /** S čím se plete. */
  pozor?: string;
  /** Podobné houby (chybné možnosti při poznávání). */
  podobne: HoubaId[];
}

export const HOUBY: Record<HoubaId, Houba> = {
  'muchomurka-cervena': {
    name: 'muchomůrka červená',
    acc: 'muchomůrku červenou',
    rod: 'f',
    jedla: false,
    spodek: 'lupeny',
    prsten: true,
    poznas: 'červený klobouk s bílými tečkami, bílé lupeny, prsten na třeni a hlízku dole',
    znak: 'Červený klobouk s bílými tečkami',
    podobne: ['muchomurka-tygrovana', 'muchomurka-zelena', 'klouzek'],
  },
  'muchomurka-zelena': {
    name: 'muchomůrka zelená',
    acc: 'muchomůrku zelenou',
    rod: 'f',
    jedla: false,
    smrtelna: true,
    spodek: 'lupeny',
    prsten: true,
    poznas: 'zelenavý klobouk, bílé lupeny, prsten na třeni a na spodu třeně blanitou pochvu',
    znak: 'Zelenavý klobouk a pochva dole',
    pozor: 'Je to nejjedovatější houba u nás.',
    podobne: ['muchomurka-cervena', 'muchomurka-tygrovana', 'bedla'],
  },
  'muchomurka-tygrovana': {
    name: 'muchomůrka tygrovaná',
    acc: 'muchomůrku tygrovanou',
    rod: 'f',
    jedla: false,
    spodek: 'lupeny',
    prsten: true,
    poznas: 'hnědý klobouk s bílými bradavkami, bílé lupeny, prsten a hlízku s lemem',
    znak: 'Hnědý klobouk s bílými bradavkami',
    podobne: ['muchomurka-cervena', 'bedla', 'muchomurka-zelena'],
  },
  'hrib-satan': {
    name: 'hřib satan',
    acc: 'hřib satan',
    rod: 'm',
    jedla: false,
    spodek: 'rourky',
    poznas: 'světlý šedobílý klobouk, červené rourky a břichatý třeň s červenou síťkou',
    znak: 'Světlý klobouk a červené rourky',
    pozor: 'Je to hřib, a přece jedovatý.',
    podobne: ['hrib', 'klouzek', 'muchomurka-zelena'],
  },
  lysohlavka: {
    name: 'lysohlávka',
    acc: 'lysohlávku',
    rod: 'f',
    jedla: false,
    spodek: 'lupeny',
    poznas: 'malý špičatý klobouček a tenký dlouhý třeň; roste v trávě',
    znak: 'Malý špičatý klobouček',
    pozor: 'Plete smysly a je nebezpečná.',
    podobne: ['liska', 'bedla', 'klouzek'],
  },
  hrib: {
    name: 'hřib',
    acc: 'hřib',
    rod: 'm',
    jedla: true,
    spodek: 'rourky',
    poznas: 'hnědý klobouk, pod ním světlé rourky a silný světlý třeň se síťkou',
    znak: 'Hnědý klobouk a světlé rourky',
    podobne: ['hrib-satan', 'klouzek', 'muchomurka-tygrovana'],
  },
  bedla: {
    name: 'bedla',
    acc: 'bedlu',
    rod: 'f',
    jedla: true,
    spodek: 'lupeny',
    prsten: true,
    poznas: 'velký plochý klobouk se šupinami a hrbolkem uprostřed, vysoký třeň s hadím vzorem a prsten, který jde posunout',
    znak: 'Šupinatý klobouk a posuvný prsten',
    pozor: 'Mladou bedlu jde splést s jedovatou muchomůrkou.',
    podobne: ['muchomurka-tygrovana', 'muchomurka-zelena', 'lysohlavka'],
  },
  liska: {
    name: 'liška',
    acc: 'lišku',
    rod: 'f',
    jedla: true,
    spodek: 'listy',
    poznas: 'žlutý klobouk jako nálevku a místo lupenů lišty, které sbíhají až na třeň',
    znak: 'Celá žlutá, pod kloboukem lišty',
    podobne: ['klouzek', 'lysohlavka', 'hrib'],
  },
  klouzek: {
    name: 'klouzek',
    acc: 'klouzek',
    rod: 'm',
    jedla: true,
    spodek: 'rourky',
    prsten: true,
    poznas: 'slizký lesklý klobouk, žluté rourky a prsten na třeni; roste pod jehličnany',
    znak: 'Slizký lesklý klobouk',
    podobne: ['hrib', 'hrib-satan', 'liska'],
  },
};

const ALL = Object.keys(HOUBY) as HoubaId[];
const JEDLE = ALL.filter((h) => HOUBY[h].jedla);
const JEDOVATE = ALL.filter((h) => !HOUBY[h].jedla);

const capital = (s: string) => s.charAt(0).toLocaleUpperCase('cs') + s.slice(1);
const pic = (...species: HoubaId[]) => ({ type: 'houby' as const, species, ...(species.length > 1 ? { labels: species.map((_, i) => 'ABC'[i]) } : {}) });

/** Poznávání: s pravděpodobností `chance` fotka z lesa místo kresby. `tag` jde do klíče úlohy. */
function picOrFoto(rng: Rng, species: HoubaId[], chance: number) {
  if (!rng.chance(chance)) return { visual: pic(...species), tag: 'kresba' };
  const foto = species.map((s) => rng.int(0, HOUBA_FOTO[s].length - 1));
  return { visual: { ...pic(...species), foto }, tag: `foto${foto.join('')}` };
}

/** „Muchomůrka zelená je smrtelně jedovatá. Poznáš ji podle: …“ */
function about(h: HoubaId): string {
  const x = HOUBY[h];
  const kind = x.rod === 'm' ? (x.jedla ? 'jedlý' : 'jedovatý') : x.jedla ? 'jedlá' : x.smrtelna ? 'velmi jedovatá' : 'jedovatá';
  return `${capital(x.name)} je ${kind}. Má ${x.poznas}.${x.pozor ? ` ${x.pozor}` : ''}`;
}

// ---------------------------------------------------------------------------
// Části houby

const PARTS: Record<HoubaPart, { name: string; about: string }> = {
  klobouk: { name: 'klobouk', about: 'Klobouk je vrchní část houby.' },
  tren: { name: 'třeň', about: 'Třeň je „noha“ houby – nese klobouk.' },
  lupeny: { name: 'lupeny', about: 'Lupeny jsou tenké lístky pod kloboukem, třeba u muchomůrek a bedly.' },
  rourky: { name: 'rourky', about: 'Rourky jsou pod kloboukem hřibů a klouzků – vypadají jako houbička s drobnými dírkami.' },
  listy: { name: 'lišty', about: 'Liška má pod kloboukem lišty – nízké žilky, které sbíhají až na třeň.' },
  prsten: { name: 'prsten', about: 'Prsten je blanitý kroužek na třeni.' },
  pochva: { name: 'pochva', about: 'Pochva je blanitý obal na spodu třeně. Má ji třeba muchomůrka zelená.' },
  podhoubi: { name: 'podhoubí', about: 'Podhoubí je síť tenkých vláken v zemi. Je to vlastní houba – nad zemí roste jen plodnice.' },
};

/** Které části jde na druhu ukázat. */
function partsOf(h: HoubaId, level: number): HoubaPart[] {
  const x = HOUBY[h];
  const parts: HoubaPart[] = ['klobouk', 'tren', x.spodek];
  if (level >= 2) {
    if (x.prsten && h !== 'bedla') parts.push('prsten');
    if (h === 'muchomurka-zelena') parts.push('pochva');
    parts.push('podhoubi');
  }
  return parts;
}

function partSpec(rng: Rng, level: number): ChoiceSpec {
  const h = rng.pick(level >= 2 ? ALL : (['hrib', 'muchomurka-cervena', 'bedla', 'klouzek'] as HoubaId[]));
  const part = rng.pick(partsOf(h, level));
  const others = (['klobouk', 'tren', 'lupeny', 'rourky', 'prsten', 'podhoubi', ...(level >= 2 ? (['pochva'] as HoubaPart[]) : [])] as HoubaPart[]).filter((p) => p !== part);
  return {
    key: `cast-${h}-${part}`,
    prompt: 'Jak se jmenuje část houby, na kterou ukazuje šipka?',
    visual: { type: 'houby', species: [h], mark: part },
    correct: capital(PARTS[part].name),
    wrong: rng.shuffle(others).slice(0, 3).map((p) => capital(PARTS[p].name)),
    hints: ['Projdi houbu odshora dolů: co je úplně nahoře, co je pod tím, co to nese a co je schované v zemi?', part === 'podhoubi' ? 'Šipka ukazuje pod zem.' : 'Kde přesně šipka končí?'],
    explain: PARTS[part].about,
  };
}

// ---------------------------------------------------------------------------
// Poznávání

/** Jedlá, nebo jedovatá? Na úrovni 1 se jménem, pak jen podle obrázku. */
function edibleSpec(rng: Rng, level: number): FixedSpec {
  const h = rng.pick(ALL);
  const x = HOUBY[h];
  const look = picOrFoto(rng, [h], 0.6);
  return {
    kind: 'fixed',
    key: `jedla-${level === 1 ? 'jmeno' : 'obrazek'}-${h}-${look.tag}`,
    prompt: level === 1 ? `Tohle je ${x.name}. Je to jedlá, nebo jedovatá houba?` : 'Je tahle houba jedlá, nebo jedovatá?',
    visual: look.visual,
    options: ['Jedlá', 'Jedovatá'],
    correct: x.jedla ? 0 : 1,
    hints: ['Jedlé jsou hřib, bedla, liška a klouzek. Ostatní ze školy jsou jedovaté.', 'Podívej se na klobouk a na to, co je pod ním.'],
    explain: about(h),
  };
}

function nameSpec(rng: Rng): ChoiceSpec {
  const h = rng.pick(ALL);
  const x = HOUBY[h];
  const look = picOrFoto(rng, [h], 0.6);
  return {
    key: `jmeno-${h}-${look.tag}`,
    prompt: 'Jak se jmenuje tahle houba?',
    visual: look.visual,
    correct: capital(x.name),
    wrong: x.podobne.map((p) => capital(HOUBY[p].name)),
    hints: ['Podívej se na barvu klobouku a na to, co je pod ním: lupeny, rourky, nebo lišty?', `Je ${x.jedla ? 'jedlá' : 'jedovatá'}.`],
    explain: about(h),
  };
}

function undersideSpec(rng: Rng): FixedSpec {
  const h = rng.pick(ALL.filter((x) => HOUBY[x].spodek !== 'listy'));
  const x = HOUBY[h];
  return {
    kind: 'fixed',
    key: `spodek-${h}`,
    prompt: 'Co má tahle houba pod kloboukem?',
    visual: pic(h),
    options: ['Lupeny', 'Rourky'],
    correct: x.spodek === 'lupeny' ? 0 : 1,
    hints: ['Podívej se zblízka pod klobouk: jsou tam tenké lístky, nebo houbička s drobnými dírkami?', 'Hřiby a klouzek to mají pod kloboukem jinak než muchomůrky.'],
    explain: `${capital(x.name)} má pod kloboukem ${x.spodek}. ${x.spodek === 'lupeny' ? PARTS.lupeny.about : PARTS.rourky.about}`,
  };
}

/** Tři houby vedle sebe: najdi jedinou jedlou (nebo jedinou jedovatou). */
function threeSpec(rng: Rng): FixedSpec {
  const wantEdible = rng.chance(0.5);
  const one = rng.pick(wantEdible ? JEDLE : JEDOVATE);
  const two = rng.shuffle(wantEdible ? JEDOVATE : JEDLE).slice(0, 2);
  const species = rng.shuffle([one, ...two]);
  const correct = species.indexOf(one);
  const look = picOrFoto(rng, species, 0.5);
  return {
    kind: 'fixed',
    key: `tri-${wantEdible ? 'jedla' : 'jedovata'}-${species.join('-')}-${look.tag}`,
    prompt: wantEdible ? 'Která z těch hub je jedlá?' : 'Která z těch hub je jedovatá?',
    visual: look.visual,
    options: ['A', 'B', 'C'],
    correct,
    hints: ['Poznej nejdřív každou houbu zvlášť.', 'Jedlé houby ze školy: hřib, bedla, liška, klouzek.'],
    explain: `Pod písmenem ${'ABC'[correct]} je ${HOUBY[one].name}. ${about(one)}`,
  };
}

/** Podle čeho ji poznáš? Správné znaky proti znakům podobných hub. */
function signsSpec(rng: Rng): ChoiceSpec {
  const h = rng.pick(ALL);
  const x = HOUBY[h];
  return {
    key: `znaky-${h}`,
    prompt: `Co je typické pro ${x.acc}?`,
    correct: x.znak,
    wrong: x.podobne.map((p) => HOUBY[p].znak),
    hints: [`${capital(x.name)} má pod kloboukem ${x.spodek}.`, x.prsten ? 'Na třeni má prsten.' : 'Na třeni prsten nemá.'],
    explain: about(h),
  };
}

// ---------------------------------------------------------------------------
// Ručně psané otázky

const L1: Spec[] = [
  q('sbirat-s-dospelym', 'Smíš sbírat a jíst houby bez dospělého?', 'Ne, jen s dospělým, který houby zná', ['Ano, když je hezká', 'Ano, když voní'],
    'Jedovatá houba může vypadat jako jedlá.',
    'Houby sbíráme a jíme jen s dospělým, který je bezpečně pozná. Obrázek ve hře na to nestačí.'),
  q('nevim-jiste', 'Nevíš jistě, jestli je houba jedlá. Co uděláš?', 'Nechám ji v lese', ['Ochutnám malý kousek', 'Vezmu ji domů na polévku'],
    'Stačí malý kousek jedovaté houby a je zle.',
    'Houbu, kterou bezpečně neznáš, necháš růst. Některé jedovaté houby jsou velmi nebezpečné i v malém kousku.'),
  q('jedle-ktera', 'Která z těchto hub je jedlá?', 'Liška', ['Muchomůrka červená', 'Lysohlávka'],
    'Muchomůrky a lysohlávka jsou jedovaté.',
    'Liška je jedlá – celá žlutá, s lištami místo lupenů. Muchomůrka červená i lysohlávka jsou jedovaté.'),
];

const L2: Spec[] = [
  q('nejjedovatejsi', 'Která houba je u nás nejjedovatější?', 'Muchomůrka zelená', ['Muchomůrka červená', 'Hřib satan', 'Lysohlávka'],
    'Má zelenavý klobouk a na spodu třeně pochvu.',
    'Muchomůrka zelená je u nás nejjedovatější houba. Má zelenavý klobouk, bílé lupeny, prsten a na spodu třeně pochvu.'),
  q('plodnice', 'Jak se jmenuje část houby, kterou vidíme nad zemí a sbíráme?', 'Plodnice', ['Podhoubí', 'Kořen', 'Semínko'],
    'Klobouk a třeň dohromady.',
    'Nad zemí roste plodnice – klobouk a třeň. Vlastní houba je podhoubí v zemi.'),
  q('podhoubi-kde', 'Kde je podhoubí?', 'V zemi', ['Pod kloboukem', 'Na třeni', 'Na listech stromů'],
    'Pod-houbí – je pod houbou.',
    'Podhoubí je síť tenkých vláken v zemi. Z něj vyrůstají plodnice, které sbíráme.'),
  q('jedle-ctyri', 'Které houby ze školy jsou jedlé?', 'Hřib, bedla, liška, klouzek', ['Hřib satan, liška, bedla, klouzek', 'Hřib, bedla, lysohlávka, klouzek', 'Muchomůrka tygrovaná, hřib, liška, bedla'],
    'Hřib satan, lysohlávka a muchomůrky jsou jedovaté.',
    'Jedlé jsou hřib, bedla, liška a klouzek. Jedovaté jsou muchomůrka červená, zelená a tygrovaná, hřib satan a lysohlávka.'),
];

const L3: Spec[] = [
  q('bedla-muchomurka', 'Čím se bedla liší od muchomůrky?', 'Má posuvný prsten a nemá pochvu', ['Nemá klobouk', 'Má pod kloboukem rourky', 'Je celá zelená'],
    'Podívej se na prsten a na spodek třeně.',
    'Bedla má prsten, který jde po třeni posunout, a dole nemá pochvu. Mladou bedlu jde přesto splést s muchomůrkou – proto jen s dospělým.'),
  q('satan-poznat', 'Hřib satan je jedovatý. Čím se liší od jedlého hřibu?', 'Červené rourky a síťku na třeni', ['Nemá třeň', 'Má lupeny', 'Je celý žlutý'],
    'Podívej se pod klobouk.',
    'Hřib satan má světlý klobouk, červené rourky a břichatý třeň s červenou síťkou. Jedlý hřib má rourky světlé.'),
  q('liska-lupeny', 'Co má liška pod kloboukem místo lupenů?', 'Lišty', ['Rourky', 'Pochvu', 'Nic'],
    'Jmenuje se podle nich.',
    'Liška má pod kloboukem lišty – nízké žilky, které sbíhají až na třeň. Lupeny ani rourky nemá.'),
];

export const houby = bankSkill({
  id: ID,
  island: 'svet',
  name: 'Houby',
  description: 'Stavba těla houby (klobouk, třeň, lupeny a rourky, prsten, pochva, podhoubí) a poznávání jedlých a jedovatých hub podle obrázku.',
  rvp: {
    1: ['ČJS-3-4-02', 'ČJS-3-5-02'],
    2: ['ČJS-3-4-02', 'ČJS-3-5-02'],
    3: ['ČJS-3-4-02'],
  },
  ability: 'znalosti',
  showFact: true,
  banks: { 1: L1, 2: L2, 3: L3 },
  genShare: 0.8,
  gen: {
    1: (rng) => (rng.chance(0.55) ? edibleSpec(rng, 1) : partSpec(rng, 1)),
    2: (rng) => {
      const r = rng.next();
      if (r < 0.3) return nameSpec(rng);
      if (r < 0.55) return edibleSpec(rng, 2);
      if (r < 0.8) return partSpec(rng, 2);
      return undersideSpec(rng);
    },
    3: (rng) => {
      const r = rng.next();
      if (r < 0.35) return threeSpec(rng);
      if (r < 0.65) return signsSpec(rng);
      return rng.chance(0.5) ? nameSpec(rng) : partSpec(rng, 2);
    },
  },
});

export const houbyCards: KnowledgeCard[] = [
  {
    id: 'svet.houby.podhoubi',
    skillId: ID,
    level: 1,
    emoji: '🍄',
    title: 'Houba je hlavně pod zemí',
    text: 'To, co sbíráme, je jen plodnice. Vlastní houba je podhoubí – síť tenkých vláken v zemi, která může žít mnoho let.',
  },
  {
    id: 'svet.houby.lupeny-rourky',
    skillId: ID,
    level: 2,
    emoji: '🌿',
    title: 'Lupeny, nebo rourky?',
    text: 'Hřiby a klouzky mají pod kloboukem rourky, které vypadají jako houbička s dírkami. Muchomůrky a bedla mají lupeny – tenké lístky. Liška má lišty.',
  },
  {
    id: 'svet.houby.zelena',
    skillId: ID,
    level: 2,
    emoji: '🌲',
    title: 'Nejjedovatější houba',
    text: 'Muchomůrka zelená je u nás nejjedovatější houba. Má zelenavý klobouk, bílé lupeny, prsten a na spodu třeně pochvu.',
  },
];
