/** テストだけで使う補助。遊びの側からは使わない */
import type { Carry, GameEvent, Shot, Stage, World } from './types';
import { createWorld, step } from './world';

export const STILL = { dx: 0, dy: 0 };
const FRAME = 1 / 60;

export const stageOf = (changes: Partial<Stage> = {}): Stage => ({
  number: 1,
  scene: 'forest',
  front: [],
  eggAt: 999,
  back: [],
  eggAgainAt: 999,
  friend: 'bird',
  mid: 'big-bee',
  boss: 'beetle',
  frontSeconds: 1000,
  backSeconds: 1000,
  ...changes,
});

export const worldOf = (stage: Partial<Stage> = {}, carry: Partial<Carry> = {}): World =>
  createWorld(stageOf(stage), { fruits: 0, friends: [], ...carry });

/** 1/60 秒ずつ進めて、出来事を集める。each は毎コマの後に呼ぶ */
export function run(world: World, seconds: number, each?: (events: GameEvent[]) => void) {
  const all: GameEvent[] = [];
  for (let i = 0; i < Math.round(seconds / FRAME); i++) {
    const events = step(world, STILL, FRAME);
    all.push(...events);
    each?.(events);
  }
  return all;
}

export const types = (events: GameEvent[]) => events.map((event) => event.type);
export const count = (events: GameEvent[], type: GameEvent['type']) =>
  events.filter((event) => event.type === type).length;

/** 止まっている敵の弾 */
export const shotAt = (x: number, y: number): Shot => ({
  x,
  y,
  vx: 0,
  vy: 0,
  radius: 5,
  power: 1,
});
