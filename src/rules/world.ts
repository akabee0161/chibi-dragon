/** 世界を作り、1 コマずつ進める。描画も音も知らない */
import { moveBoss } from './bosses';
import { FOES, HEIGHT, SHOOT_LINE, WIDTH, isShooter, pathSpot } from './foes';
import { firesOf, fruitsAfterClear, levelOf, lookOf } from './growth';
import type { Carry, Drop, Foe, FoeId, GameEvent, Move, Path, Spawn, Stage, World } from './types';

export const DRAGON_RADIUS = 5;
export const HEARTS = 3;
export const SAFE_SECONDS = 2;
export const GROW_SECONDS = 0.8;
const AREA = { left: 12, right: 228, top: 40, bottom: 410 };

const FIRE_EVERY = 0.2;
const FIRE_SPEED = 260;
const FIRE_GAP = 10;
/** 火の玉が出る、口の高さ */
const MOUTH = 18;
const FEATHER_EVERY = 0.35;
const FEATHER_SPEED = 340;
const FRIEND_SPOT = { x: -26, y: 10 };

const FRUIT_SPEED = 50;
const FRUIT_REACH = 18;
const EGG_HP = 6;
const EGG_SPEED = 35;
const EGG_RADIUS = 13;
/** 1 回目と 2 回目で、たまごの列を変える */
const EGG_X = { front: 170, back: 70 };

const FOE_SHOT_RADIUS = 5;
const FOE_SHOT_SPEED = 80;
const FOE_SHOTS_ON_ROAD = 6;
const FOE_SHOTS_OF_BOSS = 12;

/** 最後のボスを倒してから、大きな木の実を取るまでと、クリアになるまで */
export const BIG_FRUIT_SECONDS = 1.5;
export const WIN_SECONDS = 3;

const limit = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value));
const near = (a: Drop, b: Drop, reach: number) => Math.hypot(a.x - b.x, a.y - b.y) <= reach;

export function createWorld(stage: Stage, carry: Carry): World {
  return {
    stage,
    phase: 'front',
    clock: 0,
    dragon: { x: 120, y: 340, hearts: HEARTS, safe: 0 },
    carry: { fruits: carry.fruits, friends: [...carry.friends] },
    freeze: 0,
    fires: [],
    foeShots: [],
    foes: [],
    fruits: [],
    egg: null,
    nextSpawn: 0,
    eggShownIn: null,
    beaten: null,
    bigFruit: null,
    nextId: 1,
    fireWait: 0,
    featherWait: 0,
  };
}

/** 仲間がいる所。主人公の左について飛ぶ */
export const friendSpot = ({ dragon }: World): Drop => ({
  x: dragon.x + FRIEND_SPOT.x,
  y: dragon.y + FRIEND_SPOT.y,
});

export function addFoe(
  world: World,
  kind: FoeId,
  x: number,
  path: Path | null,
  age = 0,
  fruit = false,
): Foe {
  const { hp, radius } = FOES[kind];
  const spot = path ? pathSpot(path, x, age) : { x, y: -radius };
  const foe: Foe = {
    ...spot,
    id: world.nextId++,
    kind,
    hp,
    maxHp: hp,
    radius,
    age,
    path,
    fruit,
    pose: 'normal',
    mode: path ? 'path' : 'enter',
    aimX: x,
    drift: 1,
    homeX: x,
    beat: 0,
    shots: 0,
  };
  world.foes.push(foe);
  return foe;
}

/** 主人公へ向けて撃つ。turn は、ねらいからずらす角度（ラジアン） */
function shoot(world: World, from: Drop, turn = 0): void {
  const { dragon, phase } = world;
  const most = phase === 'boss' ? FOE_SHOTS_OF_BOSS : FOE_SHOTS_ON_ROAD;
  if (world.foeShots.length >= most) return;
  const angle = Math.atan2(dragon.y - from.y, dragon.x - from.x) + turn;
  world.foeShots.push({
    x: from.x,
    y: from.y,
    vx: Math.cos(angle) * FOE_SHOT_SPEED,
    vy: Math.sin(angle) * FOE_SHOT_SPEED,
    radius: FOE_SHOT_RADIUS,
    power: 1,
  });
}

/** 表のとおりに、敵とたまごを出す */
function appear(world: World, events: GameEvent[]): void {
  const { stage, phase } = world;
  if (phase !== 'front' && phase !== 'back') return;
  const list: Spawn[] = stage[phase];
  for (let next = list[world.nextSpawn]; next && next.at <= world.clock; ) {
    addFoe(world, next.foe, next.x, next.path, 0, next.fruit);
    next = list[++world.nextSpawn];
  }
  const eggAt = phase === 'front' ? stage.eggAt : stage.eggAgainAt;
  if (world.clock < eggAt || world.eggShownIn === phase || world.egg) return;
  if (world.carry.friends.includes(stage.friend)) return;
  world.eggShownIn = phase;
  world.egg = { x: EGG_X[phase], y: -14, hp: EGG_HP };
  events.push({ type: 'egg', x: world.egg.x, y: world.egg.y });
}

