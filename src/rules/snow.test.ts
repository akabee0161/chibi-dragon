import { count, run, stageOf, types, worldOf } from './testing';
import type { BossId, Foe, WallSpawn, World } from './types';
import { addFoe, createWorld } from './world';

const FRAME = 1 / 60;
const SOLID: WallSpawn['blocks'] = ['ice', 'ice', 'ice', 'ice', 'ice', 'ice'];

function meet(kind: BossId, phase: 'mid' | 'boss'): World {
  const world = worldOf({ [phase]: kind, frontSeconds: 0.1, backSeconds: 0.1 });
  if (phase === 'boss') world.phase = 'back';
  world.fireWait = 9999;
  world.dragon.safe = 9999;
  run(world, 1.7);
  expect(world.phase).toBe(phase);
  return world;
}

function kill(world: World, foe: Foe): void {
  world.fires.push({ x: foe.x, y: foe.y, vx: 0, vy: 0, radius: 3, power: 9999 });
  run(world, FRAME);
}

const alive = (world: World) => world.foes.filter(({ hp }) => hp > 0);

describe('氷の壁', () => {
  const walled = (blocks = SOLID, fruits = 35): World =>
    createWorld(stageOf({ walls: { front: [{ at: 0, blocks }], back: [] } }), {
      fruits,
      friends: [],
    });
  /** 主人公に撃たせない */
  const quiet = (blocks = SOLID): World => Object.assign(walled(blocks), { fireWait: 9999 });

  it('表のとおりに 6 つ並んで、1 秒に 40 下りる。空いた所には出ない', () => {
    const world = quiet(['ice', null, 'fruit', 'ice', null, 'ice']);
    run(world, 1);
    expect(world.walls.map(({ x }) => x)).toEqual([20, 100, 140, 220]);
    const { y } = world.walls[0] ?? { y: 0 };
    run(world, 1);
    expect((world.walls[0]?.y ?? 0) - y).toBeCloseTo(40);
  });

  it('強さ 4 なら、どこにいても、撃っていれば届く前に穴が開いて通れる', () => {
    for (let x = 12; x <= 228; x += 4) {
      const world = walled();
      world.dragon.x = x;
      const events = run(world, 12);
      expect(count(events, 'crack'), `x ${x}`).toBeGreaterThanOrEqual(1);
      expect(world.dragon.hearts, `x ${x}`).toBe(3);
    }
  });

  it('何も壊さずに立っていても、減るのは 1 回だけ', () => {
    for (let x = 12; x <= 228; x++) {
      const world = quiet();
      world.dragon.x = x;
      expect(count(run(world, 12), 'hurt'), `x ${x}`).toBe(1);
      expect(world.walls).toHaveLength(0);
    }
  });

  it('空いた列にいれば、撃たなくても減らない', () => {
    for (const x of [44, 60, 76]) {
      const world = quiet(['ice', null, 'ice', 'ice', 'ice', 'ice']);
      world.dragon.x = x;
      expect(types(run(world, 12))).not.toContain('hurt');
    }
  });

  it('木の実入りを壊すと、木の実が落ちる', () => {
    const world = quiet(['ice', 'ice', 'fruit', 'ice', 'ice', 'ice']);
    run(world, 2);
    const y = world.walls[0]?.y ?? 0;
    for (const x of [60, 100]) {
      world.fires.push({ x, y, vx: 0, vy: 0, radius: 3, power: 24 });
    }
    const events = run(world, FRAME);
    expect(count(events, 'crack')).toBe(2);
    expect(world.fruits).toHaveLength(1);
    expect(world.fruits[0]?.x).toBe(100);
    expect(world.walls).toHaveLength(4);
  });

  it('氷が残っている列では、後ろの敵に当たらない。突き抜ける弾も止まる。空いた列では当たる', () => {
    const world = quiet(['ice', null, 'ice', 'ice', 'ice', 'ice']);
    run(world, 4);
    const behind = [100, 60].map((x) => addFoe(world, 'bee', x, 'down', 1.4));
    for (const x of [100, 60]) {
      const shot = { x, y: 200, vx: 0, vy: -300, radius: 4, power: 1 };
      world.fires.push({ ...shot }, { ...shot, pierced: [] });
    }
    run(world, 0.6);
    expect(behind.map(({ hp }) => hp)).toEqual([2, 0]);
  });

  it('敵の弾は通り抜ける', () => {
    const world = quiet();
    run(world, 3);
    world.dragon.safe = 9;
    world.foeShots.push({ x: 100, y: 60, vx: 0, vy: 100, radius: 5, power: 1 });
    run(world, 1.5);
    expect(world.foeShots).toHaveLength(1);
  });

  it('壁が残っている間は、次の場面へ進まない', () => {
    const world = quiet();
    world.stage.frontSeconds = 1;
    world.dragon.safe = 99;
    run(world, 10);
    expect(world.walls.length).toBeGreaterThan(0);
    expect(world.phase).toBe('front');
    run(world, 2);
    expect(world.phase).toBe('mid');
  });

  it('後半の壁も出る', () => {
    const world = worldOf({ walls: { front: [], back: [{ at: 0.5, blocks: SOLID }] } });
    world.phase = 'back';
    run(world, 0.6);
    expect(world.walls).toHaveLength(6);
  });
});

