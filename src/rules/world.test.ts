import { STILL, count, run, shotAt, stageOf, types, worldOf } from './testing';
import type { Spawn } from './types';
import { addFoe, createWorld, step } from './world';

const spawn = (at: number, x: number, more: Partial<Spawn> = {}): Spawn => ({
  at,
  foe: 'bee',
  x,
  path: 'down',
  ...more,
});

it('主人公は始めの位置にいて、画面の外へ出ない', () => {
  const world = worldOf();
  expect(world.dragon).toMatchObject({ x: 120, y: 340, hearts: 3 });
  step(world, { dx: 9999, dy: 9999 }, 0.016);
  expect(world.dragon).toMatchObject({ x: 228, y: 410 });
  step(world, { dx: -9999, dy: -9999 }, 0.016);
  expect(world.dragon).toMatchObject({ x: 12, y: 40 });
});

it.each([
  [1.9, 2],
  [2.1, 1],
])('当たってから %s 秒後にまた当たると、ハートは %i', (seconds, hearts) => {
  const world = worldOf();
  world.foeShots.push(shotAt(120, 340));
  expect(types(run(world, 1 / 60))).toContain('hurt');
  run(world, seconds - 1 / 60);
  world.foeShots.push(shotAt(120, 340));
  run(world, 1 / 60);
  expect(world.dragon.hearts).toBe(hearts);
});

it('姿が変わっても、当たる広さは同じ', () => {
  const hurtDistance = (fruits: number) => {
    for (let distance = 30; distance > 0; distance -= 0.5) {
      const world = worldOf({}, { fruits });
      world.foeShots.push(shotAt(120 + distance, 340));
      if (types(run(world, 1 / 60)).includes('hurt')) return distance;
    }
    return 0;
  };
  expect(hurtDistance(0)).toBeCloseTo(10, 0);
  expect(hurtDistance(50)).toBe(hurtDistance(0));
});

it('当たっても木の実は減らない', () => {
  const world = worldOf({}, { fruits: 9 });
  world.foeShots.push(shotAt(120, 340));
  run(world, 0.1);
  expect(world.dragon.hearts).toBe(2);
  expect(world.carry.fruits).toBe(9);
});

it('撃つはちが 10 匹いても、敵の弾は 6 発まで', () => {
  const world = worldOf({
    front: Array.from({ length: 10 }, (_, i) => spawn(0, 12 + i * 24, { foe: 'bee-shooter' })),
  });
  world.dragon.x = 228;
  let most = 0;
  run(world, 4, () => {
    most = Math.max(most, world.foeShots.length);
  });
  expect(most).toBe(6);
});

it('撃つはちは、画面の上から 1/4 で 1 回だけ、主人公へ撃つ', () => {
  const world = worldOf({ front: [spawn(0, 30, { foe: 'bee-shooter' })] });
  run(world, 1.6);
  expect(world.foeShots).toHaveLength(0);
  run(world, 0.4);
  expect(world.foeShots).toHaveLength(1);
  const shot = world.foeShots[0];
  expect(Math.hypot(shot?.vx ?? 0, shot?.vy ?? 0)).toBeCloseTo(80);
  expect(shot?.vx).toBeGreaterThan(0);
  run(world, 1);
  expect(world.foeShots).toHaveLength(1);
});

it('画面の外の物は消える', () => {
  const world = worldOf();
  const foe = addFoe(world, 'bee', 60, 'down', 20);
  const gone = { ...shotAt(120, -40), vy: -260 };
  world.fires.push(gone);
  world.foeShots.push(shotAt(300, 100));
  world.fruits.push({ x: 100, y: 600 });
  run(world, 1 / 60);
  expect(world.foes).not.toContain(foe);
  expect(world.fires).not.toContain(gone);
  expect(world.foeShots).toHaveLength(0);
  expect(world.fruits).toHaveLength(0);
});

it('はちは火の玉 2 発で倒れ、印のある敵だけが木の実を落とす', () => {
  const world = worldOf({ front: [spawn(0, 120, { fruit: true }), spawn(3, 120)] });
  const events = run(world, 8);
  expect(count(events, 'pop')).toBe(2);
  expect(count(events, 'fruit')).toBe(1);
  expect(world.carry.fruits).toBe(1);
});

it('ゆれる敵は左右に、弧の敵は横から反対の下へ動く', () => {
  const world = worldOf();
  world.dragon.x = 12;
  const sway = addFoe(world, 'bee', 150, 'sway');
  const left = addFoe(world, 'bee', 200, 'swoop-left');
  const right = addFoe(world, 'bee', 40, 'swoop-right');
  let [min, max] = [999, 0];
  run(world, 1 / 60);
  expect(left.x).toBeLessThan(0);
  expect(right.x).toBeGreaterThan(240);
  run(world, 4, () => {
    min = Math.min(min, sway.x);
    max = Math.max(max, sway.x);
  });
  expect(min).toBeCloseTo(126, 0);
  expect(max).toBeCloseTo(174, 0);
  expect(left.x).toBeGreaterThan(150);
  expect(right.x).toBeLessThan(90);
  expect(left.y).toBeGreaterThan(200);
});

