/** ボスの動きに共通の部品 */
import type { Foe } from '../types';

/** 大きな攻撃の前に、合図を見せる秒数 */
export const WARN_SECONDS = 1.0;

export const degrees = (value: number) => (value * Math.PI) / 180;

/** 次の動きへ移る */
export function change(foe: Foe, mode: Foe['mode'], pose: Foe['pose'] = 'normal'): void {
  foe.mode = mode;
  foe.pose = pose;
  foe.beat = 0;
  foe.shots = 0;
}

/** left と right の間を行き来する */
export function drift(
  foe: Foe,
  area: { left: number; right: number; speed: number },
  dt: number,
): void {
  foe.x += foe.drift * area.speed * dt;
  if (foe.x <= area.left) foe.drift = 1;
  if (foe.x >= area.right) foe.drift = -1;
}
