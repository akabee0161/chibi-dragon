import { BOLT_HALF, THUNDER, columnsFor } from './bolts';
import { count, run, shotAt, types, worldOf } from './testing';
import type { BossId, Foe, Gust, World } from './types';
import { addFoe, step } from './world';

const FRAME = 1 / 60;

function meet(kind: BossId, phase: 'mid' | 'boss'): World {
  const world = worldOf({ [phase]: kind, frontSeconds: 0.1, backSeconds: 0.1 });
  if (phase === 'boss') world.phase = 'back';
  world.fireWait = 9999;
  world.dragon.safe = 9999;
  run(world, 1.7);
  expect(world.phase).toBe(phase);
  return world;
}

const windy = (gust: Partial<Gust> = {}): World => {
  const world = worldOf({ winds: { front: [{ at: 1, seconds: 2, push: 45, ...gust }], back: [] } });
  world.fireWait = 9999;
  return world;
};

function kill(world: World, foe: Foe): void {
  world.fires.push({ x: foe.x, y: foe.y, vx: 0, vy: 0, radius: 3, power: 9999 });
  run(world, FRAME);
}

it('こうもりは、くねりながら、はちより速く下りる', () => {
  const world = worldOf();
  world.dragon.x = 12;
  world.fireWait = 9999;
  const bat = addFoe(world, 'bat', 120, 'snake');
  expect(bat).toMatchObject({ hp: 3, radius: 10 });
  run(world, 3, () => {
    expect(bat.x).toBeCloseTo(120 + 60 * Math.sin((Math.PI * 2 * bat.y) / 220), 5);
  });
  expect(bat.y).toBeCloseTo(-20 + 90 * 3, 0);
});

describe('風', () => {
  it('0.8 秒以上前に合図が出て、その間は流されず、時間が来れば流されて、やむ', () => {
    const world = windy();
    let warned = 0;
    const events = run(world, 1 - FRAME, () => {
      if (world.wind) warned += FRAME;
      expect(world.dragon.x).toBe(120);
    });
    expect(warned).toBeGreaterThanOrEqual(0.8);
    expect(count(events, 'wind')).toBe(1);
    run(world, 2.1);
    const { x } = world.dragon;
    expect(Math.abs(x - 210)).toBeLessThanOrEqual(1);
    expect(world.wind).toBeNull();
    run(world, 1);
    expect(world.dragon.x).toBe(x);
  });

  it('落ちている木の実も流れ、画面の外へは出ない', () => {
    const world = windy({ at: 1, push: -45 });
    run(world, 1.1);
    world.fruits.push({ x: 200, y: 10 }, { x: 20, y: 10 });
    run(world, 1);
    expect(world.fruits[0]?.x).toBeCloseTo(155, 0);
    expect(world.fruits[1]?.x).toBe(12);
  });

  it('指で逆らえる', () => {
    const world = windy();
    run(world, 1.1);
    const { x } = world.dragon;
    for (let i = 0; i < 30; i++) step(world, { dx: -2, dy: 0 }, FRAME);
    expect(world.dragon.x).toBeLessThan(x);
  });

  it('端では止まる', () => {
    const world = windy();
    world.dragon.x = 220;
    run(world, 2.5);
    expect(world.dragon.x).toBe(228);
  });

  it('育って止まっている間は流されず、風の時間も減らない', () => {
    const world = windy();
    run(world, 1.5);
    world.freeze = 0.8;
    const { x } = world.dragon;
    const left = world.wind?.left;
    run(world, 0.7);
    expect(world.dragon.x).toBe(x);
    expect(world.wind?.left).toBe(left);
  });

  it('後半の風も吹く', () => {
    const world = worldOf({ winds: { front: [], back: [{ at: 1, seconds: 1, push: 45 }] } });
    world.phase = 'back';
    expect(types(run(world, 0.5))).toContain('wind');
  });
});

describe('大こうもり', () => {
  it('合図の後に、こうもりを 3 匹、列にして呼ぶ', () => {
    const world = meet('big-bat', 'mid');
    const bat = world.foes[0] as Foe;
    let warned = 0;
    while (!world.foes.some(({ kind }) => kind === 'bat')) {
      run(world, FRAME);
      if (bat.pose === 'warn') warned += FRAME;
    }
    expect(warned).toBeGreaterThanOrEqual(0.8);
    run(world, 0.8);
    const called = world.foes.filter(({ kind }) => kind === 'bat');
    expect(called).toHaveLength(3);
    expect(new Set(called.map(({ homeX }) => homeX)).size).toBe(1);
    expect(called.every(({ path }) => path === 'snake')).toBe(true);
  });

  it('こうもりが 3 匹以上いれば、呼ばずに 1 発撃つ', () => {
    const world = meet('big-bat', 'mid');
    const mine = [0, 1, 2].map(() => addFoe(world, 'bat', 120, 'snake'));
    while (world.foeShots.length === 0) {
      run(world, FRAME);
      for (const foe of mine) foe.age = 0.5;
    }
    run(world, 1, () => {
      for (const foe of mine) foe.age = 0.5;
    });
    expect(world.foes.filter(({ kind }) => kind === 'bat')).toHaveLength(3);
    expect(world.foeShots).toHaveLength(1);
  });

  it('倒しても、残ったこうもりがいなくなるまで後半へ進まない', () => {
    const world = meet('big-bat', 'mid');
    addFoe(world, 'bat', 120, 'snake', 1);
    kill(world, world.foes[0] as Foe);
    expect(world.foes).toHaveLength(1);
    run(world, 1);
    expect(world.phase).toBe('mid');
    while (world.foes.length > 0) {
      expect(world.phase).toBe('mid');
      run(world, FRAME);
    }
    run(world, FRAME);
    expect(world.phase).toBe('back');
  });
});

