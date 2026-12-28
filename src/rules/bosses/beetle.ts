/** カブトムシ。左右に動いて撃ち、合図の後に、主人公のいた列へ突進する */
import { WIDTH } from '../foes';
import { WARN_SECONDS, change, degrees, drift } from './moves';
import type { Boss } from './types';

const HOME_Y = 90;
const AREA = { left: 50, right: 190, speed: 40 };
const MOVE_SECONDS = 3;
/** 動き始めてから撃つまでの秒数。1.5 秒ごとに 2 発 */
const SHOOT_AT = [1, 2.5];
const SPREAD = 14;
const CHARGE_SPEED = 380;
const CHARGE_END = 400;
/** 合図の間に、覚えた列の上へ寄り終わるまでの秒数 */
const SIDE_SECONDS = 0.7;
const BACK_SECONDS = 1.5;

export const beetle: Boss = {
  homeY: HOME_Y,
  move(foe, dragon, dt, acts) {
    if (foe.mode === 'move') {
      drift(foe, AREA, dt);
      if (foe.beat >= (SHOOT_AT[foe.shots] ?? Number.POSITIVE_INFINITY)) {
        foe.shots++;
        for (const turn of [-1, 1]) acts.aim(degrees((turn * SPREAD) / 2));
      }
      if (foe.beat < MOVE_SECONDS) return;
      change(foe, 'warn', 'warn');
      foe.homeX = foe.x;
      foe.aimX = Math.max(foe.radius, Math.min(WIDTH - foe.radius, dragon.x));
      acts.warn();
    } else if (foe.mode === 'warn') {
      // 斜めに下りると、赤い帯の外でも当たる。震えながら列の上へ寄ってから、真下へ下りる
      const part = Math.min(1, foe.beat / SIDE_SECONDS);
      foe.x = foe.homeX + (foe.aimX - foe.homeX) * part;
      if (foe.beat >= WARN_SECONDS) change(foe, 'charge', 'charge');
    } else if (foe.mode === 'charge') {
      foe.y = Math.min(CHARGE_END, HOME_Y + CHARGE_SPEED * foe.beat);
      if (foe.y >= CHARGE_END) change(foe, 'back');
    } else {
      const part = Math.min(1, foe.beat / BACK_SECONDS);
      foe.y = CHARGE_END + (HOME_Y - CHARGE_END) * part;
      if (part >= 1) change(foe, 'move');
    }
  },
};
