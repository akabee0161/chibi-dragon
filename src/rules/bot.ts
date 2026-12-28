/** 難しさを測るための、自動の遊び手。画面に見える物だけを、0.5 秒遅れて見る */
import { AREA, HEIGHT, WIDTH } from './foes';
import type { Carry, Drop, FriendId, Stage, World } from './types';
import { DRAGON_RADIUS, createWorld, step } from './world';

export interface BotResult {
  won: boolean;
  roadSeconds: number;
  bossSeconds: number;
  hits: number;
  /** 前半・中ボス・後半・ボスで当たった回数 */
  hitsIn: { front: number; mid: number; back: number; boss: number };
  fruits: number;
  /** 中ボスが来たときの木の実 */
  fruitsAtMid: number;
  friend: boolean;
}

const FRAME = 1 / 60;
const DELAY = 0.5;
/** 考え直す間隔 */
const THINK = 0.1;
const SPEED = 200;
const MISS = 12;
const MISS_EVERY = 0.7;
const LONGEST = 290;
/** 何秒後までの危なさを見るか */
const AHEAD = 1.2;
const HOME_Y = 340;
/** 見た物を覚えている秒数 */
const REMEMBER = 2;
/** 突進とかみなりで、列のまん中から離れたい幅 */
const BEETLE_LANE = 48;
/** かみなりと炎で、列の端からさらに離れたい幅 */
const BOLT_APART = 14;
/** 大ワシが降りる影のまん中から、離れたい幅 */
const EAGLE_LANE = 58;
/** 氷の壁に気を付け始める高さの差と、残った氷のまん中から離れたい幅 */
const WALL_NEAR = 250;
const ICE_LANE = 27;
const ICE_WIDTH = 40;
/** ハクチョウが横切る帯のまん中から、上下に離れたい幅 */
const SWAN_LANE = 48;
/** 風に逆らいきれず、流される秒数の分 */
const DRAG = 0.25;

