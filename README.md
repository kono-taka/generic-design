# Generic Design

無料で使える「ジェネリックSaaS」群（事業計画シミュレーター、ライフプランシミュレーター、Story Drive診断 など）で共有するデザインシステム。

- フレームワークに依存しない **CSSだけ**（トークン＝CSS変数 ＋ `gd-` で始まる部品クラス）
- React / Next.js + Tailwind / 単体HTML のどれからでも使える
- **CDN（jsDelivr）から読み込む**ので、このリポジトリを更新してタグを打つだけで全プロダクトに反映される
- 見本: [`docs/index.html`](docs/index.html)（`npm run docs` で表示）

## 使い方

### 1. 読み込む（全プロダクト共通）

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/kono-taka/generic-design@1/dist/generic-design.min.css">
<!-- 目次と現在地の動きが要るときだけ（任意） -->
<script src="https://cdn.jsdelivr.net/gh/kono-taka/generic-design@1/dist/generic-design.js" defer></script>
```

`@1` は「v1.x.x の最新」という意味。DSを更新すると、各プロダクトは作り直さずに見た目が変わる。

### 2. 部品を使う

```html
<section class="gd-card">
  <div class="gd-card__head"><h2 class="gd-card__title">売上</h2></div>
  <div class="gd-card__body">
    <div class="gd-grid">
      <label class="gd-field">
        <span class="gd-field__label">客単価</span>
        <span class="gd-input-wrap"><input class="gd-input gd-input--num"><span class="gd-input-wrap__unit">円</span></span>
        <span class="gd-field__note">目安 3,000円</span>
      </label>
    </div>
    <button class="gd-btn gd-btn--primary">保存</button>
  </div>
