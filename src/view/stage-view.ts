/** 世界を絵にする。世界を読むだけで、書き換えない */
import type { Flow } from '../flow';
import { BOSSES, isBoss } from '../rules/bosses';
import { SWAN_BAND, swanFacing } from '../rules/bosses/swan';
import { FOES, HEIGHT, WIDTH } from '../rules/foes';
import { SLOTS, friendSpot } from '../rules/friends';
import { type Look, levelOf, lookOf } from '../rules/growth';
import type { Foe, FoeId, FriendId, GameEvent, Stage, World } from '../rules/types';
import { DRAGON_RADIUS, GROW_SECONDS } from '../rules/world';
import { STAGES } from '../stages';
import type { Art, ArtName } from './assets';
import { drawBolts, drawCover, drawFlames, drawIce, drawShadow, drawWind } from './hazards';
import { drawHud } from './hud';
import type { Painter } from './painter';
import { drawSky } from './sky';

/** 絵の部品を並べるだけで、画面に出すのは app.render() を呼ぶ側 */
export interface StageView {
  /** seconds は、前に描いてから進んだ時間。止まっている間は 0 */
  draw(world: World, seconds: number): void;
  /** 遊んでいない間。題では主人公と仲間、選ぶ画面では空だけ */
  drawMenu(flow: Flow, seconds: number): void;
  react(events: GameEvent[]): void;
  clear(): void;
}

const FLAPS = 8;
/** 当たった後の点滅。1 秒に 5 回 */
const BLINKS = 5;
/** 終わりの場面で、主人公が出る所 */
const ENDING = { x: 120, y: 178, seconds: 0.5 };
/** 夜の大ドラゴンが飛ばす星。飾りの黄色い星と見分ける */
const STAR_SHOT = 0xff9a8a;
/** 突進の帯。帯の外なら当たらないように、カブトムシと主人公の半径を足した幅にする */
const LANE = { color: 0xe2453c, half: FOES.beetle.radius + DRAGON_RADIUS };
const SHOTS: Record<FriendId, ArtName> = {
  bird: 'feather',
  ladybug: 'petal',
  firefly: 'glow',
  dragonfly: 'needle',
  hummingbird: 'nectar',
};
const SCENES = STAGES.map(({ scene }) => scene);
/** 合図の姿がある敵と、そのコマを替える速さ。色が大きく変わる物は、点滅が 1 秒に 3 回を超えない速さにする */
const WARN_SPEED: Partial<Record<FoeId, number>> = {
  beetle: 16,
  'twin-butterfly': 5,
  swan: 10,
  'big-bat': 10,
  'eagle-owl': 5,
  'big-longtail': 10,
  'mid-longtail': 10,
  'ice-eagle': 5,
  'dark-dragon': 5,
  'night-dragon': 5,
};

/** 少しの間だけ見える物。part は 0〜1 で、どこまで進んだか */
interface Spark {
  name: ArtName;
  life: number;
  age: number;
  at(part: number): { x: number; y: number; scale?: number; turn?: number; alpha?: number };
}

