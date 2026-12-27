import { FOREST } from '../stages/forest';
import { playBot, seeded } from './bot';
import { friendSpot } from './friends';
import { run, stageOf, worldOf } from './testing';
import type { FriendId, Shot, World } from './types';
import { addFoe, createWorld } from './world';

const FRAME = 1 / 60;
const ALL: FriendId[] = ['bird', 'ladybug', 'firefly'];
const from = (world: World, friend: FriendId) => world.fires.filter((shot) => shot.from === friend);
const speed = ({ vx, vy }: Shot) => Math.hypot(vx, vy);
/** 真上からのずれ。右が正 */
const lean = ({ vx, vy }: Shot) => Math.round((Math.atan2(vx, -vy) * 180) / Math.PI);

/** 主人公の火の玉を止めて、仲間だけに撃たせる */
function only(team: FriendId[]): World {
  const world = createWorld(stageOf(), { fruits: 0, friends: [...team] }, team);
  world.fireWait = 9999;
  return world;
}

/** seconds の間に、仲間が撃った時刻 */
function timesOf(world: World, friend: FriendId, seconds: number): number[] {
  const known = new Set<Shot>();
  const times: number[] = [];
  let now = 0;
  run(world, seconds, () => {
    now += FRAME;
    const fresh = from(world, friend).filter((shot) => !known.has(shot));
    for (const shot of fresh) known.add(shot);
    if (fresh.length > 0) times.push(now);
  });
  return times;
}

describe('撃ち方', () => {
  it.each([
    ['bird', 0.35, [0], 340, 1],
    ['ladybug', 0.6, [-15, 0, 15], 240, 1],
    ['firefly', 0.7, [0], 200, 2],
  ] as const)('%s', (friend, every, leans, fast, power) => {
    const world = only([friend]);
    run(world, FRAME);
    const shots = from(world, friend);
    expect(shots.map(lean).sort((a, b) => a - b)).toEqual(leans);
    for (const shot of shots) {
      expect(speed(shot)).toBeCloseTo(fast);
      expect(shot.power).toBe(power);
    }
    const times = timesOf(only([friend]), friend, every * 4 + 0.1);
    expect(times).toHaveLength(5);
    expect(((times[4] ?? 0) - (times[0] ?? 0)) / 4).toBeCloseTo(every, 1);
  });

  it('ホタルの弾は、横にずれた敵へ曲がって当たる', () => {
    const world = only(['firefly']);
    const foe = addFoe(world, 'beetle', 200, null);
    Object.assign(foe, { y: 120, mode: 'path' });
    run(world, 3, () => Object.assign(foe, { x: 200, y: 120 }));
    expect(foe.hp).toBeLessThan(foe.maxHp);
  });

  it('ホタルの弾は、ねらった敵が先に倒れても飛び続け、3 秒で消える', () => {
    const world = only(['firefly']);
    addFoe(world, 'bee', 200, 'down', 2);
    run(world, 0.3);
    const [shot] = from(world, 'firefly');
    world.friendWaits = [9999, 9999];
    world.foes = [];
    run(world, 0.5);
    expect(world.fires).toContain(shot);
    expect(speed(shot as Shot)).toBeCloseTo(200);
    // 画面の外へ出ないように、まん中に置いて待つ
    run(world, 2, () => Object.assign(shot as Shot, { x: 120, y: 200 }));
    expect(world.fires).toContain(shot);
    run(world, 0.3, () => Object.assign(shot as Shot, { x: 120, y: 200 }));
    expect(world.fires).not.toContain(shot);
  });

  it('ホタルの弾は、画面の外の敵を追わない', () => {
    const world = only(['firefly']);
    addFoe(world, 'bee', 230, 'down', 0);
    run(world, 0.1);
    expect(from(world, 'firefly').map(lean)).toEqual([0]);
  });

  it('2 匹いれば、両側から別々の間隔で撃つ', () => {
    const world = only(['ladybug', 'bird']);
    run(world, FRAME);
    const { x } = world.dragon;
    expect(from(world, 'ladybug').every((shot) => shot.x < x)).toBe(true);
    expect(from(world, 'bird').every((shot) => shot.x > x)).toBe(true);
    expect(timesOf(only(['ladybug', 'bird']), 'bird', 2.05)).toHaveLength(6);
    expect(timesOf(only(['ladybug', 'bird']), 'ladybug', 2.05)).toHaveLength(4);
  });
});

describe('連れて行く組', () => {
  /** たまごを、すぐ割れるように出す */
  const rescue = (friend: FriendId, friends: FriendId[], team = friends) => {
    const world = createWorld(stageOf({ friend }), { fruits: 0, friends }, team);
    world.egg = { x: 120, y: 200, hp: 1 };
    world.fires.push({ x: 120, y: 200, vx: 0, vy: 0, radius: 3, power: 1 });
    run(world, FRAME);
    return world;
  };

  it('左右の、少し下について飛ぶ', () => {
    const world = worldOf();
    expect(friendSpot(world, 0)).toEqual({ x: 94, y: 350 });
    expect(friendSpot(world, 1)).toEqual({ x: 146, y: 350 });
  });

  it('決めなければ、先に助けた 2 匹。多く渡しても 2 匹', () => {
    const carry = { fruits: 0, friends: ALL };
    expect(createWorld(stageOf(), carry).team).toEqual(['bird', 'ladybug']);
    expect(createWorld(stageOf(), carry, ['firefly', 'bird', 'ladybug']).team).toHaveLength(2);
    expect(createWorld(stageOf(), carry, []).team).toEqual([]);
  });

  it('1 匹のときに助けると、右に付く', () => {
    expect(rescue('ladybug', ['bird']).team).toEqual(['bird', 'ladybug']);
  });

  it('2 匹いるときに助けると、左が入れ替わり、3 匹とも残る', () => {
    const world = rescue('firefly', ['bird', 'ladybug']);
    expect(world.team).toEqual(['firefly', 'ladybug']);
    expect(world.carry.friends).toEqual(ALL);
  });

  it('渡した持ち物と組を書き換えない', () => {
    const friends: FriendId[] = ['bird', 'ladybug'];
    const team: FriendId[] = ['ladybug', 'bird'];
    rescue('firefly', friends, team);
    expect(friends).toEqual(['bird', 'ladybug']);
    expect(team).toEqual(['ladybug', 'bird']);
  });
});

/** 仲間を 1 種類から増やす前に取った結果 */
it.each([
  [0, [], 1, { roadSeconds: 109.15, bossSeconds: 30.6, hits: 0, fruits: 13 }],
  [9, ['bird'], 2, { roadSeconds: 105.36667, bossSeconds: 16.46667, hits: 1, fruits: 22 }],
] as const)(
  'ステージ 1 をことりと遊ぶ手ごたえは変わらない: 木の実 %i',
  (fruits, friends, seed, was) => {
    const result = playBot(FOREST, { fruits, friends: [...friends] }, seeded(seed));
    expect(result).toMatchObject({ won: true, hits: was.hits, fruits: was.fruits });
    expect(result.roadSeconds).toBeCloseTo(was.roadSeconds, 3);
    expect(result.bossSeconds).toBeCloseTo(was.bossSeconds, 3);
  },
);
