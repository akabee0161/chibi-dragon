import type { Spawn } from '../rules/types';
import { FOREST } from './forest';

const halves: [string, Spawn[], number][] = [
  ['前半', FOREST.front, FOREST.frontSeconds],
  ['後半', FOREST.back, FOREST.backSeconds],
];
const all = [...FOREST.front, ...FOREST.back];
const fruits = (list: Spawn[]) => list.filter((spawn) => spawn.fruit).length;

it.each(halves)('%s は、出る順に並び、時間の中に収まる', (_, list, seconds) => {
  expect(list.map(({ at }) => at)).toEqual(list.map(({ at }) => at).sort((a, b) => a - b));
  expect(list.every(({ at }) => at >= 0 && at <= seconds)).toBe(true);
});

it('画面の中に出る', () => {
  expect(all.every(({ x }) => x >= 12 && x <= 228)).toBe(true);
});

it('木の実は、前半だけで強さ 2 になれる数があり、多すぎない', () => {
  expect(fruits(FOREST.front)).toBeGreaterThanOrEqual(10);
  expect(fruits(all)).toBeGreaterThanOrEqual(14);
  expect(fruits(all)).toBeLessThanOrEqual(19);
});

it('最初の 5 秒は、撃つ敵が出ない', () => {
  expect(FOREST.front.some(({ at, foe }) => at < 5 && foe === 'bee-shooter')).toBe(false);
});

it.each(halves)('%s で、4 秒を超えて敵が途切れない', (_, list, seconds) => {
  const times = [0, ...list.map(({ at }) => at), seconds];
  const gaps = times.slice(1).map((at, i) => at - (times[i] ?? 0));
  expect(Math.max(...gaps)).toBeLessThanOrEqual(4);
});

it('4 種類の道筋をすべて使う', () => {
  expect(new Set(all.map(({ path }) => path)).size).toBe(4);
});
