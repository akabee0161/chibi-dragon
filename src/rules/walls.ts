/** 氷の壁。火の玉を受け止め、撃ち続けると壊れて通り道になる。触れるとハートが減る */
import { HEIGHT } from './foes';
import type { Drop, GameEvent, Ice, Shot, World } from './types';

/** 1 つの大きさの半分 */
const HALF = { x: 20, y: 16 };
const WIDTH = HALF.x * 2;
export const ICE_HP = 24;
const SPEED = 40;
/** 主人公のまん中が、氷の端にこれより近ければ当たる。体の半径 5 より小さくして、穴を通りやすくする */
const TOUCH = 2;

/** 表のとおりに壁を出す */
export function appearWalls(world: World): void {
  const { stage, phase } = world;
  if (phase !== 'front' && phase !== 'back') return;
  const list = stage.walls?.[phase] ?? [];
  for (let next = list[world.nextWall]; next && next.at <= world.clock; ) {
    next.blocks.forEach((block, i) => {
      if (!block) return;
      const spot = { x: HALF.x + i * WIDTH, y: -HALF.y };
      world.walls.push({ ...spot, id: world.nextId++, hp: ICE_HP, fruit: block === 'fruit' });
    });
    next = list[++world.nextWall];
  }
}

/** 今の場面の壁が、全部出て、全部なくなったか */
export function wallsDone({ stage, phase, walls, nextWall }: World): boolean {
  const list = phase === 'front' || phase === 'back' ? stage.walls?.[phase] : undefined;
  return walls.length === 0 && nextWall >= (list?.length ?? 0);
}

export function moveWalls(world: World, dt: number): void {
  for (const ice of world.walls) ice.y += SPEED * dt;
  world.walls = world.walls.filter(({ y }) => y < HEIGHT + HALF.y);
}

/** 弾がある列の、弾が触れている氷 */
export const iceAt = (world: World, shot: Shot): Ice | undefined =>
  world.walls.find(
    ({ x, y, hp }) =>
      hp > 0 &&
      y > -HALF.y / 2 &&
      Math.abs(x - shot.x) <= HALF.x &&
      Math.abs(y - shot.y) <= HALF.y + shot.radius,
  );

/** 撃たれて壊れた氷を片付ける */
export function breakWalls(world: World, events: GameEvent[]): void {
  for (const { x, y, hp, fruit } of world.walls) {
    if (hp > 0) continue;
    events.push({ type: 'crack', x, y });
    if (fruit) world.fruits.push({ x, y: Math.max(0, y) });
  }
  world.walls = world.walls.filter(({ hp }) => hp > 0);
}

export const iceTouches = ({ walls }: World, spot: Drop): boolean =>
  walls.some(
    ({ x, y }) => Math.abs(x - spot.x) < HALF.x + TOUCH && Math.abs(y - spot.y) < HALF.y + TOUCH,
  );
