import type { Move } from './rules/types';

export interface Input {
  /** 前に呼んでからの指の動き（論理画面の大きさ）を返し、0 に戻す */
  take(): Move;
  /** 押したままの指を忘れる。押し直すまで効かない */
  reset(): void;
  dispose(): void;
}

/** 指 1 本の動き。scale は、論理画面の 1 が CSS の何 px かを返す */
export function createInput(target: HTMLElement, scale: () => number): Input {
  let finger: { id: number; x: number; y: number } | null = null;
  let moved = { dx: 0, dy: 0 };
  const listening = new AbortController();
  const { signal } = listening;

  target.addEventListener(
    'pointerdown',
    ({ pointerId, clientX, clientY, target: pressed }) => {
      if (finger) return;
      // ボタンの上の指を取ると、ボタンが押せなくなる
      if (pressed instanceof Element && pressed.closest('button')) return;
      finger = { id: pointerId, x: clientX, y: clientY };
      // 指が画面の外へ出ても、離したことが分かるようにする
      if (target.isConnected) target.setPointerCapture?.(pointerId);
    },
    { signal },
  );
  target.addEventListener(
    'pointermove',
    ({ pointerId, clientX, clientY }) => {
      if (finger?.id !== pointerId) return;
      moved.dx += (clientX - finger.x) / scale();
      moved.dy += (clientY - finger.y) / scale();
      finger.x = clientX;
      finger.y = clientY;
    },
    { signal },
  );
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) {
    target.addEventListener(
      type,
      ({ pointerId }) => {
        if (finger?.id === pointerId) finger = null;
      },
      { signal },
    );
  }

  const reset = () => {
    finger = null;
    moved = { dx: 0, dy: 0 };
  };
  return {
    take() {
      const last = moved;
      moved = { dx: 0, dy: 0 };
      return last;
    },
    reset,
    dispose() {
      listening.abort();
      reset();
    },
  };
}
