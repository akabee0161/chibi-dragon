/** 双子の大きなチョウ。左右に 1 匹ずついて、交代で撃つ */
import { WIDTH } from '../foes';
import type { BossId } from '../types';
import { WARN_SECONDS, change, degrees, drift } from './moves';
import type { Boss } from './types';

const LEFT = { left: 45, right: 95, speed: 25 };
const RIGHT = { left: WIDTH - 95, right: WIDTH - 45, speed: 25 };
/** 交代する間隔 */
const TURN_SECONDS = 2;
/** 1 匹になってからの、撃つ間隔 */
const ALONE_SECONDS = 1.3;
/** 自分の番が来てから、合図を出し始めてよい秒数。遅れて始めると、相手の番と重なる */
const START_SECONDS = 0.5;
const SPREAD = 12;

/** 左右の 2 匹が、交代で合図を出して 2 発ずつ撃つ動き */
export const takeTurns =
  (kind: BossId): Boss['move'] =>
  (foe, _dragon, dt, acts) => {
    const onLeft = foe.homeX < WIDTH / 2;
    drift(foe, onLeft ? LEFT : RIGHT, dt);
    if (foe.mode === 'warn') {
      if (foe.beat < WARN_SECONDS) return;
      for (const turn of [-1, 1]) acts.aim(degrees(turn * SPREAD));
      change(foe, 'move');
      return;
    }
    const alone = acts.count(kind) === 1;
    const turn = foe.age / TURN_SECONDS;
    const myTurn = (Math.floor(turn) % 2 === 0) === onLeft;
    const ready = alone
      ? foe.beat >= ALONE_SECONDS - WARN_SECONDS
      : myTurn && (turn % 1) * TURN_SECONDS < START_SECONDS;
    if (!ready) return;
    change(foe, 'warn', 'warn');
    acts.warn();
  };

export const twinButterfly: Boss = {
  homeY: 85,
  starts: [70, WIDTH - 70],
  move: takeTurns('twin-butterfly'),
};
