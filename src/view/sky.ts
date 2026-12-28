/** 流れる背景 */
import { HEIGHT, WIDTH } from '../rules/foes';
import type { Stage } from '../rules/types';
import type { Art } from './assets';
import type { Painter } from './painter';

const FAR_SPEED = 30;
const NEAR_SPEED = 55;

/** ground は、流れ始めてからの秒数 */
export function drawSky(paint: Painter, art: Art, scene: Stage['scene'], ground: number): void {
  for (const [name, speed] of [
    [`${scene}-far`, FAR_SPEED],
    [`${scene}-near`, NEAR_SPEED],
  ] as const) {
    const y = (ground * speed) % HEIGHT;
    paint.put(art[name][0], WIDTH / 2, y + HEIGHT / 2);
    paint.put(art[name][0], WIDTH / 2, y - HEIGHT / 2);
  }
}
