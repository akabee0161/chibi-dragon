import { SWAN_BAND } from './bosses/swan';
import { count, run, shotAt, types, worldOf } from './testing';
import type { BossId, CoverSpawn, Foe, Shot, Stage, World } from './types';
import { addFoe, step } from './world';

const FRAME = 1 / 60;

const cloudOf = (hides: CoverSpawn['hides'], more: Partial<Stage> = {}): World => {
  const world = worldOf({ covers: { front: [{ at: 0, x: 60, hides }], back: [] }, ...more });
  world.fireWait = 9999;
  return world;
};

/** 上からまっすぐ来る 1 発で、x にある物を撃つ */
const hit = (world: World, x: number, y: number, power = 1) =>
  world.fires.push({ x, y, vx: 0, vy: 0, radius: 3, power });

/** 中ボスかボスが動き始めた所まで進める */
function meet(kind: BossId, phase: 'mid' | 'boss'): World {
  const world = worldOf({ [phase]: kind, frontSeconds: 0.1, backSeconds: 0.1 });
  if (phase === 'boss') world.phase = 'back';
  world.fireWait = 9999;
  world.dragon.safe = 9999;
  run(world, 1.7);
  expect(world.phase).toBe(phase);
  return world;
}

const alive = (world: World) => world.foes.filter((foe) => foe.kind === 'twin-butterfly');

function kill(world: World, foe: Foe): void {
  hit(world, foe.x, foe.y, 9999);
  run(world, FRAME);
}

it('チョウは、はちより遅く、大きくゆれて下りる', () => {
  const world = worldOf();
  world.dragon.x = 12;
  world.fireWait = 9999;
  const butterfly = addFoe(world, 'butterfly', 120, 'sway');
  const bee = addFoe(world, 'bee', 120, 'sway');
  expect(butterfly).toMatchObject({ hp: 3, radius: 12 });
  const xs: number[] = [];
  run(world, 3, () => xs.push(butterfly.x));
  expect(Math.max(...xs)).toBeCloseTo(160, 0);
  expect(Math.min(...xs)).toBeCloseTo(80, 0);
  expect(butterfly.y).toBeCloseTo(-20 + 55 * 3, 0);
  expect(bee.y).toBeCloseTo(-20 + 70 * 3, 0);
});

