# LBricks

[简体中文](README.zh-CN.md) · [English](README.md) · **日本語**

**モデルを回転させながら読める、ブロックの組み立てガイド。**

LEGO® セット番号でモデルを探し、一覧でパーツをそろえ、取り付け位置を好きな角度から確認できます。カラーと線画を切り替え、アニメーション付きの手順は再生し直せます。途中でページを閉じても、次回は続きから再開できます。

**[LBricks を開く](https://lambenthan.github.io/lbricks/?lang=ja)** · [ツリーハウス 21318 を試す](https://lambenthan.github.io/lbricks/?model=21318-1&lang=ja) · [ハッピープランツの操作動画（英語）](docs/media/walkthrough.mp4?raw=1)

## 大型モデル

[![LBricks で描画したタイタニック号。船体、デッキ、4 本の煙突が見える](docs/media/titanic.webp)](https://lambenthan.github.io/lbricks/?model=10294-1&lang=ja)

**[タイタニック号 10294](https://lambenthan.github.io/lbricks/?model=10294-1&lang=ja)** · ガイドのパーツ 9,114 個 · 全 2,583 ステップ

| [コロッセオ 10276](https://lambenthan.github.io/lbricks/?model=10276-1&lang=ja) | [ツリーハウス 21318](https://lambenthan.github.io/lbricks/?model=21318-1&lang=ja) |
| --- | --- |
| [![コロッセオのアーチと段状の観客席](docs/media/colosseum.webp)](https://lambenthan.github.io/lbricks/?model=10276-1&lang=ja) | [![ツリーハウスの枝葉、小屋、階段](docs/media/tree-house.webp)](https://lambenthan.github.io/lbricks/?model=21318-1&lang=ja) |
| ガイドのパーツ 9,060 個 · 全 3,631 ステップ | ガイドのパーツ 2,952 個 · 全 1,397 ステップ |

完全版には **1,451 のセット番号と 1,819 のコミュニティモデル**が収録されています。うち 1,364 モデルは組み立て手順付きで、455 モデルは完成形とパーツ一覧を確認できます。初めて試すなら、47 個のブロックを 12 ステップで組み立てるオリジナルの [森の小屋](https://lambenthan.github.io/lbricks/?model=little-cabin&lang=ja) が手頃です。

## 使い方

初期表示は英語です。カタログと組み立て画面のヘッダーから **简体中文、English、日本語** を切り替えられます。選んだ言語はブラウザーに保存され、組み立て中に切り替えても同じ手順を続けられます。コミュニティのセット名やパーツ名は LDraw の表記で表示される場合があります。

### 1. セットを探す

[セットカタログ](https://lambenthan.github.io/lbricks/?lang=ja#models) の検索欄に `21318` または **ツリーハウス** と入力します。Enter キーを押し、**組み立てガイドを開く** を選びます。テーマ、発売年、パーツ数でも絞り込めます。カードには手順数、または完成モデルを閲覧できることが表示されます。

![LBricks のホーム画面。タイタニック号のモデルとセット検索欄が見える](docs/media/catalog.ja.jpg)

### 2. パーツをそろえる

モデルを開き、**パーツを準備して始める** を選びます。3D ビューには現在のページのパーツが並び、一覧では名前、番号、必要数を確認できます。たとえばパーツ番号 `3023` で検索できます。一覧のパーツを選ぶと不足として記録し、もう一度選ぶと解除できます。準備ができたら **準備完了、組み立て開始** を押します。

![ツリーハウスのパーツ準備画面。3D で並べたパーツと検索できる一覧](docs/media/parts.ja.jpg)

### 3. 順番に組み立てる

- **追加パーツを見分ける。** カラーでは新しいパーツが色付きで、組み立て済みの部分は淡く表示されます。線画では新しいパーツを黄色で示します。モデル上の番号は **この手順で使うパーツ** の一覧と対応しています。
- **取り付けの向きを確かめる。** ドラッグで回転し、スクロールまたはピンチで拡大・縮小します。アニメーションのある手順は一時停止、スロー再生、再生し直しが可能です。**完成モデルを見る** で全体を確認し、**手順に戻る** で作業を続けます。
- **好きな手順に移動する。** 右下のボタンで次に進むか、**すべての手順** を開いて番号を指定します。進み具合と不足パーツの印はブラウザーに保存されます。同じモデルを開き、**手順 N から再開** を選びます。

![ツリーハウスの手順 1373。完成モデルと現在の作業手順を見比べられる（英語画面）](docs/media/step.en.jpg)

<details>
<summary>キーボードショートカット</summary>

| キー | 組み立て中の操作 |
| --- | --- |
| <kbd>←</kbd> / <kbd>→</kbd> | 前の手順 / 次の手順 |
| <kbd>Space</kbd> | 次の手順 |
| <kbd>R</kbd> | 手順を再生 |
| <kbd>O</kbd> | すべての手順を開く |
| <kbd>?</kbd> | 使い方を開く |

</details>

## ローカルで実行する

Node.js 22.22 以降を使います。リポジトリと [スターター ZIP](https://github.com/Lambenthan/lbricks/releases/download/models-v1/LBricks-Start.zip) にはビルド済みのアプリが含まれ、npm の依存関係をインストールせずに起動できます。

```sh
git clone https://github.com/Lambenthan/lbricks.git
cd lbricks
node start.mjs
```

[127.0.0.1:4174](http://127.0.0.1:4174/?lang=ja) を開きます。スターター版にはツリーハウスやハッピープランツなど 5 セットと、オリジナルの森の小屋があります。カタログの **インストール済みのみ** を選ぶと確認できます。全モデルを使うには [models-v1 の library.brk](https://github.com/Lambenthan/lbricks/releases/download/models-v1/library.brk) をダウンロードして `release/` に置き、サーバーを再起動します。

## ビルドと公開

静的サイトは **Next.js** で生成し、モデルはブラウザー上で **Three.js** を使って描画します。コミュニティモデルは必要になったときに読み込み、進み具合はブラウザーに保存されます。[ビルド、モデルパックの検証、GitHub Pages への公開（中国語）](docs/build-and-publish.md)

## 出典とライセンス

LBricks は Bygga と LDraw のコミュニティデータを基にした独立の学習プロジェクトで、LEGO Group とは関係ありません。手順はコミュニティ由来で、実物の組み立てによる認証はありません。アプリコードは [MIT ライセンス](LICENSE)、CAD モデルとパーツはそれぞれの原典のライセンス、接続・動作・組み立て視点の派生データは [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) に従います。

画像と動画は LBricks で収録しました。掲載モデルは Jens Brühl の [タイタニック号 10294](https://library.ldraw.org/omr/sets/1444)、Orion Pobursky の [コロッセオ 10276](https://library.ldraw.org/omr/sets/1381) と [ツリーハウス 21318](https://library.ldraw.org/omr/sets/1286) です。ここで配布するバージョンには CC BY 2.0 が適用されます。スターター版の [ハッピープランツ 10349](https://library.ldraw.org/omr/sets/4513) は **Chris Böhnke（KnightOfTarenta）** の作品で、[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) が適用されます。[モデルとパーツのクレジット](https://lambenthan.github.io/lbricks/ldraw/ATTRIBUTION.html) と [NOTICE](NOTICE) に出典とライセンスを収録しています。
