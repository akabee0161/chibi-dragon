/** 遊んでいる間に出す印。ハート・木の実のたまり具合・ボスの体力 */
import { BOSSES, isBoss } from '../rules/bosses';
import { FOES } from '../rules/foes';
import { LEVEL_FRUITS, levelOf } from '../rules/growth';
import type { BossId, World } from '../rules/types';
import { HEARTS } from '../rules/world';
import type { Art } from './assets';
import type { Painter } from './painter';

const EDGE = 0x1a1228;
const EMPTY = 0x5d5670;

/** 次の強さまでの、たまり具合。0〜1。いちばん強ければ 1 */
export function gaugeOf(fruits: number): number {
  const level = levelOf(fruits);
  const from = LEVEL_FRUITS[level - 1] ?? 0;
  const to = LEVEL_FRUITS.find((need) => need > fruits);
  return to === undefined ? 1 : (fruits - from) / (to - from);
}

/** これから分かれて出る 2 匹の体力 */
const hidden = (kind: BossId): number => {
  const { splits } = BOSSES[kind];
  return splits ? FOES[splits].hp * 2 : 0;
};

/** 分かれた後の種類なら、分かれる前の種類 */
const originOf = (kind: BossId): BossId =>
  (Object.keys(BOSSES) as BossId[]).find((id) => BOSSES[id].splits === kind) ?? kind;

/** ボスの体力の残り。0〜1。双子と、分かれる敵は、合わせて 1 本にする。ボスがいなければ null */
export function bossPart({ foes }: World): number | null {
  const kind = foes.map((foe) => foe.kind).find(isBoss);
  if (!kind) return null;
  const left = foes.reduce((sum, foe) => sum + (foe.kind === kind ? foe.hp : 0), hidden(kind));
  const first = originOf(kind);
  return left / (FOES[first].hp * (BOSSES[first].starts?.length ?? 1) + hidden(first));
}

function bar(paint: Painter, x: number, y: number, w: number, h: number, part: number, c: number) {
  paint.box(x - 1, y - 1, w + 2, h + 2, EDGE);
  paint.box(x, y, w, h, EMPTY);
  if (part > 0) paint.box(x, y, Math.max(1, w * Math.min(1, part)), h, c);
}

export function drawHud(paint: Painter, art: Art, world: World): void {
  const { hearts } = world.dragon;
  for (let i = 0; i < HEARTS; i++) paint.put(art.heart[i < hearts ? 0 : 1], 13 + i * 16, 13);
  bar(paint, 23, 26, 46, 6, gaugeOf(world.carry.fruits), 0x6fd05c);
  paint.put(art.fruit[0], 13, 28);
  const boss = bossPart(world);
  if (boss !== null) bar(paint, 78, 9, 110, 8, boss, 0xb48cf5);
}
