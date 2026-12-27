import { createHash } from 'node:crypto';
import { STAGE_COUNT } from '../flow';
import { FOES, pathSpot } from '../rules/foes';
import type { Spawn, Stage } from '../rules/types';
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
    .length +
  PHASES.flatMap((phase) => stage.walls?.[phase] ?? [])
    .flatMap(({ blocks }) => blocks)
    .filter((block) => block === 'fruit').length;
/** 壁のまん中が、出てから高さ y に来るまでの秒数 */
const wallTo = (y: number) => (y + 16) / 40;
/** 敵が、主人公の始めの高さへ来る時刻 */
function arrival({ at, foe, x, path }: Spawn): number {
  let age = 0;
  while (pathSpot(path, x, age, FOES[foe]).y < 340) age += 0.05;
  return at + age;
}
const kindsBefore = (stage: Stage, seconds: number) =>
  new Set(stage.front.filter(({ at }) => at < seconds).map(({ foe }) => foe));

it('番号の順に、選べる数だけある', () => {
  expect(STAGES.map(({ number }) => number)).toEqual([1, 2, 3, 4, 5]);
  expect(STAGES).toHaveLength(STAGE_COUNT);
  expect(STAGES.map(({ scene }) => scene)).toEqual(['forest', 'cloud', 'storm', 'snow', 'star']);
  expect(STAGES.map(({ friend }) => friend)).toEqual([
    'bird',
    'ladybug',
    'firefly',
    'dragonfly',
    'hummingbird',
  ]);
  expect(STAGES.map(({ mid }) => mid)).toEqual([
    'big-bee',
    'twin-butterfly',
    'big-bat',
    'big-longtail',
    'dark-dragon',
  ]);
  expect(STAGES.map(({ boss }) => boss)).toEqual([
    'beetle',
    'swan',
    'eagle-owl',
    'ice-eagle',
    'night-dragon',
  ]);
});

describe.each(halves)('%s の %s', (_, phase, stage) => {
  const seconds = secondsOf(stage, phase);
  const walls = stage.walls?.[phase] ?? [];
  const lists = [stage[phase], stage.covers?.[phase] ?? [], stage.winds?.[phase] ?? [], walls];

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
    const times = [...stage[phase], ...(stage.covers?.[phase] ?? []), ...walls].map(({ at }) => at);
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

  it('壁は 6 つずつで、3 秒以上あき、たまごの前後 3 秒には出ない', () => {
    walls.forEach(({ at, blocks }, i) => {
      expect(blocks).toHaveLength(6);
      expect(at - (walls[i - 1]?.at ?? -9)).toBeGreaterThanOrEqual(3);
      expect(Math.abs(at - eggOf(stage, phase))).toBeGreaterThanOrEqual(3);
    });
  });

  it('風の間と、その前後 1 秒は、壁が y 200 より下に無い', () => {
    for (const { at: from, seconds: long } of stage.winds?.[phase] ?? []) {
      for (const { at } of walls) {
        const clear = from + long + 1 <= at + wallTo(200) || from - 1 >= at + wallTo(442);
        expect(clear, `風 ${from}、壁 ${at}`).toBe(true);
      }
    }
  });

  it('壁が主人公の高さを通る間に、敵が追い付かない', () => {
    for (const { at } of walls) {
      for (const spawn of stage[phase]) {
        const time = arrival(spawn);
        const apart = time <= at + wallTo(272) || time >= at + wallTo(384);
        expect(apart, `壁 ${at}、${spawn.foe} ${spawn.at}（${time.toFixed(1)}）`).toBe(true);
      }
    }
  });
});

it.each([
  ['forest', 14, 19],
  ['cloud', 14, 20],
  ['storm', 15, 22],
  ['snow', 15, 22],
  ['star', 15, 22],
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
    ['longtail-pair'],
    ['swallow'],
  ]);
});

it('試遊で合格したステージ 1〜3 は、並びも仕掛けも変わらない', () => {
  const hashOf = (stage: Stage) =>
    createHash('sha256').update(JSON.stringify(stage)).digest('hex').slice(0, 16);
  expect(STAGES.slice(0, 3).map(hashOf)).toEqual([
    '3e602f23c8c0cba8',
    '3ee9192455ccb4c8',
    '527d2e3dfa826ea6',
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
