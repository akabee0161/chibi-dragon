/** 進み具合を、ブラウザに残す。使えないブラウザでは、残さずに遊べる */
import type { FriendId } from './rules/types';

export interface Save {
  /** クリアした一番先のステージ。0 から */
  cleared: number;
  /** 木の実の合計 */
  fruits: number;
  friends: FriendId[];
}

export const EMPTY: Save = { cleared: 0, fruits: 0, friends: [] };

const KEY = 'chibi-dragon:save:v1';
const MOST = 9999;
/** 仲間を増やしてここに足し忘れると、型の検査で分かる */
const KNOWN: Record<FriendId, true> = {
  bird: true,
  ladybug: true,
  firefly: true,
  dragonfly: true,
  hummingbird: true,
};
const FRIENDS: readonly unknown[] = Object.keys(KNOWN);

/** 0 以上の整数だけを使う。大きすぎる数は、上限にそろえる */
const countOf = (value: unknown): number =>
  Number.isInteger(value) && (value as number) >= 0 ? Math.min(MOST, value as number) : 0;

const friendsOf = (value: unknown): FriendId[] =>
  Array.isArray(value)
    ? [...new Set(value.filter((id): id is FriendId => FRIENDS.includes(id)))]
    : [];

/** storage は、取り出すだけで例外になるブラウザがあるので、関数で受け取る */
export function loadSave(storage: () => Storage): Save {
  try {
    const found: Partial<Record<keyof Save, unknown>> = JSON.parse(storage().getItem(KEY) ?? '{}');
    return {
      cleared: countOf(found.cleared),
      fruits: countOf(found.fruits),
      friends: friendsOf(found.friends),
    };
  } catch {
    return { ...EMPTY, friends: [] };
  }
}

/** 残っている文字そのもの。別のタブが書き換えたかを知るために比べる。読めなければ null */
export function savedText(storage: () => Storage): string | null {
  try {
    return storage().getItem(KEY);
  } catch {
    return null;
  }
}

export function writeSave(storage: () => Storage, save: Save): void {
  try {
    storage().setItem(KEY, JSON.stringify(save));
  } catch {
    // 保存を禁止したブラウザや、いっぱいのとき。閉じると消えるだけで、遊びは続けられる
  }
}
