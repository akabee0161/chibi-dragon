import { EMPTY, loadSave, writeSave } from './save';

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
  const save = { cleared: 2, fruits: 31, friends: ['bird' as const, 'sheep' as const] };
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