</section>
```

部品の一覧は `src/components.css` の見出しコメントと `docs/index.html` を参照。

v1.4.0 で足した部品（FPPJ から汎用にしたもの）: 切り替えスイッチ `gd-seg`、前へ・次へ `gd-stepper`、コピーする欄 `gd-copy`、項目と値 `gd-kv`、割合の帯 `gd-meter`、値つき凡例 `gd-legend--values`、ドーナツ `gd-donut`、開ける内訳 `gd-breakdown`、効き目の比べ図 `gd-tornado`、時期の帯 `gd-lanes`、できごとの札 `gd-tag`、年表 `gd-timeline`、濃淡の表 `gd-heat`、収支の式 `gd-flow`、空っぽ `gd-empty`、まとまり見出し `gd-group`、浮かぶボタン `gd-float`、下の結果バー `gd-dock`、取り消し `gd-toast`。

v1.4.1: 単位つきの入力欄は枠を外側が持ち、「万円/月」のような長い単位でも数字と重ならない。横に並べた欄（`gd-grid`・`gd-row`・`gd-entry`）は上下がずれない。年・月の欄（`gd-ym`）は `gd-grid` の中で自動で2列分になる。入力の行を並べる `gd-entries` / `gd-entry`（行の間に線は引かない）を追加。

### 3. プロダクトの色を変えたいとき

構造はそのまま、ブランド色だけ上書きする（ダーク側も忘れずに）。

```css
:root { --gd-accent: #5b6b8c; --gd-accent-strong: #48577a; --gd-accent-weak: #eceff5; }
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { --gd-accent: #aebbd6; --gd-accent-weak: #262b36; } }
:root[data-theme="dark"] { --gd-accent: #aebbd6; --gd-accent-weak: #262b36; }
```

### Tailwind v4（Next.js など）

`<link>` で読み込んだうえで、`globals.css` に Tailwind 用の対応表を足す。

```css
@import "tailwindcss";
@import "https://cdn.jsdelivr.net/gh/kono-taka/generic-design@1/dist/tailwind.css";
```

`bg-gd-surface` `text-gd-ink-muted` `rounded-gd-lg` `border-gd-line` などが使える。

### グラフ（recharts など）

SVG の `fill` / `stroke` には `"var(--gd-c-1)"` をそのまま渡せる。値そのものが必要なときは `dist/tokens.js` の `token()` を使う。

### テーマ

何もしなければ端末の設定（ライト/ダーク）に従う。固定したいときは `<html data-theme="light">` か `"dark"`。

## デザインの原則

見た目は、モノトーン×シンプルに、アース系の緑をひとさし。シンプル・ナチュラル・業務システムっぽくない・親しみやすいが新しい。

1. IT・会計・金融の知識がない「普通の人」が初見でわかることを最優先にする
2. **線の決まり**: 枠がある＝操作できる（入力欄・ボタン・選択肢・開閉）／下に点線＝押すと開く・その場で直せる（リンク・`gd-editable`）／枠なし＝見るだけ（カード・表・お知らせ・数字の箱は面の濃淡だけで分ける）
3. 役割は形で分ける: **入れる**＝四角い白い箱・**選ぶ**＝丸い印つき・**押す**＝丸いピル型に枠線のボタン（大事な操作だけ緑の塗り）
4. 影・太い帯・飾りは使わない。区切りは広めの余白と面の濃淡。地は白。ブロック（gd-card）は上のゆっくり流れる細い波線で区切り（中を区切るときは淡いグレーの線 `gd-divider`）、面で囲わない（囲いたい所だけ gd-card--panel）。線だけで区切るので、ブロックの見出しは大きく（--gd-text-head、26〜36px）
5. 色はアース系の緑1色。大事な操作だけ緑の塗り。削除は赤い文字。黒い下線は「今いる場所」（タブ）だけ
6. 日付は年月なら年・月のプルダウン（gd-ym）、日まで要るなら端末のカレンダー、期間は「〜」でつなぐ（gd-period）
7. 結果は「ひとことで言うと」の結論から。金額は「1億3,000万円」のように億・万で
8. 見ればわかる説明は書かない。用語の意味は「?」に入れる。絵文字は使わない
9. 未入力でもエラーで止めない・責めない。計算の根拠をいつでも辿れるようにする
10. グラフ色は淡い土の色。線は2px以上にし、数値ラベルか表を添える
11. 長いページは上に目次（gd-toc）。ホバーで丸い面、今いる項目に短い黒い下線（移るときは波打ちながら泳ぐ）。上に貼りつくと下に淡い境目の線。広い画面では右端に現在地の点（gd-rail）。動きは `dist/generic-design.js` を読み込むだけで付く
12. 動きは丁寧に、でも控えめに。速く出てゆっくり止まる（`--gd-ease-out`）。動かすのは位置・大きさ・透明度だけで、点滅・回転・大きなバウンスはしない。長さは `--gd-dur-fast / --gd-dur / --gd-dur-slow / --gd-dur-reveal`（140 / 240 / 420 / 680ms）。タブの下線のすべり・数字の更新（`data-gd-live`）・画面に入ったときの登場（`gd-reveal`）は `generic-design.js` が受け持つ。「視差効果を減らす」設定では動かさない
13. 画面は1カラムが基本。パソコンでもブロックを横に並べない（2カラムにするなら別の決まりを作ってから）

## 更新のしかた（版の決まり）

| 変更 | 版 | 各プロダクトへの反映 |
|---|---|---|
| 色の微調整・部品の追加・不具合修正 | `v1.0.0 → v1.1.0 / v1.0.1` | 自動（`@1` を読んでいるので） |
| クラス名の変更・削除、トークン名の変更 | `v2.0.0` | 各プロダクトが `@2` に書き換えたときだけ |

```bash
# 1. src/ を直して、見本（npm run docs）で確認
# 2. package.json の version を上げる（例 1.0.0 → 1.1.0）
npm version minor --no-git-tag-version
# 3. ビルドして main に push
npm run build && git commit -am "v1.1.0: ○○を追加" && git push
```

main に push すると GitHub Actions（`.github/workflows/release.yml`）が `v1.1.0` のタグを作り、jsDelivr のキャッシュを消すので、数分で全プロダクトに反映される。version を上げずに push した場合はタグを作らない（反映もされない）ので、文言の修正だけなどはそれで良い。

**決まりごと**: `@1` の間は、既存のクラス名・トークン名を消したり意味を変えたりしない（足すのはよい）。

## 使っているプロダクト

- 事業計画シミュレーター — `kono-taka/business-plan-simulator`
- ライフプランシミュレーター — `kono-taka/FPPJ`（移行予定）
- Story Drive診断 — `kono-taka/business-story-architect`（移行予定）
