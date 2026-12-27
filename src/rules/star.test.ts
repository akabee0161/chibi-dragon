import { FLAME_HALF, addFlame } from './bolts';
import { count, run, types, worldOf } from './testing';
import type { BossId, Foe, World } from './types';
import { addFoe, step } from './world';

const FRAME = 1 / 60;

function meet(kind: BossId, phase: 'mid' | 'boss') {
  const world = worldOf({ [phase]: kind, frontSeconds: 0.1, backSeconds: 0.1 });
  if (phase === 'boss') world.phase = 'back';
  world.fireWait = 9999;
  world.dragon.safe = 9999;
  run(world, 1.7);
  expect(world.phase).toBe(phase);
  return { world, foe: world.foes[0] as Foe };
}

/** 条件がそろうまで進める。25 秒でそろわなければ落とす */
function until(world: World, ready: () => boolean): void {
  for (let i = 0; i < 1500 && !ready(); i++) run(world, FRAME);
  expect(ready()).toBe(true);
}

function kill(world: World, foe: Foe) {
  world.fires.push({ x: foe.x, y: foe.y, vx: 0, vy: 0, radius: 3, power: 9999 });
  return run(world, FRAME);
}

const flames = (world: World) => world.bolts.filter(({ kind }) => kind === 'flame');

describe('夜のツバメ', () => {
  it.each([
    ['slant-left', 40, -70],
    ['slant-left', 200, -70],
    ['slant-right', 200, 70],
    ['slant-right', 40, 70],
  ] as const)('%s は、y 340 で表の x（%i）を通り、画面の外へ出たら消える', (path, x, across) => {
    const world = worldOf();
    world.fireWait = 9999;
    world.dragon.safe = 99;
    const foe = addFoe(world, 'swallow', x, path);
    expect(foe).toMatchObject({ hp: 3, radius: 10 });
    const from = { x: foe.x, y: foe.y };
    expect(from.x < 0 || from.x > 240 || from.y < 0).toBe(true);
    run(world, 0.5);
    expect(foe.x - from.x).toBeCloseTo(across / 2);
    expect(foe.y - from.y).toBeCloseTo(50);
    let passed: number | null = null;
    run(world, 5, () => {
      if (foe.y >= 340) passed ??= foe.x;
    });
    expect(Math.abs((passed ?? 999) - x)).toBeLessThan(2);
    expect(world.foes).toHaveLength(0);
  });
});

describe('黒いちびドラゴン', () => {
  it('主人公が右へ動くと左へ動き、画面の外へ出ない', () => {
    const { world, foe } = meet('dark-dragon', 'mid');
    expect(foe).toMatchObject({ hp: 220, radius: 22, y: 90 });
    world.dragon.x = 180;
    run(world, 1.5);
    expect(foe.x).toBeCloseTo(60, 0);
    world.dragon.x = 228;
    run(world, 1.5);
    expect(foe.x).toBeGreaterThanOrEqual(22);
    world.dragon.x = 12;
    run(world, 3, () => expect(foe.x).toBeLessThanOrEqual(218));
    expect(foe.x).toBeGreaterThan(190);
  });

  it('真下へ 2 発ずつ 3 回撃ち、0.8 秒以上の合図の後に、5 発の扇を撃つ', () => {
    const { world, foe } = meet('dark-dragon', 'mid');
    const born: number[] = [];
    let had = new Set(world.foeShots);
    let warned = 0;
    until(world, () => {
      const fresh = world.foeShots.filter((shot) => !had.has(shot));
      had = new Set(world.foeShots);
      if (fresh.length > 0) born.push(fresh.length);
      if (fresh.length === 2) {
        for (const { vx, vy } of fresh) expect([Math.round(vx), Math.round(vy)]).toEqual([0, 100]);
      }
      if (foe.pose === 'warn') warned += FRAME;
      return born.length === 4;
    });
    expect(born).toEqual([2, 2, 2, 5]);
    expect(warned).toBeGreaterThanOrEqual(0.8);
  });

  it.each([12, 60, 120, 180, 228])('主人公が x %i にいても、2 周目の弾が欠けない', (x) => {
    const { world } = meet('dark-dragon', 'mid');
    world.dragon.x = x;
    const born: number[] = [];
    let had = new Set(world.foeShots);
    until(world, () => {
      const fresh = world.foeShots.filter((shot) => !had.has(shot)).length;
      had = new Set(world.foeShots);
      if (fresh > 0) born.push(fresh);
      return born.length === 8;
    });
    expect(born).toEqual([2, 2, 2, 5, 2, 2, 2, 5]);
  });

  it('まん中にいても、真下への 2 発が見えてから動けばよけられる', () => {
    const { world, foe } = meet('dark-dragon', 'mid');
    until(world, () => world.foeShots.length === 2);
    expect(foe.x).toBe(120);
    world.dragon.safe = 0;
    for (let i = 0; i < 30; i++) step(world, { dx: 0, dy: 0 }, FRAME);
    for (let i = 0; i < 30; i++) step(world, { dx: 1, dy: 0 }, FRAME);
    run(world, 2.5, () => {
      world.foeShots = world.foeShots.filter(({ y }) => y > 150);
    });
    expect(world.dragon.hearts).toBe(3);
  });
});

