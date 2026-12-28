/** 敵の隊列を書く補助 */
import type { CoverSpawn, Path, RoadFoe, Spawn } from '../rules/types';

interface Look {
  path?: Path;
  /** この番目の敵が木の実を落とす */
  fruit?: number[];
  /** 敵の種類。順に使い、足りなければ始めへ戻る。決めなければ、はち */
  foes?: RoadFoe[];
  /** この番目の敵が、弾を撃つはちになる */
  shooter?: number[];
}

const hundredth = (value: number) => Math.round(value * 100) / 100;

/** 1 つの隊列。xs の順に、every 秒ずつ遅らせて出す */
export const wave = (at: number, every: number, xs: number[], look: Look = {}): Spawn[] => {
  const { foes = ['bee'], path = 'down', fruit, shooter } = look;
  return xs.map((x, i) => ({
    at: hundredth(at + every * i),
    foe: shooter?.includes(i) ? 'bee-shooter' : (foes[i % foes.length] ?? 'bee'),
    x,
    path,
    ...(fruit?.includes(i) ? { fruit: true as const } : {}),
  }));
};

/** 雲の陰から撃つはち。上から 1/4 で撃つときに、ちょうど雲に重なる */
const BEHIND = 1.7;
export const behind = (at: number, xs: number[], fruit: number[] = []): Spawn[] =>
  wave(at + BEHIND, 0, xs, { shooter: xs.map((_, i) => i), fruit });

/** 横に並んで同時に出る雲。[x, 中の物] の並び */
export const clouds = (at: number, row: [number, CoverSpawn['hides']][]): CoverSpawn[] =>
  row.map(([x, hides]) => ({ at, x, hides }));

export const inOrder = <T extends { at: number }>(...groups: T[][]): T[] =>
  groups.flat().sort((a, b) => a.at - b.at);
