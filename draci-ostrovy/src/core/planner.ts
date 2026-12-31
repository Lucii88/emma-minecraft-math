// Plánovač: sestaví Dnešní let (mise) a vybírá další úlohu podle
// adaptivního modelu – cíl je úspěšnost kolem 70–85 % (u Bouřkového letu
// kolem 45 %), bez opakování nedávných úloh.

import { ISLANDS, SKILL_BY_ID, islandsFor, skillsOf } from '../content';
import { NA_TEST, type NaTest } from '../content/natest';
import { skillReady } from './caps';
import { createRng, randomSeed } from './rng';
import { genderItem } from './gender';
import { chooseLevel, initialState, itemDifficulty, levelDifficulty, targetDifficulty } from './model';
import type { Profile } from './storage';
import type { IslandId, Item, SkillDef, SkillState } from './types';

export type MissionKind = 'growth' | 'review' | 'choice' | 'brave' | 'free';

export interface Mission {
  kind: MissionKind;
  island: IslandId;
  skillIds: string[];
  count: number;
  pTarget: number;
  title: string;
}

export const MISSION_LENGTH = 5;

const DAY = 24 * 60 * 60 * 1000;

export function stateOf(profile: Profile, skillId: string): SkillState {
  return profile.skills[skillId] ?? initialState(profile.grade);
}

/** Dostupné ostrovy hráče (školní ostrov jen se zapnutím od rodiče). Bez
 *  profilu jen ostrovy pro všechny. */
export const availableIslands = (profile?: Profile): IslandId[] =>
  (profile ? islandsFor(profile.settings) : ISLANDS.filter((i) => !i.optIn)).filter((i) => i.available).map((i) => i.id);

function lastActivity(profile: Profile, island: IslandId): number {
  return Math.max(0, ...skillsOf(island).map((s) => profile.skills[s.id]?.lastSeen ?? 0));
}

/** Dovednosti ostrova, které se dají hrát. Když rodič vypne úlohy podobné
 *  testům, vynechají se (pokud by na ostrově nezbylo nic, zůstanou).
 *  Mluvení jen s rozpoznáváním řeči, nebo když ho hodnotí rodič. */
export function playableSkills(profile: Profile, island: IslandId): SkillDef[] {
  const all = skillsOf(island).filter((s) => skillReady(s, profile.settings));
  if (!profile.settings.skipTestLike) return all;
  const rest = all.filter((s) => !s.testLike);
  return rest.some((s) => !s.open) ? rest : all;
}

function closedSkills(profile: Profile, island: IslandId): SkillDef[] {
  return playableSkills(profile, island).filter((s) => !s.open);
}

/** Dovednost k rozvoji: nové a málo procvičené mají přednost, pak ty
 *  nejdéle neviděné. Náhoda zajišťuje pestrost. */
export function pickGrowthSkill(profile: Profile, island: IslandId, seed = randomSeed(), only?: readonly string[]): SkillDef {
  const rng = createRng(seed);
  const all = closedSkills(profile, island);
  const focused = only ? all.filter((s) => only.includes(s.id)) : [];
  const skills = focused.length ? focused : all;
  const now = Date.now();
  const weights = skills.map((s) => {
    const st = profile.skills[s.id];
    const priority = s.priority ?? 1;
    if (!st) return 3 * priority;
    const days = (now - st.lastSeen) / DAY;
    return ((st.n < 10 ? 2 : 1) + Math.min(3, days / 2)) * priority;
  });
  const total = weights.reduce((a, b) => a + b, 0);
  let r = rng.next() * total;
  for (let i = 0; i < skills.length; i++) {
    r -= weights[i];
    if (r <= 0) return skills[i];
  }
  return skills[skills.length - 1];
}

/** Dovednosti k opakování: už procvičené, nejdéle neviděné (rozložené
 *  opakování). Pokud žádné nejsou, vrátí nové. */
export function pickReviewSkills(profile: Profile, island: IslandId, k = 2): SkillDef[] {
  const seen = closedSkills(profile, island)
    .filter((s) => profile.skills[s.id]?.n)
    .sort((a, b) => (profile.skills[a.id]!.lastSeen ?? 0) - (profile.skills[b.id]!.lastSeen ?? 0));
  if (seen.length >= 1) return seen.slice(0, k);
  return [pickGrowthSkill(profile, island)];
}

/** Mise na školním ostrově: nová nebo dlouho neviděná dovednost, střídaná
 *  s opakováním jiné (rozložené opakování před testem a zkouškou). Před
 *  testem jen z dovedností na test. */
function schoolMission(profile: Profile, test?: NaTest): Mission {
  const only = test ? testSkills(profile, test) : undefined;
  const growth = pickGrowthSkill(profile, 'skola', randomSeed(), only);
  const rest = only?.filter((id) => id !== growth.id);
  const review = rest ? (rest.length ? pickGrowthSkill(profile, 'skola', randomSeed(), rest) : undefined) : pickReviewSkills(profile, 'skola', 1)[0];
  const skillIds = review && review.id !== growth.id ? [growth.id, review.id] : [growth.id];
  return { kind: 'growth', island: 'skola', skillIds, count: test?.count ?? MISSION_LENGTH, pTarget: 0.75, title: test?.title ?? 'Angličtina' };
}

