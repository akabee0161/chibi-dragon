/** 雲・氷・風・かみなり・炎・影の絵 */
import { EAGLE_SHADOW, SHADOW_SECONDS } from '../rules/bosses/ice-eagle';
import { HEIGHT, WIDTH } from '../rules/foes';
import type { Cover, Foe, Ice, World } from '../rules/types';
import { ICE_HP } from '../rules/walls';
import type { Art } from './assets';
import type { Painter } from './painter';

/** かみなりと炎の絵 1 枚の高さ */
const TILE = 71;
const LIT = 0xffe98a;
const HOT = 0xff7a3c;
const DANGER = 0xe2453c;
/** 光に弱い子のため、光の強弱は 1 秒に 2 回にとどめ、画面全体は光らせない */
const PULSE = Math.PI * 2 * 2;

/** 撃てる雲。中に何かいれば、目か木の実がのぞく */
export function drawCover(paint: Painter, art: Art, { x, y, hides }: Cover, tint: number): void {
  if (hides === 'fruit') paint.put(art.fruit[0], x + 9, y - 15);
  paint.put(art.cover[hides === null || hides === 'fruit' ? 0 : 1], x, y, { tint });
}

/** 氷。残りが半分になると、ひびが入る */
export function drawIce(paint: Painter, art: Art, { x, y, hp, fruit }: Ice, tint: number): void {
  paint.put(art.ice[hp > ICE_HP / 2 ? 0 : 1], x, y, { tint });
  if (fruit) paint.put(art.fruit[0], x, y);
}

/** 大ワシが降りる所の円。だんだん濃くなり、縁に赤い線が付く */
export function drawShadow(paint: Painter, { kind, mode, beat, aimX, aimY }: Foe): void {
  if (kind !== 'ice-eagle' || mode !== 'dive') return;
  const part = Math.min(1, beat / SHADOW_SECONDS);
  const line = 3;
  for (let dy = -EAGLE_SHADOW; dy < EAGLE_SHADOW; dy += 2) {
    const wide = Math.sqrt(Math.max(0, EAGLE_SHADOW ** 2 - (dy + 1) ** 2));
    const hollow = Math.sqrt(Math.max(0, (EAGLE_SHADOW - line) ** 2 - (dy + 1) ** 2));
    paint.box(aimX - wide, aimY + dy, wide * 2, 2, 0x1a1228, 0.15 + 0.4 * part);
    for (const side of [-wide, hollow]) {
      paint.box(aimX + side, aimY + dy, wide - hollow, 2, DANGER, 0.5 + 0.5 * part);
    }
  }
}

/** 炎の列。合図の間は橙に光る */
export function drawFlames(paint: Painter, art: Art, { bolts }: World, time: number): void {
  for (const { kind, x, half, warn } of bolts) {
    if (kind !== 'flame') continue;
    const [from, wide] = [x - half, half * 2];
    if (warn > 0) {
      paint.box(from, 0, wide, HEIGHT, HOT, 0.28 + 0.1 * Math.sin(time * PULSE));
      for (const edge of [from, from + wide - 3]) paint.box(edge, 0, 3, HEIGHT, DANGER, 0.9);
      continue;
    }
    // 2 つの形を行き来する。1 秒に 5 回替えるので、行って戻るのは 2.5 回（3 回まで）
    const image = art.flame[Math.floor(time * 5) % 2];
    for (let y = 0; y < HEIGHT; y += TILE) paint.put(image, x, y + TILE / 2);
  }
}

export function drawBolts(paint: Painter, art: Art, { bolts }: World, time: number): void {
  for (const { kind, x, half, warn, left } of bolts) {
    if (kind !== 'thunder') continue;
    const from = x - half;
    if (warn > 0) {
      paint.box(from, 0, half * 2, HEIGHT, LIT, 0.3 + 0.12 * Math.sin(time * PULSE));
      for (const edge of [from, from + half * 2 - 2]) paint.box(edge, 0, 2, HEIGHT, LIT, 0.8);
      continue;
    }
    paint.box(from, 0, half * 2, HEIGHT, LIT, 0.35);
    // 落ちている間に、形を 1 回だけ変える
    const image = art.bolt[left > 0.2 ? 0 : 1];
    for (let y = 0; y < HEIGHT; y += TILE) paint.put(image, x, y + TILE / 2);
  }
}

/** 合図の間は大きな矢印、吹いている間は流れる線と小さな矢印 */
export function drawWind(paint: Painter, art: Art, { wind }: World, time: number): void {
  if (!wind) return;
  const way = Math.sign(wind.push);
  const turn = way < 0 ? Math.PI : 0;
  const slide = (speed: number, start: number, room: number) =>
    ((((time * speed * way + start) % room) + room) % room) - (room - WIDTH) / 2;
  if (wind.warn > 0) {
    const alpha = 0.8 + 0.2 * Math.sin(time * PULSE);
    for (const y of [120, 210, 300]) {
      for (const x of [60, 120, 180]) {
        paint.put(art['wind-arrow'][0], x + way * (1 - wind.warn) * 14, y, {
          turn,
          alpha,
          scale: 1.5,
        });
      }
    }
    return;
  }
  for (let i = 0; i < 14; i++) {
    const long = 22 + (i % 3) * 10;
    paint.box(slide(230 + (i % 4) * 40, i * 97, 320), 26 + i * 29, long, 2, 0xffffff, 0.4);
  }
  for (let i = 0; i < 3; i++) {
    paint.put(art['wind-arrow'][0], slide(110, i * 120, 320), 90 + i * 110, { turn, alpha: 0.55 });
  }
}
