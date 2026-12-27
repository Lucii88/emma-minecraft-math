// Houby (Ostrov světa): kresba druhů, aby se daly poznat podle znaků, které
// se učí ve škole – barva a tvar klobouku, lupeny × rourky × lišty, prsten,
// hlízka nebo pochva na spodu třeně, síťka na třeni. Šipka umí ukázat na
// část houby, zem ukáže i podhoubí. S `foto` místo kresby fotka z lesa.

import type { ReactElement } from 'react';
import { HOUBA_FOTO, fotoCredit } from '../../content/svet/houbyFoto';
import type { HoubaId, HoubaPart, Visual } from '../../core/types';

const FOTO = `${import.meta.env.BASE_URL}houby/`;

interface Look {
  cap: { shape: 'dome' | 'cone' | 'funnel' | 'umbrella'; w: number; h: number; color: string; edge: string; pattern?: 'dots' | 'warts' | 'scales' | 'gloss' | 'streaks' };
  under: { kind: 'lupeny' | 'rourky' | 'listy'; color: string; line: string };
  stem: { w: number; h: number; color: string; edge: string; shape: 'straight' | 'bulbous' | 'thin' | 'tapered'; net?: string; snake?: string };
  ring?: { color: string; movable?: boolean };
  base?: 'hlizka' | 'pochva' | 'lem';
}

export const LOOK: Record<HoubaId, Look> = {
  'muchomurka-cervena': {
    cap: { shape: 'dome', w: 112, h: 44, color: '#e03131', edge: '#a51111', pattern: 'dots' },
    under: { kind: 'lupeny', color: '#fbfaf5', line: '#d6d2c4' },
    stem: { w: 20, h: 80, color: '#fbfaf5', edge: '#c9c4b5', shape: 'straight' },
    ring: { color: '#fbfaf5' },
    base: 'hlizka',
  },
  'muchomurka-zelena': {
    cap: { shape: 'dome', w: 100, h: 38, color: '#b5c36b', edge: '#7d8a3c', pattern: 'streaks' },
    under: { kind: 'lupeny', color: '#fbfaf5', line: '#d6d2c4' },
    stem: { w: 18, h: 82, color: '#fbfaf5', edge: '#c9c4b5', shape: 'straight' },
    ring: { color: '#fbfaf5' },
    base: 'pochva',
  },
  'muchomurka-tygrovana': {
    cap: { shape: 'dome', w: 104, h: 30, color: '#8b6a48', edge: '#5c4228', pattern: 'warts' },
    under: { kind: 'lupeny', color: '#fbfaf5', line: '#d6d2c4' },
    stem: { w: 18, h: 78, color: '#fbfaf5', edge: '#c9c4b5', shape: 'straight' },
    ring: { color: '#fbfaf5' },
    base: 'lem',
  },
  'hrib-satan': {
    cap: { shape: 'dome', w: 112, h: 42, color: '#e7e2d6', edge: '#a9a291' },
    under: { kind: 'rourky', color: '#e8590c', line: '#b8400a' },
    stem: { w: 30, h: 62, color: '#f2c14e', edge: '#c0392b', shape: 'bulbous', net: '#c92a2a' },
  },
  lysohlavka: {
    cap: { shape: 'cone', w: 36, h: 32, color: '#b08850', edge: '#7a5a2e' },
    under: { kind: 'lupeny', color: '#5c4636', line: '#3b2b20' },
    stem: { w: 7, h: 96, color: '#efe4cf', edge: '#bfae8c', shape: 'thin' },
  },
  hrib: {
    cap: { shape: 'dome', w: 110, h: 44, color: '#7b4a26', edge: '#4e2c12' },
    under: { kind: 'rourky', color: '#f1e3a8', line: '#c9b676' },
    stem: { w: 30, h: 64, color: '#efe6d2', edge: '#b9ab8c', shape: 'bulbous', net: '#ffffff' },
  },
  bedla: {
    cap: { shape: 'umbrella', w: 134, h: 26, color: '#efe3cb', edge: '#a88b62', pattern: 'scales' },
    under: { kind: 'lupeny', color: '#fbfaf5', line: '#d6d2c4' },
    stem: { w: 12, h: 112, color: '#e9dcc4', edge: '#a88b62', shape: 'straight', snake: '#8b6a48' },
    ring: { color: '#f5ecdc', movable: true },
    base: 'hlizka',
  },
  liska: {
    cap: { shape: 'funnel', w: 96, h: 34, color: '#f4b400', edge: '#c78a00' },
    under: { kind: 'listy', color: '#f7c531', line: '#c78a00' },
    stem: { w: 22, h: 52, color: '#f4b400', edge: '#c78a00', shape: 'tapered' },
  },
  klouzek: {
    cap: { shape: 'dome', w: 98, h: 34, color: '#b8652a', edge: '#7c3f14', pattern: 'gloss' },
    under: { kind: 'rourky', color: '#f2c94c', line: '#c9a227' },
    stem: { w: 18, h: 66, color: '#f2d27a', edge: '#b8962f', shape: 'straight' },
    ring: { color: '#f8e9b0' },
  },
};

