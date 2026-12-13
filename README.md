# 佐藤滉太 公式プロフィールサイト

GitHub Pages で公開している自己紹介サイトです。

公開URL: https://s1300200.github.io/

旅館の庭の写真と山並みの挿絵を使い、医療自然言語処理の研究と個人制作を紹介しています。

## 構成

```text
.
├── index.html
├── README.md
├── robots.txt
├── sitemap.xml
├── google89e9586c2d322157.html
└── assets
    ├── css
    │   └── styles.css
    ├── js
    │   └── main.js
    ├── seal.svg
    ├── favicon.png
    ├── apple-touch-icon.png
    ├── ryokan-hero.jpg
    ├── ryokan-room.webp
    ├── ryokan-bath.webp
    ├── ryokan-gate.webp
    ├── guest-*.webp
    ├── yamato.svg
    └── washi.svg
```

## 編集する場所

- `index.html`: ページ本文、SEOメタ情報、構造化データ
- `assets/css/styles.css`: レイアウト、色、レスポンシブ対応、スクロール演出
- `assets/js/main.js`: 背景写真の切り替え、研究と制作の横スクロール、GitHub一覧、おみくじ
- `assets/seal.svg`: ヘッダーとタブに使う「佐藤」の丸い紋。縦に並べた「佐」の最下部と「藤」のくさかんむりが同じ横線を使う。変更時は同じ図案で `favicon.png`（32px）と `apple-touch-icon.png`（180px）も書き出す
- `robots.txt`: 検索エンジン向けのクロール設定
- `sitemap.xml`: Search Console に登録するサイトマップ

## レイアウト

トップの写真はヘッダーの下から画面下端まで表示し、左下に氏名と大学名を日本語、英語の順にまとめる。スクロールすると自己紹介が現れる。

自己紹介と研究おみくじのみに `.framed` を適用し、中央に配置する。自己紹介の枠は文章の幅に合わせ、見出しは本文の上で中央揃えにする。研究おみくじは最大幅1,080pxで、760px以下では縦に並べる。「研究と制作」の月と山並みの挿絵は画面幅いっぱいに表示する。

## 実装済みの機能

- 「研究と制作」（`#work`）は写真、題名、使用技術を横一列に並べる。写真の両側の矢印を押すと、端末の視差設定にかかわらず約0.7秒かけて1件ずつ横に移動する。横スクロール、スワイプ、ドラッグ、左右キーにも対応し、縦スクロールはページの移動に使う。公開リポジトリへのリンクは題名に付ける。
- `assets/guest-*.webp` は旅館をイメージした生成画像。お茶、お酌、部屋食、広縁、夜の旅館の順に表示する。
- スマートフォン用の目次と、現在位置の表示
- GitHub API から公開リポジトリ一覧を自動表示
- ページ中央の「佐藤」の紋が消えると、名前と庭の写真が同時に現れる。
- 庭、和室、露天風呂、玄関の順に5秒間隔で背景を自動的に切り替える。端末の「視差効果を減らす」が有効な場合は拡大率を抑える。
- 和室、露天風呂、玄関は画像生成で作成した背景素材。
- スクロールに合わせた表示演出
- 日替わりの「研究おみくじ」
- Search Console 用の確認ファイル
- SEO向けの title、description、canonical、OGP、Person JSON-LD

## ローカル確認

```sh
python3 -m http.server 4173
```

ブラウザで `http://localhost:4173/` を開きます。

## 公開

このリポジトリは GitHub Pages のユーザーサイトです。

`main` ブランチの内容が `https://s1300200.github.io/` に公開されます。

## メモ

Search Console の所有権確認に使っている `google89e9586c2d322157.html` は削除しないでください。
