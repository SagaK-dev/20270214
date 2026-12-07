# テスト・レビュー記録

## 今回の変更

- 日時の表示と計算を config.js に統一。
- 計算、書式、DOM描画、タイマー管理、全画面操作を分離。
- タイマー解除とイベント解除を実装。
- 全画面切替中はボタンを無効化し、成功・失敗のいずれでも復元。
- HTML/CSSの整形と未使用のfooter規則の削除。

## 実行結果

変更予定のJavaScriptとテストをJS実行環境で評価し、Node標準テスト・アサーションの代替ハーネスで以下の15ケースが成功した。実際のNode.jsテストランナーによる実行ではない。

- PASS: exam dates have explicit UTC offsets and span 371 days
- PASS: progress is clamped and proportional to elapsed time
- PASS: day, hour and minute boundaries
- PASS: fractional seconds are rounded up
- PASS: target and later times display zero
- PASS: invalid timestamp or interval is rejected
- PASS: progress formatting never reaches 100% early
- PASS: date labels are generated in JST
- PASS: initial render, delayed tick and visibility recovery use the clock
- PASS: focus and pageshow do not register duplicate timers
- PASS: completion and clock correction update the message
- PASS: fresh mount calculates the remaining time
- PASS: fullscreen is disabled on unsupported browsers
- PASS: fullscreen entry, exit and external exit synchronize the button
- PASS: fullscreen rejection restores the control

## 未検証

- Node.jsでの実行: `node --test tests/countdown.test.cjs`
- 実ブラウザでの再読み込み、バックグラウンド復帰、全画面操作
- ブラウザ間の互換性、画面幅ごとの描画、フォント、スクリーンリーダー
- GitHub Pagesの配信と端末時刻の正確性

目標日時・起算日時は従来の設定を維持。
