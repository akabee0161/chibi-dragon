/** 黒いちびドラゴン。主人公を左右に映した所へ寄りながら撃ち、合図の後に扇に撃つ */
import { WIDTH, limit } from '../foes';
import { WARN_SECONDS, change, degrees } from './moves';
import type { Boss } from './types';

const SPEED = 90;
/** 真下へ 2 発ずつ撃つ時刻。1 回目は、前の扇が画面から減るのを待つ。早いと、道中の弾の上限で欠ける */
const SHOOT_AT = [3, 4.5, 6];
const PAIR = { side: 8, speed: 100 };
/** 最後に撃ってから、合図までの間 */
const MOVE_SECONDS = 7.6;
const FAN = { count: 5, every: 20 };

export const darkDragon: Boss = {
  homeY: 90,
  move(foe, dragon, dt, acts) {
    if (foe.mode === 'warn') {
      // 先の弾が残っていると、道中の弾の上限で扇が欠ける
      if (foe.beat < WARN_SECONDS || !acts.quiet()) return;
      for (let i = 0; i < FAN.count; i++) {
        acts.aim(degrees((i - (FAN.count - 1) / 2) * FAN.every));
      }
      change(foe, 'move');
      return;
    }
    const goal = limit(WIDTH - dragon.x, foe.radius, WIDTH - foe.radius);
    foe.x += limit(goal - foe.x, -SPEED * dt, SPEED * dt);
    if (foe.beat >= (SHOOT_AT[foe.shots] ?? Number.POSITIVE_INFINITY)) {
      foe.shots++;
      for (const side of [-1, 1]) acts.drop(side * PAIR.side, PAIR.speed);
    }
    if (foe.beat < MOVE_SECONDS) return;
    change(foe, 'warn', 'warn');
    acts.warn();
  },
};
