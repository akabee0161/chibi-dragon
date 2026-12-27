/** 雲のクジラ。ゆっくり動いて撃ち、ふくらんでから、潮を扇に吹く */
import { WARN_SECONDS, change, degrees, drift } from './moves';
import type { Boss } from './types';

const AREA = { left: 90, right: 150, speed: 20 };
/** 動き始めてから撃つまでの秒数 */
const SHOOT_AT = [1.5, 3];
/** 前の潮が画面から消えてから次を吹けるように、撃ち終わってから少し待つ */
const MOVE_SECONDS = 4.2;
const SPREAD = 14;
const SPOUT = { count: 8, every: 18, speed: 70 };

export const whale: Boss = {
  homeY: 85,
  move(foe, _dragonX, dt, acts) {
    drift(foe, AREA, dt);
    if (foe.mode === 'warn') {
      if (foe.beat < WARN_SECONDS) return;
      for (let i = 0; i < SPOUT.count; i++) {
        acts.spray(degrees((i - (SPOUT.count - 1) / 2) * SPOUT.every), SPOUT.speed);
      }
      change(foe, 'move');
      return;
    }
    if (foe.beat >= (SHOOT_AT[foe.shots] ?? Number.POSITIVE_INFINITY)) {
      foe.shots++;
      for (const turn of [-1, 1]) acts.aim(degrees((turn * SPREAD) / 2));
    }
    if (foe.beat < MOVE_SECONDS) return;
    change(foe, 'warn', 'warn');
    acts.warn();
  },
};
