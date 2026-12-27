// @vitest-environment jsdom
import { type Action, type Screen, start } from '../flow';
import { EMPTY } from '../save';
import { createScreens } from './screens';

function setUp() {
  const root = document.createElement('div');
  const actions: Action[] = [];
  const screens = createScreens(root, (action) => actions.push(action));
  const show = (screen: Screen) => screens.show({ ...start(EMPTY), screen });
  const labels = () =>
    [...root.querySelectorAll('button')].map((button) => button.getAttribute('aria-label'));
  const press = (label: string) =>
    root.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`)?.click();
  return { root, actions, screens, show, labels, press };
}

it.each<[Screen, string[]]>([
  ['title', ['はじめる']],
  ['erase', ['けす', 'やめる']],
  ['play', ['とめる']],
  ['pause', ['つづける', 'おうちへ']],
  ['over', ['もういちど', 'おうちへ']],
  ['clear', ['つぎへ', 'もういちど', 'おうちへ']],
  ['ending', ['とばす']],
])('%s のボタン', (screen, wanted) => {
  const { show, labels } = setUp();
  show(screen);
  expect(labels()).toEqual(wanted);
});

it.each<[Screen, string, Action]>([
  ['title', 'はじめる', 'start'],
  ['play', 'とめる', 'pause'],
  ['pause', 'つづける', 'resume'],
  ['pause', 'おうちへ', 'home'],
  ['over', 'もういちど', 'again'],
  ['clear', 'つぎへ', 'next'],
  ['erase', 'けす', 'eraseYes'],
  ['erase', 'やめる', 'back'],
])('%s で「%s」を押すと %s', (screen, label, action) => {
  const { show, press, actions } = setUp();
  show(screen);
  press(label);
  expect(actions).toEqual([action]);
});

it('とめるは、触れたときに効く。2 本目の指では click が出ない', () => {
  const { root, show, actions } = setUp();
  show('play');
  root.querySelector('button')?.dispatchEvent(new Event('pointerdown', { bubbles: true }));
  expect(actions).toEqual(['pause']);
});

it('読み込みを待つ間は、よみこみちゅうと出す', () => {
  const { root, screens, labels } = setUp();
  screens.loading();
  expect(root.textContent).toContain('よみこみちゅう');
  expect(labels()).toEqual([]);
});

it('読み込めなかったら、もういちどのボタンを出す', () => {
  const { root, screens, labels } = setUp();
  screens.fail();
  expect(root.textContent).toContain('よみこめませんでした');
  expect(labels()).toEqual(['もういちど']);
});

it('指の案内は、出したときだけ見える', () => {
  const { root, screens, show } = setUp();
  show('play');
  expect(root.querySelector('.guide')).toBeNull();
  screens.guide(true);
  expect(root.querySelector('.guide')).not.toBeNull();
  screens.guide(false);
  expect(root.querySelector('.guide')).toBeNull();
});

it('最後の言葉は、言ったときだけ出て、次の画面では消える', () => {
  const { root, screens, show } = setUp();
  show('ending');
  expect(root.textContent).not.toContain('ともだち');
  screens.say('みんな ともだち！');
  screens.say('みんな ともだち！');
  expect(root.querySelectorAll('.saying')).toHaveLength(1);
  expect(root.textContent).toContain('みんな ともだち！');
  show('clear');
  expect(root.textContent).not.toContain('ともだち');
});

it('画面の文字に漢字がない', () => {
  const { root, screens, show } = setUp();
  const texts: string[] = [];
  const read = () => {
    texts.push(root.textContent ?? '');
    for (const element of root.querySelectorAll('[aria-label]')) {
      texts.push(element.getAttribute('aria-label') ?? '');
    }
  };
  for (const screen of ['title', 'play', 'pause', 'over', 'clear', 'ending'] as const) {
    show(screen);
    read();
  }
  screens.say('みんな ともだち！');
  read();
  screens.loading();
  read();
  screens.fail();
  read();
  expect(texts.join('')).toContain('ちびドラゴン');
  expect(texts.join('')).not.toMatch(/\p{Script=Han}/u);
});

it('「はじめから」は、記録があるときだけ出る', () => {
  const { root, screens, labels, press, actions } = setUp();
  screens.show(start({ cleared: 0, fruits: 1, friends: [] }));
  expect(labels()).toEqual(['はじめる', 'はじめから']);
  press('はじめから');
  expect(actions).toEqual(['erase']);
  screens.show({ ...start(EMPTY), screen: 'erase' });
  expect(root.textContent).toContain('ぜんぶ けして いい？');
});

it('最後のステージのクリアでは、「つぎへ」を出さない', () => {
  const { screens, labels } = setUp();
  screens.show({ ...start(EMPTY), screen: 'clear', stage: 5 });
  expect(labels()).toEqual(['もういちど', 'おうちへ']);
});

describe('続けて 2 回押したとき', () => {
  beforeEach(() => void vi.useFakeTimers({ toFake: ['performance'] }));
  afterEach(() => void vi.useRealTimers());

  it('2 回目は、入れ替わったばかりの選ぶ画面には効かない', () => {
    const { show, press, actions } = setUp();
    show('title');
    show('stages');
    press('もり');
    expect(actions).toEqual([]);
    vi.advanceTimersByTime(400);
    press('もり');
    expect(actions).toEqual([{ stage: 1 }]);
  });

  it('最後の場面に入って 1 秒は、とばすが効かない。ボスを倒した指が当たるため', () => {
    const { show, press, actions } = setUp();
    show('play');
    show('ending');
    vi.advanceTimersByTime(900);
    press('とばす');
    expect(actions).toEqual([]);
    vi.advanceTimersByTime(200);
    press('とばす');
    expect(actions).toEqual(['skip']);
  });

  it('同じ画面を作り直しただけなら、すぐ押せる', () => {
    const { show, press, actions } = setUp();
    show('title');
    show('friends');
    vi.advanceTimersByTime(400);
    show('friends');
    press('しゅっぱつ');
    expect(actions).toEqual(['go']);
  });

  it('遊びの画面には、すぐ効く', () => {
    const { show, press, actions } = setUp();
    show('stages');
    show('play');
    press('とめる');
    expect(actions).toEqual(['pause']);
  });
});
