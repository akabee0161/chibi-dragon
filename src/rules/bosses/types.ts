/** 中ボスとボスの、動きの書き方 */
import type { Foe } from '../types';

/** ボスが世界に頼むこと */
export interface BossActs {
  /** 主人公へ撃つ。turn はずらす角度（ラジアン） */
  aim(turn: number): void;
  warn(): void;
}

export interface Boss {
  /** 上から入ってきて、止まる高さ */
  homeY: number;
  /** 入り終わった後の動きを、dt 秒進める */
  move(foe: Foe, dragonX: number, dt: number, acts: BossActs): void;
}