/** 種から作る乱数（mulberry32） */
export function seeded(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), state | 1);
    t = (t + Math.imul(t ^ (t >>> 7), t | 61)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Threat extends Drop {
  id: number;
  radius: number;
}

/** ある瞬間に、画面に見えていた物 */
interface Sight {
  threats: Threat[];
  foes: (Drop & { id: number })[];
  fruits: Drop[];
  egg: Drop | null;
  /** 危ない列。突進とかみなり。half は、よけたい幅の半分 */
  lanes: { x: number; half: number; wall?: true }[];
  /** ハクチョウが横切る帯の、まん中の y */
  band: number | null;
  /** まだ中の物が分からない雲 */
  covers: Drop[];
  /** 氷の壁の、1 つずつ */
  walls: Drop[];
  /** 横へ流す風。合図の間も、吹いている間も見える */
  wind: { push: number; blowing: boolean } | null;
}

const visible = ({ x, y }: Drop) => x > -10 && x < WIDTH + 10 && y > -10 && y < HEIGHT + 10;
const shotIds = new WeakMap<object, number>();
let nextShot = -1;

function idOf(shot: object): number {
  const id = shotIds.get(shot) ?? nextShot--;
  shotIds.set(shot, id);
  return id;
}

function look(world: World): Sight {
  const foes = world.foes.filter(visible);
  const charging = foes.find(
    (foe) => foe.kind === 'beetle' && (foe.pose !== 'normal' || foe.y > 150),
  );
  const crossing = world.foes.find(
    ({ kind, mode }) => kind === 'swan' && (mode === 'aside' || mode === 'charge'),
  );
  const diving = world.foes.find(({ kind, mode }) => kind === 'ice-eagle' && mode === 'dive');
  return {
    band: crossing?.aimY ?? null,
    threats: [
      ...foes.map(({ id, x, y, radius }) => ({ id, x, y, radius })),
      ...world.foeShots
        .filter(visible)
        .map((shot) => ({ id: idOf(shot), x: shot.x, y: shot.y, radius: shot.radius })),
    ],
    foes: foes.map(({ id, x, y }) => ({ id, x, y })),
    fruits: world.fruits.map(({ x, y }) => ({ x, y })),
    egg: world.egg && visible(world.egg) ? { x: world.egg.x, y: world.egg.y } : null,
    lanes: [
      ...(charging ? [{ x: charging.aimX, half: BEETLE_LANE }] : []),
      ...(diving ? [{ x: diving.aimX, half: EAGLE_LANE }] : []),
      // 炎の列は広いので、燃える前なら横切って出る
      ...world.bolts.map(({ x, half, kind, warn }) => ({
        x,
        half: half + BOLT_APART,
        ...(kind === 'thunder' || warn === 0 ? { wall: true as const } : {}),
      })),
    ],
    covers: world.covers.filter(visible).map(({ x, y }) => ({ x, y })),
    walls: world.walls.filter(visible).map(({ x, y }) => ({ x, y })),
    wind: world.wind && { push: world.wind.push, blowing: world.wind.warn === 0 },
  };
}

/** 左右にゆれている物なら、これまでに見えた幅。まっすぐ動く物なら null */
function swing(id: number, memory: Sight[]): { min: number; max: number } | null {
  const xs = memory.flatMap(({ threats }) => threats.find((t) => t.id === id)?.x ?? []);
  const moves = xs.slice(1).map((x, i) => x - (xs[i] ?? x));
  if (!moves.some((d) => d > 0.5) || !moves.some((d) => d < -0.5)) return null;
  return { min: Math.min(...xs), max: Math.max(...xs) };
}

/** 今の所から列 x へ動くときの危なさ。前の見え方との差から、動く向きを読む */
function danger(x: number, dragon: Drop, paths: Track[], lanes: Sight['lanes']): number {
  let sum = 0;
  for (const lane of lanes) {
    if (Math.abs(lane.x - x) < lane.half) sum += 60;
    // かみなりの列は、横切らない
    if (lane.wall && (lane.x - x) * (lane.x - dragon.x) < 0) sum += 40;
  }
  for (const { threat, vx, vy, width } of paths) {
    let closest = 999 ** 2;
    for (let t = DELAY; t <= DELAY + AHEAD; t += 0.15) {
      const most = SPEED * (t - DELAY);
      const at = dragon.x + Math.max(-most, Math.min(most, x - dragon.x));
      const there = width ? Math.max(width.min, Math.min(width.max, at)) : threat.x + vx * t;
      closest = Math.min(closest, (there - at) ** 2 + (threat.y + vy * t - dragon.y) ** 2);
    }
    const gap = Math.sqrt(closest) - threat.radius - DRAGON_RADIUS;
    if (gap < 14) sum += 30 + (14 - gap);
  }
  return sum;
}

/** 危ない物 1 つの、動きの読み */
interface Track {
  threat: Threat;
  vx: number;
  vy: number;
  width: { min: number; max: number } | null;
}

/** 行きたい所。木の実、たまご、敵の真下の順。動く敵は、遅れて見る分だけ先を読む */
function wish(dragon: Drop, sight: Sight, before: Sight, between: number): number {
  const reachable = sight.fruits
    .filter((fruit) => fruit.y < dragon.y + 10)
    .sort((a, b) => b.y - a.y)[0];
  // 風で流れる木の実は、流れる先へ取りに行く
  if (reachable) return reachable.x + (sight.wind?.blowing ? sight.wind.push * DELAY : 0);
  if (sight.egg) return sight.egg.x;
  const above = sight.foes
    .filter((foe) => foe.y < dragon.y - 40)
    .sort((a, b) => Math.abs(a.x - dragon.x) - Math.abs(b.x - dragon.x))[0];
  if (!above) {
    const cloud = sight.covers
      .filter(({ y }) => y < dragon.y - 40)
      .sort((a, b) => Math.abs(a.x - dragon.x) - Math.abs(b.x - dragon.x))[0];
    return cloud?.x ?? WIDTH / 2;
  }
  const old = before.foes.find(({ id }) => id === above.id);
  const ahead = old ? ((above.x - old.x) / between) * DELAY : 0;
  return Math.max(16, Math.min(WIDTH - 16, above.x + ahead));
}

/** 次にぶつかる氷の列と、通る所。穴があれば近い穴、なければ近い氷の下 */
function nextWall(dragon: Drop, { walls }: Sight): { ice: Drop[]; way: number } | null {
  const near = walls.filter(({ y }) => y < dragon.y + 30 && y > dragon.y - WALL_NEAR);
  const low = Math.max(...near.map(({ y }) => y));
  const ice = near.filter(({ y }) => low - y < 1);
  if (ice.length === 0) return null;
  const columns = Array.from({ length: WIDTH / ICE_WIDTH }, (_, i) => (i + 0.5) * ICE_WIDTH);
  const holes = columns.filter((column) => ice.every(({ x }) => Math.abs(x - column) > 1));
  const ways = holes.length > 0 ? holes : columns;
  return { ice, way: ways.sort((a, b) => Math.abs(a - dragon.x) - Math.abs(b - dragon.x))[0] ?? 0 };
}

/** 行く列を決める。aim は、今ねらっている列 */
function choose(world: World, aim: number, seen: Sight[], between: number): number {
  const [before, now] = seen.slice(-2);
  if (!before || !now) return aim;
  const { dragon } = world;
  const wall = nextWall(dragon, now);
  const goal = wall?.way ?? wish(dragon, now, before, between);
  // 壁がすぐ上まで来たら、残った氷の下を避ける
  const closing = wall?.ice.filter(({ y }) => dragon.y - y < 90) ?? [];
  const lanes = [...now.lanes, ...closing.map(({ x }) => ({ x, half: ICE_LANE }))];
  const paths = now.threats.map((threat): Track => {
    const old = before.threats.find(({ id }) => id === threat.id);
    const vx = old ? (threat.x - old.x) / between : 0;
    const vy = old ? (threat.y - old.y) / between : 0;
    return { threat, vx, vy, width: swing(threat.id, seen) };
  });
  let best = aim;
  let least = Number.POSITIVE_INFINITY;
  for (let x = 16; x <= WIDTH - 16; x += 8) {
    const cost =
      danger(x, dragon, paths, lanes) + Math.abs(x - goal) * 0.12 + Math.abs(x - aim) * 0.04;
    if (cost < least) {
      least = cost;
      best = x;
    }
  }
  return best;
}

/** 行く高さ。横切る帯に入っているときだけ、近いほうの外へ出る */
function height(y: number, band: number | null): number {
  if (band === null || Math.abs(HOME_Y - band) >= SWAN_LANE) return HOME_Y;
  const sides = [band - SWAN_LANE, band + SWAN_LANE].filter((to) => to < AREA.bottom);
  return sides.sort((a, b) => Math.abs(a - y) - Math.abs(b - y))[0] ?? HOME_Y;
}

export function playBot(
  stage: Stage,
  carry: Carry,
  rnd: () => number,
  team?: FriendId[],
): BotResult {
  const world = createWorld(stage, carry, team);
  const memory: Sight[] = [];
  const steps = Math.round(THINK / FRAME);
  const late = Math.round(DELAY / THINK);
  const hitsIn = { front: 0, mid: 0, back: 0, boss: 0 };
  const result = { roadSeconds: 0, bossSeconds: 0, hits: 0, hitsIn, fruitsAtMid: 0 };
  let aim = world.dragon.x;
  let aimY = HOME_Y;
  let miss = 0;
  let missWait = 0;
  let drag = 0;
  for (let i = 0; i < LONGEST / FRAME; i++) {
    if (i % steps === 0) {
      memory.push(look(world));
      if (memory.length > late + REMEMBER / THINK) memory.shift();
      missWait -= THINK;
      if (missWait <= 0) {
        missWait = MISS_EVERY;
        miss = (rnd() * 2 - 1) * MISS;
      }
      const seen = memory.slice(0, -late);
      aim = choose(world, aim, seen, THINK);
      const band = seen.at(-1)?.band ?? null;
      aimY = height(world.dragon.y, band) + (band === null ? 0 : miss);
      const wind = seen.at(-1)?.wind;
      drag = wind?.blowing ? wind.push * DRAG : 0;
    }
    const most = SPEED * FRAME;
    const toward = (value: number) => Math.max(-most, Math.min(most, value));
    const { dragon, phase } = world;
    const move = { dx: toward(aim + miss + drag - dragon.x), dy: toward(aimY - dragon.y) };
    for (const { type } of step(world, move, FRAME)) {
      if (type !== 'hurt') continue;
      result.hits++;
      if (phase in hitsIn) hitsIn[phase as keyof typeof hitsIn]++;
    }
    if (phase === 'front' && world.phase === 'mid') result.fruitsAtMid = world.carry.fruits;
    if (world.phase === 'won' || world.phase === 'lost') break;
    if (world.phase !== 'boss') result.roadSeconds += FRAME;
    else if (world.beaten === null) result.bossSeconds += FRAME;
  }
  return {
    ...result,
    won: world.phase === 'won',
    fruits: world.carry.fruits,
    friend: world.carry.friends.includes(stage.friend),
  };
}
