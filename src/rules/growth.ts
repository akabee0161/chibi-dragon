/** 木の実をいくつ集めたかで決まる、強さ・姿・火の玉 */
export type Level = 1 | 2 | 3 | 4 | 5;
export type Look = 1 | 2 | 3;

export interface Fires {
  count: 1 | 2 | 3;
  power: number;
  radius: number;
}

/** 強さ 1〜5 になる、木の実の合計 */
export const LEVEL_FRUITS = [0, 8, 20, 35, 50] as const;

const LOOKS: Record<Level, Look> = { 1: 1, 2: 2, 3: 2, 4: 3, 5: 3 };
const FIRES: Record<Level, Fires> = {
  1: { count: 1, power: 1, radius: 3 },
  2: { count: 2, power: 1, radius: 3 },
  3: { count: 2, power: 2, radius: 4 },
  4: { count: 3, power: 2, radius: 4 },
  5: { count: 3, power: 3, radius: 5 },
};

export function levelOf(fruits: number): Level {
  return Math.max(1, LEVEL_FRUITS.filter((need) => fruits >= need).length) as Level;
}

export const lookOf = (level: Level): Look => LOOKS[level];

export const firesOf = (level: Level): Fires => FIRES[level];

/** ステージをクリアした後の木の実。足りない子も、次のステージの強さまで育つ */
export function fruitsAfterClear(fruits: number, stage: number): number {
  const next = Math.min(stage, LEVEL_FRUITS.length - 1);
  return Math.max(fruits, LEVEL_FRUITS[next] ?? 0);
}
