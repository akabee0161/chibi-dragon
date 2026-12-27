/** 最後の場面。大ドラゴンが笑い、みんなで星空を飛んで、そろって正面を向く */
import type { Flow } from '../flow';
import { WIDTH } from '../rules/foes';
import { levelOf, lookOf } from '../rules/growth';
import type { Art, ArtName } from './assets';
import type { Painter } from './painter';
import { drawSky } from './sky';

export interface Finale {
  draw(flow: Flow, seconds: number): void;
  done(): boolean;
  /** 今、画面に出す言葉。なければ null */
  saying(): string | null;
  reset(): void;
}

export const ENDING_SECONDS = 15;
/** 集まる → 飛ぶ → 正面を向く */
const FLY_AT = 4;
const FACE_AT = 11;

const FLAPS = 8;
const BIG = { x: WIDTH / 2, y: 128 };
const HERO = { x: WIDTH / 2, y: 282 };
/** 仲間が並ぶ所。来た順に使う */
const PLACES = [
  { x: 42, y: 226 },
  { x: 198, y: 226 },
  { x: 34, y: 296 },
  { x: 206, y: 296 },
  { x: 120, y: 346 },
];
/** 端を一緒に飛ぶ、これまでの敵。turn は、斜めを向いた絵を上へ向ける角度 */
const GUESTS: { name: ArtName; x: number; at: number; turn?: number }[] = [
  { name: 'bee', x: 20, at: 0 },
  { name: 'butterfly', x: 220, at: 0.7 },
  { name: 'bat', x: 26, at: 1.6 },
  { name: 'longtail', x: 216, at: 2.3 },
  { name: 'swallow', x: 20, at: 3.2, turn: Math.PI * 0.75 },
  { name: 'bee', x: 222, at: 3.7 },
  { name: 'butterfly', x: 22, at: 4.4 },
  { name: 'longtail', x: 218, at: 4.8 },
];
const GUEST_SPEED = 150;
const METEORS = [
  { x: 210, y: 30, at: 0.4 },
  { x: 90, y: 20, at: 2.1 },
  { x: 230, y: 90, at: 3.6 },
  { x: 130, y: 40, at: 5.2 },
];
const METEOR_SECONDS = 0.9;

/** 0〜1 を、始めが速く終わりがゆっくりの 0〜1 にする */
const settle = (part: number) => 1 - (1 - Math.max(0, Math.min(1, part))) ** 3;

export function createFinale(paint: Painter, art: Art): Finale {
  let time = 0;
  let ground = 0;
  const frame = (name: ArtName, speed: number) => {
    const list = art[name];
    return list[Math.floor(time * speed) % list.length];
  };

  /** 右上から左下へ流れて消える星 */
  function drawMeteors(): void {
    for (const { x, y, at } of METEORS) {
      const part = (time - FLY_AT - at) / METEOR_SECONDS;
      if (part < 0 || part > 1) continue;
      for (let i = 0; i < 5; i++) {
        const far = part * 130 - i * 9;
        if (far < 0) continue;
        const look = { scale: 1 - i * 0.17, alpha: (1 - part) * (1 - i * 0.18) };
        paint.put(art.star[0], x - far, y + far * 0.8, look);
      }
    }
  }

  function drawGuests(): void {
    for (const { name, x, at, turn = 0 } of GUESTS) {
      const y = 450 - (time - FLY_AT - at) * GUEST_SPEED;
      if (time < FLY_AT + at || y < -30) continue;
      paint.put(frame(name, FLAPS), x + Math.sin(time * 3 + at) * 5, y, { turn });
    }
  }

  return {
    draw({ save }, seconds) {
      time += seconds;
      const flying = time >= FLY_AT && time < FACE_AT;
      ground += seconds * (flying ? 3 : 1);
      paint.begin();
      drawSky(paint, art, 'star', ground);
      drawMeteors();

      // 目をぱちぱちさせてから、笑う
      const blinking = time < 2 && Math.floor(time * 4) % 2 === 0;
      const sway = Math.sin(time * 1.6);
      const top = -70 + (BIG.y + 70) * settle(time / 1.2);
      const big = blinking ? 'night-dragon' : 'night-dragon-happy';
      paint.put(art[big][Math.floor(time * 4) % 2], BIG.x + sway * 4, top + sway * 5);
      drawGuests();

      const view = time >= FACE_AT ? 'front' : 'back';
      const bounce = time >= FACE_AT ? Math.abs(Math.sin(time * 5)) * 8 : 0;
      const enter = (y: number, late: number) =>
        y + (470 - y) * (1 - settle((time - 1 - late) / 1.6));
      save.friends.forEach((id, i) => {
        const place = PLACES[i];
        if (!place) return;
        const y = enter(place.y, 0.3 + i * 0.2) + Math.sin(time * 4 + i * 1.7) * 3;
        paint.put(frame(`${id}-${view}`, FLAPS), place.x, y - bounce, { scale: 1.5 });
      });
      const look = lookOf(levelOf(save.fruits));
      const y = enter(HERO.y, 0) + Math.sin(time * 3) * 3;
      paint.put(frame(`dragon-${view}-${look}`, FLAPS), HERO.x, y - bounce, { scale: 1.25 });
      paint.end();
    },
    done: () => time >= ENDING_SECONDS,
    saying: () => (time >= FACE_AT ? 'みんな ともだち！' : null),
    reset() {
      time = 0;
      ground = 0;
    },
  };
}
