# テスト・レビュー記録

## 実行結果

GitHubから読み戻した script.js と起算日時変更後の config.js / テストファイルをJavaScript実行環境でコンパイル・実行し、模擬DOMを含む22項目すべてが成功した。Node.js上でのファイル読み込み・実ブラウザテストはこの記録には含まれない。

- PASS: JST equals UTC
- PASS: start progress zero
- PASS: before start clamped
- PASS: midpoint progress
- PASS: previous exam start JST equals UTC
- PASS: initial duration 371 days
- PASS: one day elapsed progress
- PASS: day boundary
- PASS: hour boundary
- PASS: minute boundary
- PASS: last millisecond not zero
- PASS: target reached
- PASS: after target clamped
- PASS: fractional second conversion
- PASS: invalid interval rejected
- PASS: initial DOM render
- PASS: delayed tick recomputes
- PASS: visibility recovery
- PASS: pageshow completion message
- PASS: clock correction clears completion
- PASS: unsupported fullscreen disabled
- PASS: fresh mount reads current absolute time

## コードレビュー

初回レビュー後、再読み込みのテストが同一入力の自己比較だったため、具体的な期待値と再マウントによる検証に置き換えた。

- 端末のタイムゾーンによる解釈差を避けるため ISO 8601 オフセットを明示。
- 残り1msでも0秒を表示しないように切り上げ。
- 進捗の範囲を制限し、到達前の100%表示を防止。
- タイマー遅延、復帰、時刻補正時も絶対時刻から再計算。
- タイマーの多重登録を回避。終了メッセージの繰り返し通知を回避。
- 全画面API非対応時はボタンを無効化し、拒否時はメッセージを表示。
- CSSの可変文字サイズと等幅数字、狭い画面向けの折返しを実装。

## 未検証（NOT_RUN）

- 実ブラウザでの再読み込み、バックグラウンド復帰、BFCache、全画面操作
- Chrome / Edge / Firefox / Safari 実機互換性、iOS / Android
- 画面幅別の実レンダリング、フォントの実機表示、スクリーンリーダー
- GitHub Pagesの公開設定・配信確認
- 端末時計の正確性

起算日・開始時刻は国立高専機構の入試基本情報および沼津高専令和8年度学生募集要項で確認済み。目標日は機構の令和9年度本試験日と一致。目標の開始時刻は指定値を維持。
