# mml-fm-audio（コピー）

このフォルダは、FM 音源ライブラリ mml-fm-audio のうち、ゲームが使う部分だけをコピーしたもの。

- コピー元：https://github.com/akabee0161/mml-fm-audio
- commit：a24ede62236c7c9a9f2d2e35354b13d00fc32dad
- コピーした日：2026-12-26

## ここでは直さない

このフォルダのファイルは直さない。直すときは本体のリポジトリで直してから、`npm run export:runtime -- <このフォルダ>` でコピーし直す（中身は入れ替わる）。

## 使い方

import の入口は `packages/runtime/src/index.ts`（`FmAudio`）。

```ts
import { FmAudio } from './mml-fm-audio/packages/runtime/src/index.ts';
```

`voices/LICENSE-YMF825.txt` は、YMF825 由来の音色の出典とライセンス全文。このフォルダに必ず含める。

## ゲーム側の前提

- Vite でビルドすること（音源の Worklet を `processor.ts?worker&url` で読み込むため）。
- tsconfig に `"allowImportingTsExtensions": true` が要る（import が `.ts` つきのため）。
- JSON の import のため `"resolveJsonModule": true` が要る。
