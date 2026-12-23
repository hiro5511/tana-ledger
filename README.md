# 棚帳 Tana

個人経営のレストラン、バー、カフェ向けの、ログイン不要な在庫・売上メモです。棚卸しで数えた数量から **在庫代金** を出し、日々の **売上** と **仕入れ** を並べて、月の **推定原価率** を確認できます。データはブラウザの `localStorage` にだけ残ります。

公開デモ: https://tana-ledger078.apps.grok.bot

A local-first ledger for independent restaurants, bars, and cafes. Count stock on a phone, see inventory value, log daily sales and purchases, and read an estimated monthly cost ratio. No account, no server.

Live demo: https://tana-ledger078.apps.grok.bot

## 何を解決するか / The problem

小さな店では、月末の棚卸しが紙と表計算に分かれがちです。仕入れ額だけを見ると、まとめ買いの週は原価が高く見え、在庫を食い潰した週は安く見えます。Tana は期首在庫・仕入れ・現在庫をつないで、その月に実際に減った在庫を推定原価として出します。

Small shops often split stocktake notes from the sales book. Purchases alone make a restock week look expensive and a thin walk-in look cheap. Tana ties opening stock, purchases, and the current count together so the month's estimated cost follows what left the shelf.

## 機能 / Features

- 日本語 UI が初期値。ヘッダーの **JA / EN** で切り替え
- Japanese UI by default, with a one-tap JA / EN switch
- 3画面: サマリー / 日次売上・仕入れ / 棚卸し・在庫代金
- Three views: Summary, Daily sales & purchases, Stocktake
- 大きな `+` / `−` と直接入力によるスマホ棚卸し
- Large plus/minus controls and direct quantity entry for phone stocktakes
- 発注点以下の欠品アラート
- Low-stock alerts at or below each item's reorder point
- 架空のデモデータ（灯台ビストロ）。「デモデータを読み込む」「空の状態から始める」
- Clearly labeled fictional demo data (Lighthouse Bistro), plus Load demo / Start blank
- JSON バックアップの書き出し・読み込み、日次と在庫の CSV 書き出し
- JSON backup export/import and CSV export for daily entries and inventory
- ライト / ダーク / 端末設定
- Light, dark, or system theme

## 原価率の式 / Cost-ratio formula

```
推定原価 = 期首在庫代金 + その月の仕入れ合計 − 現在の在庫代金
推定原価率 = 推定原価 ÷ その月の売上合計
```

```
Estimated COGS = opening inventory value + purchases this month − current inventory value
Estimated cost ratio = estimated COGS ÷ sales this month
```

在庫代金は `数量 × 仕入れ単価` の合計です。売上が 0 の月は割り算をせず、原価率を表示しません。客単価は `月間売上 ÷ 客数` で、客数が 0 のときは出しません。

Inventory value is the sum of `quantity × unit cost`. A month with zero sales does not divide, so the ratio stays blank. Spend per guest is `monthly sales ÷ guest count`, and stays blank when the guest count is zero.

期首在庫は各品目の「期首在庫数」です。月初に数えた数量を入れておくと、その月の推定原価が安定します。

Opening inventory comes from each item's opening quantity. Set those counts at the start of the month so the estimate stays meaningful.

## セットアップ / Local setup

Node.js 20 以降が必要です。

```bash
npm install
npm test
npm run dev
```

本番ビルド:

```bash
npm run build
npm run preview
```

開発サーバーは通常 `http://localhost:5173` で開きます。

## データの扱い / Data

- 保存先は利用中のブラウザだけです。別端末とは自動同期しません。
- Data stays in the current browser. It does not sync across devices.
- 機種変更やブラウザ削除の前に JSON バックアップを書き出してください。
- Export a JSON backup before switching devices or clearing site data.
- デモの店名・品目はすべて架空です。実在の店舗名や個人データは入れていません。
- Demo shop and item names are fictional. No real business or personal data is included.

## License

MIT. See [LICENSE](./LICENSE).
