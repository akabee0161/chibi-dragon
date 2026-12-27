/** かみなり。列が光ってから、縦いっぱいに落ちる */
import { WIDTH } from './foes';
import type { GameEvent, World } from './types';

/** 列の幅の半分 */
export const BOLT_HALF = 20;
const WARN = 1.0;
const STRIKE = 0.4;
/** 列どうしの間隔。間に、光らない所が幅 40 残る */
const APART = 80;

/** 落ちる列。1 本目は x、2 本目は画面に入る側の隣、3 本目は残りのうち、まん中に近い方 */
export function columnsFor(x: number, count: number): number[] {
  const side = x < WIDTH / 2 ? 1 : -1;
  const off = (column: number) => Math.abs(column - WIDTH / 2);
  const [near, far] = [x - side * APART, x + side * APART * 2];
  return [x, x + side * APART, off(near) <= off(far) ? near : far].slice(0, count);
}

export const addBolt = (world: World, x: number) =>
  world.bolts.push({ x, warn: WARN, left: STRIKE });

/** 合図の時間を減らし、落ちた列と、終わった列を片付ける */
export function moveBolts(world: World, dt: number, events: GameEvent[]): void {
  let struck: number | null = null;
  for (const bolt of world.bolts) {
    if (bolt.warn > 0) {
      bolt.warn = Math.max(0, bolt.warn - dt);
      if (bolt.warn === 0) struck ??= bolt.x;
    } else {
      bolt.left -= dt;
    }
  }
  // 何本落ちても、知らせは 1 回
  if (struck !== null) events.push({ type: 'thunder', x: struck, y: 0 });
  world.bolts = world.bolts.filter(({ left }) => left > 0);
}

/** 落ちている列に、x を中心にした幅 radius の物が触れているか */
export const boltTouches = (world: World, x: number, radius: number): boolean =>
  world.bolts.some((bolt) => bolt.warn === 0 && Math.abs(bolt.x - x) <= BOLT_HALF + radius);
