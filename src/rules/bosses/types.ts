/** 中ボスとボスの、動きの書き方 */
import type { Foe, FoeId, Path, RoadFoe } from '../types';

/** ボスが世界に頼むこと */
export interface BossActs {
  /** 主人公へ撃つ。turn はずらす角度（ラジアン） */
  aim(turn: number): void;
  /** 決まった向きへ撃つ。真下が 0、右が正（ラジアン） */
  spray(angle: number, speed: number): void;
  /** 道中の敵を呼ぶ */
  call(kind: RoadFoe, x: number, path: Path): void;
  /** x の列に、かみなりを落とす */
  bolt(x: number): void;
  warn(): void;
  /** その種類の敵が、今何匹いるか */
  count(kind: FoeId): number;
}

export interface Boss {
  /** 上から入ってきて、止まる高さ */
  homeY: number;
  /** 出る所の x。2 つあれば 2 匹出る。決めなければ、まん中に 1 匹 */
  starts?: number[];
  /** 入り終わった後の動きを、dt 秒進める */
  move(foe: Foe, dragonX: number, dt: number, acts: BossActs): void;
}
