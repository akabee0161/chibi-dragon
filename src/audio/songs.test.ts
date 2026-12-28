import { bundledVoices } from '../mml-fm-audio/packages/runtime/src/voices.ts';
import { parseMml, tickToSeconds } from '../mml-fm-audio/packages/sequencer/src/index.ts';
import { EFFECTS, SONGS } from './songs';

const BAR = 96 * 4;
/** 雲の曲だけ 3 拍子 */
const barOf = (id: string) => (id === 'cloud' ? 96 * 3 : BAR);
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
  expect(looping).toEqual(['title', 'forest', 'cloud', 'storm', 'snow', 'star', 'boss']);
});

it.each(Object.entries(SONGS))('%s は、どのパートも同じ長さで、小節の切れ目で終わる', (id, mml) => {
  const song = parseMml(mml);
  for (const { name, length } of song.tracks) expect(length, name).toBe(song.length);
  expect(song.length % barOf(id)).toBe(0);
});

it('ステージの曲は 16 小節以上、クリアは 4 小節', () => {
  for (const id of ['forest', 'cloud', 'storm', 'snow', 'star'] as const) {
    expect(parseMml(SONGS[id]).length, id).toBeGreaterThanOrEqual(16 * barOf(id));
  }
  expect(parseMml(SONGS.clear).length).toBe(4 * BAR);
});

it('題、雲、雪、森、星、嵐、ボスの順に速い', () => {
  const order = ['title', 'cloud', 'snow', 'forest', 'star', 'storm', 'boss'] as const;
  const speeds = order.map((id) => parseMml(SONGS[id]).tempos[0]?.bpm ?? 0);
  expect(speeds).toEqual([...new Set(speeds)].sort((a, b) => a - b));
});

it('効果音は短い。何度も鳴る物は 0.3 秒以内', () => {
  for (const [id, mml] of Object.entries(EFFECTS)) {
    const most = ['pop', 'fruit', 'poof', 'crack', 'swat'].includes(id) ? 0.3 : 1.5;
    expect(secondsOf(mml), id).toBeLessThanOrEqual(most);
    expect(secondsOf(mml), id).toBeGreaterThan(0);
  }
});

it('遊びの出来事に、効果音がある', () => {
  const wanted = ['poof', 'wind', 'thunder', 'crack', 'swat', 'flame'];
  expect(Object.keys(EFFECTS)).toEqual(expect.arrayContaining(wanted));
});

it.each(Object.entries(EFFECTS))('%s は、同時に 4 音まで', (_, mml) => {
  const notes = parseMml(mml).tracks.flatMap(({ events }) =>
    events.flatMap((event) => (event.type === 'note' ? [event] : [])),
  );
  for (const { tick } of notes) {
    const together = notes.filter((note) => note.tick <= tick && tick < note.tick + note.gate);
    expect(together.length).toBeLessThanOrEqual(4);
  }
});
