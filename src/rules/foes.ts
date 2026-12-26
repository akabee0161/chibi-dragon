/** 敵の種類と、道筋の計算 */
import type { Foe, FoeId, Path } from './types';

export const WIDTH = 240;
export const HEIGHT = 426;

export interface FoeKind {
  hp: number;
  radius: number;
}

export const FOES: Record<FoeId, FoeKind> = {
  bee: { hp: 2, radius: 10 },
  'bee-shooter': { hp: 2, radius: 10 },
  'big-bee': { hp: 90, radius: 24 },
  beetle: { hp: 260, radius: 30 },
};

/** はちの速さ（/秒） */
const BEE_SPEED = 70;
const START_Y = -20;
const SWAY_WIDTH = 24;
const SWAY_SECONDS = 2;
/** 弧の始まりの高さと、横の端からの出っぱり */
const SWOOP_TOP = 50;
const SWOOP_OUT = 16;
const SWOOP_DOWN = HEIGHT + 30 - SWOOP_TOP;
/** 弧を下りきるまでの秒数 */
const SWOOP_SECONDS = 5.6;

/** 道筋の上の、age 秒後の位置 */
export function pathSpot(path: Path, homeX: number, age: number): { x: number; y: number } {
  if (path === 'down') return { x: homeX, y: START_Y + BEE_SPEED * age };
  if (path === 'sway') {
    const turn = (Math.PI * 2 * age) / SWAY_SECONDS;
    return { x: homeX + SWAY_WIDTH * Math.sin(turn), y: START_Y + BEE_SPEED * age };
  }
  const turn = (Math.min(1, age / SWOOP_SECONDS) * Math.PI) / 2;
  const from = path === 'swoop-left' ? -SWOOP_OUT : WIDTH + SWOOP_OUT;
  return {
    x: from + (homeX - from) * Math.sin(turn),
    y: SWOOP_TOP + SWOOP_DOWN * (1 - Math.cos(turn)),
  };
}

/** ここまで下りたら、撃つはちが 1 回撃つ */
export const SHOOT_LINE = HEIGHT / 4;

export const isShooter = (foe: Foe) => foe.kind === 'bee-shooter';
