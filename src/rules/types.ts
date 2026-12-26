export type FoeId = 'bee' | 'bee-shooter' | 'big-bee' | 'beetle';
export type Path = 'down' | 'sway' | 'swoop-left' | 'swoop-right';
export type FriendId = 'bird';

/** 何秒に、どこに、何が出るか。弧の道筋では、x は下りていく先 */
export interface Spawn {
  at: number;
  foe: 'bee' | 'bee-shooter';
  x: number;
  path: Path;
  fruit?: true;
}

export interface Stage {
  number: number;
  front: Spawn[];
  eggAt: number;
  back: Spawn[];
  eggAgainAt: number;
  friend: FriendId;
  mid: 'big-bee';
  boss: 'beetle';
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
  /** 仲間のことりが撃った羽 */
  feather?: true;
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
  /** 出てきた所の x。弧の道筋では、下りていく先 */
  homeX: number;
  /** 今の動きを始めてからの秒数 */
  beat: number;
  /** 今の動きで撃った回数 */
  shots: number;
}

export interface World {
  stage: Stage;
  phase: 'front' | 'mid' | 'back' | 'boss' | 'won' | 'lost';
  /** 今の場面に入ってからの秒数 */
  clock: number;
  dragon: { x: number; y: number; hearts: number; safe: number };
  carry: Carry;
  /** 成長の間、止まっている残りの秒数 */
  freeze: number;
  fires: Shot[];
  foeShots: Shot[];
  foes: Foe[];
  fruits: Drop[];
  egg: (Drop & { hp: number }) | null;
  /** 今の場面の表で、次に出す行 */
  nextSpawn: number;
  /** たまごを最後に出した場面 */
  eggShownIn: 'front' | 'back' | null;
  nextId: number;
  fireWait: number;
  featherWait: number;
}

export interface GameEvent {
  type:
    | 'pop'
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
