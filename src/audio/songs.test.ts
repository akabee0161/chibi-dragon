import { bundledVoices } from '../mml-fm-audio/packages/runtime/src/voices.ts';
import { parseMml, tickToSeconds } from '../mml-fm-audio/packages/sequencer/src/index.ts';
import { EFFECTS, SONGS } from './songs';

const BAR = 96 * 4;
const all = Object.entries({ ...SONGS, ...EFFECTS });
const secondsOf = (mml: string) => {
  const { tempos, length } = parseMml(mml);
  return tickToSeconds(tempos, length);
};

it.each(all)('%s の楽譜に、解析のエラーがない', (_, mml) => {
  expect(parseMml(mml).errors).toEqual([]);
});

it.each(all)('%s は、同梱にない音色を使わない（使うと無音になる）', (_, mml) => {
  const bundled = new Set(bundledVoices().map(({ program }) => program));
  const events = parseMml(mml).tracks.flatMap((track) => track.events);
  const used = events.flatMap((event) => (event.type === 'note' ? [event.program] : []));
  expect(used.filter((program) => !bundled.has(program))).toEqual([]);
});

it('クリアの曲のほかは、繰り返す', () => {
  const looping = Object.entries(SONGS)
    .filter(([, mml]) => parseMml(mml).loopStart !== null)
    .map(([id]) => id);
  expect(looping).toEqual(['title', 'forest', 'boss']);
});

it.each(Object.entries(SONGS))('%s は、どのパートも同じ長さで、小節の切れ目で終わる', (_, mml) => {
  const song = parseMml(mml);
  for (const { name, length } of song.tracks) expect(length, name).toBe(song.length);
  expect(song.length % BAR).toBe(0);
});

it('森は 16 小節以上、クリアは 4 小節', () => {
  expect(parseMml(SONGS.forest).length).toBeGreaterThanOrEqual(16 * BAR);
  expect(parseMml(SONGS.clear).length).toBe(4 * BAR);
});

it('題、森、ボスの順に速い', () => {
  const [title = 0, forest = 0, boss = 0] = [SONGS.title, SONGS.forest, SONGS.boss].map(
    (mml) => parseMml(mml).tempos[0]?.bpm ?? 0,
  );
  expect(title).toBeLessThan(forest);
  expect(forest).toBeLessThan(boss);
});

it('効果音は短い。何度も鳴る pop と fruit は 0.3 秒以内', () => {
  for (const [id, mml] of Object.entries(EFFECTS)) {
    const most = id === 'pop' || id === 'fruit' ? 0.3 : 1.5;
    expect(secondsOf(mml), id).toBeLessThanOrEqual(most);
    expect(secondsOf(mml), id).toBeGreaterThan(0);
  }
});
