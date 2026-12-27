/** 世界を作り、1 コマずつ進める。描画も音も知らない */
import { addBolt, addFlame, boltTouches, moveBolts } from './bolts';
import { BOSSES, isBoss, moveBoss } from './bosses';
import { appearCovers, coverAt, coversDone, moveCovers, takeOpened } from './covers';
import { AREA, FOES, HEIGHT, SHOOT_LINE, START_Y, WIDTH, isShooter, limit, pathSpot } from './foes';
import { TEAM_SIZE, chase, fireFriends, swat } from './friends';
import { firesOf, fruitsAfterClear, levelOf, lookOf } from './growth';
import type {
  Carry,
  Cover,
  Drop,
  Foe,
  FoeId,
  GameEvent,
  Move,
  Path,
  Shot,
  Spawn,
  Stage,
  World,
} from './types';
import { appearWalls, breakWalls, iceAt, iceTouches, moveWalls, wallsDone } from './walls';
import { blow, startWind } from './wind';

export const DRAGON_RADIUS = 5;
export const HEARTS = 3;
export const SAFE_SECONDS = 2;
export const GROW_SECONDS = 0.8;

const FIRE_EVERY = 0.2;
const FIRE_SPEED = 260;
const FIRE_GAP = 10;
/** 火の玉が出る、口の高さ */
const MOUTH = 18;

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

const near = (a: Drop, b: Drop, reach: number) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2 <= reach ** 2;

/** team は連れて行く仲間。決めなければ、先に助けた 2 匹 */
export function createWorld(stage: Stage, carry: Carry, team = carry.friends): World {
  return {
    stage,
    phase: 'front',
    clock: 0,
    flown: 0,
    dragon: { x: 120, y: 340, hearts: HEARTS, safe: 0 },
    carry: { fruits: carry.fruits, friends: [...carry.friends] },
    team: team.slice(0, TEAM_SIZE),
    freeze: 0,
    fires: [],
    foeShots: [],
    foes: [],
    covers: [],
    walls: [],
    wind: null,
    bolts: [],
    fruits: [],
    egg: null,
    nextSpawn: 0,
    nextCover: 0,
    nextWall: 0,
    nextGust: 0,
    eggShownIn: null,
    beaten: null,
    bigFruit: null,
    nextId: 1,
    fireWait: 0,
    friendWaits: [0, 0],
  };
}

export function addFoe(
  world: World,
  kind: FoeId,
  x: number,
  path: Path | null,
  age = 0,
  fruit = false,
): Foe {
  const { hp, radius } = FOES[kind];
  const spot = path ? pathSpot(path, x, age, FOES[kind]) : { x, y: -radius };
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
    aimY: 0,
    crossed: 0,
    drift: 1,
    homeX: x,
    beat: 0,
    shots: 0,
    gentle: 0,
  };
  world.foes.push(foe);
  return foe;
}

/** angle の向き（右が 0、真下が 90°）へ撃つ。画面の弾が多ければ撃たない */
function launch(
  world: World,
  { x, y }: Drop,
  angle: number,
  speed: number,
  look?: Pick<Shot, 'feather'>,
): void {
  const most = world.phase === 'boss' ? FOE_SHOTS_OF_BOSS : FOE_SHOTS_ON_ROAD;
  if (world.foeShots.length >= most) return;
  world.foeShots.push({
    x,
    y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    radius: FOE_SHOT_RADIUS,
    power: 1,
    ...look,
  });
}

/** 主人公へ向けて撃つ。turn は、ねらいからずらす角度（ラジアン） */
function shoot(world: World, from: Drop, turn = 0): void {
  const { dragon } = world;
  launch(world, from, Math.atan2(dragon.y - from.y, dragon.x - from.x) + turn, FOE_SHOT_SPEED);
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
  fireFriends(world, dt);
}

