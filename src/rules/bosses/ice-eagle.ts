/**
 * 氷の大ワシ。3 方向へ撃ち、吹雪を起こして羽を扇に飛ばす。
 * 風がやみ、弾が画面から消えると、上へ飛び去って、影の出た所へ降りてくる
 */
import type { Drop, Foe } from '../types';
import { WARN_SECONDS, change, degrees, drift } from './moves';
import type { Boss, BossActs } from './types';

const HOME_Y = 85;
/** まん中の近くだけを動く。端に寄ると、羽のすき間が減る */
const AREA = { left: 100, right: 140, speed: 20 };
/** 弾が主人公に届くまで約 3 秒。風が吹く前に通り過ぎるように、先に撃つ */
const SHOOT_AT = 0.3;
const MOVE_SECONDS = 2.6;
const SPREAD = 18;

const WIND = { push: 45, seconds: 3 };
/** 風が吹き始めてから、羽を飛ばすまで */
const FEATHER_AFTER = 0.3;
const FEATHERS = { count: 6, every: 22, speed: 70 };

/** 影の円の半径。体の半径 34 と、主人公の当たり判定 5 が入る。この中にいると当たる */
export const EAGLE_SHADOW = 40;
/** 影が出てから、降りるまで */
export const SHADOW_SECONDS = 1.2;
/** そのうち、体が上から落ちてくる間 */
const FALL_SECONDS = 0.25;
const LAND_SECONDS = 0.3;
const LEAVE_SECONDS = 0.6;
const BACK_SECONDS = 0.8;
/** 画面の上に隠れる高さ */
const HIDE_Y = -60;
/** 飛び去る間と戻る間は、触れても当たらない。戻った後も、離れる間だけ続ける */
const GENTLE_SECONDS = 0.5;

/** 今いる所から、上へ飛び去る。dives は、続けて降りた回数 */
function leave(foe: Foe, dives: number): void {
  change(foe, 'aside');
  foe.shots = dives;
  foe.aimY = foe.y;
  foe.gentle = GENTLE_SECONDS;
}

/** 影を出してから、そこへ降りる */
function dive(foe: Foe): void {
  if (foe.beat < SHADOW_SECONDS) {
    foe.gentle = GENTLE_SECONDS;
    const fall = Math.max(0, 1 - (SHADOW_SECONDS - foe.beat) / FALL_SECONDS);
    foe.y = HIDE_Y + (foe.aimY - HIDE_Y) * fall;
    return;
  }
  foe.y = foe.aimY;
  foe.gentle = 0;
  if (foe.beat < SHADOW_SECONDS + LAND_SECONDS) return;
  const dives = foe.shots + 1;
  if (dives < (foe.hp < foe.maxHp / 2 ? 2 : 1)) {
    leave(foe, dives);
    return;
  }
  change(foe, 'back');
  foe.homeX = foe.x;
  foe.gentle = GENTLE_SECONDS;
}

/** 合図の後に風を吹かせ、羽を飛ばす */
function blizzard(foe: Foe, acts: BossActs): void {
  if (foe.beat >= WARN_SECONDS) foe.pose = 'normal';
  if (foe.beat < WARN_SECONDS + FEATHER_AFTER) return;
  for (let i = 0; i < FEATHERS.count; i++) {
    acts.spray(degrees((i - (FEATHERS.count - 1) / 2) * FEATHERS.every), FEATHERS.speed);
  }
  change(foe, 'call');
}

function hide(foe: Foe, dragon: Drop, acts: BossActs): void {
  foe.gentle = GENTLE_SECONDS;
  const part = Math.min(1, foe.beat / LEAVE_SECONDS);
  foe.y = foe.aimY + (HIDE_Y - foe.aimY) * part;
  if (part < 1) return;
  const { shots } = foe;
  change(foe, 'dive', 'warn');
  Object.assign(foe, { shots, x: dragon.x, aimX: dragon.x, aimY: dragon.y });
  acts.warn();
}

export const iceEagle: Boss = {
  homeY: HOME_Y,
  move(foe, dragon, dt, acts) {
    if (foe.mode === 'aside') {
      hide(foe, dragon, acts);
    } else if (foe.mode === 'dive') {
      dive(foe);
    } else if (foe.mode === 'back') {
      foe.gentle = GENTLE_SECONDS;
      const part = Math.min(1, foe.beat / BACK_SECONDS);
      const home = (AREA.left + AREA.right) / 2;
      foe.x = foe.homeX + (home - foe.homeX) * part;
      foe.y = foe.aimY + (HOME_Y - foe.aimY) * part;
      if (part >= 1) change(foe, 'move');
    } else {
      drift(foe, AREA, dt);
      if (foe.mode === 'warn') {
        blizzard(foe, acts);
      } else if (foe.mode === 'call') {
        // 風と羽が残っている間に降りると、よけた先で当たる
        if (acts.calm() && acts.quiet()) leave(foe, 0);
      } else if (foe.shots === 0 && foe.beat >= SHOOT_AT) {
        foe.shots++;
        for (const turn of [-1, 0, 1]) acts.aim(degrees(turn * SPREAD));
      } else if (foe.beat >= MOVE_SECONDS) {
        change(foe, 'warn', 'warn');
        // 吹くたびに、向きを変える
        acts.gust(foe.crossed++ % 2 === 0 ? WIND.push : -WIND.push, WIND.seconds);
      }
    }
  },
};