describe('雲', () => {
  it('3 発で消え、中の敵がその場から動き出す', () => {
    const world = cloudOf('butterfly');
    run(world, 2);
    const y = world.covers[0]?.y ?? 0;
    expect(world.foes).toHaveLength(0);
    for (let i = 0; i < 2; i++) hit(world, 60, y);
    expect(types(run(world, FRAME))).not.toContain('poof');
    expect(world.fires).toHaveLength(0);
    hit(world, 60, y);
    expect(count(run(world, FRAME), 'poof')).toBe(1);
    expect(world.covers).toHaveLength(0);
    expect(world.foes[0]).toMatchObject({ kind: 'butterfly', x: 60 });
    expect(Math.abs((world.foes[0]?.y ?? 0) - y)).toBeLessThan(3);
    run(world, 1);
    expect(world.foes[0]?.y).toBeGreaterThan(y + 40);
  });

  it('雲に重なっていても、出てきた敵にすぐには当たらない', () => {
    const world = cloudOf('bee');
    run(world, 2);
    const y = world.covers[0]?.y ?? 0;
    Object.assign(world.dragon, { x: 60, y: y + 15 });
    for (let i = 0; i < 3; i++) hit(world, 60, y);
    const events = run(world, 0.4, () => {
      const foe = world.foes[0];
      if (foe) world.dragon.y = foe.y;
    });
    expect(count(events, 'poof')).toBe(1);
    expect(count(events, 'hurt')).toBe(0);
    const later = run(world, 0.4, () => {
      const foe = world.foes[0];
      if (foe) world.dragon.y = foe.y;
    });
    expect(count(later, 'hurt')).toBe(1);
  });

  it('撃たなくても、y 200 まで下りると中の物が出る', () => {
    const world = cloudOf('bee');
    const events = run(world, 8, () => {
      for (const { y } of world.covers) expect(y).toBeLessThan(201);
    });
    expect(count(events, 'poof')).toBe(1);
    expect(world.foes[0]).toMatchObject({ kind: 'bee', x: 60 });
  });

  it('木の実は落ち、空なら何も出ない', () => {
    for (const [hides, fruits] of [
      ['fruit', 1],
      [null, 0],
    ] as const) {
      const world = cloudOf(hides);
      run(world, 2);
      hit(world, 60, world.covers[0]?.y ?? 0, 3);
      run(world, FRAME);
      expect(world.covers).toHaveLength(0);
      expect(world.fruits).toHaveLength(fruits);
      expect(world.foes).toHaveLength(0);
    }
  });

  it('主人公が重なっても、ハートは減らない', () => {
    const world = cloudOf('butterfly');
    world.dragon.x = 60;
    world.dragon.y = 120;
    run(world, 5);
    expect(world.covers).toHaveLength(1);
    expect(world.dragon.hearts).toBe(3);
  });

  it('雲の後ろの敵には、雲が消えるまで弾が当たらない', () => {
    const world = cloudOf(null);
    run(world, 2);
    const y = world.covers[0]?.y ?? 0;
    const bee = addFoe(world, 'bee', 60, 'down', (y + 20) / 70);
    bee.path = null;
    const shoot = () => {
      world.fires.push({ x: 60, y: y + 60, vx: 0, vy: -260, radius: 3, power: 1 });
      run(world, 0.3);
    };
    for (let i = 0; i < 3; i++) shoot();
    expect(world.covers).toHaveLength(0);
    expect(bee.hp).toBe(2);
    shoot();
    expect(bee.hp).toBe(1);
  });

  it('まだ見えない雲には当たらない', () => {
    const world = cloudOf(null);
    run(world, FRAME);
    hit(world, 60, world.covers[0]?.y ?? 0, 3);
    run(world, FRAME);
    expect(world.covers).toHaveLength(1);
  });

  it('雲が残っている間は、次の場面へ進まない。後半の雲も出る', () => {
    const world = worldOf({
      covers: {
        front: [{ at: 0, x: 60, hides: null }],
        back: [{ at: 0, x: 90, hides: null }],
      },
      frontSeconds: 1,
    });
    world.fireWait = 9999;
    run(world, 3);
    expect(world.phase).toBe('front');
    run(world, 4);
    expect(world.phase).toBe('mid');
    Object.assign(world, { phase: 'back', clock: 0, foes: [] });
    run(world, 0.1);
    expect(world.covers[0]?.x).toBe(90);
  });
});

describe('双子の大きなチョウ', () => {
  it('2 匹が左右に出て、交代で合図を出してから、主人公へ 2 発撃つ', () => {
    const world = meet('twin-butterfly', 'mid');
    const [left, right] = alive(world);
    expect(alive(world)).toHaveLength(2);
    expect(left?.x).toBeLessThan(100);
    expect(right?.x).toBeGreaterThan(140);
    const order: string[] = [];
    let was = '';
    let warned = 0;
    let shots = 0;
    run(world, 12, () => {
      const poses = alive(world).filter((foe) => foe.pose === 'warn');
      expect(poses.length).toBeLessThanOrEqual(1);
      const now = poses[0] ? (poses[0] === left ? '左' : '右') : '';
      if (now && !was) {
        order.push(now);
        warned = 0;
        shots = world.foeShots.length;
      }
      if (now) warned += FRAME;
      if (!now && was) {
        expect(warned).toBeGreaterThanOrEqual(0.8);
        expect(world.foeShots.length).toBeGreaterThan(shots);
      }
      was = now;
    });
    expect(order.length).toBeGreaterThanOrEqual(5);
    for (let i = 1; i < order.length; i++) expect(order[i]).not.toBe(order[i - 1]);
  });

  it('1 匹倒しても中ボスのまま。残りは速く撃ち、2 匹倒すと後半へ進む', () => {
    const world = meet('twin-butterfly', 'mid');
    kill(world, alive(world)[0] as Foe);
    expect(alive(world)).toHaveLength(1);
    expect(world.phase).toBe('mid');
    let warns = 0;
    run(world, 6.5, (events) => {
      warns += count(events, 'warn');
    });
    expect(warns).toBeGreaterThanOrEqual(4);
    expect(warns).toBeLessThanOrEqual(6);
    kill(world, alive(world)[0] as Foe);
    expect(world.phase).toBe('back');
  });
});

