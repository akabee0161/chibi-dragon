/** 敵の種類と、道筋の計算 */
import type { Foe, FoeId, Path } from './types';

export const WIDTH = 240;
export const HEIGHT = 426;
/** 主人公が動ける所 */
export const AREA = { left: 12, right: 228, top: 40, bottom: 410 };

export const limit = (value: number, low: number, high: number) =>
  Math.max(low, Math.min(high, value));

export interface FoeKind {
  hp: number;
  radius: number;
  /** 道筋を下りる速さ（/秒）。弧の道筋と、ボスでは使わない */
  speed: number;
  /** ゆれる道筋の、幅と周期 */
  sway: { width: number; seconds: number };
}

const BEE = { hp: 2, radius: 10, speed: 70, sway: { width: 24, seconds: 2 } };
const boss = (hp: number, radius: number): FoeKind => ({ ...BEE, hp, radius });

export const FOES: Record<FoeId, FoeKind> = {
  bee: BEE,
  'bee-shooter': BEE,
  butterfly: { hp: 3, radius: 12, speed: 55, sway: { width: 40, seconds: 3 } },
  bat: { ...BEE, hp: 3, speed: 90 },
  'longtail-pair': { ...BEE, hp: 4, radius: 14, speed: 60 },
  longtail: { ...BEE, radius: 9 },
  swallow: { ...BEE, hp: 3, speed: 100 },
  'big-bee': boss(70, 24),
  beetle: boss(185, 30),
  'twin-butterfly': boss(60, 20),
  swan: boss(550, 34),
  'big-bat': boss(150, 24),
  'eagle-owl': boss(840, 34),
  'big-longtail': boss(150, 26),
  'mid-longtail': boss(60, 18),
  'ice-eagle': boss(1000, 34),
  'dark-dragon': boss(220, 22),
  'night-dragon': boss(1400, 40),
};

export const START_Y = -20;
/** くねる道筋の、幅と、1 回くねる間に下りる高さ */
const SNAKE = { width: 60, height: 220 };
/** 弧の始まりの高さと、横の端からの出っぱり */
const SWOOP_TOP = 50;
const SWOOP_OUT = 16;
const SWOOP_DOWN = HEIGHT + 30 - SWOOP_TOP;
/** 弧を下りきるまでの秒数 */
const SWOOP_SECONDS = 5.6;

/** 斜めの道筋の、1 下りる間に横へ動く幅と、表の x を通る高さと、横の端からの出っぱり */
const SLANT = { across: 0.7, y: 340, out: 16 };

/** 道筋の上の、age 秒後の位置 */
export function pathSpot(
  path: Path,
  homeX: number,
  age: number,
  { speed, sway }: FoeKind,
): { x: number; y: number } {
  if (path === 'down') return { x: homeX, y: START_Y + speed * age };
  if (path === 'snake') {
    const y = START_Y + speed * age;
    return { x: homeX + SNAKE.width * Math.sin((Math.PI * 2 * y) / SNAKE.height), y };
  }
  if (path === 'sway') {
    const turn = (Math.PI * 2 * age) / sway.seconds;
    return { x: homeX + sway.width * Math.sin(turn), y: START_Y + speed * age };
  }
  if (path === 'slant-left' || path === 'slant-right') {
    const way = path === 'slant-right' ? 1 : -1;
    // 画面の横の端か、上の端の、低い方から入る
    const room = (way > 0 ? homeX : WIDTH - homeX) + SLANT.out;
    const y = Math.max(START_Y, SLANT.y - room / SLANT.across) + speed * age;
    return { x: homeX + way * SLANT.across * (y - SLANT.y), y };
  }
  const turn = (Math.min(1, age / SWOOP_SECONDS) * Math.PI) / 2;
  const from = path === 'swoop-left' ? -SWOOP_OUT : WIDTH + SWOOP_OUT;
  return {
    x: from + (homeX - from) * Math.sin(turn),
    y: SWOOP_TOP + SWOOP_DOWN * (1 - Math.cos(turn)),
  };
}

/** ここまで下りたら、撃つはちが 1 回撃つ */
export const SHOOT_LINE = HEIGHT / 4;

export const isShooter = (foe: Foe) => foe.kind === 'bee-shooter';
