# ちびドラゴンの そらのぼり

5〜8 歳の子が、指 1 本で遊べる縦スクロールシューティング。スマホのブラウザで動く。題は仮。

今あるのはステージ 1（森）だけ。

## 遊び方

| 操作 | スマホ | PC |
|---|---|---|
| ちびドラゴンを動かす | 画面のどこかを押して、指をずらす | マウスで押したまま動かす |
| 火の玉を出す | 自動で出る | 同じ |
| 止める | 右上のボタン | 同じ |

- 敵の中には、倒すと木の実を落とすものがいる。取って集めると、火の玉が強くなり、体も大きくなる
- ハートは 3 つ。敵や弾に当たると 1 つ減り、2 秒間は当たらない。全部なくなると、同じステージを最初からやり直す。強さは、やり直しても残る
- 途中のたまごを取ると、小鳥が仲間になり、いっしょに撃ってくれる
- 道中 → 大きなはち → 道中 → カブトムシ、の順に進む。カブトムシの突進は、来る所が赤くなって知らせる
- ページが裏に回ると止まる。強さや仲間は保存しないので、ページを開き直すと最初からになる

## 動かし方

Node.js 24.15 以上で動かす（使える版は `package.json` の `engines`）。

```sh
npm ci
npm run dev
```

| コマンド | すること |
|---|---|
| `npm test` | 規則・操作・画面・音のテスト |
| `npm run lint` | Biome の検査 |
| `npm run build` | 型の検査とビルド。`out/play/chibi-dragon` に出る |
| `npm run bot` | 自動で遊ばせて難しさを測る（約 40 秒）。結果は `docs/balance.md` |
| `npm run songs`（`-- 名前…` で選ぶ） | 曲と効果音を `tools/out/songs/*.wav` に書き出し、音量と音割れを測る |
| `npm run art` | 絵を描き直して `public/art/*.png` と `src/view/art.json` に書き出す |
| `node tools/shot.mjs 台本の名前…` | ビルドした物をヘッドレスブラウザで動かし、`tools/out/` に撮る。台本は `tools/shots.mjs` にある |
| `npx vite build --base ./ --outDir out-trial` | どの場所に置いても動く、試遊用の版を作る |

- 初めて撮る前に、`npx playwright-core install chromium` でブラウザを入れる
- 絵を書き出す前に、`python3 -m venv .venv && .venv/bin/pip install -r tools/art/requirements.txt` で Pillow を入れる
- アドレスに `?debug` を付けると、開発者ツールで `window.game` が使える（遊びの状態を見る・早送りする）

## 構成

| 場所 | 中身 |
|---|---|
| `src/rules/` | 遊びの規則。世界を 1 コマ進め、起きた出来事を返す。自動の遊び手もここ |
| `src/stages/` | ステージの表（敵がいつどこに出るか） |
| `src/flow.ts` | 画面の切り替わりと、引き継ぐ強さ・仲間 |
| `src/input.ts`・`src/clock.ts` | 指の動きと、1 コマの秒数 |
| `src/view/` | PixiJS の絵と、ボタンなどの画面 |
| `src/audio/` | 楽譜と、曲・効果音を鳴らす窓口 |
| `src/mml-fm-audio/` | FM 音源（別のリポジトリからのコピー。元の版は `UPSTREAM.md`） |
| `src/main.ts` | 全部のつなぎ合わせ |
| `tools/` | 絵の描画・難しさの測定・音の書き出し・撮影 |

## ライセンス

- PixiJS: `public/pixi-LICENSE.txt`
- 音色の一部（YMF825 由来）: `public/LICENSE-YMF825.txt`
