import { openStages } from './flow';
import type { GameEvent } from './rules/types';
import { createWorld, step } from './rules/world';
import { EMPTY, loadSave, savedText, writeSave } from './save';
import { STAGES } from './stages';

const KEY = 'chibi-dragon:save:v1';

/** 中身が 1 つだけ入った、にせの保存場所 */
function having(text?: string): () => Storage {
  const kept = new Map(text === undefined ? [] : [[KEY, text]]);
  const storage = {
    getItem: (key: string) => kept.get(key) ?? null,
    setItem: (key: string, value: string) => void kept.set(key, value),
  };
  return () => storage as unknown as Storage;
}

it('書いた物が、そのまま読める', () => {
  const storage = having();
  const save = { cleared: 2, fruits: 31, friends: ['bird' as const, 'ladybug' as const] };
  writeSave(storage, save);
  expect(loadSave(storage)).toEqual(save);
});

it('保存した物がなければ、初めてとして始める', () => {
  expect(loadSave(having())).toEqual(EMPTY);
});

it.each(['', '{', 'null', '[]', '3'])('壊れた中身 %s なら、初めてとして始める', (text) => {
  expect(loadSave(having(text))).toEqual(EMPTY);
});

it('読める項目だけを使う', () => {
  expect(loadSave(having('{"cleared":-1,"fruits":12,"friends":["bird","cat","bird"]}'))).toEqual({
    cleared: 0,
    fruits: 12,
    friends: ['bird'],
  });
  expect(loadSave(having('{"cleared":2,"fruits":1e99,"friends":"bird"}'))).toEqual({
    cleared: 2,
    fruits: 9999,
    friends: [],
  });
  expect(loadSave(having('{"cleared":1.5,"fruits":"9"}'))).toEqual(EMPTY);
});

it('storage を取り出すだけで例外になるブラウザでも、読み書きが例外を投げない', () => {
  const denied = () => {
    throw new Error('SecurityError');
  };
  expect(loadSave(denied)).toEqual(EMPTY);
  expect(() => writeSave(denied, EMPTY)).not.toThrow();
});

it('前の版の仲間は消えるが、クリアと木の実は残り、消えた仲間を助け直せる', () => {
  const save = loadSave(having('{"cleared":3,"fruits":47,"friends":["bird","sheep","squirrel"]}'));
  expect(save).toEqual({ cleared: 3, fruits: 47, friends: ['bird'] });
  expect(openStages(save)).toBe(4);
  for (const stage of STAGES.slice(1)) {
    const world = createWorld(stage, save, save.friends);
    let events: GameEvent[] = [];
    while (!world.egg && world.phase === 'front') {
      world.dragon.safe = 1;
      events = step(world, { dx: 0, dy: 0 }, 1 / 60);
    }
    expect(events.map(({ type }) => type)).toContain('egg');
    if (world.egg) Object.assign(world.egg, { y: 100, hp: 1 });
    world.fires.push({ x: world.egg?.x ?? 0, y: 100, vx: 0, vy: 0, radius: 3, power: 1 });
    step(world, { dx: 0, dy: 0 }, 1 / 60);
    expect(world.carry.friends).toEqual(['bird', stage.friend]);
  }
});

it('新しい仲間 2 匹も残る', () => {
  const storage = having();
  const save = { cleared: 5, fruits: 80, friends: ['dragonfly' as const, 'hummingbird' as const] };
  writeSave(storage, save);
  expect(loadSave(storage)).toEqual(save);
});

it('ステージ 3 までの古い保存で、木の実と仲間 3 匹が残り、4 番目までが開く', () => {
  const text = '{"cleared":3,"fruits":47,"friends":["bird","ladybug","firefly"]}';
  const save = loadSave(having(text));
  expect(save).toEqual(JSON.parse(text));
  expect(openStages(save)).toBe(4);
});

it('残っている文字を読める。別のタブが書くと変わり、読めないブラウザでは null', () => {
  const storage = having();
  expect(savedText(storage)).toBeNull();
  writeSave(storage, EMPTY);
  const own = savedText(storage);
  expect(savedText(storage)).toBe(own);
  writeSave(storage, { ...EMPTY, cleared: 1 });
  expect(savedText(storage)).not.toBe(own);
  expect(
    savedText(() => {
      throw new Error('denied');
    }),
  ).toBeNull();
});
