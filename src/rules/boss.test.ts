import { STILL, count, run, shotAt, types, worldOf } from './testing';
import type { World } from './types';
import { step } from './world';

const FRAME = 1 / 60;

/** 前半と後半がすぐ終わる世界を、phase まで進める。主人公はよけず、当たらない */
function reach(phase: World['phase'], fruits = 8): World {
  const world = worldOf({ frontSeconds: 0.1, backSeconds: 0.1 }, { fruits });
  for (let i = 0; i < 600 && world.phase !== phase; i++) {
    world.dragon.safe = 1;
    if (world.phase === 'mid') for (const foe of world.foes) foe.hp = Math.min(foe.hp, 1);
    if (world.phase === 'mid') world.dragon.x = world.foes[0]?.x ?? 120;
    step(world, STILL, FRAME);
  }
  expect(world.phase).toBe(phase);
  world.dragon.safe = 0;
  world.fires = [];
  world.foeShots = [];
  return world;
}

/** 火の玉を出さずに進める */
const calm = (world: World, seconds: number, each?: Parameters<typeof run>[2]) => {
  world.fireWait = 9999;
  return run(world, seconds, each);
};

const boss = (world: World) => {
  const foe = world.foes[0];
  if (!foe) throw new Error('ボスがいません');
  return foe;
};

/** pose になるまで進める */
function until(world: World, pose: string): number {
  let passed = 0;
  for (; boss(world).pose !== pose; passed += FRAME) {
    if (passed > 20) throw new Error(`${pose} になりません`);
    calm(world, FRAME);
  }
  return passed;
}

/** 次の火の玉で倒れるようにする */
function finishOff(world: World): void {
  const { x, y } = boss(world);
  boss(world).hp = 1;
  world.fires.push({ x, y, vx: 0, vy: 0, radius: 3, power: 1 });
}

describe('場面の進み方', () => {
  it('前半は、時間が来て、敵がいなくなってから中ボスへ進む', () => {
    const world = worldOf({
      front: [{ at: 0, foe: 'bee', x: 12, path: 'down' }],
      frontSeconds: 1,
    });
    calm(world, 3);
    expect(world.phase).toBe('front');
    calm(world, 5);
    expect(world.phase).toBe('mid');
    expect(boss(world).kind).toBe('big-bee');
  });

  it('中ボスを倒すまで後半は始まらない', () => {
    const world = reach('mid');
    world.dragon.safe = 999;
    calm(world, 30);
    expect(world.phase).toBe('mid');
    world.foeShots.push(shotAt(20, 200));
    finishOff(world);
    calm(world, FRAME * 2);
    expect(world.phase).toBe('back');
    expect(world.foeShots).toHaveLength(0);
    expect(world.clock).toBeLessThan(0.1);
  });

  it('後半の後にボスが来たことを、1 回だけ知らせる', () => {
    const world = worldOf({ frontSeconds: 0.1, backSeconds: 0.5 });
    world.phase = 'back';
    const events = calm(world, 2);
    expect(count(events, 'boss')).toBe(1);
    expect(boss(world).kind).toBe('beetle');
  });
});

describe('大きなはち', () => {
  it('合図を 0.8 秒以上見せてから、3 方向へ撃つ', () => {
    const world = reach('mid');
    world.dragon.safe = 999;
    until(world, 'warn');
    let waited = 0;
    while (world.foeShots.length === 0) {
      calm(world, FRAME);
      waited += FRAME;
    }
    expect(waited).toBeGreaterThanOrEqual(0.8);
    expect(world.foeShots).toHaveLength(3);
    const angles = world.foeShots.map((shot) => Math.atan2(shot.vy, shot.vx)).sort((a, b) => a - b);
    expect(((angles[2] ?? 0) - (angles[0] ?? 0)) * (180 / Math.PI)).toBeCloseTo(40);
  });
});

