import { type Action, type Flow, type Screen, next, openStages, start } from './flow';
import type { FriendId } from './rules/types';
import { EMPTY, type Save } from './save';

const ALL: FriendId[] = ['bird', 'ladybug', 'firefly'];
const saveOf = (changes: Partial<Save> = {}): Save => ({ ...EMPTY, friends: [], ...changes });
const go = (flow: Flow, ...actions: Action[]) =>
  actions.reduce<Flow>((now, action) => next(now, action), flow);
const at = (screen: Screen, changes: Partial<Flow> = {}): Flow => ({
  ...start(saveOf({ cleared: 1 })),
  screen,
  ...changes,
});
const fed = {
  carry: { fruits: 9, friends: ['bird' as const] },
  team: ['bird' as const],
  beaten: null,
};

it('題から始まり、ステージを選ぶと遊べる', () => {
  expect(start(EMPTY).screen).toBe('title');
  expect(go(start(EMPTY), 'start').screen).toBe('stages');
  expect(go(start(EMPTY), 'start', { stage: 1 })).toMatchObject({ screen: 'play', stage: 1 });
});

it.each<[Screen, Action, Screen]>([
  ['title', 'erase', 'erase'],
  ['erase', 'eraseYes', 'title'],
  ['erase', 'back', 'title'],
  ['stages', 'back', 'title'],
  ['friends', 'go', 'play'],
  ['friends', 'back', 'stages'],
  ['play', 'pause', 'pause'],
  ['play', 'lost', 'over'],
  ['play', 'won', 'clear'],
  ['pause', 'resume', 'play'],
  ['pause', 'home', 'stages'],
  ['over', 'again', 'play'],
  ['over', 'home', 'stages'],
  ['clear', 'again', 'play'],
  ['clear', 'home', 'stages'],
  ['clear', 'next', 'play'],
])('%s で %s → %s', (from, action, to) => {
  expect(next(at(from), action).screen).toBe(to);
});

it('その画面にない操作は、何も変えない', () => {
  const title = start(EMPTY);
  for (const action of ['pause', 'won', 'go', 'next', { stage: 1 }, { friend: 'bird' }] as const) {
    expect(next(title, action, fed)).toBe(title);
  }
  const play = at('play');
  expect(next(play, 'start')).toBe(play);
});

describe('ステージを選ぶ', () => {
  it('クリアした次まで開く。5 つより先はない', () => {
    expect([0, 1, 2, 3, 4, 5, 9999].map((cleared) => openStages(saveOf({ cleared })))).toEqual([
      1, 2, 3, 4, 5, 5, 5,
    ]);
  });

  it.each([0, 3, 4, 1.5])('まだ開いていない・ないステージ %s は、選べない', (stage) => {
    const flow = at('stages');
    expect(next(flow, { stage })).toBe(flow);
  });

  it('全部開いていても、6 番目は選べない', () => {
    const flow = at('stages', { save: saveOf({ cleared: 5 }) });
    expect(next(flow, { stage: 6 })).toBe(flow);
  });

  it('仲間が 2 匹までなら、全員を連れてすぐ始まる', () => {
    const flow = at('stages', { save: saveOf({ cleared: 2, friends: ['bird', 'ladybug'] }) });
    expect(next(flow, { stage: 2 })).toMatchObject({
      screen: 'play',
      stage: 2,
      team: ['bird', 'ladybug'],
    });
  });

  it('仲間が 3 匹以上なら、仲間を選ぶ画面へ行く', () => {
    const flow = at('stages', { save: saveOf({ cleared: 2, friends: ALL }) });
    expect(next(flow, { stage: 2 })).toMatchObject({ screen: 'friends', stage: 2 });
  });
});

describe('仲間を選ぶ', () => {
  const save = saveOf({ cleared: 2, friends: ALL });
  const choosing = next({ ...start(save), screen: 'stages' }, { stage: 1 });

  it('始めは、先に助けた 2 匹が選ばれている', () => {
    expect(choosing.team).toEqual(['bird', 'ladybug']);
  });

  it('もう一度押すと外れ、0 匹でも出発できる', () => {
    const alone = go(choosing, { friend: 'bird' }, { friend: 'ladybug' });
    expect(alone.team).toEqual([]);
    expect(next(alone, 'go')).toMatchObject({ screen: 'play', team: [] });
  });

  it('2 匹いる所で 3 匹目を選ぶと、先に選んだ方が外れる', () => {
    expect(next(choosing, { friend: 'firefly' }).team).toEqual(['ladybug', 'firefly']);
  });

  it('助けていない仲間は選べない', () => {
    const flow = { ...choosing, save: saveOf({ friends: ['bird', 'ladybug'] }) };
    expect(next(flow, { friend: 'firefly' })).toBe(flow);
  });

  it('前に選んだ組は、次に開いたときも選ばれている', () => {
    const again = go(choosing, { friend: 'firefly' }, 'go', 'pause', 'home', { stage: 2 });
    expect(again).toMatchObject({ screen: 'friends', team: ['ladybug', 'firefly'] });
  });
});

