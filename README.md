# 20270214

国立高等専門学校入学者選抜-学力検査による入学者選抜までのカウントダウン（非公式・個人用）。

## 仕様

- 目標：2027-02-14T09:30:00+09:00（UTC 2027-02-14 00:30）
- 起算：2026-02-08T09:30:00+09:00（令和8年度学力検査本試験開始）
- 全期間：371日
- 日程出典：[国立高専機構 入試基本情報](https://www.kosen-k.go.jp/marksheet)、[沼津高専 令和8年度学生募集要項 p.5](https://www.numazu-ct.ac.jp/wp-content/uploads/2025/09/r8gakuseiboshuuyoko.pdf#page=10)
- 経過率＝起算からの経過時間 ÷ 全期間 × 100（0〜100%）。到達までは表示上99.99%以下。
- 残秒は切り上げ、終了後は0。端末時刻から毎回再計算。
- 白黒、教科書体優先のローカルフォント、全画面表示（対応ブラウザのみ）。フォント未導入の場合は代替書体。
- 外部ライブラリ・サーバー・個人情報収集なし。

## 使用方法

index.html をブラウザで開く。時刻自動同期を推奨。試験日程自体は公式募集要項を確認すること。

## GitHub Pages

Settings → Pages → Source: Deploy from a branch → main → /(root) → Save。
公開予定URL: https://sagak-dev.github.io/20270214/
公開設定とデプロイ成功は別途確認する。

## テスト

Node.js 22 以降で `node --test tests/countdown.test.cjs` を実行する。追加パッケージ不要。
結果・未検証範囲は [TEST_RESULTS.md](TEST_RESULTS.md)、開発規約は [AGENTS.md](AGENTS.md) を参照。

## 構成

- `config.js`：試験日時、タイムゾーン、終了文言。日時はここだけを編集する。
- `script.js`：時間計算、表示、タイマー管理、全画面操作。
- `index.html` / `style.css`：画面構造とスタイル。
- `tests/countdown.test.cjs`：計算と模擬DOMのテスト。
- `TEST_RESULTS.md`：確認済み・未確認事項。

ビルド工程は不要。ローカルで index.html を直接開くこともできる。
