/** 世界を絵にする。世界を読むだけで、書き換えない */
import type { Application } from 'pixi.js';
import { HEIGHT, WIDTH } from '../rules/foes';
import { SLOTS, friendSpot } from '../rules/friends';
import { type Look, levelOf, lookOf } from '../rules/growth';
import type { Carry, Foe, FoeId, GameEvent, World } from '../rules/types';
import { GROW_SECONDS } from '../rules/world';
import type { Art, ArtName } from './assets';
import { drawHud } from './hud';
import { createPainter } from './painter';

/** 絵の部品を並べるだけで、画面に出すのは app.render() を呼ぶ側 */
export interface StageView {
  /** seconds は、前に描いてから進んだ時間。止まっている間は 0 */
  draw(world: World, seconds: number): void;
  drawTitle(carry: Carry, seconds: number): void;
  react(events: GameEvent[]): void;
  clear(): void;
}

const FAR_SPEED = 30;
const NEAR_SPEED = 55;
const FLAPS = 8;
/** 当たった後の点滅。1 秒に 5 回 */
const BLINKS = 5;
/** 終わりの場面で、主人公が出る所 */
const ENDING = { x: 120, y: 178, seconds: 0.5 };
const LANE = { color: 0xe2453c, half: 34 };

/** 少しの間だけ見える物。part は 0〜1 で、どこまで進んだか */
interface Spark {
  name: ArtName;
  life: number;
  age: number;
  at(part: number): { x: number; y: number; scale?: number; turn?: number; alpha?: number };
}