function moveFoe(world: World, foe: Foe, dt: number, events: GameEvent[]): void {
  foe.age += dt;
  if (!foe.path) {
    moveBoss(foe, world.dragon, dt, {
      aim: (turn) => shoot(world, foe, turn),
      spray: (angle, speed) => launch(world, foe, Math.PI / 2 - angle, speed, { feather: true }),
      count: (kind) => world.foes.filter((other) => other.kind === kind && other.hp > 0).length,
      quiet: () => world.foeShots.length === 0,
      calm: () => world.wind === null,
      gust: (push, seconds) => startWind(world, { push, seconds }, events),
      call: (kind, x, path) => addFoe(world, kind, x, path),
      bolt: (x) => addBolt(world, x),
      flame: (x) => addFlame(world, x),
      drop: (side, speed) => launch(world, { x: foe.x + side, y: foe.y }, Math.PI / 2, speed),
      warn: () => events.push({ type: 'warn', x: foe.x, y: foe.y }),
    });
    return;
  }
  Object.assign(foe, pathSpot(foe.path, foe.homeX, foe.age, FOES[foe.kind]));
  if (foe.mode === 'part') {
    foe.beat += dt;
    const part = Math.min(1, foe.beat / PART.seconds);
    foe.x = foe.aimX + (foe.homeX - foe.aimX) * part;
    if (part >= 1) foe.mode = 'path';
  }
  if (isShooter(foe) && foe.shots === 0 && foe.y >= SHOOT_LINE) {
    foe.shots = 1;
    shoot(world, foe);
  }
}

function advance(world: World, dt: number, events: GameEvent[]): void {
  for (const shot of world.fires) chase(shot, world.foes, dt);
  for (const shot of [...world.fires, ...world.foeShots]) {
    shot.x += shot.vx * dt;
    shot.y += shot.vy * dt;
  }
  for (const foe of world.foes) moveFoe(world, foe, dt, events);
  moveCovers(world, dt);
  moveWalls(world, dt);
  for (const fruit of world.fruits) fruit.y += FRUIT_SPEED * dt;
  if (world.egg) world.egg.y += EGG_SPEED * dt;
  moveBolts(world, dt, events);
}

/** 体が画面に入り始めるまでは、火の玉を当てない。見ないうちに倒れるのを防ぐ */
const seen = (thing: Drop) => inside(thing, 8);

