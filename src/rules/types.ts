export type RoadFoe =
  | 'bee'
  | 'bee-shooter'
  | 'butterfly'
  | 'bat'
  | 'longtail-pair'
  | 'longtail'
  | 'swallow';
export type BossId =
  | 'big-bee'
  | 'beetle'
  | 'twin-butterfly'
  | 'swan'
  | 'big-bat'
  | 'eagle-owl'
  | 'big-longtail'
  | 'mid-longtail'
  | 'ice-eagle'
  | 'dark-dragon'
  | 'night-dragon';
export type FoeId = RoadFoe | BossId;
/** slant は斜めにまっすぐで、x は主人公の始めの高さ（y 340）を通る所 */
export type Path =
  | 'down'
  | 'sway'
  | 'swoop-left'
  | 'swoop-right'
  | 'snake'
  | 'slant-left'
  | 'slant-right';
export type FriendId = 'bird' | 'ladybug' | 'firefly' | 'dragonfly' | 'hummingbird';

/** 何秒に、どこに、何が出るか。弧の道筋では、x は下りていく先 */
export interface Spawn {
  at: number;
  foe: RoadFoe;
  x: number;
  path: Path;
  fruit?: true;
}

/** 何秒に、どこに、雲が出るか。hides は中に隠れている物 */
export interface CoverSpawn {
  at: number;
  x: number;
  hides: 'butterfly' | 'bee' | 'fruit' | null;
}

/** 何秒に、氷の壁が出るか。左から 6 つ。null は始めから空いた所、fruit は木の実入り */
export interface WallSpawn {
  at: number;
  blocks: ('ice' | 'fruit' | null)[];
}

/** 風。at に吹き始める。合図はその 1 秒前から。push は 1 秒に流す幅で、右が正 */
export interface Gust {
  at: number;
  seconds: number;
  push: number;
}

export interface Stage {
  /** 背景 */
  scene: 'forest' | 'cloud' | 'storm' | 'snow' | 'star';
  number: number;
  front: Spawn[];
  eggAt: number;
  back: Spawn[];
  eggAgainAt: number;
  covers?: { front: CoverSpawn[]; back: CoverSpawn[] };
  walls?: { front: WallSpawn[]; back: WallSpawn[] };
  winds?: { front: Gust[]; back: Gust[] };
  friend: FriendId;
  mid: BossId;
  boss: BossId;
  frontSeconds: number;
  backSeconds: number;
}

/** 次のステージや、やり直しに引き継ぐ物 */
export interface Carry {
  fruits: number;
  friends: FriendId[];
}

export interface Drop {
  x: number;
  y: number;
}

export interface Shot extends Drop {
  vx: number;
  vy: number;
  radius: number;
  power: number;
  /** 撃った仲間。主人公の火の玉なら無い */
  from?: FriendId;
  /** 敵が飛ばした羽。絵だけが違う */
  feather?: true;
  /** 敵を追う弾が、消えるまでの秒数 */
  life?: number;
  /** 突き抜ける弾が、もう当たった敵の id。同じ敵には 1 回だけ当たる */
  pierced?: number[];
}

export interface Foe extends Drop {
  id: number;
  kind: FoeId;
  hp: number;
  maxHp: number;
  radius: number;
  age: number;
  path: Path | null;
  fruit: boolean;
  pose: 'normal' | 'warn' | 'charge';
  /** 今の動き。path は道筋のとおり、part は 2 つに分かれて離れる間、ほかはボスの動き */
  mode: 'path' | 'part' | 'enter' | 'move' | 'warn' | 'aside' | 'charge' | 'dive' | 'back' | 'call';
  /** 突進の列。合図を出したときの主人公の x。分かれる間は、分かれた所の x */
  aimX: number;
  /** 横切る帯。合図を出したときの主人公の y */
  aimY: number;
  /** 続けて横切った回数 */
  crossed: number;
  /** 左右に動く向き。1 か -1 */
  drift: number;
  /** 出てきた所の x。弧の道筋では、下りていく先 */
  homeX: number;
  /** 今の動きを始めてからの秒数 */
  beat: number;
  /** 今の動きで撃った回数 */
  shots: number;
  /** 触れても当たらない残りの秒数 */
  gentle: number;
}

export interface Cover extends Drop {
  id: number;
  hp: number;
  hides: CoverSpawn['hides'];
}

/** 縦いっぱいの列。かみなりと炎。half は幅の半分 */
export interface Bolt {
  x: number;
  half: number;
  kind: 'thunder' | 'flame';
  warn: number;
  left: number;
}

/** 氷の壁の 1 つ。fruit は木の実入り */
export interface Ice extends Drop {
  id: number;
  hp: number;
  fruit: boolean;
}

export interface World {
  stage: Stage;
  phase: 'front' | 'mid' | 'back' | 'boss' | 'won' | 'lost';
  /** 今の場面に入ってからの秒数 */
  clock: number;
  /** 遊び始めてからの秒数。成長で止まっている間は進まない */
  flown: number;
  dragon: { x: number; y: number; hearts: number; safe: number };
  carry: Carry;
  /** 連れている仲間。0 番が左、1 番が右 */
  team: FriendId[];
  /** 成長の間、止まっている残りの秒数 */
  freeze: number;
  fires: Shot[];
  foeShots: Shot[];
  foes: Foe[];
  covers: Cover[];
  walls: Ice[];
  /** 吹いている風。warn が残っている間は合図だけ */
  wind: { push: number; warn: number; left: number } | null;
  /** かみなりの列。warn が 0 になると落ち、left の間続く */
  bolts: Bolt[];
  fruits: Drop[];
  egg: (Drop & { hp: number }) | null;
  /** 今の場面の表で、次に出す行 */
  nextSpawn: number;
  nextCover: number;
  nextWall: number;
  nextGust: number;
  /** たまごを最後に出した場面 */
  eggShownIn: 'front' | 'back' | null;
  /** 最後のボスを倒してからの秒数。まだなら null */
  beaten: number | null;
  /** ボスが落とした大きな木の実 */
  bigFruit: Drop | null;
  nextId: number;
  fireWait: number;
  /** 左右の仲間が、次に撃つまでの秒数 */
  friendWaits: [number, number];
}

export interface GameEvent {
  type:
    | 'pop'
    | 'poof'
    | 'crack'
    | 'fruit'
    | 'hurt'
    | 'egg'
    | 'warn'
    | 'wind'
    | 'thunder'
    | 'flame'
    | 'stronger'
    | 'grow'
    | 'friend'
    | 'swat'
    | 'boss'
    | 'bigFruit'
    | 'won'
    | 'lost';
  x: number;
  y: number;
}

export interface Move {
  dx: number;
  dy: number;
}
