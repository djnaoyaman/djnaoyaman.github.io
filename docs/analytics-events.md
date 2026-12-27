# MINA本体のGA4イベント

2026年12月28日改訂。共通の MINA Official を使用。計測の設定と拒否判定は `mina-analytics.js` に集約し、フッターの設定で明示的に許可されたときだけ読み込みます。制作・検証時に本番へ送信しません。

| イベント | 発火条件 | 固定項目 |
|---|---|---|
| page_view | トップ、プロフィール、シンボル、問い合わせの各ページ表示。404を除外 | site_id=mina、site_category=portal |
| site_transition | 登録済みの作品へのリンク選択。到着数とは分ける | target_site_id。図鑑とゲーム、くらんぽと吾妻鏡を区別 |
| select_filter | 作品分類の変更。初回表示・戻る操作・同じ分類の再選択を除外 | filter_name=project_theme、filter_value |
| share | 共有APIの正常終了、またはリンクのクリップボード書き込み成功 | method=native/copy_link、content_type=website、item_id=mina |

`analytics.js` はリンクを作品IDに置き換える処理のみ。旧 creator_site_visit と重複送信しません。健康情報へのリンク選択、入力内容、生の参照元、URLクエリは含めません。共有の取消・失敗・手動コピー案内は成功に含めません。作品別の実受信は本番公開後に、自然流入を使って確認します。