/** 火の玉が敵とたまごに当たる */
function burn(world: World, events: GameEvent[]): void {
  world.fires = world.fires.filter((shot) => {
    // 雲と氷は、後ろの敵より先に弾を受け止める
    const cover = coverAt(world, shot) ?? iceAt(world, shot);
    if (cover) {
      cover.hp -= shot.power;
      return false;
    }
    const { pierced } = shot;
    const touched = world.foes.filter(
      (f) =>
        f.hp > 0 && !pierced?.includes(f.id) && seen(f) && near(shot, f, shot.radius + f.radius),
    );
    for (const foe of pierced ? touched : touched.slice(0, 1)) {
      foe.hp -= shot.power;
      if (foe.hp <= 0) defeat(world, foe, events);
      pierced?.push(foe.id);
    }
    if (touched.length > 0 && !pierced) return false;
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

/** くっついた 2 羽が離れる幅と秒数。離れ始めの gentle 秒は、触れても当たらない */
const PART = { width: 28, seconds: 0.6, gentle: 0.3 };

/** 倒した敵が 2 つに分かれる */
function split(world: World, { kind, x, y }: Foe): void {
  const next = kind === 'longtail-pair' ? 'longtail' : isBoss(kind) && BOSSES[kind].splits;
  if (!next) return;
  for (const side of [-1, 1]) {
    const homeX = limit(x + side * PART.width, AREA.left, AREA.right);
    const road = !isBoss(next);
    const age = road ? (y - START_Y) / FOES[next].speed : 0;
    const foe = addFoe(world, next, road ? homeX : WIDTH / 2 + side, road ? 'down' : null, age);
    Object.assign(foe, { x, y, mode: 'part', aimX: x, gentle: PART.gentle });
  }
}

function defeat(world: World, foe: Foe, events: GameEvent[]): void {
  events.push({ type: 'pop', x: foe.x, y: foe.y });
  if (foe.kind === world.stage.boss) {
    world.beaten = 0;
    world.bolts = [];
    world.wind = null;
    world.foeShots = [];
    // 呼んだ敵も、一緒に消える
    for (const other of world.foes) {
      if (other !== foe && other.hp > 0) events.push({ type: 'pop', x: other.x, y: other.y });
      other.hp = 0;
    }
    const { fruits } = world.carry;
    if (fruitsAfterClear(fruits, world.stage.number) > fruits) {
      world.bigFruit = { x: foe.x, y: foe.y };
    }
  }
  split(world, foe);
  if (foe.fruit) {
    world.fruits.push({ x: limit(foe.x, AREA.left, AREA.right), y: Math.max(0, foe.y) });
  }
}

/** 雲に重なっていた主人公が、出てきた敵から離れる間 */
const GENTLE_SECONDS = 0.5;

/** 消えた雲から、中の物を出す */
function open(world: World, { x, y, hides }: Cover, events: GameEvent[]): void {
  events.push({ type: 'poof', x, y });
  if (hides === 'fruit') world.fruits.push({ x, y });
  else if (hides) {
    const foe = addFoe(world, hides, x, 'down', (y - START_Y) / FOES[hides].speed);
    foe.gentle = GENTLE_SECONDS;
  }
}

function hatch(world: World, egg: Drop, events: GameEvent[]): void {
  world.egg = null;
  world.carry.friends.push(world.stage.friend);
  // もう 2 匹いれば、左と入れ替わる
  const slot = world.team.length === 1 ? 1 : 0;
  world.team[slot] = world.stage.friend;
  world.friendWaits[slot] = 0;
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
  const struck = boltTouches(world, dragon.x, DRAGON_RADIUS);
  const frozen = iceTouches(world, dragon);
  if (!shot && !struck && !frozen && !world.foes.some((foe) => foe.gentle <= 0 && touches(foe)))
    return;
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
  world.fires = world.fires.filter((shot) => inside(shot, 10) && (shot.life ?? 1) > 0);
  world.foeShots = world.foeShots.filter((shot) => inside(shot, 10));
  world.foes = world.foes.filter((foe) => !foe.path || inside(foe, 25));
  world.fruits = world.fruits.filter((fruit) => inside(fruit, 10));
  if (world.egg && !inside(world.egg, 20)) world.egg = null;
}

/** 時間が来て、敵がいなくなったら、次の場面へ進める */
function follow(world: World, events: GameEvent[]): void {
  const { stage, phase } = world;
  if (phase !== 'front' && phase !== 'mid' && phase !== 'back') return;
  if (world.foes.length > 0 || !coversDone(world) || !wallsDone(world)) return;
  if (phase !== 'mid') {
    const seconds = phase === 'front' ? stage.frontSeconds : stage.backSeconds;
    if (world.clock < seconds || world.nextSpawn < stage[phase].length) return;
  }
  world.clock = 0;
  world.nextSpawn = 0;
  world.nextCover = 0;
  world.nextWall = 0;
  world.nextGust = 0;
  world.wind = null;
  if (phase === 'mid') {
    world.phase = 'back';
    world.foeShots = [];
  } else if (phase === 'front') {
    world.phase = 'mid';
    for (const x of BOSSES[stage.mid].starts ?? [WIDTH / 2]) addFoe(world, stage.mid, x, null);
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
  world.flown += dt;
  dragon.safe = Math.max(0, dragon.safe - dt);
  dragon.x = limit(dragon.x + move.dx, AREA.left, AREA.right);
  dragon.y = limit(dragon.y + move.dy, AREA.top, AREA.bottom);
  blow(world, dt, events);
  appear(world, events);
  appearCovers(world);
  appearWalls(world);
  if (world.beaten === null) fire(world, dt);
  for (const foe of world.foes) foe.gentle = Math.max(0, foe.gentle - dt);
  advance(world, dt, events);
  burn(world, events);
  for (const cover of takeOpened(world)) open(world, cover, events);
  breakWalls(world, events);
  pick(world, events);
  swat(world, events);
  getHurt(world, events);
  tidy(world);
  if (world.beaten === null) follow(world, events);
  else celebrate(world, world.beaten + dt, events);
  return events;
}
