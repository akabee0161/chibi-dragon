/** 大きなはち。左右に動き、合図の後に 3 方向へ撃つ */
import { WARN_SECONDS, change, degrees, drift } from './moves';
import type { Boss } from './types';

const AREA = { left: 50, right: 190, speed: 40 };
const MOVE_SECONDS = 2;
const SPREAD = 20;

export const bigBee: Boss = {
  homeY: 80,
  move(foe, _dragonX, dt, acts) {
    drift(foe, AREA, dt);
    if (foe.mode === 'move' && foe.beat >= MOVE_SECONDS) {
      change(foe, 'warn', 'warn');
      acts.warn();
    } else if (foe.mode === 'warn' && foe.beat >= WARN_SECONDS) {
      for (const turn of [-1, 0, 1]) acts.aim(degrees(turn * SPREAD));
      change(foe, 'move');
    }
  },
};
