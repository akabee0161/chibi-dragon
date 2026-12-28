// @vitest-environment jsdom
import { type Action, type Flow, start } from '../flow';
import { EMPTY, type Save } from '../save';
import { createScreens } from './screens';

function setUp(save: Partial<Save>, changes: Partial<Flow>) {
  const root = document.createElement('div');
  document.body.replaceChildren(root);
  const actions: Action[] = [];
  const screens = createScreens(root, (action) => actions.push(action));
  const flow: Flow = { ...start({ ...EMPTY, ...save }), ...changes };
  screens.show(flow);
  const buttons = () => [...root.querySelectorAll('button')];
  const labels = () => buttons().map((button) => button.getAttribute('aria-label'));
  const find = (label: string) =>
    buttons().find((button) => button.getAttribute('aria-label') === label);
  return {
    root,
    actions,
    screens,
    flow,
    labels,
    find,
    press: (label: string) => find(label)?.click(),
  };
}

describe('ステージを選ぶ画面', () => {
  it('5 つが、のぼる順に並ぶ', () => {
    const { labels } = setUp({ cleared: 4 }, { screen: 'stages' });
    expect(labels()).toEqual(['もり', 'くも', 'あらし', 'ゆきやま', 'ほしぞら', 'もどる']);
  });

  it('まだ開いていない所は、そう伝え、押せない', () => {
    const { labels, press, actions } = setUp({}, { screen: 'stages' });
    expect(labels()).toEqual([
      'もり',
      'くも まだ いけないよ',
      'あらし まだ いけないよ',
      'ゆきやま まだ いけないよ',
      'ほしぞら まだ いけないよ',
      'もどる',
    ]);
    press('くも まだ いけないよ');
    expect(actions).toEqual([]);
  });

  it('押すと、そのステージへ行く', () => {
    const { press, actions } = setUp({ cleared: 1 }, { screen: 'stages' });
    press('くも');
    press('もどる');
    expect(actions).toEqual([{ stage: 2 }, 'back']);
  });
});

describe('仲間を選ぶ画面', () => {
  const save: Partial<Save> = { cleared: 3, friends: ['bird', 'ladybug', 'firefly'] };

  it('3 匹と、しゅっぱつ・もどるがある', () => {
    const { labels, root } = setUp(save, { screen: 'friends' });
    expect(labels()).toEqual(['ことり', 'テントウムシ', 'ホタル', 'しゅっぱつ', 'もどる']);
    for (const name of ['ことり', 'テントウムシ', 'ホタル']) {
      expect(root.textContent).toContain(name);
    }
  });

  it('5 匹とも、名前で選べる', () => {
    const friends = ['bird', 'ladybug', 'firefly', 'dragonfly', 'hummingbird'] as const;
    const { labels } = setUp({ cleared: 5, friends: [...friends] }, { screen: 'friends' });
    expect(labels().slice(0, 5)).toEqual([
      'ことり',
      'テントウムシ',
      'ホタル',
      'トンボ',
      'ハチドリ',
    ]);
  });

  it('長い名前は、ことばの切れ目で折り返す', () => {
    const { find } = setUp(save, { screen: 'friends' });
    expect(find('テントウムシ')?.querySelector('span')?.innerHTML).toBe('テントウ<wbr>ムシ');
  });

  it('選んだ仲間が分かる', () => {
    const { find } = setUp(save, { screen: 'friends', team: ['ladybug', 'firefly'] });
    const pressed = ['ことり', 'テントウムシ', 'ホタル'].map((label) =>
      find(label)?.getAttribute('aria-pressed'),
    );
    expect(pressed).toEqual(['false', 'true', 'true']);
  });

  it('押すと、選ぶ・出発する・戻る', () => {
    const { press, actions } = setUp(save, { screen: 'friends' });
    press('ホタル');
    press('しゅっぱつ');
    press('もどる');
    expect(actions).toEqual([{ friend: 'firefly' }, 'go', 'back']);
  });

  it('選び直して画面を作り直しても、押したボタンから外れない', () => {
    const { find, screens, flow } = setUp(save, { screen: 'friends' });
    find('テントウムシ')?.focus();
    screens.show({ ...flow, team: ['bird'] });
    expect(document.activeElement?.getAttribute('aria-label')).toBe('テントウムシ');
  });
});

it('選ぶ画面の文字に漢字がない', () => {
  for (const screen of ['stages', 'friends', 'erase'] as const) {
    const { root, labels } = setUp({ friends: ['bird', 'ladybug', 'firefly'] }, { screen });
    expect(`${root.textContent}${labels().join('')}`).not.toMatch(/\p{Script=Han}/u);
  }
});
