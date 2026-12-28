/** ステージ 4: 雪山。2 羽くっついたシマエナガと、撃って穴を開ける氷の壁が出る */
import type { Spawn, Stage, WallSpawn } from '../rules/types';
import { inOrder, wave } from './wave';

const PAIR = { foes: ['longtail-pair' as const] };
const MIXED = { foes: ['longtail-pair' as const, 'bee' as const] };
const BATS = { foes: ['bat' as const], path: 'snake' as const };

const front = inOrder<Spawn>(
  // シマエナガを 1 組ずつ
  wave(1, 1.5, [120, 60, 180], { ...PAIR, fruit: [0, 2] }),
  // 6.5 秒に、穴が 2 つ空いた壁
  wave(7.5, 0.3, [60, 180], { fruit: [0] }),
  // 11.5 秒に、穴のない壁
  wave(13.3, 0, [120]),
  // はちとシマエナガ
  wave(16.5, 0, [60, 120, 180], { ...MIXED, fruit: [0, 2] }),
  // こうもりの列。この間に、たまごが来る
  wave(20, 0.35, [90, 90, 90], { ...BATS, fruit: [1] }),
  wave(23.5, 0, [80, 160], { ...PAIR, fruit: [1] }),
  wave(26, 0.35, [150, 150, 150, 150], { ...BATS, fruit: [3] }),
  wave(29, 0, [60, 120, 180], { shooter: [0, 2] }),
  wave(32, 0.35, [80, 80, 80], BATS),
  // 34.5 秒に、穴が 1 つの壁
  wave(36, 0, [48, 192], { shooter: [0, 1] }),
  wave(40, 0.5, [60, 180], { ...PAIR, fruit: [0] }),
  wave(42, 0, [48, 120, 192], { shooter: [1] }),
);

const back = inOrder<Spawn>(
  wave(1, 0, [36, 92, 148, 204], { shooter: [0, 3], fruit: [1] }),
  // 4 秒と 7.5 秒に、穴の場所が違う壁が続く
  wave(5, 0.4, [60, 180], { shooter: [0] }),
  wave(8.3, 0, [120], { ...PAIR, fruit: [0] }),
  wave(11.7, 0.5, [70, 170], PAIR),
  wave(14.5, 0, [36, 92, 148, 204], { shooter: [1], fruit: [2] }),
  // この間に、たまごの 2 回目が来る
  wave(18, 1, [170, 170], { ...PAIR, fruit: [0] }),
  wave(21, 0.35, [150, 150, 150, 150], { ...BATS, fruit: [2] }),
  wave(23.5, 0.3, [120, 68, 172], { shooter: [0, 1, 2] }),
  // 25 秒に、穴のない壁。その後ろから、シマエナガ
  wave(26.8, 0, [60, 180]),
  wave(29.4, 0.3, [60, 120, 180], { ...PAIR, fruit: [1] }),
  // 大きな列
  wave(32.5, 0, [36, 92, 148, 204], { ...MIXED, fruit: [2] }),
  wave(35, 0.35, [90, 90, 90, 90], { ...BATS, fruit: [3] }),
  wave(38, 0.2, [120, 68, 172], { shooter: [0, 1, 2] }),
);

const walls: { front: WallSpawn[]; back: WallSpawn[] } = {
  front: [
    { at: 6.5, blocks: ['ice', null, 'ice', 'ice', null, 'ice'] },
    { at: 11.5, blocks: ['ice', 'fruit', 'ice', 'ice', 'fruit', 'ice'] },
    { at: 34.5, blocks: ['ice', 'ice', null, 'fruit', 'ice', 'ice'] },
  ],
  back: [
    { at: 4, blocks: ['ice', null, 'ice', 'ice', 'ice', 'ice'] },
    { at: 7.5, blocks: ['ice', 'ice', 'ice', 'ice', null, 'ice'] },
    { at: 25, blocks: ['ice', 'ice', 'ice', 'fruit', 'ice', 'ice'] },
  ],
};

export const SNOW: Stage = {
  number: 4,
  scene: 'snow',
  front,
  eggAt: 21,
  back,
  eggAgainAt: 19,
  walls,
  friend: 'dragonfly',
  mid: 'big-longtail',
  boss: 'ice-eagle',
  frontSeconds: 45,
  backSeconds: 40,
};