describe('進み具合', () => {
  it.each(['pause', 'lost', 'won'] as const)('%s で、木の実と仲間が残る', (action) => {
    expect(next(at('play'), action, fed).save).toMatchObject(fed.carry);
  });

  it('クリアしたステージが残り、前のステージを遊び直しても減らない', () => {
    const won = (cleared: number, stage: number) =>
      next(at('play', { stage, save: saveOf({ cleared }) }), 'won', fed).save.cleared;
    expect(won(0, 1)).toBe(1);
    expect(won(1, 2)).toBe(2);
    expect(won(2, 1)).toBe(2);
  });

  it('ボスを倒した後なら、クリアの画面が出る前に止めても、クリアしたことになる', () => {
    const pause = next(at('play', { stage: 2 }), 'pause', { ...fed, beaten: 0.2 });
    expect(pause.save).toMatchObject({ cleared: 2, fruits: 20 });
    expect(go(pause, 'home', { stage: 3 })).toMatchObject({ screen: 'play', stage: 3 });
  });

  it('やられても、クリアしたことにはならない', () => {
    expect(next(at('play', { stage: 2 }), 'lost', fed).save.cleared).toBe(1);
  });

  it('やられたら、入れ替わった組のままやり直す', () => {
    const team: FriendId[] = ['firefly', 'ladybug'];
    const result = { carry: { fruits: 25, friends: ALL }, team, beaten: null };
    const over = next(at('play', { stage: 3, team: ['bird', 'ladybug'] }), 'lost', result);
    expect(next(over, 'again')).toMatchObject({
      screen: 'play',
      stage: 3,
      team,
      save: { fruits: 25, friends: ALL },
    });
  });

  it('クリアの後の「つぎへ」は、次のステージを選んだのと同じ', () => {
    const clear = at('clear', { stage: 1, save: saveOf({ cleared: 1, friends: ['bird'] }) });
    expect(next(clear, 'next')).toMatchObject({ screen: 'play', stage: 2, team: ['bird'] });
    const many = at('clear', { stage: 1, save: saveOf({ cleared: 1, friends: ALL }) });
    expect(next(many, 'next')).toMatchObject({ screen: 'friends', stage: 2 });
  });

  it('ステージ 5 だけは、最後の場面を通ってからクリアになる。その前に保存する', () => {
    const won = { ...fed, beaten: 3 };
    for (const stage of [1, 2, 3, 4]) {
      expect(next(at('play', { stage }), 'won', won).screen).toBe('clear');
    }
    const ending = next(at('play', { stage: 5, save: saveOf({ cleared: 4 }) }), 'won', won);
    expect(ending).toMatchObject({ screen: 'ending', stage: 5, save: { cleared: 5 } });
    expect(next(ending, 'skip')).toMatchObject({ screen: 'clear', stage: 5 });
    // 遊び直しでも流れる
    const again = next(at('play', { stage: 5, save: saveOf({ cleared: 5 }) }), 'won', won);
    expect(again.screen).toBe('ending');
  });

  it('最後の場面で効くのは、とばすだけ', () => {
    const ending = at('ending', { stage: 5 });
    for (const action of ['pause', 'home', 'again', 'next', 'won', 'back'] as const) {
      expect(next(ending, action)).toBe(ending);
    }
  });

  it('最後のステージでは、次へ進まない', () => {
    const clear = at('clear', { stage: 5, save: saveOf({ cleared: 5 }) });
    expect(next(clear, 'next')).toBe(clear);
  });

  it('消すと、初めてに戻る', () => {
    const full = start(saveOf({ cleared: 3, fruits: 60, friends: ALL }));
    expect(go(full, 'erase', 'eraseYes')).toEqual(start(EMPTY));
    expect(go(full, 'erase', 'back')).toEqual(full);
  });
});
