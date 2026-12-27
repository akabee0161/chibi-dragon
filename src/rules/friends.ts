/** 仲間。付く所と、種類ごとの撃ち方 */
import { HEIGHT, WIDTH } from './foes';
import type { Drop, Foe, FriendId, Shot, World } from './types';

/** 連れて行ける数 */
export const TEAM_SIZE = 2;
/** 0 番が左、1 番が右 */
export const SLOTS = [0, 1] as const;
export type Slot = (typeof SLOTS)[number];

const SPOTS: Record<Slot, Drop> = { 0: { x: -26, y: 10 }, 1: { x: 26, y: 10 } };
/** 弾が出る高さ */
const MOUTH = 10;

interface Friend {
  every: number;
  speed: number;
  power: number;
  radius: number;
  /** 撃つ向き。真上からのずれ（度） */
  leans: number[];
  /** 敵を追う弾が、消えるまでの秒数 */
  life?: number;
}

const FRIENDS: Record<FriendId, Friend> = {
  bird: { every: 0.35, speed: 340, power: 1, radius: 3, leans: [0] },
  ladybug: { every: 0.6, speed: 240, power: 1, radius: 4, leans: [-15, 0, 15] },
  firefly: { every: 0.7, speed: 200, power: 2, radius: 4, leans: [0], life: 3 },
};

/** 追う弾が 1 秒に曲がれる角度 */
const TURN = (240 * Math.PI) / 180;

/** 仲間がいる所。主人公の左右について飛ぶ */
export const friendSpot = ({ dragon }: World, slot: Slot): Drop => ({
  x: dragon.x + SPOTS[slot].x,
  y: dragon.y + SPOTS[slot].y,
});

/** それぞれの間隔で撃つ */
export function fireFriends(world: World, dt: number): void {
  for (const slot of SLOTS) {
    const id = world.team[slot];
    if (!id) continue;
    world.friendWaits[slot] -= dt;
    if (world.friendWaits[slot] > 0) continue;
    const { every, speed, power, radius, leans, life } = FRIENDS[id];
    world.friendWaits[slot] += every;
    const { x, y } = friendSpot(world, slot);
    for (const lean of leans) {
      const angle = (lean * Math.PI) / 180;
      world.fires.push({
        x,
        y: y - MOUTH,
        vx: Math.sin(angle) * speed,
        vy: -Math.cos(angle) * speed,
        radius,
        power,
        from: id,
        ...(life ? { life } : {}),
      });
    }
  }
}

/** 追う弾の向きを、画面に見える一番近い敵へ少しずつ変える。敵がいなければ、前へ向ける */
export function chase(shot: Shot, foes: Foe[], dt: number): void {
  if (shot.life === undefined) return;
  shot.life -= dt;
  const far = (foe: Foe) => Math.hypot(foe.x - shot.x, foe.y - shot.y);
  const [target] = foes
    .filter(({ hp, x, y }) => hp > 0 && x >= 0 && x <= WIDTH && y >= 0 && y <= HEIGHT)
    .sort((a, b) => far(a) - far(b));
  const wanted = target ? Math.atan2(target.y - shot.y, target.x - shot.x) : -Math.PI / 2;
  const now = Math.atan2(shot.vy, shot.vx);
  // 差を −180°〜180° にそろえて、近い方へ曲げる
  const gap = Math.atan2(Math.sin(wanted - now), Math.cos(wanted - now));
  const angle = now + Math.max(-TURN * dt, Math.min(TURN * dt, gap));
  const speed = Math.hypot(shot.vx, shot.vy);
  shot.vx = Math.cos(angle) * speed;
  shot.vy = Math.sin(angle) * speed;
}
