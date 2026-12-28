/** 中ボスとボスの、動きの書き方 */
import type { BossId, Drop, Foe, FoeId, Path, RoadFoe } from '../types';

/** ボスが世界に頼むこと */
export interface BossActs {
  /** 主人公へ撃つ。turn はずらす角度（ラジアン） */
  aim(turn: number): void;
  /** 決まった向きへ羽を飛ばす。真下が 0、右が正（ラジアン） */
  spray(angle: number, speed: number): void;
  /** 体のまん中から side だけ横の所から、真下へ撃つ */
  drop(side: number, speed: number): void;
  /** 道中の敵を呼び、その敵を返す */
  call(kind: RoadFoe, x: number, path: Path): Foe;
  /** x の列に、かみなりを落とす */
  bolt(x: number): void;
  /** x の列に、炎を吹く */
  flame(x: number): void;
  /** 風を吹かせる。いつもの合図から始まる。push は 1 秒に流す幅で、右が正 */
  gust(push: number, seconds: number): void;
  warn(): void;
  /** その種類の敵が、今何匹いるか */
  count(kind: FoeId): number;
  /** 敵の弾が、画面に 1 つもないか */
  quiet(): boolean;
  /** 風が吹いていないか。合図の間も、吹いているとみなす */
  calm(): boolean;
}

export interface Boss {
  /** 上から入ってきて、止まる高さ */
  homeY: number;
  /** 出る所の x。2 つあれば 2 匹出る。決めなければ、まん中に 1 匹 */
  starts?: number[];
  /** 倒すと、2 匹に分かれて出てくる種類 */
  splits?: BossId;
  /** 入り終わった後の動きを、dt 秒進める */
  move(foe: Foe, dragon: Drop, dt: number, acts: BossActs): void;
}