/** Místní datum RRRR-MM-DD. */
export function localDate(now: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** Dovednosti testu, které hráč může hrát. */
function testSkills(profile: Profile, test: NaTest): string[] {
  const ok = new Set(closedSkills(profile, test.island).map((s) => s.id));
  return test.skillIds.filter((id) => ok.has(id));
}

/** Testy, na které se teď cvičí: do dne testu včetně, jen na ostrovech
 *  hráče. Seřazené od nejbližšího. */
export function activeTests(profile: Profile, now = new Date()): NaTest[] {
  const today = localDate(now);
  const islands = availableIslands(profile);
  return NA_TEST.filter((t) => today <= t.until && islands.includes(t.island) && testSkills(profile, t).length > 0).sort((a, b) => a.until.localeCompare(b.until));
}

function testMission(profile: Profile, test: NaTest): Mission {
  return { kind: 'growth', island: test.island, skillIds: testSkills(profile, test), count: test.count ?? MISSION_LENGTH, pTarget: 0.75, title: test.title };
}

/** Dnešní let: rozvoj na nejdéle nenavštíveném ostrově, opakování na
 *  dalším a třetí mise podle volby dítěte. Se zapnutým školním ostrovem je
 *  první misí angličtina a místo opakování jiného ostrova. Před testem ve
 *  škole (NA_TEST) jde mise na test místo rozvoje – u více testů se
 *  střídají po dnech. */
export function planDay(profile: Profile, now = new Date()): Mission[] {
  const available = availableIslands(profile);
  const tests = activeTests(profile, now);
  const schoolTest = tests.find((t) => t.island === 'skola');
  const others = tests.filter((t) => t.island !== 'skola');
  const day = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / DAY);
  const test = others.length ? testMission(profile, others[day % others.length]!) : null;
  const islands = available.filter((i) => i !== 'skola').sort((a, b) => lastActivity(profile, a) - lastActivity(profile, b));
  // Mise na test už jeden ostrov procvičí – rozvoj ať je jinde.
  const growthIsland = islands.find((i) => i !== test?.island) ?? islands[0];
  const reviewIsland = islands[1] ?? islands[0];
  const growth = pickGrowthSkill(profile, growthIsland);
  const growthMission: Mission = { kind: 'growth', island: growthIsland, skillIds: [growth.id], count: MISSION_LENGTH, pTarget: 0.72, title: growth.name };
  const choice: Mission = { kind: 'choice', island: islands[2] ?? growthIsland, skillIds: [], count: MISSION_LENGTH, pTarget: 0.72, title: 'Podle tebe' };
  const review: Mission = { kind: 'review', island: reviewIsland, skillIds: pickReviewSkills(profile, reviewIsland).map((s) => s.id), count: MISSION_LENGTH, pTarget: 0.82, title: 'Opakování' };
  const missions: Mission[] = available.includes('skola')
    ? [schoolMission(profile, schoolTest), test ?? growthMission, choice]
    : test
      ? [test, growthMission, choice]
      : [growthMission, review, choice];
  return missions.slice(0, Math.max(1, Math.min(3, profile.settings.missions)));
}

export function missionForSkill(skill: SkillDef, kind: MissionKind = 'free'): Mission {
  return {
    kind,
    island: skill.island,
    skillIds: [skill.id],
    count: kind === 'brave' ? 2 : skill.open ? 1 : MISSION_LENGTH,
    pTarget: kind === 'brave' ? 0.45 : 0.72,
    title: kind === 'brave' ? 'Bouřkový let' : skill.name,
  };
}

/** Vybere další úlohu mise (s oslovením podle hráče). */
export function nextItem(profile: Profile, mission: Mission, index: number, seed = randomSeed()): Item {
  const rng = createRng(seed);
  const planned = SKILL_BY_ID[mission.skillIds[index % mission.skillIds.length]];
  // Mluvení, které mezitím přestalo fungovat, nahradí příbuzná dovednost.
  const skill = skillReady(planned, profile.settings) || !planned.fallback ? planned : SKILL_BY_ID[planned.fallback];
  const skillId = skill.id;
  // Učení slovíček: úlohu vybírá dovednost podle pokroku u slov.
  if (skill.generateFor) return genderItem(skill.generateFor({ words: profile.words ?? {}, recent: profile.recent[skillId] ?? [], now: Date.now() }, rng), profile.gender);
  const state = stateOf(profile, skillId);
  // Vstupní let: prvních pár úloh nové dovednosti je o něco náročnějších,
  // aby odhad rychle našel skutečnou úroveň.
  const p = state.n < 4 && mission.kind !== 'brave' ? Math.min(mission.pTarget, 0.62) : mission.pTarget;
  const targetD = targetDifficulty(state.theta, p);
  const level = chooseLevel(skill, targetD);
  const recent = new Set(profile.recent[skillId] ?? []);
  let best: Item | null = null;
  let bestScore = Infinity;
  for (let i = 0; i < 8; i++) {
    const item = skill.generate(level, rng);
    const fresh = recent.has(item.id) ? 10 : 0;
    const score = fresh + Math.abs(itemDifficulty(item) - targetD) + rng.next() * 0.2;
    if (score < bestScore) {
      best = item;
      bestScore = score;
    }
  }
  return genderItem(best!, profile.gender);
}

/** Popis úrovně pro rodiče. */
export function levelLabel(level: number): string {
  if (level <= 0) return 'pod 1. ročníkem';
  if (level >= 6) return 'nad rámec 1. stupně';
  return `${level}. ročník`;
}

export { levelDifficulty };
