/** 大きなはち。左右に動き、合図の後に 3 方向へ撃つ */
import { fanShooter } from './moves';
import type { Boss } from './types';

export const bigBee: Boss = {
  homeY: 80,
  move: fanShooter({ left: 50, right: 190, speed: 40 }, 2, 20),
};
