/** 曲と効果音を鳴らす窓口。音を使えないときは、無音のまま遊べるようにする */
import { FmAudio } from '../mml-fm-audio/packages/runtime/src/index.ts';
import { EFFECTS, type EffectId, SONGS, type SongId } from './songs';

export interface Sound {
  /** ボタンを押した操作の中で呼ぶ。1 回目は音の準備をし、次からは止まった音を動かし直す */
  unlock(): Promise<void>;
  /** 流す曲を変える。null なら止める。今と同じ曲なら、そのまま続ける */
  bgm(id: SongId | null): void;
  effect(id: EffectId): void;
  /** 曲も効果音も、今の所で止める */
  pause(): void;
  resume(): void;
}

const FADE_MS = 300;
/** 同じ効果音を続けて鳴らさない間隔。たくさん倒しても耳に痛くない */
const REST_MS = 50;

/** 押した操作の中で AudioContext を動かし始める。後からでは、鳴らないブラウザがある */
async function initAudio(): Promise<FmAudio> {
  const context = new AudioContext();
  context.resume().catch(() => {});
  try {
    return await FmAudio.init({ context });
  } catch (error) {
    await context.close().catch(() => {});
    throw error;
  }
}

export function createSound(init: () => Promise<FmAudio> = initAudio): Sound {
  let audio: FmAudio | undefined;
  let preparing: Promise<void> | undefined;
  let current: SongId | null = null;
  let paused = false;
  const loaded = new Map<string, ReturnType<FmAudio['load']>>();
  const playedAt = new Map<EffectId, number>();

  function load(from: FmAudio, mml: string) {
    const song = loaded.get(mml) ?? from.load(mml);
    loaded.set(mml, song);
    return song;
  }

  /** 止めているかどうかに、音源を合わせる */
  async function follow(): Promise<void> {
    if (!audio) return;
    try {
      if (paused) await (audio.context as AudioContext).suspend();
      else await audio.resume();
    } catch (error) {
      console.warn('音を動かせません', error);
    }
  }

  async function prepare(): Promise<void> {
    try {
      const ready = await init();
      ready.on('warning', (message) => console.warn('音:', message));
      // 音源は、画面が表に戻ると自分で動き出す。遊びを止めたままなら、その後で止め直す
      if (typeof document !== 'undefined') {
        document.addEventListener('visibilitychange', () => {
          if (paused) void follow();
        });
      }
      audio = ready;
      if (current) ready.playBgm(load(ready, SONGS[current]));
      if (paused) await follow();
    } catch (error) {
      console.warn('音を使えません', error);
    }
  }

  return {
    unlock() {
      if (!preparing) preparing = prepare();
      // 電話などで外から止められた音は、押した操作の中で動かし直す
      else if (!paused) void follow();
      return preparing;
    },
    bgm(id) {
      if (id === current) return;
      current = id;
      if (!audio) return;
      if (id) audio.playBgm(load(audio, SONGS[id]));
      else audio.stopBgm({ fadeMs: FADE_MS });
    },
    effect(id) {
      if (!audio || paused) return;
      const now = performance.now();
      if (now - (playedAt.get(id) ?? Number.NEGATIVE_INFINITY) < REST_MS) return;
      playedAt.set(id, now);
      audio.playSe(load(audio, EFFECTS[id]));
    },
    pause() {
      paused = true;
      void follow();
    },
    resume() {
      if (!paused) return;
      paused = false;
      void follow();
    },
  };
}
