import { createHash } from 'node:crypto';
import { STAGE_COUNT } from '../flow';
import type { Stage } from '../rules/types';
import { WIND_WARN } from '../rules/wind';
import { STAGES } from './index';

const PHASES = ['front', 'back'] as const;
const halves = STAGES.flatMap((stage) =>
  PHASES.map((phase) => [stage.scene, phase, stage] as const),
);
const secondsOf = (stage: Stage, phase: (typeof PHASES)[number]) =>
  phase === 'front' ? stage.frontSeconds : stage.backSeconds;
const eggOf = (stage: Stage, phase: (typeof PHASES)[number]) =>
  phase === 'front' ? stage.eggAt : stage.eggAgainAt;
const spawnsOf = (stage: Stage) => [...stage.front, ...stage.back];
const fruitsOf = (stage: Stage) =>
  spawnsOf(stage).filter(({ fruit }) => fruit).length +
  PHASES.flatMap((phase) => stage.covers?.[phase] ?? []).filter(({ hides }) => hides === 'fruit')
    .length;
const kindsBefore = (stage: Stage, seconds: number) =>
  new Set(stage.front.filter(({ at }) => at < seconds).map(({ foe }) => foe));

it('番号の順に、選べる数だけある', () => {
  expect(STAGES.map(({ number }) => number)).toEqual([1, 2, 3]);
  expect(STAGES).toHaveLength(STAGE_COUNT);
  expect(STAGES.map(({ scene }) => scene)).toEqual(['forest', 'cloud', 'storm']);
  expect(STAGES.map(({ friend }) => friend)).toEqual(['bird', 'ladybug', 'firefly']);
  expect(STAGES.map(({ mid }) => mid)).toEqual(['big-bee', 'twin-butterfly', 'big-bat']);
  expect(STAGES.map(({ boss }) => boss)).toEqual(['beetle', 'swan', 'eagle-owl']);
});

describe.each(halves)('%s の %s', (_, phase, stage) => {
  const seconds = secondsOf(stage, phase);
  const lists = [stage[phase], stage.covers?.[phase] ?? [], stage.winds?.[phase] ?? []];

  it('出る順に並び、時間の中に収まる', () => {
    for (const list of lists) {
      const times = list.map(({ at }) => at);
      expect(times).toEqual([...times].sort((a, b) => a - b));
      expect(times.every((at) => at >= 0 && at <= seconds)).toBe(true);
    }
  });

  it('画面の中に出る', () => {
    const all = [...stage[phase], ...(stage.covers?.[phase] ?? [])];
    expect(all.every(({ x }) => x >= 12 && x <= 228)).toBe(true);
  });

  it('4 秒を超えて途切れない', () => {
    const times = [...stage[phase], ...(stage.covers?.[phase] ?? [])].map(({ at }) => at);
    const all = [0, ...times.sort((a, b) => a - b), seconds];
    const gaps = all.slice(1).map((at, i) => at - (all[i] ?? 0));
    expect(Math.max(...gaps)).toBeLessThanOrEqual(4);
  });

  it('風どうしが重ならず、たまごの前後 3 秒に吹かない', () => {
    const egg = eggOf(stage, phase);
    let end = 0;
    for (const { at, seconds: long } of stage.winds?.[phase] ?? []) {
      expect(at - WIND_WARN).toBeGreaterThanOrEqual(end);
      end = at + long;
      expect(end <= egg - 3 || at - WIND_WARN >= egg + 3, `風 ${at}、たまご ${egg}`).toBe(true);
    }
    expect(end).toBeLessThanOrEqual(seconds);
  });
});

it.each([
  ['forest', 14, 19],
  ['cloud', 14, 20],
  ['storm', 15, 22],
] as const)('%s の木の実は %i〜%i 個', (scene, least, most) => {
  const stage = STAGES.find((one) => one.scene === scene) as Stage;
  expect(fruitsOf(stage)).toBeGreaterThanOrEqual(least);
  expect(fruitsOf(stage)).toBeLessThanOrEqual(most);
});

it('最初の 5 秒は、新しい敵だけを見せる', () => {
  expect(STAGES.map((stage) => [...kindsBefore(stage, 5)])).toEqual([
    ['bee'],
    ['butterfly'],
    ['bat'],
  ]);
});

describe('森', () => {
  const [forest] = STAGES;

  it('並びは、依頼者が確かめたときのまま', () => {
    const { front, back, eggAt, eggAgainAt, frontSeconds, backSeconds } = forest;
    const text = JSON.stringify([front, back, eggAt, eggAgainAt, frontSeconds, backSeconds]);
    expect(createHash('sha256').update(text).digest('hex').slice(0, 16)).toBe('a7cf57ad8faa7591');
  });

  it('前半だけで強さ 2 になれる木の実がある', () => {
    expect(forest.front.filter(({ fruit }) => fruit).length).toBeGreaterThanOrEqual(10);
  });
});
