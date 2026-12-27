/** 大きなシマエナガ。合図の後に 3 方向へ撃つ。倒すと 2 羽に分かれ、2 羽が交代で撃つ */
import { WIDTH } from '../foes';
import { change, fanShooter } from './moves';
import { takeTurns } from './twin-butterfly';
import type { Boss } from './types';

const HOME_Y = 80;
/** 分かれてから、左右の持ち場に着くまで */
const PART_SECONDS = 0.8;
const PLACE = 70;

export const bigLongtail: Boss = {
  homeY: HOME_Y,
  splits: 'mid-longtail',
  // 合図の 1 秒と合わせて、2.5 秒ごとになる
  move: fanShooter({ left: 50, right: 190, speed: 40 }, 1.5, 16),
};

const shootInTurn = takeTurns('mid-longtail');

export const midLongtail: Boss = {
  homeY: HOME_Y,
  move(foe, dragon, dt, acts) {
    if (foe.mode !== 'part') {
      shootInTurn(foe, dragon, dt, acts);
      return;
    }
    // 重なっていた主人公が離れられるように、持ち場に着くまでは当たらない
    foe.gentle = 0.1;
    const part = Math.min(1, foe.beat / PART_SECONDS);
    const place = foe.homeX < WIDTH / 2 ? PLACE : WIDTH - PLACE;
    foe.x = foe.aimX + (place - foe.aimX) * part;
    if (part >= 1) change(foe, 'move');
  },
};