describe('くっついた 2 羽のシマエナガ', () => {
  const split = (x: number) => {
    const world = worldOf();
    world.fireWait = 9999;
    world.dragon.safe = 99;
    const pair = addFoe(world, 'longtail-pair', x, 'down', 1.5, true);
    expect(pair).toMatchObject({ hp: 4, radius: 14 });
    kill(world, pair);
    return { world, y: pair.y };
  };

  it('倒すと 2 羽になり、0.6 秒で左右へ 28 ずつ離れて、真下へ下りる', () => {
    const { world, y } = split(120);
    expect(alive(world).map(({ kind }) => kind)).toEqual(['longtail', 'longtail']);
    expect(Math.abs((alive(world)[0]?.x ?? 0) - 120)).toBeLessThan(4);
    expect(Math.abs((alive(world)[0]?.y ?? 0) - y)).toBeLessThan(3);
    run(world, 0.6);
    expect(alive(world).map((foe) => Math.round(foe.x))).toEqual([92, 148]);
    const before = alive(world)[0]?.y ?? 0;
    run(world, 1);
    expect(alive(world).map((foe) => Math.round(foe.x))).toEqual([92, 148]);
    expect((alive(world)[0]?.y ?? 0) - before).toBeCloseTo(70, 0);
  });

  it.each([12, 228])('画面の端 %i で倒しても、2 羽とも画面の中にいる', (x) => {
    const { world } = split(x);
    run(world, 1.5, () => {
      for (const foe of alive(world)) {
        expect(foe.x).toBeGreaterThanOrEqual(12);
        expect(foe.x).toBeLessThanOrEqual(228);
      }
    });
    expect(alive(world)).toHaveLength(2);
  });

  it('木の実は、分かれるときに 1 つだけ落ちる', () => {
    const { world } = split(120);
    expect(world.fruits).toHaveLength(1);
    for (const foe of alive(world)) kill(world, foe);
    expect(alive(world)).toHaveLength(0);
    expect(world.fruits).toHaveLength(1);
  });

  it('離れ始めの 0.3 秒は、触れても当たらない', () => {
    const { world, y } = split(120);
    Object.assign(world.dragon, { x: 120, y, safe: 0 });
    expect(types(run(world, 0.2))).not.toContain('hurt');
    for (const foe of alive(world)) expect(foe.gentle).toBeGreaterThan(0);
    run(world, 0.2);
    for (const foe of alive(world)) expect(foe.gentle).toBe(0);
  });
});

describe('大きなシマエナガ', () => {
  it('0.8 秒以上の合図の後に、主人公へ 3 方向に撃つ', () => {
    const world = meet('big-longtail', 'mid');
    const [big] = world.foes;
    let warned = 0;
    while (world.foeShots.length === 0) {
      run(world, FRAME);
      if (big?.pose === 'warn') warned += FRAME;
    }
    expect(warned).toBeGreaterThanOrEqual(0.8);
    expect(world.foeShots).toHaveLength(3);
  });

  it('倒すと 2 羽に分かれて左右へ離れ、2 羽が残る間は中ボスのまま', () => {
    const world = meet('big-longtail', 'mid');
    kill(world, world.foes[0] as Foe);
    expect(alive(world).map(({ kind, hp }) => [kind, hp])).toEqual([
      ['mid-longtail', 60],
      ['mid-longtail', 60],
    ]);
    run(world, 1);
    const [left, right] = alive(world);
    expect(left?.x).toBeLessThan(100);
    expect(right?.x).toBeGreaterThan(140);
    kill(world, left as Foe);
    run(world, 1);
    expect(world.phase).toBe('mid');
    kill(world, right as Foe);
    run(world, FRAME);
    expect(world.phase).toBe('back');
  });

  it('分かれた 2 羽は、合図を重ねずに、交代で 2 発ずつ撃つ', () => {
    const world = meet('big-longtail', 'mid');
    kill(world, world.foes[0] as Foe);
    const order: number[] = [];
    let was: Foe | undefined;
    run(world, 12, () => {
      const poses = alive(world).filter(({ pose }) => pose === 'warn');
      expect(poses.length).toBeLessThanOrEqual(1);
      expect(world.foeShots.length).toBeLessThanOrEqual(6);
      if (poses[0] && poses[0] !== was) order.push(poses[0].id);
      was = poses[0];
    });
    expect(order.length).toBeGreaterThanOrEqual(4);
    for (let i = 1; i < order.length; i++) expect(order[i]).not.toBe(order[i - 1]);
  });

  it('分かれている間は、触れても当たらない', () => {
    const world = meet('big-longtail', 'mid');
    const { x, y } = world.foes[0] as Foe;
    kill(world, world.foes[0] as Foe);
    world.foeShots = [];
    Object.assign(world.dragon, { x, y, safe: 0 });
    expect(types(run(world, 0.7))).not.toContain('hurt');
  });
});
