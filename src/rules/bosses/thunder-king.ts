/** かみなり雲の王さま。3 方向へ撃ち、列を光らせてから、かみなりを落とす */
import { columnsFor } from '../bolts';
import { WARN_SECONDS, change, degrees, drift } from './moves';
import type { Boss } from './types';

const AREA = { left: 60, right: 180, speed: 30 };
/** 弾が主人公に届くまで約 3 秒。列が光る前に通り過ぎるように、先に撃つ */
const SHOOT_AT = [0.1, 1.6];
const MOVE_SECONDS = 4.8;
const SPREAD = 20;
/** かみなりが落ちている間は、次の動きを始めない */
const STRIKE_SECONDS = 0.4;

export const thunderKing: Boss = {
  homeY: 90,
  move(foe, dragonX, dt, acts) {
    if (foe.mode === 'warn') {
      if (foe.beat >= WARN_SECONDS + STRIKE_SECONDS) change(foe, 'move');
      return;
    }
    drift(foe, AREA, dt);
    if (foe.beat >= (SHOOT_AT[foe.shots] ?? Number.POSITIVE_INFINITY)) {
      foe.shots++;
      for (const turn of [-1, 0, 1]) acts.aim(degrees(turn * SPREAD));
    }
    if (foe.beat < MOVE_SECONDS) return;
    change(foe, 'warn', 'warn');
    for (const x of columnsFor(dragonX, foe.hp < foe.maxHp / 2 ? 3 : 2)) acts.bolt(x);
    acts.warn();
  },
};
