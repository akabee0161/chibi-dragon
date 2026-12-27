/** 大こうもり。すばやく動き、合図の後に、こうもりの列を呼ぶ */
import { WARN_SECONDS, change, drift } from './moves';
import type { Boss } from './types';

const AREA = { left: 50, right: 190, speed: 70 };
/** 合図の 1 秒と合わせて、3 秒ごとになる */
const MOVE_SECONDS = 2;
const CALLS = { count: 3, every: 0.35 };
/** くねっても画面に収まる列 */
const CALL_AREA = { left: 72, right: 168 };

export const bigBat: Boss = {
  homeY: 80,
  move(foe, _dragonX, dt, acts) {
    drift(foe, AREA, dt);
    if (foe.mode === 'move' && foe.beat >= MOVE_SECONDS) {
      change(foe, 'warn', 'warn');
      acts.warn();
    } else if (foe.mode === 'warn' && foe.beat >= WARN_SECONDS) {
      const crowded = acts.count('bat') >= CALLS.count;
      if (crowded) acts.aim(0);
      change(foe, crowded ? 'move' : 'call');
      foe.aimX = Math.max(CALL_AREA.left, Math.min(CALL_AREA.right, foe.x));
    } else if (foe.mode === 'call' && foe.beat >= foe.shots * CALLS.every) {
      acts.call('bat', foe.aimX, 'snake');
      foe.shots++;
      if (foe.shots === CALLS.count) change(foe, 'move');
    }
  },
};
