/** 画面の切り替わりと、次に遊ぶときへ引き継ぐ物 */
import type { Carry } from './rules/types';

export type Screen = 'title' | 'play' | 'pause' | 'over' | 'clear';
export type Action = 'start' | 'pause' | 'resume' | 'home' | 'lost' | 'won' | 'again';

export interface Flow {
  screen: Screen;
  carry: Carry;
}

const MOVES: Record<Screen, Partial<Record<Action, Screen>>> = {
  title: { start: 'play' },
  play: { pause: 'pause', lost: 'over', won: 'clear' },
  pause: { resume: 'play', home: 'title' },
  over: { again: 'play', home: 'title' },
  clear: { again: 'play', home: 'title' },
};

export const start = (): Flow => ({ screen: 'title', carry: { fruits: 0, friends: [] } });

/** 操作や出来事で、次の画面へ移る。carry を渡すと、引き継ぐ物を置き換える */
export function next(flow: Flow, action: Action, carry: Carry = flow.carry): Flow {
  const screen = MOVES[flow.screen][action];
  return screen ? { screen, carry } : flow;
}
