import type { FmAudio } from '../mml-fm-audio/packages/runtime/src/index.ts';
import { EFFECTS, SONGS } from './songs';
import { createSound } from './sound';

/** 音源の代わり。頼まれたことだけを覚える */
function fakeAudio() {
  const log = {
    songs: [] as string[],
    effects: [] as string[],
    stopped: 0,
    suspended: 0,
    resumed: 0,
  };
  const audio = {
    load: (mml: string) => mml,
    playBgm: (mml: string) => log.songs.push(mml),
    playSe: (mml: string) => log.effects.push(mml),
    stopBgm: () => log.stopped++,
    on: () => () => {},
    resume: async () => log.resumed++,
    context: { suspend: async () => log.suspended++ },
  };
  return { log, audio: audio as unknown as FmAudio };
}

beforeEach(() => {
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it('準備に失敗しても、どの関数も例外を投げない', async () => {
  const sound = createSound(() => Promise.reject(new Error('使えない')));
  sound.bgm('title');
  await expect(sound.unlock()).resolves.toBeUndefined();
  sound.bgm('forest');
  sound.effect('pop');
  sound.pause();
  sound.resume();
  sound.bgm(null);
});

it('準備の前に頼んだ曲は、最後の 1 曲だけが準備の後に鳴る', async () => {
  const { log, audio } = fakeAudio();
  const sound = createSound(async () => audio);
  sound.bgm('title');
  sound.bgm('forest');
  await sound.unlock();
  expect(log.songs).toEqual([SONGS.forest]);
});

it('同じ曲を頼んでも鳴らし直さず、準備は 1 回だけ', async () => {
  const { log, audio } = fakeAudio();
  const init = vi.fn(async () => audio);
  const sound = createSound(init);
  await Promise.all([sound.unlock(), sound.unlock()]);
  sound.bgm('forest');
  sound.bgm('forest');
  sound.bgm('boss');
  sound.bgm(null);
  expect(init).toHaveBeenCalledTimes(1);
  expect(log.songs).toEqual([SONGS.forest, SONGS.boss]);
  expect(log.stopped).toBe(1);
});

it('曲を止めてから同じ曲を頼むと、始めから鳴る', async () => {
  const { log, audio } = fakeAudio();
  const sound = createSound(async () => audio);
  await sound.unlock();
  sound.bgm('forest');
  sound.bgm(null);
  sound.bgm('forest');
  expect(log.songs).toEqual([SONGS.forest, SONGS.forest]);
});

it('止めると音も止まり、再開すると続く。準備の途中で止めても同じ', async () => {
  const { log, audio } = fakeAudio();
  const sound = createSound(async () => audio);
  const ready = sound.unlock();
  sound.pause();
  await ready;
  expect(log.suspended).toBe(1);
  expect(log.resumed).toBe(0);
  sound.resume();
  expect(log.resumed).toBe(1);
  sound.pause();
  expect(log.suspended).toBe(2);
});

it('外から音を止められても、次にボタンを押すと戻る。止めている間は動かさない', async () => {
  const { log, audio } = fakeAudio();
  const sound = createSound(async () => audio);
  await sound.unlock();
  await sound.unlock();
  expect(log.resumed).toBe(1);
  sound.pause();
  await sound.unlock();
  expect(log.resumed).toBe(1);
});

it('画面が表に戻って音源が先に動き出しても、止めている間は止め直す', async () => {
  const page = new EventTarget();
  vi.stubGlobal('document', page);
  const { log, audio } = fakeAudio();
  const sound = createSound(async () => audio);
  await sound.unlock();
  sound.pause();
  page.dispatchEvent(new Event('visibilitychange'));
  expect(log.suspended).toBe(2);
});

it('倒した音は、0.05 秒以内に続けて鳴らさない', async () => {
  const { log, audio } = fakeAudio();
  let now = 1000;
  vi.spyOn(performance, 'now').mockImplementation(() => now);
  const sound = createSound(async () => audio);
  await sound.unlock();
  sound.effect('pop');
  now += 40;
  sound.effect('pop');
  sound.effect('fruit');
  now += 20;
  sound.effect('pop');
  expect(log.effects).toEqual([EFFECTS.pop, EFFECTS.fruit, EFFECTS.pop]);
});
