/** 敵の種類と、道筋の計算 */
import type { Foe, FoeId, Path } from './types';

export const WIDTH = 240;
export const HEIGHT = 426;

export interface FoeKind {
  hp: number;
  radius: number;
}

export const FOES: Record<FoeId, FoeKind> = {
  bee: { hp: 2, radius: 10 },
  'bee-shooter': { hp: 2, radius: 10 },
  'big-bee': { hp: 70, radius: 24 },
  beetle: { hp: 185, radius: 30 },
};

/** はちの速さ（/秒） */
const BEE_SPEED = 70;
const START_Y = -20;
const SWAY_WIDTH = 24;
const SWAY_SECONDS = 2;
/** 弧の始まりの高さと、横の端からの出っぱり */
const SWOOP_TOP = 50;
const SWOOP_OUT = 16;
const SWOOP_DOWN = HEIGHT + 30 - SWOOP_TOP;
/** 弧を下りきるまでの秒数 */
const SWOOP_SECONDS = 5.6;

/** 道筋の上の、age 秒後の位置 */
export function pathSpot(path: Path, homeX: number, age: number): { x: number; y: number } {
  if (path === 'down') return { x: homeX, y: START_Y + BEE_SPEED * age };
  if (path === 'sway') {
    const turn = (Math.PI * 2 * age) / SWAY_SECONDS;
    return { x: homeX + SWAY_WIDTH * Math.sin(turn), y: START_Y + BEE_SPEED * age };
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

/** 大きな攻撃の前に、合図を見せる秒数 */
export const WARN_SECONDS = 1.0;
const ENTER_SECONDS = 1.5;
const degrees = (value: number) => (value * Math.PI) / 180;

const BIG_BEE = { y: 80, left: 50, right: 190, speed: 40, moveSeconds: 2, spread: 20 };
const BEETLE = {
  y: 90,
  left: 50,
  right: 190,
  speed: 40,
  moveSeconds: 3,
  /** 動き始めてから撃つまでの秒数。1.5 秒ごとに 2 発 */
  shootAt: [1, 2.5],
  spread: 14,
  chargeSpeed: 380,
  chargeEnd: 400,
  /** 合図の間に、覚えた列の上へ寄り終わるまでの秒数 */
  sideSeconds: 0.7,
  backSeconds: 1.5,
};

export interface BossActs {
  /** 主人公へ撃つ。turn はずらす角度 */
  shoot(turn: number): void;
  warn(): void;
}

function change(foe: Foe, mode: Foe['mode'], pose: Foe['pose'] = 'normal'): void {
  foe.mode = mode;
  foe.pose = pose;
  foe.beat = 0;
  foe.shots = 0;
}

function drift(foe: Foe, area: { left: number; right: number; speed: number }, dt: number): void {
  foe.x += foe.drift * area.speed * dt;
  if (foe.x <= area.left) foe.drift = 1;
  if (foe.x >= area.right) foe.drift = -1;
}

/** 中ボスとボスを dt 秒動かす */
export function moveBoss(foe: Foe, dragonX: number, dt: number, acts: BossActs): void {
  foe.beat += dt;
  const small = foe.kind === 'big-bee';
  const home = small ? BIG_BEE.y : BEETLE.y;
  if (foe.mode === 'enter') {
    foe.y = -foe.radius + (home + foe.radius) * Math.min(1, foe.beat / ENTER_SECONDS);
    if (foe.beat >= ENTER_SECONDS) change(foe, 'move');
  } else if (small) {
    moveBigBee(foe, dt, acts);
  } else {
    moveBeetle(foe, dragonX, dt, acts);
  }
}

function moveBigBee(foe: Foe, dt: number, acts: BossActs): void {
  drift(foe, BIG_BEE, dt);
  if (foe.mode === 'move' && foe.beat >= BIG_BEE.moveSeconds) {
    change(foe, 'warn', 'warn');
    acts.warn();
  } else if (foe.mode === 'warn' && foe.beat >= WARN_SECONDS) {
    for (const turn of [-1, 0, 1]) acts.shoot(degrees(turn * BIG_BEE.spread));
    change(foe, 'move');
  }
}

function moveBeetle(foe: Foe, dragonX: number, dt: number, acts: BossActs): void {
  if (foe.mode === 'move') {
    drift(foe, BEETLE, dt);
    if (foe.beat >= (BEETLE.shootAt[foe.shots] ?? Number.POSITIVE_INFINITY)) {
      foe.shots++;
      for (const turn of [-1, 1]) acts.shoot(degrees((turn * BEETLE.spread) / 2));
    }
    if (foe.beat < BEETLE.moveSeconds) return;
    change(foe, 'warn', 'warn');
    foe.homeX = foe.x;
    foe.aimX = Math.max(foe.radius, Math.min(WIDTH - foe.radius, dragonX));
    acts.warn();
  } else if (foe.mode === 'warn') {
    // 斜めに下りると、赤い帯の外でも当たる。震えながら列の上へ寄ってから、真下へ下りる
    const part = Math.min(1, foe.beat / BEETLE.sideSeconds);
    foe.x = foe.homeX + (foe.aimX - foe.homeX) * part;
    if (foe.beat >= WARN_SECONDS) change(foe, 'charge', 'charge');
  } else if (foe.mode === 'charge') {
    foe.y = Math.min(BEETLE.chargeEnd, BEETLE.y + BEETLE.chargeSpeed * foe.beat);
    if (foe.y >= BEETLE.chargeEnd) change(foe, 'back');
  } else {
    const part = Math.min(1, foe.beat / BEETLE.backSeconds);
    foe.y = BEETLE.chargeEnd + (BEETLE.y - BEETLE.chargeEnd) * part;
    if (part >= 1) change(foe, 'move');
  }
}
