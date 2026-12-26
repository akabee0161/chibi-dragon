/**
 * 自動の遊び手で、難しさを測る。
 * 使い方: npm run bot [-- 回数]
 */
import { type BotResult, playBot, seeded } from '../src/rules/bot';
import type { Carry } from '../src/rules/types';
import { FOREST } from '../src/stages/forest';

const times = Number(process.argv[2] ?? 200);
if (!Number.isInteger(times) || times < 1) {
  console.error('回数は 1 以上の整数で指定してください');
  process.exit(1);
}

const mean = (list: number[]) => list.reduce((sum, value) => sum + value, 0) / list.length;
const middle = (list: number[]) =>
  [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)] ?? Number.NaN;
const percent = (list: BotResult[], ok: (result: BotResult) => boolean) =>
  `${Math.round((list.filter(ok).length / list.length) * 100)}%`;

const starts: [string, Carry][] = [
  ['はじめて', { fruits: 0, friends: [] }],
  ['強さ 5・仲間あり', { fruits: 50, friends: ['bird'] }],
];
console.log(
  '| 始め | クリア | 道中(秒) | ボス(秒) | 当たった回数 | 前半/中ボス/後半/ボス | 中ボス前に強さ 2 | 仲間 | 木の実 |',
);
console.log('|---|---|---|---|---|---|---|---|---|');
for (const [name, carry] of starts) {
  const all = Array.from({ length: times }, (_, i) => playBot(FOREST, carry, seeded(i + 1)));
  const won = all.filter((result) => result.won);
  const cells = [
    name,
    percent(all, (result) => result.won),
    middle(won.map((result) => result.roadSeconds)).toFixed(0),
    middle(won.map((result) => result.bossSeconds)).toFixed(0),
    mean(all.map((result) => result.hits)).toFixed(2),
    (['front', 'mid', 'back', 'boss'] as const)
      .map((phase) => mean(all.map((result) => result.hitsIn[phase])).toFixed(2))
      .join(' / '),
    percent(all, (result) => result.fruitsAtMid >= 8),
    percent(all, (result) => result.friend),
    mean(all.map((result) => result.fruits)).toFixed(1),
  ];
  console.log(`| ${cells.join(' | ')} |`);
}