const W = 200;
const H = 196;
const CX = 82;
const GROUND = 160;

/** Kde je na obrázku která část (pro šipku). */
function partAt(look: Look, part: HoubaPart): [number, number] {
  const stemTop = GROUND - look.stem.h;
  const capY = stemTop + 4;
  switch (part) {
    case 'klobouk':
      return look.cap.shape === 'funnel' ? [CX + look.cap.w * 0.3, capY - look.cap.h * 0.85] : [CX + look.cap.w * 0.18, capY - look.cap.h * 0.65];
    case 'lupeny':
    case 'rourky':
    case 'listy':
      return look.cap.shape === 'funnel' ? [CX + look.cap.w * 0.28, capY - 4] : [CX + look.cap.w * 0.33, capY + 3];
    case 'tren':
      return [CX + look.stem.w / 2, stemTop + look.stem.h * 0.62];
    case 'prsten':
      return [CX + look.stem.w / 2 + 7, stemTop + look.stem.h * 0.2 + 5];
    case 'pochva':
      return [CX + look.stem.w * 0.95, GROUND - 7];
    case 'podhoubi':
      return [CX + 34, GROUND + 22];
  }
}

function Cap({ look }: { look: Look }) {
  const { cap, under } = look;
  const stemTop = GROUND - look.stem.h;
  const capY = stemTop + 4;
  const x0 = CX - cap.w / 2;
  const x1 = CX + cap.w / 2;
  const top = capY - cap.h;
  const out: ReactElement[] = [];
  if (cap.shape === 'funnel') {
    // Liška: nálevka. Zboku jsou vidět lišty, které sbíhají až na třeň,
    // shora prohlubeň s vlnitým okrajem.
    const rimY = capY - cap.h;
    const sw = look.stem.w / 2;
    out.push(
      <path key="body" d={`M${x0} ${rimY} Q${x0 + cap.w * 0.22} ${rimY + cap.h * 0.55} ${CX - sw} ${capY + 12} L${CX + sw} ${capY + 12} Q${x1 - cap.w * 0.22} ${rimY + cap.h * 0.55} ${x1} ${rimY} Z`} fill={under.color} stroke={cap.edge} strokeWidth="2.5" strokeLinejoin="round" />,
    );
    for (let k = -4; k <= 4; k++) {
      const sx = CX + k * cap.w * 0.105;
      out.push(<path key={`r${k}`} d={`M${sx} ${rimY + 3} Q${CX + k * cap.w * 0.06} ${rimY + cap.h * 0.6} ${CX + k * sw * 0.2} ${capY + 12}`} fill="none" stroke={under.line} strokeWidth="1.6" />);
    }
    let wave = `M${x0} ${rimY}`;
    const n = 6;
    for (let k = 0; k < n; k++) wave += ` q${cap.w / n / 2} ${k % 2 ? 4 : -4} ${cap.w / n} 0`;
    out.push(<ellipse key="top" cx={CX} cy={rimY} rx={cap.w / 2} ry="9" fill={cap.color} stroke={cap.edge} strokeWidth="2.5" />);
    out.push(<ellipse key="dip" cx={CX} cy={rimY + 1} rx={cap.w * 0.3} ry="4.5" fill={cap.edge} opacity="0.35" />);
    out.push(<path key="wave" d={wave} fill="none" stroke={cap.edge} strokeWidth="2" />);
    return <g>{out}</g>;
  }
  // Spodek klobouku (lupeny / rourky) jako pruh pod okrajem.
  const rx = cap.w * 0.46;
  out.push(<ellipse key="under" cx={CX} cy={capY + 2} rx={rx} ry="6" fill={under.color} stroke={under.line} strokeWidth="1.5" />);
  if (under.kind === 'lupeny') {
    for (let i = -8; i <= 8; i++) out.push(<line key={`g${i}`} x1={CX + i * rx * 0.115} y1={capY - 2} x2={CX + i * rx * 0.105} y2={capY + 6} stroke={under.line} strokeWidth="1.2" />);
  } else {
    for (let i = -7; i <= 7; i++) out.push(<circle key={`p${i}`} cx={CX + i * rx * 0.125} cy={capY + 2 + (i % 2) * 1.5} r="1.4" fill={under.line} />);
  }
  // Klobouk
  let d: string;
  if (cap.shape === 'cone') {
    d = `M${x0} ${capY} Q${x0 + cap.w * 0.08} ${top + cap.h * 0.15} ${CX} ${top} Q${x1 - cap.w * 0.08} ${top + cap.h * 0.15} ${x1} ${capY} Z`;
  } else if (cap.shape === 'umbrella') {
    d = `M${x0} ${capY} Q${CX - cap.w * 0.3} ${top - 2} ${CX} ${top - 6} Q${CX + cap.w * 0.3} ${top - 2} ${x1} ${capY} Z`;
  } else {
    d = `M${x0} ${capY} A${cap.w / 2} ${cap.h} 0 0 1 ${x1} ${capY} Z`;
  }
  out.push(<path key="cap" d={d} fill={cap.color} stroke={cap.edge} strokeWidth="2.5" strokeLinejoin="round" />);
  if (cap.shape === 'cone') out.push(<circle key="tip" cx={CX} cy={top + 1} r="3" fill={cap.edge} />);
  if (cap.shape === 'umbrella') out.push(<ellipse key="hump" cx={CX} cy={top - 3} rx="13" ry="6" fill="#8b6a48" />);
  // Vzor na klobouku
  const spots = (n: number, r: number, color: string, keyp: string) => {
    for (let i = 0; i < n; i++) {
      const a = Math.PI * (0.12 + (0.76 * i) / Math.max(1, n - 1));
      const row = i % 2 ? 0.45 : 0.75;
      const x = CX - Math.cos(a) * cap.w * 0.4 * row;
      const y = capY - Math.sin(a) * cap.h * row * 0.95;
      out.push(<circle key={`${keyp}${i}`} cx={x} cy={y} r={r} fill={color} />);
    }
  };
  if (cap.pattern === 'dots') {
    spots(9, 5, '#ffffff', 'd');
    out.push(<circle key="d-top" cx={CX + 4} cy={top + 12} r="5.5" fill="#ffffff" />);
  }
  if (cap.pattern === 'warts') {
    spots(13, 2.6, '#f8f4ea', 'w');
    spots(7, 2.2, '#f8f4ea', 'w2');
  }
  if (cap.pattern === 'scales') {
    for (let i = 0; i < 12; i++) {
      const x = CX - cap.w * 0.42 + ((i * 37) % 100) * cap.w * 0.0084;
      const y = capY - 4 - ((i * 13) % 4) * 3;
      out.push(<path key={`s${i}`} d={`M${x - 4} ${y} l4 -4 l4 4 Z`} fill="#8b6a48" />);
    }
  }
  if (cap.pattern === 'gloss') out.push(<ellipse key="gloss" cx={CX - cap.w * 0.16} cy={top + cap.h * 0.35} rx={cap.w * 0.18} ry={cap.h * 0.16} fill="#ffffff" opacity="0.55" />);
  if (cap.pattern === 'streaks') {
    for (let i = -3; i <= 3; i++) out.push(<line key={`st${i}`} x1={CX} y1={top + 6} x2={CX + i * cap.w * 0.11} y2={capY - 4} stroke={cap.edge} strokeWidth="1" opacity="0.5" />);
  }
  return <g>{out}</g>;
}