describe('大きなハクチョウ', () => {
  /** 合図が終わって、羽を飛ばした所まで進める */
  function flutter(world: World): { shots: Shot[]; warned: number } {
    const [swan] = world.foes as [Foe];
    for (let i = 0; swan.mode !== 'warn' && i < 30 / FRAME; i++) run(world, FRAME);
    world.foeShots = [];
    let warned = 0;
    while (swan.mode === 'warn' && warned < 30) {
      run(world, FRAME);
      warned += FRAME;
    }
    return { shots: [...world.foeShots], warned };
  }

  it('羽を上げてから 0.8 秒以上後に、下へ扇の 8 枚を飛ばす', () => {
    const { shots, warned } = flutter(meet('swan', 'boss'));
    expect(warned).toBeGreaterThanOrEqual(0.8);
    const leans = shots.map(({ vx, vy }) => Math.round((Math.atan2(vx, vy) * 180) / Math.PI));
    expect(leans).toEqual([-63, -45, -27, -9, 9, 27, 45, 63]);
    for (const { vx, vy } of shots) expect(Math.hypot(vx, vy)).toBeCloseTo(70);
  });

  it('扇のどこにも、じっとしていて当たらない幅 20 以上のすき間が 3 か所以上ある', () => {
    const world = meet('swan', 'boss');
    for (let time = 0; time < 8; time++) {
      const { shots } = flutter(world);
      const safe = (x: number) =>
        shots.every((shot) => {
          const cross = (x - shot.x) * shot.vy - (340 - shot.y) * shot.vx;
          return Math.abs(cross) / Math.hypot(shot.vx, shot.vy) > shot.radius + 5;
        });
      let [gaps, width] = [0, 0];
      for (let x = 12; x <= 229; x++) {
        if (x <= 228 && safe(x)) width++;
        else {
          if (width >= 20) gaps++;
          width = 0;
        }
      }
      expect(gaps, `ハクチョウの x ${world.foes[0]?.x}`).toBeGreaterThanOrEqual(3);
    }
  });

  it('弾は 12 発まで、速さは 106.5 以下。羽の 8 枚は欠けない', () => {
    const world = meet('swan', 'boss');
    const [swan] = world.foes as [Foe];
    let was = swan.mode;
    let before = 0;
    run(world, 40, () => {
      expect(world.foeShots.length).toBeLessThanOrEqual(12);
      for (const { vx, vy } of world.foeShots) {
        expect(Math.hypot(vx, vy)).toBeLessThanOrEqual(106.5);
      }
      if (was === 'warn' && swan.mode !== 'warn') {
        expect(world.foeShots.length - before).toBe(8);
      }
      before = world.foeShots.length;
      was = swan.mode;
    });
  });

  it('倒すと、残った弾が消えて当たらない', () => {
    const world = meet('swan', 'boss');
    world.dragon.safe = 0;
    world.foeShots.push(shotAt(200, 100));
    kill(world, world.foes[0] as Foe);
    expect(world.foeShots).toHaveLength(0);
    run(world, 4);
    expect(world.phase).toBe('won');
  });
});

