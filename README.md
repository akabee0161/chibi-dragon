# ちびドラゴンの そらのぼり (chibi-dragon)

ちびドラゴンが火の玉を撃ちながら空をのぼる、縦スクロールのシューティングゲームです。木の実を食べて大きくなり、助けた仲間と一緒に、森から星空へと進みます。5〜8歳を対象にしています。

*A vertical shooter for ages 5 to 8: a little dragon grows by eating fruit, rescues flying friends, and climbs from the forest to the stars. → [English README](README.en.md)*

▶ [遊ぶ](https://ankardo.com/play/chibi-dragon/)（スマホの縦向き・PC。無料で、広告も登録もありません）

<img src="https://ankardo.com/screenshots/chibi-dragon/02.png" width="280" alt="ちびドラゴンの そらのぼりの画面">

## 遊び方

- 画面を押したまま指をずらすと、ちびドラゴンが動く。火の玉は自動で出る
- 木の実を集めると、体が大きくなり、火の玉も強くなる
- たまごを取ると仲間が増え、一緒に連れて行ける
- ボスの大きな攻撃は、先に光る帯などで知らせる

## 開発

TypeScript と PixiJS で書いています。Node.js の 22 系（22.22.2 以上）か、24.15 以上を使います。

```bash
npm ci
npm run dev     # 開発サーバ
npm test        # テスト
npm run lint    # 書き方の検査
npm run build   # 型の検査とビルド
```

| 場所 | 中身 |
|---|---|
| `src/rules/` | 遊びの規則と、ボスの動き |
| `src/stages/` | 敵がいつどこに出るかの表 |
| `src/view/` | PixiJS での描画と、ボタンなどの画面 |
| `src/audio/` | 曲と効果音 |
| `tools/` | 絵の描画、難しさの測定、撮影 |

`develop` へのマージで確認用のプレビュー、`main` へのマージで本番に、GitHub Actions が公開します。

## 詳しい文書

- [開発の手引き](docs/development.md)：遊びの細かい決まりと、作り方・確かめ方
- [`docs/balance.md`](docs/balance.md)：難しさの目標と測定結果
- [`CLAUDE.md`](CLAUDE.md)：Claude が守る決まり

## ライセンスとクレジット

- PixiJS（MIT License）: [`public/pixi-LICENSE.txt`](public/pixi-LICENSE.txt)
- 曲の音色の一部: [`public/LICENSE-YMF825.txt`](public/LICENSE-YMF825.txt)
