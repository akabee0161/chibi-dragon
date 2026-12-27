/**
 * 大きなハクチョウ。ゆっくり動いて撃ち、羽を扇に飛ばす。
 * 弾が画面から消えると、主人公のいる高さをねらって、画面を横切る
 */
import { WIDTH } from '../foes';
import type { Foe } from '../types';
import { WARN_SECONDS, change, degrees, drift } from './moves';
import type { Boss } from './types';

const HOME_Y = 85;
const AREA = { left: 90, right: 150, speed: 20 };
/** 動き始めてから撃つまでの秒数。早いと、先に飛ばした羽と重なってよけにくい */
const SHOOT_AT = 2.5;
const MOVE_SECONDS = 4;
const SPREAD = 18;
const FEATHERS = { count: 8, every: 18, speed: 70 };

/** 横切る帯の、まん中から端まで。体の半径 34 と、主人公の当たり判定 5 を足した幅 */
export const SWAN_BAND = 39;
const CROSS_SPEED = 300;
/** 画面の外に隠れる所と、顔だけのぞかせる所。画面の端からの長さ */
const HIDE = 50;
const PEEK = 20;
/** 合図の間に、画面の外へ抜けるまでの秒数 */
const LEAVE_SECONDS = 0.5;
const BACK_SECONDS = 0.8;
/** 抜ける間と戻る間は帯の外も通るので、触れても当たらない。戻った後も、離れる間だけ続ける */
const GENTLE_SECONDS = 0.5;

/** 画面の外側へ out だけ出た所。way は横切る向きで、1 なら左から右 */
const edge = (way: number, out: number) => (way > 0 ? -out : WIDTH + out);

/** 横を向いて飛んでいる間の向き。左が -1、右が 1。正面を向いているときは 0 */
export function swanFacing({ mode, beat, drift: way }: Foe): number {
  if (mode === 'aside') return beat < LEAVE_SECONDS ? -way : way;
  if (mode === 'charge') return way;
  return mode === 'back' ? -way : 0;
}

/** 主人公の高さを覚えて、横切る合図を始める */
function aimAcross(foe: Foe, way: number, height: number): void {
  change(foe, 'aside', 'warn');
  foe.homeX = foe.x;
  foe.aimY = height;
  foe.drift = way;
  foe.gentle = GENTLE_SECONDS;
}

export const swan: Boss = {
  homeY: HOME_Y,
  move(foe, dragon, dt, acts) {
    if (foe.mode === 'aside') {
      foe.gentle = GENTLE_SECONDS;
      const part = foe.beat / LEAVE_SECONDS;
      if (part < 1) {
        foe.x = foe.homeX + (edge(foe.drift, HIDE) - foe.homeX) * part;
        return;
      }
      foe.y = foe.aimY;
      foe.x = edge(foe.drift, HIDE + (PEEK - HIDE) * Math.min(1, part - 1));
      if (foe.beat < WARN_SECONDS) return;
      change(foe, 'charge', 'charge');
      foe.crossed++;
      foe.gentle = 0;
      return;
    }
    if (foe.mode === 'charge') {
      foe.x += foe.drift * CROSS_SPEED * dt;
      if (Math.abs(foe.x - WIDTH / 2) < WIDTH / 2 + HIDE) return;
      if (foe.crossed < (foe.hp < foe.maxHp / 2 ? 2 : 1)) {
        aimAcross(foe, -foe.drift, dragon.y);
        acts.warn();
        return;
      }
      change(foe, 'back');
      foe.crossed = 0;
      foe.homeX = foe.x;
      foe.y = HOME_Y;
      foe.gentle = GENTLE_SECONDS;
      return;
    }
    if (foe.mode === 'back') {
      foe.gentle = GENTLE_SECONDS;
      const part = Math.min(1, foe.beat / BACK_SECONDS);
      const home = foe.drift > 0 ? AREA.right : AREA.left;
      foe.x = foe.homeX + (home - foe.homeX) * part;
      if (part < 1) return;
      foe.drift = -foe.drift;
      change(foe, 'warn', 'warn');
      acts.warn();
      return;
    }
    drift(foe, AREA, dt);
    if (foe.mode === 'warn') {
      if (foe.beat < WARN_SECONDS) return;
      for (let i = 0; i < FEATHERS.count; i++) {
        acts.spray(degrees((i - (FEATHERS.count - 1) / 2) * FEATHERS.every), FEATHERS.speed);
      }
      change(foe, 'move');
      return;
    }
    if (foe.shots === 0 && foe.beat >= SHOOT_AT) {
      foe.shots++;
      for (const turn of [-1, 1]) acts.aim(degrees((turn * SPREAD) / 2));
    }
    // 弾が残っている間に横切ると、上下によけた先で当たる
    if (foe.beat < MOVE_SECONDS || !acts.quiet()) return;
    aimAcross(foe, foe.x < WIDTH / 2 ? 1 : -1, dragon.y);
    acts.warn();
  },
};
