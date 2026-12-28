/** 1 コマで進める最大の秒数。裏に回っていた間の分を、まとめて進めない */
const LONGEST_STEP = 0.05;

/** 前のコマから進める秒数。0〜0.05 */
export function stepSeconds(nowMs: number, lastMs: number): number {
  return Math.max(0, Math.min(LONGEST_STEP, (nowMs - lastMs) / 1000));
}
