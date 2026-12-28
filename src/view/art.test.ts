import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { inflateSync } from 'node:zlib';

interface Entry {
  file: string;
  w: number;
  h: number;
  frames: number;
}

/** 名前 → [幅, 高さ, コマ数] */
const WANTED: Record<string, [number, number, number]> = {
  'dragon-back-1': [40, 40, 4],
  'dragon-back-2': [56, 52, 4],
  'dragon-back-3': [76, 68, 4],
  'dragon-front-1': [40, 40, 4],
  'dragon-front-2': [56, 52, 4],
  'dragon-front-3': [76, 68, 4],
  'dragon-dizzy-1': [40, 40, 1],
  'dragon-dizzy-2': [56, 52, 1],
  'dragon-dizzy-3': [76, 68, 1],
  bee: [24, 24, 2],
  'bee-shooter': [24, 24, 2],
  'big-bee': [56, 56, 2],
  beetle: [88, 80, 4],
  egg: [24, 28, 2],
  'bird-back': [24, 24, 2],
  'bird-front': [24, 24, 2],
  fruit: [14, 14, 1],
  'big-fruit': [28, 28, 1],
  'fire-1': [8, 10, 1],
  'fire-2': [10, 12, 1],
  'fire-3': [12, 14, 1],
  feather: [8, 10, 1],
  'ladybug-back': [24, 24, 2],
  'ladybug-front': [24, 24, 2],
  'firefly-back': [24, 28, 2],
  'firefly-front': [24, 28, 2],
  petal: [10, 10, 1],
  glow: [10, 10, 2],
  butterfly: [28, 24, 2],
  'cloud-bit': [10, 10, 1],
  'twin-butterfly': [48, 40, 4],
  cover: [48, 36, 2],
  swan: [96, 72, 4],
  'swan-fly': [96, 72, 2],
  'swan-feather': [12, 18, 1],
  bat: [26, 20, 2],
  'big-bat': [64, 48, 4],
  'eagle-owl': [88, 80, 4],
  bolt: [40, 71, 2],
  'wind-arrow': [24, 16, 1],
  'cloud-far': [240, 426, 1],
  'cloud-near': [240, 426, 1],
  'storm-far': [240, 426, 1],
  'storm-near': [240, 426, 1],
  'dragonfly-back': [28, 24, 2],
  'dragonfly-front': [28, 24, 2],
  'hummingbird-back': [24, 24, 2],
  'hummingbird-front': [24, 24, 2],
  needle: [6, 14, 1],
  nectar: [8, 8, 1],
  longtail: [22, 20, 2],
  'longtail-pair': [34, 24, 2],
  'big-longtail': [64, 56, 4],
  'mid-longtail': [44, 38, 4],
  'ice-eagle': [104, 80, 4],
  ice: [40, 32, 2],
  swallow: [28, 24, 2],
  'dark-dragon': [56, 52, 4],
  'night-dragon': [128, 104, 4],
  'night-dragon-happy': [128, 104, 2],
  flame: [100, 71, 2],
  'snow-far': [240, 426, 1],
  'snow-near': [240, 426, 1],
  'star-far': [240, 426, 1],
  'star-near': [240, 426, 1],
  'foe-shot': [10, 10, 1],
  heart: [14, 14, 2],
  star: [12, 12, 1],
  'forest-far': [240, 426, 1],
  'forest-near': [240, 426, 1],
};

const root = fileURLToPath(new URL('../../', import.meta.url));

function loadArtTable(): Record<string, Entry> {
  const path = `${root}src/view/art.json`;
  return existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : {};
}

const art = loadArtTable();
const png = (name: string) => readFileSync(`${root}public/art/${art[name]?.file}`);

/** 8 ビット RGBA の PNG を、行ごとの画素に開く */
function rows(file: Buffer): Buffer[] {
  const width = file.readUInt32BE(16);
  const height = file.readUInt32BE(20);
  expect([file[24], file[25]]).toEqual([8, 6]);
  const parts: Buffer[] = [];
  for (let at = 8; at < file.length; ) {
    const size = file.readUInt32BE(at);
    if (file.toString('latin1', at + 4, at + 8) === 'IDAT') {
      parts.push(file.subarray(at + 8, at + 8 + size));
    }
    at += size + 12;
  }
  const raw = inflateSync(Buffer.concat(parts));
  const stride = width * 4;
  const out: Buffer[] = [];
  for (let y = 0; y < height; y++) {
    const start = y * (stride + 1);
    const filter = raw[start];
    const line = Buffer.from(raw.subarray(start + 1, start + 1 + stride));
    const up = out[y - 1];
    for (let i = 0; i < stride; i++) {
      const a = i >= 4 ? (line[i - 4] ?? 0) : 0;
      const b = up?.[i] ?? 0;
      const c = i >= 4 ? (up?.[i - 4] ?? 0) : 0;
      const p = a + b - c;
      const [pa, pb, pc] = [Math.abs(p - a), Math.abs(p - b), Math.abs(p - c)];
      const paeth = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      const add = [0, a, b, (a + b) >> 1, paeth][filter ?? 0] ?? 0;
      line[i] = ((line[i] ?? 0) + add) & 255;
    }
    out.push(line);
  }
  return out;
}

it('決めた名前の絵だけがある', () => {
  expect(Object.keys(art).sort()).toEqual(Object.keys(WANTED).sort());
});

it.each(Object.entries(WANTED))('%s の大きさとコマ数が合う', (name, [w, h, frames]) => {
  expect(art[name]).toMatchObject({ w, h, frames });
  const file = png(name);
  expect([file.readUInt32BE(16), file.readUInt32BE(20)]).toEqual([w * frames, h]);
});

const GROUNDS = Object.keys(WANTED).filter((name) => /-(far|near)$/.test(name));

it.each(GROUNDS)('%s は縦につなげても切れ目が目立たない', (name) => {
  const lines = rows(png(name));
  const [first, last] = [lines[0], lines.at(-1)];
  let different = 0;
  for (let x = 0; x < 240; x++) {
    const pixel = (line?: Buffer) => line?.subarray(x * 4, x * 4 + 4).toString('hex');
    if (pixel(first) !== pixel(last)) different++;
  }
  expect(different / 240).toBeLessThanOrEqual(0.15);
});