function Stem({ look }: { look: Look }) {
  const { stem } = look;
  const stemTop = GROUND - stem.h;
  const w = stem.w;
  const out: ReactElement[] = [];
  let d: string;
  if (stem.shape === 'bulbous') {
    d = `M${CX - w * 0.35} ${stemTop} C${CX - w * 0.4} ${stemTop + stem.h * 0.45} ${CX - w * 0.75} ${GROUND - stem.h * 0.3} ${CX - w * 0.62} ${GROUND - 2} Q${CX} ${GROUND + 5} ${CX + w * 0.62} ${GROUND - 2} C${CX + w * 0.75} ${GROUND - stem.h * 0.3} ${CX + w * 0.4} ${stemTop + stem.h * 0.45} ${CX + w * 0.35} ${stemTop} Z`;
  } else if (stem.shape === 'thin') {
    d = `M${CX - w / 2} ${stemTop} Q${CX - w / 2 - 5} ${stemTop + stem.h * 0.5} ${CX - w / 2 + 2} ${GROUND} L${CX + w / 2 + 2} ${GROUND} Q${CX + w / 2 - 5} ${stemTop + stem.h * 0.5} ${CX + w / 2} ${stemTop} Z`;
  } else if (stem.shape === 'tapered') {
    d = `M${CX - w / 2} ${stemTop} Q${CX - w * 0.3} ${stemTop + stem.h * 0.6} ${CX - w * 0.22} ${GROUND} L${CX + w * 0.22} ${GROUND} Q${CX + w * 0.3} ${stemTop + stem.h * 0.6} ${CX + w / 2} ${stemTop} Z`;
  } else {
    d = `M${CX - w / 2} ${stemTop} L${CX - w / 2 - 1} ${GROUND} L${CX + w / 2 + 1} ${GROUND} L${CX + w / 2} ${stemTop} Z`;
  }
  out.push(<path key="stem" d={d} fill={stem.color} stroke={stem.edge} strokeWidth="2" strokeLinejoin="round" />);
  if (stem.net) {
    for (let y = stemTop + 10; y < GROUND - 6; y += 7) {
      out.push(<path key={`n${y}`} d={`M${CX - w * 0.35} ${y} l${w * 0.17} 4 l${w * 0.17} -4 l${w * 0.17} 4 l${w * 0.17} -4`} fill="none" stroke={stem.net} strokeWidth="1.3" />);
    }
  }
  if (stem.snake) {
    for (let y = stemTop + 30; y < GROUND - 8; y += 9) {
      out.push(<path key={`h${y}`} d={`M${CX - w / 2} ${y} l${w / 4} 3 l${w / 4} -3 l${w / 4} 3 l${w / 4} -3`} fill="none" stroke={stem.snake} strokeWidth="2" />);
    }
  }
  return <g>{out}</g>;
}