describe('炎', () => {
  const flaming = (x: number, at: number): World => {
    const world = worldOf();
    world.fireWait = 9999;
    world.dragon.x = at;
    addFlame(world, x);
    return world;
  };

  it('0.8 秒以上の合図の間は当たらず、1 秒燃えて消える。知らせは 1 回', () => {
    const world = flaming(100, 100);
    let warned = 0;
    let burning = 0;
    const events = run(world, 3, () => {
      const [flame] = world.bolts;
      if (flame && flame.warn > 0) {
        warned += FRAME;
        expect(world.dragon.hearts).toBe(3);
      } else if (flame) burning += FRAME;
    });
    expect(warned).toBeGreaterThanOrEqual(0.8);
    expect(burning).toBeCloseTo(1, 1);
    expect(count(events, 'flame')).toBe(1);
    expect(types(events)).not.toContain('thunder');
    expect(world.dragon.hearts).toBe(2);
    expect(world.bolts).toHaveLength(0);
  });

  it('列の端から 6 離れていれば減らない', () => {
    for (const [at, hearts] of [
      [100 + FLAME_HALF + 6, 3],
      [100 - FLAME_HALF - 6, 3],
      [100 + FLAME_HALF - 1, 2],
    ] as const) {
      const world = flaming(100, at);
      run(world, 3);
      expect(world.dragon.hearts, `x ${at}`).toBe(hearts);
    }
  });

  it('列は画面の中に収まり、どこにいても、合図から 200/秒でよけられる', () => {
    for (let x = 12; x <= 228; x += 6) {
      const world = flaming(x, x);
      const column = world.bolts[0]?.x ?? 0;
      expect(column).toBeGreaterThanOrEqual(FLAME_HALF);
      expect(column).toBeLessThanOrEqual(240 - FLAME_HALF);
      const way = column < 120 ? 1 : -1;
      run(world, 0.5);
      for (let i = 0; i < 40; i++) step(world, { dx: (way * 200) / 60, dy: 0 }, FRAME);
      run(world, 2);
      expect(world.dragon.hearts, `x ${x}`).toBe(3);
    }
  });
});

