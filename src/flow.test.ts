import { type Flow, next, start } from './flow';

const fed = { fruits: 9, friends: ['bird' as const] };
const go = (flow: Flow, ...actions: Parameters<typeof next>[1][]) =>
  actions.reduce((now, action) => next(now, action), flow);

it('題から始まり、遊び、止めて、再開できる', () => {
  expect(start().screen).toBe('title');
  expect(go(start(), 'start').screen).toBe('play');
  expect(go(start(), 'start', 'pause').screen).toBe('pause');
  expect(go(start(), 'start', 'pause', 'resume').screen).toBe('play');
  expect(go(start(), 'start', 'pause', 'home').screen).toBe('title');
});

it('やられても、育った強さと仲間を持ってやり直す', () => {
  const over = next(go(start(), 'start'), 'lost', fed);
  expect(over).toEqual({ screen: 'over', carry: fed });
  expect(next(over, 'again')).toEqual({ screen: 'play', carry: fed });
});

it('クリアの後は、題へ戻るか、もう一度遊べる', () => {
  const clear = next(go(start(), 'start'), 'won', fed);
  expect(clear.screen).toBe('clear');
  expect(next(clear, 'again')).toEqual({ screen: 'play', carry: fed });
  expect(go(clear, 'home', 'start')).toEqual({ screen: 'play', carry: fed });
});

it('途中で題へ戻っても、集めた木の実は残る', () => {
  const paused = next(go(start(), 'start'), 'pause', fed);
  expect(go(paused, 'home', 'start').carry).toEqual(fed);
});

it('その画面にない操作は、何も変えない', () => {
  const title = start();
  expect(next(title, 'pause')).toBe(title);
  expect(next(title, 'won', fed)).toBe(title);
});
