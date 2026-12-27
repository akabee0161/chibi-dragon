/** 画面の切り替わりと、進み具合・選んだステージ・連れて行く仲間 */
import type { Carry, FriendId } from './rules/types';
import { EMPTY, type Save } from './save';

export type Screen = 'title' | 'erase' | 'stages' | 'friends' | 'play' | 'pause' | 'over' | 'clear';

type Word =
  | 'start'
  | 'erase'
  | 'eraseYes'
  | 'back'
  | 'go'
  | 'pause'
  | 'resume'
  | 'home'
  | 'again'
  | 'next'
  | 'lost'
  | 'won';
export type Action = Word | { stage: number } | { friend: FriendId };

export interface Flow {
  screen: Screen;
  save: Save;
  stage: number;
  /** 連れて行く仲間。2 匹まで */
  team: FriendId[];
}

/** 遊んだ世界から持ち帰る物 */
export interface Result {
  carry: Carry;
  team: FriendId[];
}

export const STAGE_COUNT = 3;
const TEAM = 2;

/** 画面が変わるだけの操作。残りは next の中で決める */
const MOVES: Record<Screen, Partial<Record<Word, Screen>>> = {
  title: { start: 'stages', erase: 'erase' },
  erase: { back: 'title' },
  stages: { back: 'title' },
  friends: { go: 'play', back: 'stages' },
  play: { pause: 'pause', lost: 'over', won: 'clear' },
  pause: { resume: 'play', home: 'stages' },
  over: { again: 'play', home: 'stages' },
  clear: { again: 'play', home: 'stages' },
};

export const start = (save: Save): Flow => ({
  screen: 'title',
  save,
  stage: 1,
  team: save.friends.slice(0, TEAM),
});

/** 何番目のステージまで選べるか */
export const openStages = (save: Save): number => Math.min(save.cleared + 1, STAGE_COUNT);

function enter(flow: Flow, stage: number): Flow {
  const { friends } = flow.save;
  if (!Number.isInteger(stage) || stage < 1 || stage > openStages(flow.save)) return flow;
  if (friends.length > TEAM) return { ...flow, screen: 'friends', stage };
  return { ...flow, screen: 'play', stage, team: [...friends] };
}

function toggle(flow: Flow, friend: FriendId): Flow {
  if (!flow.save.friends.includes(friend)) return flow;
  const team = flow.team.includes(friend)
    ? flow.team.filter((other) => other !== friend)
    : [...flow.team, friend].slice(-TEAM);
  return { ...flow, team };
}

function bringBack(flow: Flow, action: Word, { carry, team }: Result): Flow {
  const cleared = action === 'won' ? Math.max(flow.save.cleared, flow.stage) : flow.save.cleared;
  return {
    ...flow,
    save: { cleared, fruits: carry.fruits, friends: [...carry.friends] },
    team: [...team],
  };
}

/** 操作や出来事で、次の画面へ移る。変わらなければ同じ flow を返す。result は、遊んでいるときだけ使う */
export function next(flow: Flow, action: Action, result?: Result): Flow {
  if (typeof action === 'object') {
    if ('stage' in action) return flow.screen === 'stages' ? enter(flow, action.stage) : flow;
    return flow.screen === 'friends' ? toggle(flow, action.friend) : flow;
  }
  if (flow.screen === 'erase' && action === 'eraseYes') return start(EMPTY);
  if (flow.screen === 'clear' && action === 'next') return enter(flow, flow.stage + 1);
  const screen = MOVES[flow.screen][action];
  if (!screen) return flow;
  const kept = flow.screen === 'play' && result ? bringBack(flow, action, result) : flow;
  return { ...kept, screen };
}