function fire(world: World, dt: number): void {
  const { dragon, carry } = world;
  world.fireWait -= dt;
  if (world.fireWait <= 0) {
    world.fireWait += FIRE_EVERY;
    const { count, power, radius } = firesOf(levelOf(carry.fruits));
    for (let i = 0; i < count; i++) {
      const x = dragon.x + (i - (count - 1) / 2) * FIRE_GAP;
      world.fires.push({ x, y: dragon.y - MOUTH, vx: 0, vy: -FIRE_SPEED, radius, power });
    }
  }
  if (carry.friends.length === 0) return;
  world.featherWait -= dt;
  if (world.featherWait <= 0) {
    world.featherWait += FEATHER_EVERY;
    const { x, y } = friendSpot(world);
    world.fires.push({
      x,
      y: y - 10,
      vx: 0,
      vy: -FEATHER_SPEED,
      radius: 3,
      power: 1,
      feather: true,
    });
  }
}

function moveFoe(world: World, foe: Foe, dt: number, events: GameEvent[]): void {
  foe.age += dt;
  if (!foe.path) {
    moveBoss(foe, world.dragon.x, dt, {
      aim: (turn) => shoot(world, foe, turn),
      warn: () => events.push({ type: 'warn', x: foe.x, y: foe.y }),
    });
    return;
  }
  Object.assign(foe, pathSpot(foe.path, foe.homeX, foe.age));
  if (isShooter(foe) && foe.shots === 0 && foe.y >= SHOOT_LINE) {
    foe.shots = 1;
    shoot(world, foe);
  }
}

function advance(world: World, dt: number, events: GameEvent[]): void {
  for (const shot of [...world.fires, ...world.foeShots]) {
    shot.x += shot.vx * dt;
    shot.y += shot.vy * dt;
  }
  for (const foe of world.foes) moveFoe(world, foe, dt, events);
  for (const fruit of world.fruits) fruit.y += FRUIT_SPEED * dt;
  if (world.egg) world.egg.y += EGG_SPEED * dt;
}

/** 体が画面に入り始めるまでは、火の玉を当てない。見ないうちに倒れるのを防ぐ */
const seen = (thing: Drop) => inside(thing, 8);

/** 火の玉が敵とたまごに当たる */
function burn(world: World, events: GameEvent[]): void {
  world.fires = world.fires.filter((shot) => {
    const foe = world.foes.find(
      (f) => f.hp > 0 && seen(f) && near(shot, f, shot.radius + f.radius),
    );
    if (foe) {
      foe.hp -= shot.power;
      if (foe.hp <= 0) defeat(world, foe, events);
      return false;
    }
    const { egg } = world;
    if (egg && seen(egg) && near(shot, egg, shot.radius + EGG_RADIUS)) {
      egg.hp -= shot.power;
      if (egg.hp <= 0) hatch(world, egg, events);
      return false;
    }
    return true;
  });
  world.foes = world.foes.filter((foe) => foe.hp > 0);
}

function defeat(world: World, foe: Foe, events: GameEvent[]): void {
  events.push({ type: 'pop', x: foe.x, y: foe.y });
  if (foe.kind === world.stage.boss) {
    world.beaten = 0;
    world.foeShots = [];
    const { fruits } = world.carry;
    if (fruitsAfterClear(fruits, world.stage.number) > fruits) {
      world.bigFruit = { x: foe.x, y: foe.y };
    }
  }
  if (foe.fruit) {
    world.fruits.push({ x: limit(foe.x, AREA.left, AREA.right), y: Math.max(0, foe.y) });
  }
}

function hatch(world: World, egg: Drop, events: GameEvent[]): void {
  world.egg = null;
  world.carry.friends.push(world.stage.friend);
  world.featherWait = 0;
  events.push({ type: 'friend', x: egg.x, y: egg.y });
}

/** 木の実を増やす。一度に何段階上がっても、育つ知らせは 1 回 */
function eat(world: World, fruits: number, events: GameEvent[]): void {
  const { dragon, carry } = world;
  const before = levelOf(carry.fruits);
  carry.fruits = fruits;
  const after = levelOf(fruits);
  if (after === before) return;
  const grown = lookOf(after) !== lookOf(before);
  events.push({ type: grown ? 'grow' : 'stronger', x: dragon.x, y: dragon.y });
  if (grown) world.freeze = GROW_SECONDS;
}