describe('ハクチョウの横切り', () => {
  const swanOf = (world: World) => world.foes[0] as Foe;
  const crossing = (world: World) => ['aside', 'charge'].includes(swanOf(world).mode);

  /** ok の間だけ進める。終わらなければ失敗にする */
  function during(world: World, ok: () => boolean, each?: () => void): void {
    for (let i = 0; ok(); i++) {
      if (i > 30 / FRAME) throw new Error(`30 秒たっても ${swanOf(world).mode} のまま`);
      each?.();
      run(world, FRAME);
    }
  }

  /** 主人公を at に置いて、横切りの合図が出た所まで進める */
  function call(x: number, y: number, hp = 550): World {
    const world = meet('swan', 'boss');
    swanOf(world).hp = hp;
    Object.assign(world.dragon, { x, y });
    during(world, () => swanOf(world).mode !== 'aside');
    world.dragon.safe = 0;
    return world;
  }

  it('1 秒の合図の後、主人公のいた高さをまっすぐ、反対の端まで横切る', () => {
    const world = call(120, 300);
    const swan = swanOf(world);
    expect(swan.aimY).toBe(300);
    world.dragon.y = 400;
    let warned = 0;
    during(
      world,
      () => swan.mode === 'aside',
      () => {
        warned += FRAME;
      },
    );
    expect(warned).toBeGreaterThanOrEqual(0.99);
    expect(warned).toBeLessThan(1.1);
    const xs: number[] = [];
    during(
      world,
      () => swan.mode === 'charge',
      () => {
        expect(swan.y).toBe(300);
        xs.push(swan.x);
      },
    );
    expect(Math.min(...xs)).toBeLessThan(12);
    expect(Math.max(...xs)).toBeGreaterThan(228);
    expect(world.dragon.hearts).toBe(3);
  });

  it('帯の中で動かなければ、横のどこにいても 1 回当たる', () => {
    for (const x of [12, 120, 228]) {
      const world = call(x, 300);
      const events = run(world, 2.4);
      expect(count(events, 'hurt'), `x ${x}`).toBe(1);
    }
  });

  it('帯の外なら、合図から元の所へ戻るまで、画面のどこにいても当たらない', () => {
    for (const aim of [40, 85, 225, 410]) {
      for (const x of [12, 70, 120, 170, 228]) {
        for (const gap of [-SWAN_BAND - 0.01, SWAN_BAND + 0.01]) {
          const y = aim + gap;
          if (y < 40 || y > 410) continue;
          const world = call(x, aim, 200);
          let next = y;
          const events = run(world, 5, () => {
            const swan = swanOf(world);
            // 2 回目は高さをねらい直すので、そのつど帯のすぐ外へ出る
            if (crossing(world) && Math.abs(next - swan.aimY) <= SWAN_BAND) {
              const below = swan.aimY + SWAN_BAND + 0.01;
              next = below <= 410 ? below : swan.aimY - SWAN_BAND - 0.01;
            }
            world.dragon.y = next;
            if (!crossing(world) && swan.mode !== 'back') world.dragon.safe = 1;
            else if (swan.mode !== 'back') world.dragon.safe = 0;
          });
          expect(count(events, 'hurt'), `ねらい ${aim} 横 ${x} 高さ ${y}`).toBe(0);
        }
      }
    }
  });

  it('上下の端にいても、合図の間にゆっくり動いて帯の外へ出られる', () => {
    for (const y of [40, 60, 385, 410]) {
      const world = call(120, y);
      const way = y < 225 ? 1 : -1;
      // 指は 1 秒に 200 ほど動ける。0.5 秒気づくのが遅れても間に合う
      const moved = (seconds: number, dy: number) => {
        for (let i = 0; i < Math.round(seconds / FRAME); i++) {
          expect(types(step(world, { dx: 0, dy: dy * FRAME }, FRAME))).not.toContain('hurt');
        }
      };
      moved(0.5, 0);
      moved(0.4, way * 200);
      moved(1.8, 0);
    }
  });

  it('横切りの合図から戻るまで、画面に敵の弾がない', () => {
    const world = meet('swan', 'boss');
    const swan = swanOf(world);
    let times = 0;
    let was = swan.mode;
    run(world, 45, () => {
      if (was !== 'aside' && swan.mode === 'aside') times++;
      if (crossing(world) || swan.mode === 'back') expect(world.foeShots).toHaveLength(0);
      was = swan.mode;
    });
    expect(times).toBeGreaterThanOrEqual(3);
  });

  it('体力が半分を切ると、ねらい直して、折り返しでもう 1 回横切る', () => {
    const crossings = (hp: number) => {
      const world = call(120, 300, hp);
      const swan = swanOf(world);
      const found: { way: number; aim: number }[] = [];
      let was = '';
      during(
        world,
        () => swan.mode !== 'back',
        () => {
          if (swan.mode === 'charge' && was !== 'charge') {
            found.push({ way: swan.drift, aim: swan.aimY });
            world.dragon.safe = 9999;
            world.dragon.y = 200;
          }
          was = swan.mode;
        },
      );
      return found;
    };
    expect(crossings(550)).toHaveLength(1);
    const [first, second, ...more] = crossings(200);
    expect(more).toHaveLength(0);
    expect(second?.way).toBe(-(first?.way ?? 0));
    expect([first?.aim, second?.aim]).toEqual([300, 200]);
  });

  it('画面から見えなくなっているのは、続けて 0.7 秒まで', () => {
    const world = meet('swan', 'boss');
    swanOf(world).hp = 200;
    let away = 0;
    run(world, 45, () => {
      const { x } = swanOf(world);
      away = x < -44 || x > 284 ? away + FRAME : 0;
      expect(away).toBeLessThanOrEqual(0.7);
    });
  });
});
