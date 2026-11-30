# レシート家計簿

レシートの写真から品目ごとにカテゴリ分けして記録する家計簿（予算・固定費の自動記録・iPhone/PC 同期）。

## 構成
- `index.html` … アプリ本体（ビルド不要）
- `api/data.js` … 同期用 API（Vercel Functions + Neon Postgres）
- `api/scan.js` … レシート読み取り API（Claude API）
- `manifest.json` / `sw.js` / `icons/` … ホーム画面追加・オフライン用

## Vercel の設定
1. このリポジトリを Vercel で Import（Framework Preset は「Other」）
2. 「Storage」→「Neon」（Free プラン）を作成してこのプロジェクトに Connect（`DATABASE_URL` が自動で入ります）
3. 「Settings」→「Environment Variables」に読み取り用のキーを追加
   - 無料: `GEMINI_API_KEY`（Google AI Studio で発行。あればこちらを優先）
   - 有料: `ANTHROPIC_API_KEY`
   - 任意: `ANTHROPIC_MODEL`（既定 `claude-sonnet-5-5`）、`SCAN_DAILY_LIMIT`（1日の読み取り上限、既定 60）
4. Redeploy

## 使い方
- 「予算」タブの下で同期コードを作る（レシート読み取りにも必要）。2台目は同じコードを入力して「接続」
- 以前のデータは「ファイルから取り込む」で取り込めます
