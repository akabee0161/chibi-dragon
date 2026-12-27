/** ステージ 2: 雲。チョウと、中に何かが隠れた雲が出る */
import type { Spawn, Stage } from '../rules/types';
import { clouds, inOrder, wave } from './wave';

const BUTTERFLY = { foes: ['butterfly' as const] };
const MIXED = { foes: ['butterfly' as const, 'bee' as const] };

/** 雲の陰から撃つはち。上から 1/4 で撃つときに、ちょうど雲に重なる */
const BEHIND = 1.7;
const behind = (at: number, xs: number[], fruit: number[] = []): Spawn[] =>
  wave(at + BEHIND, 0, xs, { shooter: xs.map((_, i) => i), fruit });

const front = inOrder<Spawn>(
  // チョウを 1 匹ずつ
  wave(1, 1.9, [120, 70, 170], { ...BUTTERFLY, fruit: [0, 2] }),
  // 7.5 秒に、雲が 3 つ
  // はちとチョウの混ざった列
  wave(11, 0.5, [40, 200, 93, 147], { ...MIXED, fruit: [1, 2] }),
  // 14 秒に、雲の陰から撃つはち
  behind(14, [60, 180], [0]),
  // ゆれる列。この間に、たまごが来る
  wave(18.5, 1.1, [70, 70, 70], { ...BUTTERFLY, path: 'sway', fruit: [1] }),
  wave(22.5, 1.1, [165, 165, 165], { ...BUTTERFLY, path: 'sway', fruit: [2] }),
  // 左右からの弧
  wave(26.5, 0.7, [180, 180, 180, 180], { path: 'swoop-left', fruit: [2] }),
  wave(30.5, 0.7, [60, 60, 60, 60], { path: 'swoop-right' }),
  // 横 1 列と、撃つはち
  wave(34.5, 0, [48, 120, 192], { ...MIXED, fruit: [1] }),
  wave(37.5, 0.3, [120, 68, 172], { shooter: [0] }),
  wave(41, 0, [36, 92, 148, 204], { ...MIXED, fruit: [2] }),
);

const back = inOrder<Spawn>(
  // 1 秒に、雲の横 1 列
  wave(4.5, 0.6, [120, 120, 120], { fruit: [1] }),
  // 左右同時の弧。この後に、たまごの 2 回目が来る
  wave(8, 0.8, [190, 190, 190], { path: 'swoop-left', fruit: [1] }),
  wave(8, 0.8, [50, 50, 50], { path: 'swoop-right' }),
  // ゆれる列が 2 本
  wave(13, 1.1, [64, 64], { ...BUTTERFLY, path: 'sway' }),
  wave(15, 1.1, [176, 176], { ...BUTTERFLY, path: 'sway', fruit: [1] }),
  // 撃つはちの V 字
  wave(19, 0.3, [120, 68, 172], { shooter: [1, 2] }),
  wave(22, 0.5, [30, 210, 85, 155], { ...MIXED, fruit: [3] }),
  // 26 秒に、雲 5 つの大きな列。その陰から撃つはち
  behind(26, [120]),
  // 最後の大きな列
  wave(31, 0, [36, 92, 148, 204], { ...MIXED }),
  wave(34, 0.8, [120, 120, 120], { ...BUTTERFLY, path: 'sway', fruit: [1] }),
  wave(38, 0.2, [120, 68, 172, 18, 222], { shooter: [0] }),
);

export const CLOUD: Stage = {
  number: 2,
  scene: 'cloud',
  front,
  eggAt: 18,
  back,
  eggAgainAt: 12,
  covers: {
    front: inOrder(
      clouds(7.5, [
        [50, 'fruit'],
        [120, 'butterfly'],
        [190, null],
      ]),
      clouds(14, [
        [60, null],
        [180, null],
      ]),
    ),
    back: inOrder(
      clouds(1, [
        [36, 'fruit'],
        [92, 'butterfly'],
        [148, 'butterfly'],
        [204, 'fruit'],
      ]),
      clouds(26, [
        [28, 'fruit'],
        [74, 'bee'],
        [120, null],
        [166, 'butterfly'],
        [212, null],
      ]),
    ),
  },
  friend: 'ladybug',
  mid: 'twin-butterfly',
  boss: 'swan',
  frontSeconds: 45,
  backSeconds: 40,
};
