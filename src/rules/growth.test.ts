import { firesOf, fruitsAfterClear, levelOf, lookOf } from './growth';

it.each([
  [0, 1],
  [7, 1],
  [8, 2],
  [19, 2],
  [20, 3],
  [35, 4],
  [50, 5],
  [999, 5],
])('木の実 %i 個で強さ %i', (fruits, level) => {
  expect(levelOf(fruits)).toBe(level);
});

it('姿は 3 段階', () => {
  expect(([1, 2, 3, 4, 5] as const).map(lookOf)).toEqual([1, 2, 2, 3, 3]);
});

it('火の玉', () => {
  expect(firesOf(1)).toEqual({ count: 1, power: 1, radius: 3 });
  expect(firesOf(2)).toEqual({ count: 2, power: 1, radius: 3 });
  expect(firesOf(3)).toEqual({ count: 2, power: 2, radius: 4 });
  expect(firesOf(4)).toEqual({ count: 3, power: 2, radius: 4 });
  expect(firesOf(5)).toEqual({ count: 3, power: 3, radius: 5 });
});

it('ステージ N をクリアすると、少なくとも N+1 まで育つ。多い子は減らない', () => {
  expect(fruitsAfterClear(3, 1)).toBe(8);
  expect(fruitsAfterClear(14, 1)).toBe(14);
  expect(fruitsAfterClear(40, 5)).toBe(50);
});
