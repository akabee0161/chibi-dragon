/** 毎コマ、奥から順に「置く」と書くだけで描けるようにする。絵の部品は使い回す */
import { Container, Sprite, Texture } from 'pixi.js';

export interface Look {
  alpha?: number;
  scale?: number;
  turn?: number;
  /** 左右を裏返す */
  flip?: boolean;
  tint?: number;
}

export interface Painter {
  readonly layer: Container;
  begin(): void;
  /** 絵を、まん中が x・y に来るように置く */
  put(texture: Texture | undefined, x: number, y: number, look?: Look): void;
  /** 色の四角を、左上が x・y に来るように置く */
  box(x: number, y: number, w: number, h: number, color: number, alpha?: number): void;
  /** 使わなかった部品を隠す */
  end(): void;
}

export function createPainter(): Painter {
  const layer = new Container();
  const sprites: Sprite[] = [];
  let used = 0;
  const take = () => {
    let sprite = sprites[used];
    if (!sprite) {
      sprite = new Sprite();
      sprites.push(sprite);
      layer.addChild(sprite);
    }
    used++;
    sprite.visible = true;
    return sprite;
  };
  return {
    layer,
    begin() {
      used = 0;
    },
    put(texture, x, y, { alpha = 1, scale = 1, turn = 0, flip = false, tint = 0xffffff } = {}) {
      if (!texture) return;
      const sprite = take();
      sprite.texture = texture;
      sprite.anchor.set(0.5);
      sprite.scale.set(flip ? -scale : scale, scale);
      sprite.rotation = turn;
      sprite.tint = tint;
      sprite.alpha = alpha;
      sprite.position.set(
        Math.round(x - texture.width / 2) + texture.width / 2,
        Math.round(y - texture.height / 2) + texture.height / 2,
      );
    },
    box(x, y, w, h, color, alpha = 1) {
      const sprite = take();
      sprite.texture = Texture.WHITE;
      sprite.anchor.set(0);
      sprite.rotation = 0;
      sprite.tint = color;
      sprite.alpha = alpha;
      sprite.position.set(Math.round(x), Math.round(y));
      sprite.scale.set(Math.round(w) / Texture.WHITE.width, Math.round(h) / Texture.WHITE.height);
    },
    end() {
      for (const sprite of sprites.slice(used)) sprite.visible = false;
    },
  };
}
