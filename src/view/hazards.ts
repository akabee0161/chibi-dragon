/** 雲・風・かみなりの絵 */
import { BOLT_HALF } from '../rules/bolts';
import { HEIGHT, WIDTH } from '../rules/foes';
import type { Cover, World } from '../rules/types';
import type { Art } from './assets';
import type { Painter } from './painter';

/** かみなりの絵 1 枚の高さ */
const TILE = 71;
const LIT = 0xffe98a;
/** 光に弱い子のため、光の強弱は 1 秒に 2 回にとどめ、画面全体は光らせない */
const PULSE = Math.PI * 2 * 2;

/** 撃てる雲。中に何かいれば、目か木の実がのぞく */
export function drawCover(paint: Painter, art: Art, { x, y, hides }: Cover, tint: number): void {
  if (hides === 'fruit') paint.put(art.fruit[0], x + 9, y - 15);
  paint.put(art.cover[hides === null || hides === 'fruit' ? 0 : 1], x, y, { tint });
}

export function drawBolts(paint: Painter, art: Art, { bolts }: World, time: number): void {
  for (const { x, warn, left } of bolts) {
    const from = x - BOLT_HALF;
    if (warn > 0) {
      paint.box(from, 0, BOLT_HALF * 2, HEIGHT, LIT, 0.3 + 0.12 * Math.sin(time * PULSE));
      for (const edge of [from, from + BOLT_HALF * 2 - 2]) paint.box(edge, 0, 2, HEIGHT, LIT, 0.8);
      continue;
    }
    paint.box(from, 0, BOLT_HALF * 2, HEIGHT, LIT, 0.35);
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
