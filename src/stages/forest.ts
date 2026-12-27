/** ステージ 1: 森。操作に慣れる。はちだけが出る */
import type { Path, Spawn, Stage } from '../rules/types';

interface Look {
  path?: Path;
  /** この番目の敵が木の実を落とす */
  fruit?: number[];
  /** この番目の敵が弾を撃つ */
  shooter?: number[];
}

/** 1 つの隊列。xs の順に、every 秒ずつ遅らせて出す */
const wave = (at: number, every: number, xs: number[], look: Look = {}): Spawn[] =>
  xs.map((x, i) => ({
    at: Math.round((at + every * i) * 100) / 100,
    foe: look.shooter?.includes(i) ? 'bee-shooter' : 'bee',
    x,
    path: look.path ?? 'down',
    ...(look.fruit?.includes(i) ? { fruit: true as const } : {}),
  }));

const inOrder = (...waves: Spawn[][]) => waves.flat().sort((a, b) => a.at - b.at);

const front = inOrder(
  // 1 匹ずつ
  wave(1, 1.8, [120, 70, 170, 110], { fruit: [0, 2, 3] }),
  // 横 1 列
  wave(9, 0, [36, 92, 148, 204], { fruit: [1, 2] }),
  wave(12, 0, [64, 120, 176], { fruit: [1] }),
  // V 字
  wave(15, 0.3, [120, 68, 172, 18, 222], { fruit: [0, 3] }),
  // ゆれる列。この間に、たまごが来る
  wave(18.5, 0.8, [60, 60, 60, 60], { path: 'sway', fruit: [1] }),
  wave(22.5, 0.8, [180, 180, 180, 180], { path: 'sway', fruit: [2] }),
  // 左右からの弧
  wave(27, 0.7, [180, 180, 180, 180], { path: 'swoop-left', fruit: [2] }),
  wave(31, 0.7, [60, 60, 60, 60], { path: 'swoop-right', fruit: [2] }),
  // 撃つはちが混ざる列
  wave(35.5, 0, [60, 120, 180], { shooter: [1] }),
  wave(38.5, 0.3, [192, 144, 96, 48], { shooter: [0, 3], fruit: [2] }),
  wave(42, 0, [36, 92, 148, 204], { shooter: [1] }),
);

const back = inOrder(
  // 撃つはちの V 字
  wave(1, 0.3, [120, 68, 172, 18, 222], { shooter: [0], fruit: [1] }),
  wave(4.5, 0, [40, 200]),
  // 左右同時の弧。この後に、たまごの 2 回目が来る
  wave(8, 0.8, [190, 190, 190], { path: 'swoop-left', fruit: [1] }),
  wave(8, 0.8, [50, 50, 50], { path: 'swoop-right' }),
  // ゆれる列が 2 本
  wave(13, 0.8, [56, 56, 56], { path: 'sway' }),
  wave(14.6, 0.8, [184, 184, 184], { path: 'sway', fruit: [1] }),
  // 左右から 1 匹ずつ、まん中へ寄る
  wave(19.5, 0.5, [28, 212, 74, 166, 120], { shooter: [4] }),
  // 弧と、まん中の列
  wave(24, 0.8, [200, 200, 200], { path: 'swoop-left' }),
  wave(25, 0.9, [120, 120, 120], { fruit: [1] }),
  wave(28, 0.8, [40, 40, 40], { path: 'swoop-right' }),
  // 最後の大きな列
  wave(32, 0, [36, 92, 148, 204]),
  wave(35, 0, [64, 120, 176], { fruit: [1] }),
  wave(38, 0.2, [120, 68, 172, 18, 222], { shooter: [0] }),
);

export const FOREST: Stage = {
  number: 1,
  scene: 'forest',
  front,
  eggAt: 18,
  back,
  eggAgainAt: 12,
  friend: 'bird',
  mid: 'big-bee',
  boss: 'beetle',
  frontSeconds: 45,
  backSeconds: 40,
};