describe('カブトムシ', () => {
  it('突進の 0.8 秒以上前に合図を出し、その間に、覚えた列の上へ寄る', () => {
    const world = reach('boss');
    world.dragon.safe = 999;
    let warned = 0;
    while (boss(world).pose !== 'warn') warned += count(calm(world, FRAME), 'warn');
    expect(warned).toBe(1);
    const { y } = boss(world);
    calm(world, 0.75);
    expect(boss(world)).toMatchObject({ x: boss(world).aimX, y });
    expect(until(world, 'charge') + 0.75).toBeGreaterThanOrEqual(0.8);
  });

  it.each([
    ['動かないと当たる', 0, 2],
    ['横へよければ当たらない', 75, 3],
  ])('突進は、合図のときにいた列へ来る: %s', (_, aside, hearts) => {
    const world = reach('boss');
    world.dragon.x = 60;
    world.dragon.safe = 999;
    until(world, 'warn');
    world.foeShots = [];
    world.dragon.safe = 0;
    world.dragon.x += aside;
    until(world, 'charge');
    calm(world, 1);
    expect(world.dragon.hearts).toBe(hearts);
  });

  it('赤い帯の外へよければ、どの高さにいても突進に当たらない', () => {
    const hit: string[] = [];
    for (const lane of [30, 120, 210]) {
      for (const y of [140, 180, 220, 260, 340]) {
        for (const aside of [-60, -42, 42, 60]) {
          const x = lane + aside;
          if (x < 12 || x > 228) continue;
          const world = reach('boss');
          Object.assign(world.dragon, { x: lane, y, safe: 999 });
          until(world, 'warn');
          expect(boss(world).aimX).toBe(lane);
          world.foeShots = [];
          Object.assign(world.dragon, { x, safe: 0 });
          until(world, 'charge');
          until(world, 'normal');
          if (world.dragon.hearts < 3) hit.push(`列 ${lane} から ${aside}、高さ ${y}`);
        }
      }
    }
    expect(hit).toEqual([]);
  });

  it('突進は下の端まで来て、1.5 秒ほどで上へ戻る。突進中も弾が当たる', () => {
    const world = reach('boss');
    world.dragon.safe = 999;
    until(world, 'charge');
    const { x, y, hp } = boss(world);
    world.fires.push({ x, y, vx: 0, vy: 0, radius: 3, power: 1 });
    calm(world, FRAME);
    expect(boss(world).hp).toBe(hp - 1);
    let lowest = 0;
    calm(world, 1, () => {
      lowest = Math.max(lowest, boss(world).y);
    });
    expect(lowest).toBeGreaterThan(380);
    calm(world, 1.5);
    expect(boss(world).y).toBeLessThan(110);
  });

  it('弾は 12 発まで、速さは 106.5 以下', () => {
    const world = reach('boss');
    let most = 0;
    calm(world, 60, () => {
      world.dragon.safe = 9;
      most = Math.max(most, world.foeShots.length);
      for (const { vx, vy } of world.foeShots) {
        expect(Math.hypot(vx, vy)).toBeLessThanOrEqual(106.5);
      }
    });
    expect(most).toBeGreaterThan(1);
    expect(most).toBeLessThanOrEqual(12);
  });
});

describe('勝ち負け', () => {
  it('最後のハートを失うのと同時にボスを倒したら、クリア', () => {
    const world = reach('boss');
    calm(world, 2);
    world.dragon.hearts = 1;
    world.dragon.safe = 0;
    finishOff(world);
    world.foeShots.push(shotAt(world.dragon.x, world.dragon.y));
    const events = calm(world, 5);
    expect(world.phase).toBe('won');
    expect(count(events, 'won')).toBe(1);
    expect(types(events)).not.toContain('lost');
  });

  it('倒した後は、残った弾に当たらない', () => {
    const world = reach('boss');
    calm(world, 2);
    world.dragon.hearts = 1;
    finishOff(world);
    calm(world, 0.1);
    world.foeShots.push(shotAt(world.dragon.x, world.dragon.y));
    calm(world, 0.5);
    expect(world.dragon.hearts).toBe(1);
  });

  it('木の実が足りないと、大きな木の実で強さ 2 まで育つ', () => {
    const world = reach('boss', 3);
    calm(world, 2);
    world.dragon.safe = 9;
    finishOff(world);
    expect(types(calm(world, 1.4))).not.toContain('bigFruit');
    const grown = types(calm(world, 0.2));
    expect(grown).toContain('bigFruit');
    expect(grown).toContain('grow');
    expect(world.carry.fruits).toBe(8);
    expect(count(calm(world, 2), 'won')).toBe(0);
    expect(count(calm(world, 0.4), 'won')).toBe(1);
    expect(world.phase).toBe('won');
  });

  it('木の実が足りていれば、大きな木の実は出ない', () => {
    const world = reach('boss', 14);
    calm(world, 2);
    world.dragon.safe = 9;
    finishOff(world);
    expect(types(calm(world, 4))).not.toContain('bigFruit');
    expect(world.carry.fruits).toBe(14);
  });

  it('ハートが 0 になると lost が 1 回だけ出て、以後は進まない', () => {
    const world = worldOf();
    world.dragon.hearts = 1;
    world.foeShots.push(shotAt(120, 340));
    const events = run(world, 5);
    expect(count(events, 'lost')).toBe(1);
    expect(world.phase).toBe('lost');
    expect(world.clock).toBeLessThan(0.1);
  });
});
