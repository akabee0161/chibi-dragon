/** 風。矢印の合図の後に、主人公と落ちている木の実を横へ流す */
import { AREA, limit } from './foes';
import type { GameEvent, Gust, World } from './types';

/** 吹き始める前に、合図を見せる秒数 */
export const WIND_WARN = 1.0;

/** 合図を出して、風を始める */
export function startWind(
  world: World,
  { push, seconds }: Pick<Gust, 'push' | 'seconds'>,
  events: GameEvent[],
): void {
  world.wind = { push, warn: WIND_WARN, left: seconds };
  events.push({ type: 'wind', x: world.dragon.x, y: world.dragon.y });
}

export function blow(world: World, dt: number, events: GameEvent[]): void {
  const { stage, phase, dragon } = world;
  const list = phase === 'front' || phase === 'back' ? stage.winds?.[phase] : undefined;
  const next = list?.[world.nextGust];
  if (next && world.clock >= next.at - WIND_WARN) {
    world.nextGust++;
    startWind(world, next, events);
    return;
  }
  const { wind } = world;
  if (!wind) return;
  if (wind.warn > 0) {
    wind.warn = Math.max(0, wind.warn - dt);
    return;
  }
  for (const thing of [dragon, ...world.fruits]) {
    thing.x = limit(thing.x + wind.push * dt, AREA.left, AREA.right);
  }
  wind.left -= dt;
  if (wind.left <= 0) world.wind = null;
}