function RingAndBase({ look }: { look: Look }) {
  const { stem, ring, base } = look;
  const stemTop = GROUND - stem.h;
  const w = stem.w;
  const out: ReactElement[] = [];
  if (ring) {
    const y = stemTop + stem.h * 0.2;
    if (ring.movable) {
      out.push(<rect key="ring" x={CX - w / 2 - 6} y={y} width={w + 12} height="9" rx="4" fill={ring.color} stroke="#a88b62" strokeWidth="1.8" />);
    } else {
      out.push(
        <path key="ring" d={`M${CX - w / 2 - 7} ${y} Q${CX} ${y + 6} ${CX + w / 2 + 7} ${y} L${CX + w / 2 + 4} ${y + 11} Q${CX} ${y + 16} ${CX - w / 2 - 4} ${y + 11} Z`} fill={ring.color} stroke={stem.edge} strokeWidth="1.8" strokeLinejoin="round" />,
      );
    }
  }
  if (base === 'hlizka' || base === 'lem') {
    out.push(<ellipse key="bulb" cx={CX} cy={GROUND - 6} rx={w * 0.95} ry="9" fill={stem.color} stroke={stem.edge} strokeWidth="2" />);
    if (base === 'hlizka') {
      out.push(<path key="bw" d={`M${CX - w * 0.8} ${GROUND - 9} q${w * 0.4} 4 ${w * 0.8} 0 q${w * 0.4} -4 ${w * 0.8} 0`} fill="none" stroke={stem.edge} strokeWidth="1.3" />);
    } else {
      out.push(<path key="rim" d={`M${CX - w * 0.9} ${GROUND - 12} Q${CX} ${GROUND - 6} ${CX + w * 0.9} ${GROUND - 12}`} fill="none" stroke={stem.edge} strokeWidth="2.4" />);
    }
  }
  if (base === 'pochva') {
    const left = CX - w * 1.2;
    const right = CX + w * 1.2;
    const rimY = GROUND - 24;
    let rim = `M${left} ${rimY}`;
    const teeth = 8;
    const step = (right - left) / teeth;
    for (let k = 0; k < teeth; k++) rim += ` l${step / 2} ${k % 2 ? -5 : 5} l${step / 2} ${k % 2 ? 5 : -5}`;
    out.push(
      <path key="volva" d={`${rim} Q${right + w * 0.25} ${GROUND - 6} ${CX + w * 0.8} ${GROUND} L${CX - w * 0.8} ${GROUND} Q${left - w * 0.25} ${GROUND - 6} ${left} ${rimY} Z`} fill="#f1ede2" stroke={stem.edge} strokeWidth="2" strokeLinejoin="round" />,
    );
  }
  return <g>{out}</g>;
}

