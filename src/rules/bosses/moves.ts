/** ボスの動きに共通の部品 */
import type { Foe } from '../types';
import type { Boss } from './types';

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

interface Area {
  left: number;
  right: number;
  speed: number;
}

/** left と right の間を行き来する */
export function drift(foe: Foe, area: Area, dt: number): void {
  foe.x += foe.drift * area.speed * dt;
  if (foe.x <= area.left) foe.drift = 1;
  if (foe.x >= area.right) foe.drift = -1;
}

/** 左右に動き、seconds 秒ごとの合図の後に、主人公へ 3 方向に撃つ */
export const fanShooter =
  (area: Area, seconds: number, spread: number): Boss['move'] =>
  (foe, _dragon, dt, acts) => {
    drift(foe, area, dt);
    if (foe.mode === 'move' && foe.beat >= seconds) {
      change(foe, 'warn', 'warn');
      acts.warn();
    } else if (foe.mode === 'warn' && foe.beat >= WARN_SECONDS) {
      for (const turn of [-1, 0, 1]) acts.aim(degrees(turn * spread));
      change(foe, 'move');
    }
  };
