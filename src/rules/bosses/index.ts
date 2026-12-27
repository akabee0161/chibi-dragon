/** 中ボスとボスの一覧 */
import type { BossId, Drop, Foe } from '../types';
import { beetle } from './beetle';
import { bigBat } from './big-bat';
import { bigBee } from './big-bee';
import { bigLongtail, midLongtail } from './big-longtail';
import { darkDragon } from './dark-dragon';
import { eagleOwl } from './eagle-owl';
import { iceEagle } from './ice-eagle';
import { change } from './moves';
import { nightDragon } from './night-dragon';
import { swan } from './swan';
import { twinButterfly } from './twin-butterfly';
import type { Boss, BossActs } from './types';

export const BOSSES: Record<BossId, Boss> = {
  'big-bee': bigBee,
  beetle,
  'twin-butterfly': twinButterfly,
  swan,
  'big-bat': bigBat,
  'eagle-owl': eagleOwl,
  'big-longtail': bigLongtail,
  'mid-longtail': midLongtail,
  'ice-eagle': iceEagle,
  'dark-dragon': darkDragon,
  'night-dragon': nightDragon,
};

export const isBoss = (kind: Foe['kind']): kind is BossId => kind in BOSSES;

const ENTER_SECONDS = 1.5;

/** 中ボスとボスを dt 秒動かす。上から入ってくる所だけは、どのボスも同じ */
export function moveBoss(foe: Foe, dragon: Drop, dt: number, acts: BossActs): void {
  if (!isBoss(foe.kind)) return;
  const { homeY, move } = BOSSES[foe.kind];
  foe.beat += dt;
  if (foe.mode !== 'enter') {
    move(foe, dragon, dt, acts);
    return;
  }
  foe.y = -foe.radius + (homeY + foe.radius) * Math.min(1, foe.beat / ENTER_SECONDS);
  if (foe.beat >= ENTER_SECONDS) change(foe, 'move');
}
