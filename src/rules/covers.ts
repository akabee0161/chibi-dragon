/** 雲。火の玉を受け止め、消えると中の物が出る。主人公には害がない */
import type { Cover, Shot, World } from './types';

const HP = 3;
const RADIUS = 20;
const SPEED = 35;
const START_Y = -20;
/** 撃たれなくても、ここまで下りたら消える */
const OPEN_Y = 200;

/** 表のとおりに雲を出す */
export function appearCovers(world: World): void {
  const { stage, phase } = world;
  if (phase !== 'front' && phase !== 'back') return;
  const list = stage.covers?.[phase] ?? [];
  for (let next = list[world.nextCover]; next && next.at <= world.clock; ) {
    world.covers.push({ id: world.nextId++, x: next.x, y: START_Y, hp: HP, hides: next.hides });
    next = list[++world.nextCover];
  }
}

/** 今の場面の雲が、全部出て、全部消えたか */
export function coversDone({ stage, phase, covers, nextCover }: World): boolean {
  const list = phase === 'front' || phase === 'back' ? stage.covers?.[phase] : undefined;
  return covers.length === 0 && nextCover >= (list?.length ?? 0);
}

export function moveCovers(world: World, dt: number): void {
  for (const cover of world.covers) cover.y += SPEED * dt;
}

/** 弾が触れている雲 */
export const coverAt = (world: World, shot: Shot): Cover | undefined =>
  world.covers.find(
    ({ x, y, hp }) =>
      hp > 0 && y > -8 && Math.hypot(x - shot.x, y - shot.y) <= shot.radius + RADIUS,
  );

/** 消える雲を世界から外して返す */
export function takeOpened(world: World): Cover[] {
  const opened = world.covers.filter(({ hp, y }) => hp <= 0 || y >= OPEN_Y);
  if (opened.length > 0) world.covers = world.covers.filter((cover) => !opened.includes(cover));
  return opened;
}
