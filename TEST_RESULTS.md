# テスト・レビュー記録

## 実行結果

開発時のJavaScript実行環境で calculate / mount と同一の関数定義を使用し、模擬DOMを含む次の19項目を実行して全件成功した。Node.js上でのファイル読み込み・実ブラウザテストはこの記録には含まれない。

- PASS: JST equals UTC
- PASS: start progress zero
- PASS: before start clamped
- PASS: midpoint progress
- PASS: initial duration 68d 11h 58m
- PASS: day boundary
- PASS: hour boundary
- PASS: minute boundary
- PASS: last millisecond not zero
- PASS: target reached
- PASS: after target clamped
- PASS: reload uses absolute time
- PASS: invalid interval rejected
- PASS: initial DOM render
- PASS: delayed tick recomputes
- PASS: visibility recovery
- PASS: pageshow completion message
- PASS: clock correction clears completion
- PASS: unsupported fullscreen disabled

## コードレビュー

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
- 端末時計の正確性と試験日程の公式確認