export function createStageView(app: Application, art: Art): StageView {
  const paint = createPainter();
  app.stage.addChild(paint.layer);
  let time = 0;
  let ground = 0;
  /** 終わりの場面になってからの秒数 */
  let ended = 0;
  let sparks: Spark[] = [];
  /** 前に描いた敵。倒したときに、どの敵だったかを知るため */
  let lastFoes: { kind: FoeId; x: number; y: number }[] = [];
  const health = new Map<number, { hp: number; flash: number }>();

  const frame = (name: ArtName, speed: number) => {
    const list = art[name];
    return list[Math.floor(time * speed) % list.length];
  };

  function background(seconds: number): void {
    ground += seconds;
    const far = (ground * FAR_SPEED) % HEIGHT;
    const near = (ground * NEAR_SPEED) % HEIGHT;
    for (const [name, y] of [
      ['forest-far', far],
      ['forest-near', near],
    ] as const) {
      const image = art[name][0];
      paint.put(image, WIDTH / 2, y + HEIGHT / 2);
      paint.put(image, WIDTH / 2, y - HEIGHT / 2);
    }
  }

  /** x・y から、まわりへ広がる星 */
  function burst(x: number, y: number, count: number, reach: number, life = 0.5): void {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count - Math.PI / 2;
      sparks.push({
        name: 'star',
        life,
        age: 0,
        at: (part) => ({
          x: x + Math.cos(angle) * reach * Math.sqrt(part),
          y: y + Math.sin(angle) * reach * Math.sqrt(part),
          scale: 1 - part * 0.6,
          alpha: part < 0.7 ? 1 : 0,
        }),
      });
    }
  }

  /** 倒した敵が、回りながら縮み、星 3 つになる */
  function spinAway(x: number, y: number): void {
    const near = (foe: { x: number; y: number }) => Math.hypot(foe.x - x, foe.y - y);
    const [foe] = [...lastFoes].sort((a, b) => near(a) - near(b));
    if (!foe) return;
    const big = foe.kind === 'beetle' || foe.kind === 'big-bee';
    sparks.push({
      name: foe.kind as ArtName, // 新しい敵の絵は、まだ無い
      life: big ? 0.9 : 0.35,
      age: 0,
      at: (part) => ({ x, y, scale: 1 - part, turn: part * Math.PI * (big ? 4 : 2) }),
    });
    burst(x, y, 3, big ? 60 : 22, big ? 1 : 0.5);
    if (big) burst(x, y, 10, 90, 1.2);
  }

  function drawSparks(seconds: number): void {
    for (const spark of sparks) {
      const { x, y, ...look } = spark.at(Math.min(1, spark.age / spark.life));
      paint.put(art[spark.name][0], x, y, look);
      spark.age += seconds;
    }
    sparks = sparks.filter(({ age, life }) => age < life);
  }

  function drawFoe(foe: Foe, seconds: number): void {
    const known = health.get(foe.id) ?? { hp: foe.hp, flash: 0 };
    known.flash = foe.hp < known.hp ? 0.08 : Math.max(0, known.flash - seconds);
    known.hp = foe.hp;
    health.set(foe.id, known);
    const look = { tint: known.flash > 0 ? 0xffb0a0 : 0xffffff };
    if (foe.kind === 'beetle') {
      const shaking = foe.pose !== 'normal';
      const step = Math.floor(time * (shaking ? 16 : 5)) % 2;
      paint.put(art.beetle[shaking ? 2 + step : step], foe.x, foe.y, look);
      return;
    }
    // 大きなはちは、撃つ前に左右へ震えて、白く光る
    const warn = foe.pose === 'warn';
    const shake = warn ? (Math.floor(time * 20) % 2) * 3 - 1.5 : 0;
    const bright = warn && Math.floor(time * 10) % 2 === 0;
    const texture = frame(foe.kind as ArtName, warn ? 24 : 14);
    paint.put(texture, foe.x + shake, foe.y, bright ? { ...look, scale: 1.08 } : look);
  }

  /** 突進が来る列を、薄い赤で光らせる */
  function drawLane({ kind, pose, aimX }: Foe): void {
    if (kind !== 'beetle' || pose === 'normal') return;
    const pulse = pose === 'warn' ? 0.22 + 0.12 * Math.sin(time * 18) : 0.2;
    paint.box(aimX - LANE.half, 0, LANE.half * 2, HEIGHT, LANE.color, pulse);
  }

  /** やられたときと、クリアしたとき。ボタンに隠れないよう、まん中へ大きく出る */
  function drawEnding({ dragon, carry, phase }: World, look: Look): void {
    const part = Math.min(1, ended / ENDING.seconds);
    const x = dragon.x + (ENDING.x - dragon.x) * part;
    const y = dragon.y + (ENDING.y - dragon.y) * part;
    const scale = 1 + part;
    if (carry.friends.includes('bird')) {
      const spot = { x: x - 26 - 30 * part, y: y + 10 + 20 * part };
      paint.put(frame('bird-front', FLAPS), spot.x, spot.y, { scale });
    }
    if (phase === 'won') {
      const bounce = Math.abs(Math.sin(time * 5)) * 12;
      paint.put(frame(`dragon-front-${look}`, FLAPS), x, y - bounce, { scale });
      return;
    }
    paint.put(art[`dragon-dizzy-${look}`][0], x, y, { scale });
    for (const turn of [0, 2.1, 4.2]) {
      const [dx, dy] = [Math.cos(time * 5 + turn) * 16, Math.sin(time * 5 + turn) * 5];
      paint.put(art.star[0], x + dx * scale, y + (dy - 14 - look * 5) * scale);
    }
  }

  function drawDragon(world: World): void {
    const { dragon, carry, phase } = world;
    const look = lookOf(levelOf(carry.fruits));
    const { x, y } = dragon;
    if (phase === 'lost' || phase === 'won') {
      drawEnding(world, look);
      return;
    }
    if (world.freeze > 0) {
      const part = 1 - world.freeze / GROW_SECONDS;
      paint.put(frame(`dragon-front-${look}`, FLAPS * 2), x, y, {
        scale: 1 + 0.35 * Math.sin(Math.min(1, part * 2) * Math.PI),
      });
      for (let i = 0; i < 8; i++) {
        const angle = (i * Math.PI) / 4 + part * 3;
        const reach = 22 + look * 7 + part * 14;
        paint.put(art.star[0], x + Math.cos(angle) * reach, y + Math.sin(angle) * reach);
      }
      return;
    }
    const hidden = dragon.safe > 0 && Math.floor(dragon.safe * BLINKS * 2) % 2 === 1;
    paint.put(frame(`dragon-back-${look}`, FLAPS), x, y, { alpha: hidden ? 0.25 : 1 });
  }

  function drawThings(world: World): void {
    if (world.egg) {
      paint.put(frame('egg', 4), world.egg.x, world.egg.y);
    }
    for (const { x, y } of world.fruits) {
      paint.put(art.fruit[0], x, y, { scale: 1 + 0.08 * Math.sin(time * 8) });
    }
    if (world.bigFruit) paint.put(art['big-fruit'][0], world.bigFruit.x, world.bigFruit.y);
  }

  return {
    draw(world, seconds) {
      time += seconds;
      paint.begin();
      const over = world.phase === 'won' || world.phase === 'lost';
      ended = over ? ended + seconds : 0;
      const still = world.freeze > 0 || world.phase === 'lost';
      background(still ? 0 : seconds);
      for (const foe of world.foes) drawLane(foe);
      drawThings(world);
      const fire = `fire-${lookOf(levelOf(world.carry.fruits))}` as const;
      for (const shot of world.fires) {
        paint.put(art[shot.from ? 'feather' : fire][0], shot.x, shot.y);
      }
      for (const foe of world.foes) drawFoe(foe, seconds);
      for (const slot of over ? [] : SLOTS) {
        // ひつじとリスの絵は、まだ無い
        if (world.team[slot] !== 'bird') continue;
        const { x, y } = friendSpot(world, slot);
        // 主人公と同じく、飛ぶ間はうしろ姿、育つ瞬間は正面
        const view = world.freeze > 0 ? 'bird-front' : 'bird-back';
        paint.put(frame(view, FLAPS), x, y + Math.sin(time * 4) * 1.5);
      }
      drawDragon(world);
      for (const { x, y } of world.foeShots) paint.put(art['foe-shot'][0], x, y);
      drawSparks(seconds);
      drawHud(paint, art, world);
      paint.end();
      lastFoes = world.foes.map(({ kind, x, y }) => ({ kind, x, y }));
    },
    drawTitle(carry, seconds) {
      time += seconds;
      paint.begin();
      background(seconds);
      const look = lookOf(levelOf(carry.fruits));
      const y = 222 + Math.sin(time * 2.5) * 5;
      paint.put(frame(`dragon-front-${look}`, FLAPS), WIDTH / 2, y, { scale: look === 3 ? 2 : 3 });
      if (carry.friends.includes('bird')) {
        paint.put(frame('bird-front', FLAPS), 48, y + 34, { scale: 2 });
      }
      paint.end();
    },
    react(events) {
      for (const { type, x, y } of events) {
        if (type === 'pop') spinAway(x, y);
        else if (type === 'fruit') burst(x, y, 4, 16, 0.35);
        else if (type === 'friend') burst(x, y, 10, 44, 0.8);
        else if (type === 'stronger') burst(x, y, 8, 40, 0.6);
        else if (type === 'hurt') burst(x, y, 5, 26, 0.3);
      }
    },
    clear() {
      sparks = [];
      lastFoes = [];
      health.clear();
    },
  };
}
