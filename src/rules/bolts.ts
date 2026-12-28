/** 縦いっぱいの列。合図の後に、かみなりが落ちるか、炎が燃える */
import { WIDTH, limit } from './foes';
import type { Bolt, GameEvent, World } from './types';

/** かみなりの列の幅の半分 */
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

export const THUNDER = { kind: 'thunder', half: BOLT_HALF } as const;

export const addBolt = (world: World, x: number) =>
  world.bolts.push({ x, ...THUNDER, warn: WARN, left: STRIKE });

/** 炎の列の幅の半分 */
export const FLAME_HALF = 50;
export const FLAME_WARN = 1.2;
export const FLAME_SECONDS = 1.0;

/** x をねらう炎の列。画面の中に収める */
export const flameColumn = (x: number) => limit(x, FLAME_HALF, WIDTH - FLAME_HALF);

export const addFlame = (world: World, x: number) =>
  world.bolts.push({
    x: flameColumn(x),
    half: FLAME_HALF,
    kind: 'flame',
    warn: FLAME_WARN,
    left: FLAME_SECONDS,
  });

/** 合図の時間を減らし、落ちた列と、終わった列を片付ける */
export function moveBolts(world: World, dt: number, events: GameEvent[]): void {
  let struck: Bolt | null = null;
  for (const bolt of world.bolts) {
    if (bolt.warn > 0) {
      bolt.warn = Math.max(0, bolt.warn - dt);
      if (bolt.warn === 0) struck ??= bolt;
    } else {
      bolt.left -= dt;
    }
  }
  // 何本落ちても、知らせは 1 回
  if (struck) events.push({ type: struck.kind, x: struck.x, y: 0 });
  world.bolts = world.bolts.filter(({ left }) => left > 0);
}

/** 落ちている列に、x を中心にした幅 radius の物が触れているか */
export const boltTouches = (world: World, x: number, radius: number): boolean =>
  world.bolts.some((bolt) => bolt.warn === 0 && Math.abs(bolt.x - x) <= bolt.half + radius);