function pick(world: World, events: GameEvent[]): void {
  const left = world.fruits.filter((fruit) => !near(fruit, world.dragon, FRUIT_REACH));
  const taken = world.fruits.filter((fruit) => !left.includes(fruit));
  if (taken.length === 0) return;
  world.fruits = left;
  for (const { x, y } of taken) events.push({ type: 'fruit', x, y });
  eat(world, world.carry.fruits + taken.length, events);
}

function getHurt(world: World, events: GameEvent[]): void {
  const { dragon } = world;
  if (dragon.safe > 0 || world.beaten !== null) return;
  const touches = (thing: Drop & { radius: number }) =>
    near(thing, dragon, thing.radius + DRAGON_RADIUS);
  const shot = world.foeShots.find(touches);
  if (!shot && !world.foes.some(touches)) return;
  world.foeShots = world.foeShots.filter((other) => other !== shot);
  dragon.hearts -= 1;
  dragon.safe = SAFE_SECONDS;
  events.push({ type: 'hurt', x: dragon.x, y: dragon.y });
  if (dragon.hearts > 0) return;
  world.phase = 'lost';
  events.push({ type: 'lost', x: dragon.x, y: dragon.y });
}

const inside = ({ x, y }: Drop, margin: number) =>
  x > -margin && x < WIDTH + margin && y > -margin && y < HEIGHT + margin;

function tidy(world: World): void {
  world.fires = world.fires.filter((shot) => inside(shot, 10));
  world.foeShots = world.foeShots.filter((shot) => inside(shot, 10));
  world.foes = world.foes.filter((foe) => !foe.path || inside(foe, 25));
  world.fruits = world.fruits.filter((fruit) => inside(fruit, 10));
  if (world.egg && !inside(world.egg, 20)) world.egg = null;
}

/** 時間が来て、敵がいなくなったら、次の場面へ進める */
function follow(world: World, events: GameEvent[]): void {
  const { stage, phase } = world;
  if (phase !== 'front' && phase !== 'mid' && phase !== 'back') return;
  if (world.foes.length > 0) return;
  if (phase !== 'mid') {
    const seconds = phase === 'front' ? stage.frontSeconds : stage.backSeconds;
    if (world.clock < seconds || world.nextSpawn < stage[phase].length) return;
  }
  world.clock = 0;
  world.nextSpawn = 0;
  if (phase === 'mid') {
    world.phase = 'back';
    world.foeShots = [];
  } else if (phase === 'front') {
    world.phase = 'mid';
    addFoe(world, stage.mid, WIDTH / 2, null);
  } else {
    world.phase = 'boss';
    const { x, y } = addFoe(world, stage.boss, WIDTH / 2, null);
    events.push({ type: 'boss', x, y });
  }
}

/** ボスを倒した後。大きな木の実が主人公へ飛んできて、少ししてからクリアになる */
function celebrate(world: World, beaten: number, events: GameEvent[]): void {
  const { dragon, bigFruit, carry, stage } = world;
  const left = BIG_FRUIT_SECONDS - (world.beaten ?? 0);
  const dt = beaten - (world.beaten ?? 0);
  world.beaten = beaten;
  if (bigFruit && beaten >= BIG_FRUIT_SECONDS) {
    world.bigFruit = null;
    events.push({ type: 'bigFruit', x: dragon.x, y: dragon.y });
    eat(world, fruitsAfterClear(carry.fruits, stage.number), events);
  } else if (bigFruit) {
    bigFruit.x += ((dragon.x - bigFruit.x) * dt) / left;
    bigFruit.y += ((dragon.y - bigFruit.y) * dt) / left;
  }
  if (beaten < WIN_SECONDS) return;
  world.phase = 'won';
  events.push({ type: 'won', x: dragon.x, y: dragon.y });
}

/** 世界を dt 秒進める。world を書き換え、起きた出来事を返す */
export function step(world: World, move: Move, dt: number): GameEvent[] {
  const events: GameEvent[] = [];
  if (world.phase === 'lost' || world.phase === 'won') return events;
  if (world.freeze > 0) {
    world.freeze = Math.max(0, world.freeze - dt);
    return events;
  }
  const { dragon } = world;
  world.clock += dt;
  dragon.safe = Math.max(0, dragon.safe - dt);
  dragon.x = limit(dragon.x + move.dx, AREA.left, AREA.right);
  dragon.y = limit(dragon.y + move.dy, AREA.top, AREA.bottom);
  appear(world, events);
  if (world.beaten === null) fire(world, dt);
  advance(world, dt, events);
  burn(world, events);
  pick(world, events);
  getHurt(world, events);
  tidy(world);
  if (world.beaten === null) follow(world, events);
  else celebrate(world, world.beaten + dt, events);
  return events;
}
