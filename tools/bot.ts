/**
 * 自動の遊び手で、難しさを測る。遊びを 2 つのプロセスに分けて、同時に進める。
 * 使い方: npm run bot [-- 回数 [ステージの番号]]
 */
import { execFile } from 'node:child_process';
import { type BotResult, playBot, seeded } from '../src/rules/bot';
import { LEVEL_FRUITS } from '../src/rules/growth';
import type { FriendId } from '../src/rules/types';
import { STAGES } from '../src/stages';

interface Start {
  name: string;
  fruits: number;
  team: FriendId[];
  /** 決めなければ team と同じ */
  friends?: FriendId[];
}

/** 助けた後の 5 匹 */
const ALL: FriendId[] = ['bird', 'ladybug', 'firefly', 'dragonfly', 'hummingbird'];

/** 「ふつう」は、前のステージを終えた木の実の中央値。「少なめ」は、クリアすれば必ず届く数 */
const STARTS: Start[][] = [
  [
    { name: 'はじめて', fruits: 0, team: [] },
    { name: '強さ 5・仲間あり', fruits: 50, team: ['bird'] },
  ],
  [
    { name: 'ふつう', fruits: 13, team: ['bird'] },
    { name: '少なめ', fruits: 8, team: ['bird'] },
  ],
  [
    { name: 'ふつう・ことりとテントウムシ', fruits: 28, team: ['bird', 'ladybug'] },
    { name: '少なめ・ことりとテントウムシ', fruits: 20, team: ['bird', 'ladybug'] },
    {
      name: 'ふつう・ことりとホタル',
      fruits: 28,
      team: ['bird', 'firefly'],
      friends: ['bird', 'ladybug', 'firefly'],
    },
    {
      name: 'ふつう・テントウムシとホタル',
      fruits: 28,
      team: ['ladybug', 'firefly'],
      friends: ['bird', 'ladybug', 'firefly'],
    },
  ],
  [
    {
      name: 'ふつう・ことりとテントウムシ',
      fruits: 47,
      team: ['bird', 'ladybug'],
      friends: ['bird', 'ladybug', 'firefly'],
    },
    {
      name: '少なめ・ことりとテントウムシ',
      fruits: 35,
      team: ['bird', 'ladybug'],
      friends: ['bird', 'ladybug', 'firefly'],
    },
    {
      name: 'ふつう・テントウムシとホタル',
      fruits: 47,
      team: ['ladybug', 'firefly'],
      friends: ['bird', 'ladybug', 'firefly'],
    },
    {
      name: 'ふつう・ホタルとトンボ',
      fruits: 47,
      team: ['firefly', 'dragonfly'],
      friends: ['bird', 'ladybug', 'firefly', 'dragonfly'],
    },
  ],
  [
    {
      name: 'ふつう・ホタルとトンボ',
      fruits: 64,
      team: ['firefly', 'dragonfly'],
      friends: ALL.slice(0, 4),
    },
    {
      name: '少なめ・ホタルとトンボ',
      fruits: 50,
      team: ['firefly', 'dragonfly'],
      friends: ALL.slice(0, 4),
    },
    {
      name: 'ふつう・トンボとハチドリ',
      fruits: 64,
      team: ['dragonfly', 'hummingbird'],
      friends: ALL,
    },
    { name: 'ふつう・ことりとハチドリ', fruits: 64, team: ['bird', 'hummingbird'], friends: ALL },
  ],
];
const WORKERS = 2;

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

const [timesText = '200', stageText, partText] = process.argv.slice(2);
const times = Number(timesText);
if (!Number.isInteger(times) || times < 1) fail('回数は 1 以上の整数で指定してください');
const only = stageText === undefined || stageText === 'all' ? null : Number(stageText);
if (only !== null && !STAGES[only - 1]) fail(`ステージは 1〜${STAGES.length} で指定してください`);
const chosen = STAGES.filter(({ number }) => only === null || number === only);

/** part 番のプロセスの分だけ遊ぶ */
const playPart = (part: number): BotResult[][][] =>
  chosen.map((stage) =>
    (STARTS[stage.number - 1] ?? []).map(({ fruits, team, friends = team }) => {
      const results: BotResult[] = [];
      for (let seed = part + 1; seed <= times; seed += WORKERS) {
        results.push(playBot(stage, { fruits, friends }, seeded(seed), team));
      }
      return results;
    }),
  );

const inOtherProcess = (part: number) =>
  new Promise<BotResult[][][]>((resolve, reject) => {
    const args = ['vite-node', 'tools/bot.ts', timesText, stageText ?? 'all', String(part)];
    execFile('npx', args, { maxBuffer: 1 << 26 }, (error, out) =>
      error ? reject(error) : resolve(JSON.parse(out)),
    );
  });

const mean = (list: number[]) => list.reduce((sum, value) => sum + value, 0) / list.length;
const middle = (list: number[]) =>
  [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)] ?? Number.NaN;
const percent = (list: BotResult[], ok: (result: BotResult) => boolean) =>
  `${Math.round((list.filter(ok).length / list.length) * 100)}%`;

function report(name: string, all: BotResult[], need: number): string {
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
    percent(all, (result) => result.fruitsAtMid >= need),
    percent(all, (result) => result.friend),
    mean(all.map((result) => result.fruits)).toFixed(1),
    middle(won.map((result) => result.fruits)).toFixed(0),
  ];
  return `| ${cells.join(' | ')} |`;
}

if (partText !== undefined) {
  process.stdout.write(JSON.stringify(playPart(Number(partText))));
} else {
  const parts = await Promise.all(Array.from({ length: WORKERS }, (_, i) => inOtherProcess(i)));
  chosen.forEach((stage, s) => {
    const next = Math.min(stage.number + 1, LEVEL_FRUITS.length);
    console.log(`\nステージ ${stage.number}\n`);
    console.log(
      `| 始め | クリア | 道中(秒) | ボス(秒) | 当たった回数 | 前半/中ボス/後半/ボス | 中ボス前に強さ ${next} | 仲間 | 木の実 | 中央値 |`,
    );
    console.log('|---|---|---|---|---|---|---|---|---|---|');
    (STARTS[stage.number - 1] ?? []).forEach(({ name }, row) => {
      const all = parts.flatMap((part) => part[s]?.[row] ?? []);
      console.log(report(name, all, LEVEL_FRUITS[next - 1] ?? 0));
    });
  });
}