describe('夜の大ドラゴン', () => {
  it('3 方向に撃ち、合図の後に星を扇に 8 発飛ばし、弾が消えてから炎を吹く', () => {
    const { world, foe } = meet('night-dragon', 'boss');
    expect(foe).toMatchObject({ hp: 1400, radius: 40, y: 95 });
    until(world, () => world.foeShots.length > 0);
    expect(world.foeShots).toHaveLength(3);
    let warned = 0;
    until(world, () => {
      if (foe.pose === 'warn') warned += FRAME;
      return world.foeShots.some(({ feather }) => feather);
    });
    expect(warned).toBeGreaterThanOrEqual(0.8);
    expect(world.foeShots.filter(({ feather }) => feather)).toHaveLength(8);
    world.dragon.x = 160;
    until(world, () => flames(world).length > 0);
    expect(world.foeShots).toHaveLength(0);
    expect(flames(world)[0]?.x).toBe(160);
    until(world, () => flames(world)[0]?.warn === 0);
    expect(foe.x).toBeCloseTo(160, 0);
  });

  const fight = (hp: number) => {
    const { world, foe } = meet('night-dragon', 'boss');
    foe.hp = hp;
    const starts: number[] = [];
    let was = 0;
    let called = 0;
    run(world, 40, () => {
      expect(flames(world).length).toBeLessThanOrEqual(1);
      const swallows = world.foes.filter(({ kind }) => kind === 'swallow').length;
      if (flames(world).length > 0) {
        expect(world.foeShots).toHaveLength(0);
        expect(swallows).toBe(0);
        if (was === 0) starts.push(flames(world)[0]?.x ?? 0);
      }
      was = flames(world).length;
      called = Math.max(called, swallows);
    });
    return { starts, called };
  };

  it('元気なうちは、炎は 1 回ずつ。ツバメは来ない', () => {
    const { starts, called } = fight(1400);
    expect(starts.length).toBeGreaterThanOrEqual(3);
    expect(new Set(starts)).toEqual(new Set([120]));
    expect(called).toBe(0);
  });

  it('体力が半分を切ると、反対側へもう 1 回吹いて、ツバメを 2 羽呼ぶ。炎の間に弾もツバメもない', () => {
    const { starts, called } = fight(699);
    expect(starts.length).toBeGreaterThanOrEqual(4);
    for (let i = 0; i + 1 < starts.length; i += 2) {
      expect(starts[i]).toBe(120);
      expect(Math.abs((starts[i + 1] ?? 120) - 120)).toBe(70);
    }
    expect(called).toBe(2);
  });

  it('左寄りの列を吹いた後は、右へ吹く', () => {
    const { world, foe } = meet('night-dragon', 'boss');
    foe.hp = 699;
    world.dragon.x = 60;
    until(world, () => flames(world).length > 0);
    until(world, () => flames(world).length === 0);
    until(world, () => flames(world).length > 0);
    expect(flames(world)[0]?.x).toBe(190);
  });

  /** 画面の上の方と四隅も含めた、主人公のいる所 */
  const spots = [12, 48, 84, 120, 156, 192, 228].flatMap((x) =>
    [40, 65, 95, 125, 155, 250, 340].map((y) => ({ x, y })),
  );
  const REACT = 0.5;
  const PACE = 200 / 60;

  it.each([1400, 699])('体力 %i で、どこにいても、炎も寄ってくる体もよけられる', (hp) => {
    const { world: ready, foe } = meet('night-dragon', 'boss');
    foe.hp = hp;
    until(ready, () => foe.mode === 'call');
    for (const spot of spots) {
      const world = structuredClone(ready);
      const boss = world.foes[0] as Foe;
      Object.assign(world.dragon, spot);
      until(world, () => boss.mode === 'aside');
      world.dragon.safe = 0;
      let seen = 0;
      let column = 0;
      // 合図に 0.5 秒で気づいて、広い方へ列を出る。炎が終わったら、体から上下へ離れる
      for (let i = 0; i < 600 && boss.mode !== 'move'; i++) {
        const flame = flames(world)[0];
        if (flame && flame.x !== column) [column, seen] = [flame.x, 0];
        else if (!flame && column > 0) [column, seen] = [0, 0];
        seen += FRAME;
        const inColumn = flame && Math.abs(world.dragon.x - flame.x) < FLAME_HALF + 8;
        const dx = seen > REACT && inColumn ? (flame.x < 120 ? PACE : -PACE) : 0;
        const dy = seen > REACT && !flame ? (spot.y < boss.y ? -PACE : PACE) : 0;
        step(world, { dx, dy }, FRAME);
        // ツバメは、次のテストで確かめる
        world.foes = [boss];
      }
      expect(boss.mode).toBe('move');
      expect(world.dragon.hearts, JSON.stringify(spot)).toBe(3);
    }
  });

  it('どこにいても、呼ばれたツバメが見えてから動けばよけられる', () => {
    const { world: ready, foe } = meet('night-dragon', 'boss');
    foe.hp = 699;
    until(ready, () => ready.foes.length === 3);
    const ways = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => (i * Math.PI) / 4);
    for (const spot of spots) {
      const safe = ways.some((way) => {
        const world = structuredClone(ready);
        Object.assign(world.dragon, spot, { safe: 0 });
        const shown = () =>
          world.foes.some((f) => f.kind === 'swallow' && f.x > 0 && f.x < 240 && f.y > 0);
        let seen = 0;
        run(world, 2.5, () => {
          if (shown()) seen += FRAME;
          if (seen < REACT || seen > REACT + 0.4) return;
          world.dragon.x = Math.min(228, Math.max(12, world.dragon.x + Math.cos(way) * PACE));
          world.dragon.y = Math.min(414, Math.max(40, world.dragon.y + Math.sin(way) * PACE));
        });
        return world.dragon.hearts === 3;
      });
      expect(safe, JSON.stringify(spot)).toBe(true);
    }
  });

  it('倒した瞬間に、炎も弾もツバメも消えて、その後は当たらない', () => {
    const { world, foe } = meet('night-dragon', 'boss');
    until(world, () => flames(world)[0]?.warn === 0);
    addFoe(world, 'swallow', 120, 'slant-left');
    world.foeShots.push({ x: 20, y: 200, vx: 0, vy: 50, radius: 5, power: 1 });
    kill(world, foe);
    expect([world.bolts, world.foeShots, world.foes]).toEqual([[], [], []]);
    world.dragon.safe = 0;
    expect(types(run(world, 2))).not.toContain('hurt');
  });
});
