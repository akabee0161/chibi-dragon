/**
 * 夜の大ドラゴン。3 方向へ撃ち、星を扇に飛ばす。
 * 弾が画面から消えると、主人公のいた列の上へ寄って、縦いっぱいの炎を吹く
 */
import { FLAME_SECONDS, FLAME_WARN, flameColumn } from '../bolts';
import { WIDTH } from '../foes';
import type { Drop, Foe } from '../types';
import { WARN_SECONDS, change, degrees, drift } from './moves';
import type { Boss, BossActs } from './types';

const AREA = { left: 100, right: 140, speed: 15 };
/** 呼んだツバメが主人公の高さを通り過ぎてから、弾が届くようにする */
const SHOOT_AT = 1.5;
const MOVE_SECONDS = 2.5;
const SPREAD = 18;
const STARS = { count: 8, every: 18, speed: 70 };
/** 合図の間に、列の上へ寄り終わるまでの秒数 */
const SIDE_SECONDS = 0.7;
const BACK_SECONDS = 0.6;
/** 炎が消えたのを見せてから、次へ移る */
const AFTER_SECONDS = 0.1;
/** 体が寄る間と戻る間は、触れても当たらない。終わった後も、離れる間だけ続ける */
const GENTLE_SECONDS = 0.5;
/** 呼んだツバメは、横の端から急に入る。見えてから離れる間は、触れても当たらない */
const CALLED_GENTLE_SECONDS = 1;
/** 呼ぶツバメが、主人公の高さで通る所 */
const SWALLOWS = [
  { x: 60, path: 'slant-left' },
  { x: 180, path: 'slant-right' },
] as const;

const weak = ({ hp, maxHp }: Foe) => hp < maxHp / 2;

function aimFlame(foe: Foe, x: number, acts: BossActs): void {
  change(foe, 'aside', 'warn');
  foe.homeX = foe.x;
  foe.aimX = flameColumn(x);
  acts.flame(foe.aimX);
  acts.warn();
}

/** 前の列の反対側。まん中の列の後は、主人公がよけた側にする */
function otherSide(x: number, dragon: Drop): number {
  const from = Math.abs(x - WIDTH / 2) < 30 ? WIDTH - dragon.x : x;
  return from < WIDTH / 2 ? WIDTH : 0;
}

export const nightDragon: Boss = {
  homeY: 95,
  move(foe, dragon, dt, acts) {
    if (foe.mode === 'aside') {
      const part = Math.min(1, foe.beat / SIDE_SECONDS);
      foe.x = foe.homeX + (foe.aimX - foe.homeX) * part;
      if (part < 1) foe.gentle = GENTLE_SECONDS;
      if (foe.beat >= FLAME_WARN) change(foe, 'charge', 'charge');
    } else if (foe.mode === 'charge') {
      if (foe.beat < FLAME_SECONDS + AFTER_SECONDS) return;
      if (weak(foe) && foe.crossed === 0) {
        foe.crossed = 1;
        aimFlame(foe, otherSide(foe.aimX, dragon), acts);
        return;
      }
      foe.crossed = 0;
      foe.homeX = foe.x;
      change(foe, 'back');
      foe.gentle = GENTLE_SECONDS;
      if (!weak(foe)) return;
      for (const { x, path } of SWALLOWS) {
        acts.call('swallow', x, path).gentle = CALLED_GENTLE_SECONDS;
      }
    } else if (foe.mode === 'back') {
      foe.gentle = GENTLE_SECONDS;
      const part = Math.min(1, foe.beat / BACK_SECONDS);
      foe.x = foe.homeX + (WIDTH / 2 - foe.homeX) * part;
      if (part >= 1) change(foe, 'move');
    } else {
      drift(foe, AREA, dt);
      if (foe.mode === 'warn') {
        if (foe.beat < WARN_SECONDS) return;
        for (let i = 0; i < STARS.count; i++) {
          acts.spray(degrees((i - (STARS.count - 1) / 2) * STARS.every), STARS.speed);
        }
        change(foe, 'call');
      } else if (foe.mode === 'call') {
        // 弾やツバメが残っている間に吹くと、よけた先で当たる
        if (acts.quiet() && acts.count('swallow') === 0) aimFlame(foe, dragon.x, acts);
      } else if (foe.shots === 0 && foe.beat >= SHOOT_AT) {
        foe.shots++;
        for (const turn of [-1, 0, 1]) acts.aim(degrees(turn * SPREAD));
      } else if (foe.beat >= MOVE_SECONDS) {
        change(foe, 'warn', 'warn');
        acts.warn();
      }
    }
  },
};