export function createStageView(paint: Painter, art: Art): StageView {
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

  function background(scene: Stage['scene'], seconds: number): void {
    ground += seconds;
    drawSky(paint, art, scene, ground);
  }

  /** x・y から、まわりへ広がる小さな絵 */
  function burst(
    x: number,
    y: number,
    count: number,
    reach: number,
    life = 0.5,
    name: ArtName = 'star',
  ): void {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count - Math.PI / 2;
      sparks.push({
        name,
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
    // 2 羽に分かれる敵は、消えたように見せない
    if (foe.kind === 'longtail-pair' || (isBoss(foe.kind) && BOSSES[foe.kind].splits)) {
      burst(x, y, 6, 30);
      return;
    }
    const big = isBoss(foe.kind);
    if (foe.kind === 'night-dragon') {
      // 大ドラゴンは消えずに、笑って上へ飛んでいく
      const up = (part: number) => ({ x, y: y - (y + 80) * part * part });
      sparks.push({ name: 'night-dragon-happy', life: 2.4, age: 0, at: up });
      burst(x, y, 10, 90, 1.2);
      return;
    }
    sparks.push({
      name: foe.kind,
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

  /** 火の玉が当たった直後だけ、赤くする */
  function tintOf({ id, hp }: { id: number; hp: number }, seconds: number): number {
    const known = health.get(id) ?? { hp, flash: 0 };
    known.flash = hp < known.hp ? 0.08 : Math.max(0, known.flash - seconds);
    known.hp = hp;
    health.set(id, known);
    return known.flash > 0 ? 0xffb0a0 : 0xffffff;
  }

  function drawFoe(foe: Foe, seconds: number): void {
    const look = { tint: tintOf(foe, seconds) };
    if (foe.kind === 'swallow') {
      // 絵は左下向き。来た方へ、光の尾を引く
      const way = foe.path === 'slant-right' ? 1 : -1;
      for (const i of [3, 2, 1]) {
        const trail = { scale: 1 - i * 0.2, alpha: 0.8 - i * 0.18 };
        paint.put(art.star[0], foe.x - way * i * 7, foe.y - i * 10, trail);
      }
      paint.put(frame('swallow', 10), foe.x, foe.y, { ...look, flip: way > 0 });
      return;
    }
    const facing = foe.kind === 'swan' ? swanFacing(foe) : 0;
    if (facing !== 0) {
      // 絵は左向き
      paint.put(frame('swan-fly', 8), foe.x, foe.y, { ...look, flip: facing > 0 });
      return;
    }
    const warned = WARN_SPEED[foe.kind];
    if (warned) {
      // 絵の後ろの 2 コマが、合図の姿
      const warn = foe.pose !== 'normal';
      const step = Math.floor(time * (warn ? warned : 5)) % 2;
      paint.put(art[foe.kind][warn ? 2 + step : step], foe.x, foe.y, look);
      return;
    }
    // 大きなはちは、撃つ前に左右へ震えて、白く光る
    const warn = foe.pose === 'warn';
    const shake = warn ? (Math.floor(time * 20) % 2) * 3 - 1.5 : 0;
    const bright = warn && Math.floor(time * 10) % 2 === 0;
    const texture = frame(foe.kind, warn ? 24 : foe.kind === 'butterfly' ? 6 : 14);
    paint.put(texture, foe.x + shake, foe.y, bright ? { ...look, scale: 1.08 } : look);
  }

  /** 突進が来る列と、横切る帯を、薄い赤で光らせる */
  function drawLane({ kind, mode, pose, aimX, aimY }: Foe): void {
    const across = kind === 'swan' && (mode === 'aside' || mode === 'charge');
    if (!across && (kind !== 'beetle' || pose === 'normal')) return;
    const pulse = pose === 'warn' ? 0.22 + 0.12 * Math.sin(time * 18) : 0.2;
    if (!across) {
      paint.box(aimX - LANE.half, 0, LANE.half * 2, HEIGHT, LANE.color, pulse);
      return;
    }
    paint.box(0, aimY - SWAN_BAND, WIDTH, SWAN_BAND * 2, LANE.color, pulse + 0.1);
    // 青い空では薄い赤が見えにくいので、上下の縁に線を引く
    for (const y of [aimY - SWAN_BAND, aimY + SWAN_BAND - 2]) {
      paint.box(0, y, WIDTH, 2, LANE.color, 0.8);
    }
  }

  /** やられたときと、クリアしたとき。ボタンに隠れないよう、まん中へ大きく出る */
  function drawEnding({ dragon, team, phase }: World, look: Look): void {
    const part = Math.min(1, ended / ENDING.seconds);
    const x = dragon.x + (ENDING.x - dragon.x) * part;
    const y = dragon.y + (ENDING.y - dragon.y) * part;
    const scale = 1 + part;
    for (const slot of SLOTS) {
      const id = team[slot];
      const side = slot === 0 ? -1 : 1;
      const [dx, dy] = [side * (26 + 30 * part), 10 + 20 * part];
      if (id) paint.put(frame(`${id}-front`, FLAPS), x + dx, y + dy, { scale });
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
      background(world.stage.scene, still ? 0 : seconds);
      for (const foe of world.foes) {
        drawLane(foe);
        drawShadow(paint, foe);
      }
      drawFlames(paint, art, world, time);
      drawThings(world);
      const fire = `fire-${lookOf(levelOf(world.carry.fruits))}` as const;
      for (const shot of world.fires) {
        paint.put(shot.from ? frame(SHOTS[shot.from], 6) : art[fire][0], shot.x, shot.y);
      }
      for (const foe of world.foes) drawFoe(foe, seconds);
      for (const cover of world.covers) drawCover(paint, art, cover, tintOf(cover, seconds));
      for (const ice of world.walls) drawIce(paint, art, ice, tintOf(ice, seconds));
      drawBolts(paint, art, world, time);
      for (const slot of over ? [] : SLOTS) {
        const id = world.team[slot];
        if (!id) continue;
        const { x, y } = friendSpot(world, slot);
        // 主人公と同じく、飛ぶ間はうしろ姿、育つ瞬間は正面
        const view = world.freeze > 0 ? 'front' : 'back';
        paint.put(frame(`${id}-${view}`, FLAPS), x, y + Math.sin(time * 4 + slot * 2) * 1.5);
      }
      drawDragon(world);
      for (const { x, y, vx, vy, feather } of world.foeShots) {
        if (!feather) paint.put(art['foe-shot'][0], x, y);
        else if (world.stage.scene === 'star') {
          paint.put(art.star[0], x, y, { turn: time * 4, scale: 1.3, tint: STAR_SHOT });
        } else paint.put(art['swan-feather'][0], x, y, { turn: Math.atan2(vy, vx) - Math.PI / 2 });
      }
      drawWind(paint, art, world, time);
      drawSparks(seconds);
      drawHud(paint, art, world);
      paint.end();
      lastFoes = world.foes.map(({ kind, x, y }) => ({ kind, x, y }));
    },
    drawMenu({ screen, save, team, stage }, seconds) {
      time += seconds;
      paint.begin();
      const title = screen === 'title' || screen === 'erase';
      background(
        title || screen === 'stages' ? 'forest' : (SCENES[stage - 1] ?? 'forest'),
        seconds,
      );
      if (screen === 'title') {
        const look = lookOf(levelOf(save.fruits));
        const y = 222 + Math.sin(time * 2.5) * 5;
        const scale = look === 3 ? 2 : 3;
        paint.put(frame(`dragon-front-${look}`, FLAPS), WIDTH / 2, y, { scale });
        for (const slot of SLOTS) {
          const id = team[slot];
          const x = WIDTH / 2 + (slot === 0 ? -72 : 72);
          if (id) paint.put(frame(`${id}-front`, FLAPS), x, y + 34, { scale: 2 });
        }
      }
      paint.end();
    },
    react(events) {
      for (const { type, x, y } of events) {
        if (type === 'pop') spinAway(x, y);
        else if (type === 'poof') burst(x, y, 8, 30, 0.4, 'cloud-bit');
        else if (type === 'crack') burst(x, y, 6, 26, 0.35, 'cloud-bit');
        else if (type === 'swat') burst(x, y, 4, 12, 0.25);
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
