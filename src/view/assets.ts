/** 絵の読み込み。1 枚の横並びの絵を、コマごとに切り分ける */
import { Rectangle, Texture } from 'pixi.js';
import table from './art.json';

export type ArtName = keyof typeof table;
export type Art = Record<ArtName, Texture[]>;

function loadImage(file: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`絵を読み込めません: ${file}`));
    image.src = `${import.meta.env.BASE_URL}art/${file}`;
  });
}

export async function loadArt(): Promise<Art> {
  const entries = await Promise.all(
    Object.entries(table).map(async ([name, { file, w, h, frames }]) => {
      const { source } = Texture.from(await loadImage(file));
      source.scaleMode = 'nearest';
      const cut = (_: unknown, i: number) =>
        new Texture({ source, frame: new Rectangle(i * w, 0, w, h) });
      return [name, Array.from({ length: frames }, cut)] as const;
    }),
  );
  return Object.fromEntries(entries) as Art;
}
