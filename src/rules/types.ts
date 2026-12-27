export type RoadFoe = 'bee' | 'bee-shooter' | 'puff';
export type BossId = 'big-bee' | 'beetle' | 'twin-puff' | 'whale';
export type FoeId = RoadFoe | BossId;
export type Path = 'down' | 'sway' | 'swoop-left' | 'swoop-right';
export type FriendId = 'bird' | 'sheep' | 'squirrel';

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
  hides: 'puff' | 'bee' | 'fruit' | null;
}

export interface Stage {
  /** 背景 */
  scene: 'forest' | 'cloud' | 'storm';
  number: number;
  front: Spawn[];
  eggAt: number;
  back: Spawn[];
  eggAgainAt: number;
  covers?: { front: CoverSpawn[]; back: CoverSpawn[] };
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
  /** 敵を追う弾が、消えるまでの秒数 */
  life?: number;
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
  /** 今の動き。path は道筋のとおり、ほかはボスの動き */
  mode: 'path' | 'enter' | 'move' | 'warn' | 'charge' | 'back';
  /** 突進の列。合図を出したときの主人公の x */
  aimX: number;
  /** 左右に動く向き。1 か -1 */
  drift: number;
  /** 出てきた所の x。弧の道筋では、下りていく先 */
  homeX: number;
  /** 今の動きを始めてからの秒数 */
  beat: number;
  /** 今の動きで撃った回数 */
  shots: number;
}

export interface Cover extends Drop {
  id: number;
  hp: number;
  hides: CoverSpawn['hides'];
}

export interface World {
  stage: Stage;
  phase: 'front' | 'mid' | 'back' | 'boss' | 'won' | 'lost';
  /** 今の場面に入ってからの秒数 */
  clock: number;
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
  fruits: Drop[];
  egg: (Drop & { hp: number }) | null;
  /** 今の場面の表で、次に出す行 */
  nextSpawn: number;
  nextCover: number;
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
    | 'fruit'
    | 'hurt'
    | 'egg'
    | 'warn'
    | 'stronger'
    | 'grow'
    | 'friend'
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