describe('かみなり', () => {
  const strike = (x: number, aside: number) => {
    const world = worldOf();
    world.fireWait = 9999;
    world.dragon.x = x + aside;
    world.bolts.push({ x, ...THUNDER, warn: 1, left: 0.4 });
    return world;
  };

  it('合図の間は当たらず、落ちたときに列の中なら 1 減る', () => {
    const world = strike(100, 0);
    expect(types(run(world, 0.95))).not.toContain('hurt');
    const events = run(world, 1);
    expect(count(events, 'thunder')).toBe(1);
    expect(world.dragon.hearts).toBe(2);
    expect(world.bolts).toHaveLength(0);
  });

  it.each([-26, 26])('列から %i 離れていれば減らない', (aside) => {
    const world = strike(100, aside);
    run(world, 2);
    expect(world.dragon.hearts).toBe(3);
  });

  it('同時に落ちても、鳴るのは 1 回', () => {
    const world = strike(100, 60);
    world.bolts.push({ x: 20, ...THUNDER, warn: 1, left: 0.4 });
    expect(count(run(world, 2), 'thunder')).toBe(1);
  });

  it.each([2, 3])('%i 本でも、光らない所が幅 40 以上残り、主人公はそこへ入れる', (many) => {
    for (let x = 12; x <= 228; x++) {
      const columns = columnsFor(x, many);
      expect(columns).toHaveLength(many);
      expect(columns[0]).toBe(x);
      const lit = (at: number) => columns.some((column) => Math.abs(column - at) < BOLT_HALF);
      let [widest, width] = [0, 0];
      for (let at = 0.5; at < 240; at++) {
        width = lit(at) ? 0 : width + 1;
        widest = Math.max(widest, width);
      }
      expect(widest, `x ${x}: ${columns}`).toBeGreaterThanOrEqual(40);
    }
  });

  it('2 本目は、画面に入る側へ落ちる', () => {
    for (let x = 12; x <= 228; x++) {
      const second = columnsFor(x, 2)[1] ?? -1;
      expect(Math.abs(second - x)).toBe(80);
      expect(second).toBeGreaterThanOrEqual(BOLT_HALF);
      expect(second).toBeLessThanOrEqual(240 - BOLT_HALF);
    }
  });

  it('最後のハートで、かみなりと弾が同じコマに当たっても、やられた知らせは 1 回', () => {
    const world = strike(100, 0);
    world.dragon.hearts = 1;
    run(world, 0.99);
    world.foeShots.push(shotAt(100, 340));
    world.bolts[0] = { x: 100, ...THUNDER, warn: 0.001, left: 0.4 };
    const events = run(world, 1);
    expect(count(events, 'lost')).toBe(1);
    expect(count(events, 'hurt')).toBe(1);
  });
});

describe('王冠をかぶったミミズク', () => {
  it('3 方向を 2 回撃ってから、列を 0.8 秒以上光らせて落とす。半分を切ると 3 本', () => {
    const world = meet('eagle-owl', 'boss');
    const king = world.foes[0] as Foe;
    world.dragon.x = 60;
    let shots = 0;
    let before = 0;
    while (world.bolts.length === 0) {
      run(world, FRAME);
      shots += Math.max(0, world.foeShots.length - before);
      before = world.foeShots.length;
    }
    expect(shots).toBe(6);
    expect(king.pose).toBe('warn');
    expect(world.bolts.map(({ x }) => x)).toEqual([60, 140]);
    let waited = 0;
    while (!types(run(world, FRAME)).includes('thunder')) waited += FRAME;
    expect(waited).toBeGreaterThanOrEqual(0.8);
    run(world, 0.5);
    expect(world.bolts).toHaveLength(0);
    king.hp = king.maxHp / 2 - 1;
    while (world.bolts.length === 0) run(world, FRAME);
    expect(world.bolts).toHaveLength(3);
  });

  it('弾は 12 発まで、速さは 106.5 以下', () => {
    const world = meet('eagle-owl', 'boss');
    run(world, 40, () => {
      expect(world.foeShots.length).toBeLessThanOrEqual(12);
      for (const { vx, vy } of world.foeShots) {
        expect(Math.hypot(vx, vy)).toBeLessThanOrEqual(106.5);
      }
    });
  });

  it('倒すと、残ったかみなりも消えて当たらない', () => {
    const world = meet('eagle-owl', 'boss');
    while (world.bolts.length === 0) run(world, FRAME);
    world.dragon.safe = 0;
    world.foeShots = [];
    world.dragon.hearts = 1;
    kill(world, world.foes[0] as Foe);
    expect(world.bolts).toHaveLength(0);
    run(world, 4);
    expect(world.phase).toBe('won');
  });
});