/** Jedna houba. `mark` = šipka s otazníkem na část, `ground` = zem s podhoubím. */
export function HoubaPicture({ species, mark, ground }: { species: HoubaId; mark?: HoubaPart; ground?: boolean }) {
  const look = LOOK[species];
  const showGround = ground || mark === 'podhoubi';
  const target = mark ? partAt(look, mark) : null;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="houba-svg" role="img" aria-label="Obrázek houby">
      {showGround && <rect x="0" y={GROUND} width={W} height={H - GROUND} fill="#8c6a4f" />}
      {showGround &&
        [-1, 1].map((s) =>
          [0, 1, 2].map((i) => (
            <path key={`m${s}${i}`} d={`M${CX + s * 4} ${GROUND + 2} q${s * (14 + i * 10)} ${8 + i * 6} ${s * (34 + i * 16)} ${4 + i * 9} q${s * 10} ${3} ${s * 18} ${10}`} fill="none" stroke="#f8f1e4" strokeWidth="1.6" strokeLinecap="round" />
          )),
        )}
      <path d={`M0 ${GROUND} q10 -6 20 0 q10 -6 20 0 q10 -6 20 0 q10 -6 20 0 q10 -6 20 0 q10 -6 20 0 q10 -6 20 0 q10 -6 20 0 q10 -6 20 0 q10 -6 20 0 L${W} ${GROUND + 4} L0 ${GROUND + 4} Z`} fill="#69a84f" />
      <Stem look={look} />
      <RingAndBase look={look} />
      <Cap look={look} />
      {target && (
        <g className="houba-mark">
          <line x1={176} y1={target[1] < 40 ? 40 : target[1]} x2={target[0] + 4} y2={target[1]} stroke="#1d4e73" strokeWidth="3" strokeLinecap="round" />
          <path d={`M${target[0] + 2} ${target[1]} l9 -5 l0 10 Z`} fill="#1d4e73" />
          <circle cx={184} cy={target[1] < 40 ? 40 : target[1]} r="12" fill="#1d4e73" />
          <text x={184} y={(target[1] < 40 ? 40 : target[1]) + 5} textAnchor="middle" fontFamily="Baloo 2" fontWeight="800" fontSize="16" fill="#fff">
            ?
          </text>
        </g>
      )}
    </svg>
  );
}

/** Fotka z lesa s autorem a licencí. Popis nesmí prozradit jméno houby. */
function HoubaFotka({ species, n }: { species: HoubaId; n: number }) {
  const f = HOUBA_FOTO[species][n] ?? HOUBA_FOTO[species][0];
  return (
    <>
      <img className="houba-foto" src={FOTO + f.file} alt="Fotka houby z lesa" draggable={false} />
      <small className="houba-credit">{fotoCredit(f)}</small>
    </>
  );
}

export function HoubyVisual({ v }: { v: Extract<Visual, { type: 'houby' }> }) {
  return (
    <div className={`houby${v.species.length > 1 ? ' several' : ''}${v.foto ? ' foto' : ''}`}>
      {v.species.map((s, i) => (
        <figure key={i} className="houba">
          {v.labels?.[i] && <figcaption className="circuit-label">{v.labels[i]}</figcaption>}
          {v.foto ? (
            <HoubaFotka species={s} n={v.foto[i] ?? 0} />
          ) : (
            <HoubaPicture species={s} mark={v.species.length === 1 ? v.mark : undefined} ground={v.ground} />
          )}
        </figure>
      ))}
    </div>
  );
}
