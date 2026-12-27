import type { Texture } from 'pixi.js';
import { type Flow, start } from '../flow';
import type { FriendId } from '../rules/types';
import table from './art.json';
import type { Art, ArtName } from './assets';
import { ENDING_SECONDS, createFinale } from './finale';
import type { Painter } from './painter';

/** どの絵を、どこに置いたかだけを覚える */
function setUp(friends: FriendId[] = []) {
  const names = new Map<Texture, ArtName>();
  const art = Object.fromEntries(
    Object.entries(table).map(([name, { frames }]) => [
      name,
      Array.from({ length: frames }, () => {
        const texture = {} as Texture;
        names.set(texture, name as ArtName);
        return texture;
      }),
    ]),
  ) as Art;
  let placed: { name: ArtName; x: number; y: number }[] = [];
  const paint = {
    begin: () => {
      placed = [];
    },
    put: (texture: Texture | undefined, x: number, y: number) => {
      const name = texture && names.get(texture);
      if (!name) throw new Error('絵がありません');
      placed.push({ name, x, y });
    },
    box: () => {},
    end: () => {},
  } as unknown as Painter;
  const finale = createFinale(paint, art);
  const flow: Flow = { ...start({ cleared: 5, fruits: 60, friends }), screen: 'ending', stage: 5 };
  const go = (seconds: number) => {
    const seen = new Set<ArtName>();
    for (let i = 0; i < Math.round(seconds * 30); i++) {
      finale.draw(flow, 1 / 30);
      for (const { name } of placed) seen.add(name);
    }
    return seen;
  };
  return { finale, go, placed: () => placed };
}

const ALL: FriendId[] = ['bird', 'ladybug', 'firefly', 'dragonfly', 'hummingbird'];

it('15 秒で終わり、やり直すと始めに戻る', () => {
  const { finale, go } = setUp(ALL);
  go(ENDING_SECONDS - 0.5);
  expect(finale.done()).toBe(false);
  go(1);
  expect(finale.done()).toBe(true);
  finale.reset();
  expect(finale.done()).toBe(false);
});

it('言葉は、最後の 4 秒だけ', () => {
  const { finale, go } = setUp(ALL);
  go(10.5);
  expect(finale.saying()).toBeNull();
  go(1);
  expect(finale.saying()).toBe('みんな ともだち！');
});

it('大ドラゴンが笑い、これまでの敵も一緒に飛び、最後は全員が正面を向く', () => {
  const { go, placed } = setUp(ALL);
  expect(go(4)).toContain('night-dragon-happy');
  const flying = go(7);
  for (const name of ['bee', 'butterfly', 'bat', 'longtail', 'swallow'] as const) {
    expect(flying).toContain(name);
  }
  go(3.5);
  const names = placed().map(({ name }) => name);
  expect(names).toContain('dragon-front-3');
  for (const friend of ALL) expect(names).toContain(`${friend}-front`);
  for (const { name, x, y } of placed()) {
    if (name.startsWith('star')) continue;
    expect(x, name).toBeGreaterThan(12);
    expect(x, name).toBeLessThan(228);
    expect(y, name).toBeGreaterThan(40);
    expect(y, name).toBeLessThan(370);
  }
});

it.each([0, 1, 4])('仲間が %i 匹でも、最後まで描ける', (many) => {
  const { finale, go, placed } = setUp(ALL.slice(0, many));
  go(ENDING_SECONDS + 1);
  expect(finale.done()).toBe(true);
  const friends = placed().filter(({ name }) => ALL.some((friend) => name === `${friend}-front`));
  expect(friends).toHaveLength(many);
});
