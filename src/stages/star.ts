/** ステージ 5: 星空。ツバメが斜めに飛び、雲・風・氷の壁がもう一度出る */
import type { Spawn, Stage } from '../rules/types';
import { behind, clouds, inOrder, wave } from './wave';

const LEFT = { foes: ['swallow' as const], path: 'slant-left' as const };
const RIGHT = { foes: ['swallow' as const], path: 'slant-right' as const };
const BATS = { foes: ['bat' as const], path: 'snake' as const };
const SWAY = { foes: ['butterfly' as const], path: 'sway' as const };
const MIXED = { foes: ['longtail-pair' as const, 'bee' as const, 'butterfly' as const] };

const front = inOrder<Spawn>(
  // ツバメを 1 羽ずつ
  wave(1, 0, [90], { ...LEFT, fruit: [0] }),
  wave(2.6, 0, [150], RIGHT),
  wave(4.2, 0, [60], { ...LEFT, fruit: [0] }),
  // 左右から交わる
  wave(6.5, 0.5, [80, 80, 80], LEFT),
  wave(6.7, 0.5, [160, 160, 160], { ...RIGHT, fruit: [1] }),
  // 10 秒に、雲が 3 つ
  wave(12, 0, [60, 120, 180], { shooter: [0, 2] }),
  // 風とこうもり
  wave(15, 0.35, [150, 150, 150, 150], { ...BATS, fruit: [2] }),
  wave(17.5, 0.35, [90, 90, 90], BATS),
  // この間に、たまごが来る
  wave(20.5, 1, [60, 60, 60], { ...SWAY, fruit: [1] }),
  // 撃つはち
  wave(24.5, 0, [48, 120, 192], { shooter: [0, 1, 2], fruit: [1] }),
  wave(27.5, 0.5, [60, 60, 60], { ...LEFT, fruit: [2] }),
  wave(30.5, 0, [60, 180], { foes: ['longtail-pair'], fruit: [0] }),
  wave(33.5, 0.35, [120, 120, 120, 120], { ...BATS, fruit: [3] }),
  wave(36.5, 0.3, [120, 68, 172], { shooter: [0, 1, 2] }),
  wave(39.5, 0.5, [60, 60], LEFT),
  wave(39.7, 0.5, [180, 180], { ...RIGHT, fruit: [1] }),
  wave(42, 0, [36, 92, 148, 204], { shooter: [0, 3], fruit: [2] }),
);

const back = inOrder<Spawn>(
  wave(0.8, 0, [60, 120, 180], { shooter: [1], fruit: [0] }),
  // 2 秒に、穴が 2 つ空いた壁
  wave(3.9, 0, [92, 148], { fruit: [1] }),
  wave(7.3, 0, [36, 204], { shooter: [0, 1] }),
  wave(10.7, 0.5, [80, 80], LEFT),
  wave(10.9, 0.5, [160, 160], { ...RIGHT, fruit: [1] }),
  // 風とツバメ
  wave(14, 0, [80, 160]),
  wave(16, 0.6, [120, 120, 120], { ...LEFT, fruit: [1] }),
  wave(18.8, 0.35, [150, 150, 150], { ...BATS, fruit: [1] }),
  // この間に、たまごの 2 回目が来る
  wave(21.5, 1, [170, 170], { ...SWAY, fruit: [1] }),
  // 25 秒に、雲 5 つの列。その陰から撃つはち
  behind(25, [120]),
  wave(28.5, 0.3, [120, 68, 172], { shooter: [1, 2] }),
  wave(31, 0.5, [70, 70], LEFT),
  wave(31.2, 0.5, [170, 170], { ...RIGHT, fruit: [1] }),
  // 全部の敵が混ざる大きな列
  wave(33, 0, [36, 92, 148, 204], { ...MIXED, fruit: [2] }),
  wave(35, 0.35, [90, 90, 90, 90], BATS),
  wave(36.5, 0.5, [150, 150], { ...RIGHT, fruit: [1] }),
  wave(38.5, 0.2, [120, 68, 172], { shooter: [0, 1, 2] }),
);

export const STAR: Stage = {
  number: 5,
  scene: 'star',
  front,
  eggAt: 23,
  back,
  eggAgainAt: 22,
  covers: {
    front: clouds(10, [
      [50, 'butterfly'],
      [120, 'fruit'],
      [190, null],
    ]),
    back: clouds(25, [
      [28, null],
      [74, 'fruit'],
      [120, null],
      [166, 'bee'],
      [212, null],
    ]),
  },
  walls: { front: [], back: [{ at: 2, blocks: ['ice', null, 'ice', 'ice', null, 'ice'] }] },
  winds: {
    front: [
      { at: 14.5, seconds: 4, push: 45 },
      { at: 32.5, seconds: 4, push: -45 },
    ],
    back: [{ at: 14.7, seconds: 4, push: -45 }],
  },
  friend: 'hummingbird',
  mid: 'dark-dragon',
  boss: 'night-dragon',
  frontSeconds: 45,
  backSeconds: 40,
};
