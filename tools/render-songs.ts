/**
 * 曲と効果音を、ブラウザを使わずに WAV に書き出し、大きさと音割れを測る。
 * 使い方: npm run songs [曲の名前…] → tools/out/songs/<名前>.wav
 * --parts を付けると、書き出さずに、始めの 12 秒のパートごとの大きさを測る
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { EFFECTS, SONGS } from '../src/audio/songs';
import { MIX_GAIN } from '../src/mml-fm-audio/packages/engine/src/tables.ts';
import {
  MAX_VOICES,
  SE_VOICES,
  VoicePool,
} from '../src/mml-fm-audio/packages/engine/src/voicePool.ts';
import { bundledVoices } from '../src/mml-fm-audio/packages/runtime/src/voices.ts';
import {
  parseMml,
  tickToSeconds,
  volumeGain,
} from '../src/mml-fm-audio/packages/sequencer/src/index.ts';

const RATE = 44_100;
const TAIL_SECONDS = 1.5;
const PART_SECONDS = 12;

interface Action {
  at: number;
  run: () => void;
}

/** 曲を 1 回だけ鳴らした、左右の波形と、足りなくなったときも含む同時発音数 */
function render(mml: string, voices: number, part?: string) {
  const song = parseMml(mml);
  if (song.errors.length > 0) throw new Error(JSON.stringify(song.errors));
  const pool = new VoicePool(RATE, voices);
  for (const { program, voice } of bundledVoices()) {
    pool.register(program, voice as Parameters<VoicePool['register']>[1]);
  }
  const frameAt = (tick: number) => Math.round(tickToSeconds(song.tempos, tick) * RATE);
  const actions: Action[] = [];
  let id = 0;
  for (const { name, events } of song.tracks) {
    if (part && name !== part) continue;
    let last = 0;
    for (const event of events) {
      const at = frameAt(event.tick);
      if (event.type === 'note') {
        const { program, note, pan, bend } = event;
        const now = ++id;
        last = now;
        const gain = volumeGain(event.volume);
        actions.push({ at, run: () => pool.noteOn(now, program, note, pan, gain, bend) });
        actions.push({ at: frameAt(event.tick + event.gate), run: () => pool.noteOff(now) });
      } else {
        const now = last;
        if (event.type === 'bend') {
          actions.push({ at, run: () => pool.setPitchBend(now, event.cents) });
        } else {
          actions.push({ at, run: () => pool.setVolume(now, volumeGain(event.volume)) });
        }
      }
    }
  }
  const whole = frameAt(song.length) + Math.round(TAIL_SECONDS * RATE);
  const length = part ? Math.min(whole, PART_SECONDS * RATE) : whole;
  actions.push({ at: length, run: () => {} });
  actions.sort((a, b) => a.at - b.at);
  const [left, right] = [new Float32Array(length), new Float32Array(length)];
  let [done, most] = [0, 0];
  for (const { at, run } of actions) {
    if (at > length) break;
    pool.render(left, right, done, at);
    done = at;
    run();
    most = Math.max(most, pool.activeCount);
  }
  return { left: left.map((v) => v * MIX_GAIN), right: right.map((v) => v * MIX_GAIN), most };
}

function toWav(left: Float32Array, right: Float32Array): Buffer {
  const file = Buffer.alloc(44 + left.length * 4);
  file.write('RIFF', 0);
  file.writeUInt32LE(file.length - 8, 4);
  file.write('WAVEfmt ', 8);
  file.writeUInt32LE(16, 16);
  file.writeUInt16LE(1, 20);
  file.writeUInt16LE(2, 22);
  file.writeUInt32LE(RATE, 24);
  file.writeUInt32LE(RATE * 4, 28);
  file.writeUInt16LE(4, 32);
  file.writeUInt16LE(16, 34);
  file.write('data', 36);
  file.writeUInt32LE(file.length - 44, 40);
  const level = (value: number) => Math.round(Math.max(-1, Math.min(1, value)) * 32767);
  left.forEach((value, i) => file.writeInt16LE(level(value), 44 + i * 4));
  right.forEach((value, i) => file.writeInt16LE(level(value), 46 + i * 4));
  return file;
}

/** 表の 1 行を書き出す */
function report(name: string, { left, right, most }: ReturnType<typeof render>): void {
  let [peak, power] = [0, 0];
  for (const side of [left, right]) {
    for (const value of side) {
      peak = Math.max(peak, Math.abs(value));
      power += value * value;
    }
  }
  const loudness = (10 * Math.log10(power / (left.length * 2))).toFixed(1);
  const seconds = (left.length / RATE).toFixed(1);
  console.log(`| ${name} | ${seconds} | ${peak.toFixed(2)} | ${loudness} | ${most} |`);
}

const args = process.argv.slice(2);
const wanted = args.filter((arg) => !arg.startsWith('--'));
const folder = 'tools/out/songs';
mkdirSync(folder, { recursive: true });
console.log(
  '| 名前 | 秒 | いちばん大きい振れ | 平均の大きさ (dB) | 同時発音 |\n|---|---|---|---|---|',
);
const groups = [
  { list: SONGS, voices: MAX_VOICES },
  { list: EFFECTS, voices: SE_VOICES },
];
for (const { list, voices } of groups) {
  for (const [name, mml] of Object.entries(list)) {
    if (wanted.length > 0 && !wanted.includes(name)) continue;
    if (args.includes('--parts')) {
      for (const { name: part } of parseMml(mml).tracks) {
        report(`${name} の ${part}`, render(mml, voices, part));
      }
      continue;
    }
    const sound = render(mml, voices);
    report(name, sound);
    writeFileSync(join(folder, `${name}.wav`), toWav(sound.left, sound.right));
  }
}
