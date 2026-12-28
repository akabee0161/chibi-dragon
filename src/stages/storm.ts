/** ステージ 3: 嵐。こうもりが列で来て、風が主人公を横へ流す */
import type { Spawn, Stage } from '../rules/types';
import { clouds, inOrder, wave } from './wave';

/** こうもりの列。同じくねった道を、続けて来る */
const bats = (at: number, x: number, count = 4, fruit: number[] = []): Spawn[] =>
  wave(
    at,
    0.35,
    Array.from({ length: count }, () => x),
    { foes: ['bat'], path: 'snake', fruit },
  );

const front = inOrder<Spawn>(
  // こうもりの列 1 本
  bats(1, 120, 4, [1, 3]),
  bats(4.6, 90, 3),
  // 風だけ。敵は少なく
  wave(8, 2, [60, 180], { shooter: [1], fruit: [0, 1] }),
  // 風とこうもり
  bats(12.5, 150, 4, [2]),
  bats(16, 90, 3, [1]),
  wave(17.5, 0, [40, 200], { shooter: [0, 1] }),
  // 撃つはち
  wave(20.5, 0, [60, 120, 180], { shooter: [0, 1, 2], fruit: [1] }),
  // この間に、たまごが来る
  wave(23, 1, [60, 60, 60], { foes: ['butterfly'], path: 'sway', fruit: [1] }),
  bats(27, 160, 3),
  wave(28.5, 0.4, [60, 180], { shooter: [0, 1] }),
  // 左右 2 本の列
  bats(30.5, 75, 4, [2]),
  bats(31.5, 165, 4, [2]),
  wave(35, 0.3, [120, 68, 172], { shooter: [0, 1, 2] }),
  bats(38.5, 120, 4, [3]),
  wave(42, 0, [48, 120, 192], { shooter: [0, 2] }),
);

const back = inOrder<Spawn>(
  wave(1, 0, [36, 92, 148, 204], { shooter: [0, 3], fruit: [1] }),
  // 逆向きの風が続く
  bats(4.5, 150, 3, [1]),
  wave(8, 0.8, [60, 120, 180], { shooter: [0, 2], fruit: [1] }),
  bats(11.5, 90, 3),
  // この間に、たまごの 2 回目が来る
  wave(15, 1, [170, 170, 170], { foes: ['butterfly'], path: 'sway', fruit: [1] }),
  // 雲 2 つとこうもり
  bats(20, 120, 4, [2]),
  wave(24, 0.7, [190, 190, 190], { path: 'swoop-left', fruit: [1] }),
  bats(27.5, 80, 3),
  wave(28.5, 0.4, [60, 180], { shooter: [0, 1] }),
  // 風の中の大きな列
  wave(31, 0, [36, 92, 148, 204], { shooter: [1, 2] }),
  bats(33.5, 90, 4, [3]),
  bats(34.5, 150, 4),
  wave(38, 0.2, [120, 68, 172], { shooter: [0, 1, 2] }),
);

export const STORM: Stage = {
  number: 3,
  scene: 'storm',
  front,
  eggAt: 22,
  back,
  eggAgainAt: 17,
  covers: {
    front: [],
    back: clouds(19, [
      [60, 'fruit'],
      [180, 'butterfly'],
    ]),
  },
  winds: {
    front: [
      { at: 8, seconds: 4, push: 45 },
      { at: 14, seconds: 4, push: -45 },
      { at: 32, seconds: 4, push: 45 },
    ],
    back: [
      { at: 4, seconds: 3.5, push: 45 },
      { at: 9, seconds: 4, push: -45 },
      { at: 31, seconds: 6, push: 45 },
    ],
  },
  friend: 'firefly',
  mid: 'big-bat',
  boss: 'eagle-owl',
  frontSeconds: 45,
  backSeconds: 40,
};