describe('成長', () => {
  it('木の実 8 個めで 1 回育ち、0.8 秒止まってから続きが動く', () => {
    const world = worldOf({}, { fruits: 7 });
    const foe = addFoe(world, 'bee', 30, 'down', 1);
    world.fruits.push({ x: 120, y: 330 });
    const events = step(world, STILL, 1 / 60);
    expect(count(events, 'grow')).toBe(1);
    expect(world.freeze).toBeCloseTo(0.8);
    const before = JSON.stringify({ ...world, freeze: 0 });
    for (let i = 0; i < 40; i++) expect(step(world, { dx: 5, dy: 5 }, 1 / 60)).toEqual([]);
    expect(JSON.stringify({ ...world, freeze: 0 })).toBe(before);
    const y = foe.y;
    expect(count(run(world, 0.5), 'grow')).toBe(0);
    expect(foe.y).toBeGreaterThan(y);
  });

  it('同じコマに 13 個取って強さが 2 段階上がっても、育つのは 1 回', () => {
    const world = worldOf({}, { fruits: 7 });
    for (let i = 0; i < 13; i++) world.fruits.push({ x: 114 + i, y: 340 });
    const events = run(world, 2);
    expect(world.carry.fruits).toBe(20);
    expect(count(events, 'grow')).toBe(1);
    expect(count(events, 'stronger')).toBe(0);
  });

  it('姿が変わらない強さの上がりでは、止まらない', () => {
    const world = worldOf({}, { fruits: 19 });
    world.fruits.push({ x: 120, y: 340 });
    const events = step(world, STILL, 1 / 60);
    expect(types(events)).toContain('stronger');
    expect(types(events)).not.toContain('grow');
    expect(world.freeze).toBe(0);
  });

  it('強いほど火の玉が増える', () => {
    const firesOnce = (fruits: number) => {
      const world = worldOf({}, { fruits });
      run(world, 1 / 60);
      return world.fires.length;
    };
    expect([0, 8, 35].map(firesOnce)).toEqual([1, 2, 3]);
  });
});

describe('仲間', () => {
  it('たまごに 6 当てると仲間になり、一緒に撃つ', () => {
    const world = worldOf({ eggAt: 0 });
    run(world, 1 / 60);
    expect(world.egg?.hp).toBe(6);
    world.dragon.x = world.egg?.x ?? 0;
    const events = run(world, 4);
    expect(count(events, 'friend')).toBe(1);
    expect(world.egg).toBeNull();
    expect(world.carry.friends).toEqual(['bird']);
    expect(world.fires.some((shot) => shot.from === 'bird')).toBe(true);
  });

  it('逃すと、後半にもう一度だけ出る', () => {
    const world = worldOf({ eggAt: 0, eggAgainAt: 1 });
    world.dragon.x = 12;
    let seen = 0;
    let had = false;
    const watch = () => {
      if (world.egg && !had) seen++;
      had = world.egg !== null;
    };
    run(world, 20, watch);
    expect(seen).toBe(1);
    world.phase = 'back';
    world.clock = 0;
    run(world, 40, watch);
    expect(seen).toBe(2);
  });

  it('もう仲間がいるときは、たまごが出ない', () => {
    const world = worldOf({ eggAt: 0 }, { friends: ['bird'] });
    run(world, 1);
    expect(world.egg).toBeNull();
  });

  it('仲間に敵や弾が重なっても、何も減らない', () => {
    const world = worldOf({}, { friends: ['bird'] });
    world.foeShots.push(shotAt(94, 350));
    addFoe(world, 'bee', 94, 'down', 5.2);
    run(world, 0.1);
    expect(world.dragon.hearts).toBe(3);
    expect(world.carry.friends).toEqual(['bird']);
  });
});

it('始めに渡した持ち物を書き換えない', () => {
  const carry = { fruits: 7, friends: [] };
  const world = createWorld(stageOf(), carry);
  world.fruits.push({ x: 120, y: 340 });
  run(world, 0.1);
  expect(world.carry.fruits).toBe(8);
  expect(carry.fruits).toBe(7);
});

it.each([
  ['上の外', 'down', 60, 0.1],
  ['横の外', 'swoop-left', 60, 0.1],
] as const)('%sにいて見えない敵には、火の玉が当たらない', (_, path, x, age) => {
  const world = worldOf();
  const foe = addFoe(world, 'bee', x, path, age);
  world.fires.push({ x: foe.x, y: foe.y, vx: 0, vy: 0, radius: 6, power: 9 });
  step(world, STILL, 1 / 60);
  expect(world.foes).toContain(foe);
  expect(foe.hp).toBe(2);
});

it('まだ見えないたまごには、火の玉が当たらない', () => {
  const world = worldOf();
  world.egg = { x: 60, y: -12, hp: 1 };
  world.fires.push({ x: 60, y: -9, vx: 0, vy: 0, radius: 6, power: 9 });
  step(world, STILL, 1 / 60);
  expect(world.egg?.hp).toBe(1);
});
