# MINA

ずーっと、あれも、これも。

MINAの29のWORLD（独立したWebサイト）をつなぐポートフォリオ。公開先は https://djnaoyaman.github.io/ 。MIXWELLは作者自身の実践として紹介します。吉田ファームは対象外です。

## 公開面と共通デザイン

- `/`：WORLDS / JOURNAL / ABOUT。29の点が線へつながり、作者の視点を表す軽量SVGアニメーション。
- `/profile.html`：制作姿勢を短く紹介。作品一覧はトップのWORLDSへ集約。旧プロフィールURLと各フラグメントは維持。
- `/404.html`：深い未知のURLにもルート相対参照で対応。noindex、復帰導線つき。
- `maisons.css` は互換性のためファイル名を維持した共通スタイル。名称はWORLDS。`profile.css`、`subpages.css`は配下の読み物レイアウト。
- `#worlds`が新しい入口。`#projects`と`#maisons`の既存リンクも維持。

アイボリー `#f7f6f2`、墨色 `#282823`、淡グレーを基調に統一。29作品自身の画像・色・名前は変更しません。掲載ロゴの出典とハッシュは `docs/world-logos.json`。

## ブランド素材

`tools/build-mark.py` がフォントからの自動切り出しではない手設計MINAシンボルを生成。M・I・N・Aの4文字をひとつの王冠型に構成し、通常版と小サイズ版で余白を光学調整しています。

`python tools/render-assets.py` でSVG、16/32/48 PNG、4サイズICO、180 Apple Touch Icon、192/512通常・maskable、Safari pinned、および1200×630のトップ/プロフィール/404共有画像を再生成。PillowとNoto Sans CJK・Liberation Serifを使用します。共有画像の原稿は `tools/render-share-card.py`、制作確認は `assets-source/share-card.html`（noindex）。

アイコンは不透明アイボリー、maskableは中央80%の安全円に収容。SVG faviconは明暗に追従。メタデータとmanifestの版番号は同時更新します。

## 動き・操作

`world-atlas.js` は外部依存なし。29の実サイトへのリンク、キーボードフォーカス、タッチ可能なテキスト一覧、再生ボタン、画面外/非表示時の一時停止、幅変更、履歴復帰に対応。動きを減らす設定とJavaScript無効時は完成図。派手な点滅や無限ループ、本文を隠すイントロはありません。

既存の4分野フィルターはURLの `?theme=` と履歴に対応。共有は正規URL、コピー失敗とキャンセルを処理。旧本文と執筆詳細は開閉欄で保持しています。

## 更新・検証

main/rootの既存GitHub Pages設定で公開。ブラウザの依存ライブラリやビルド工程は不要です。

- `python tests/check-content.py`、`python tests/test-profile.py`
- `node --check site.js`、`node --check world-atlas.js`
- CIの `tests/test-site.py` / `tests/test-details.py` / `tests/test-world-atlas.py` はPlaywright、Chromium、Pillow、axe-coreでアクセシビリティ、幅、履歴、印刷、CSP、共有、アイコン、動作を検査。
- `tools/capture-screenshots.py` は完成図（reduced-motion）の実ブラウザ画面を取得。CIの `identity-screenshots` artifactから最終画像を取り込みます。
- 項目追加時はカード、SVGカタログ、JSON-LD、llms資料、robotsのサイトマップ案内、件数と検査を同期。

## 保全と検証範囲

正規URL、プロフィール原稿・出典、各サイトURL、既存robots制限・sitemap方針を保持。公開5ページはGA4 `G-PT03XG7KQR` を一度だけ読み込み、共通の `analytics.js` で初期化します。既存の `creator_site_visit` 計測も共通処理へ集約しています。404は未知のURL文字列を送らず固定の `/404.html` として計測します。CSPはGoogle Analyticsに必要な通信先だけを追加し、インラインスクリプトの制限を維持します。外部フォント、Service Workerは追加しません。

SNS画像キャッシュ更新やiOS/Android実機のインストール表示は自動検査の対象外です。改修一覧と区別は `docs/identity-inventory.md` を参照。

## MINA brand symbol
The crown-shaped MINA symbol and its point-to-line construction story are documented in [docs/mina-identity.md](docs/mina-identity.md). The public process page is `/mina.html`; all shared site icons derive from the same approved geometry.

## Visible site update date

The footer's **サイト最終更新** is the actual published-source revision date in Japan Standard Time, not a visitor clock, weather observation, article fact-check or author-profile review date. It is visible without JavaScript. Content-specific dates remain separate.

For each site release, run `python3 scripts/site-update-date.py --date YYYY-MM-DD` using the actual release date in JST. Commit `site-update.json` and its listed HTML pages with the change; use `--check-content` before committing. CI also checks Git history and rejects a date differing from the latest published-source change. Tests/docs/CI-only edits and SUBURBIA's independently dated weather cache do not advance this date. This is an explicit release step, not an automatic runtime date. A release crossing midnight JST must refresh its date and checks before publication.

The read-only **Site update date** workflow verifies synchronization and captures visible footers at 390/1280px, including repeat loads and JavaScript-disabled checks, with external browser requests blocked. It adds no runtime request, tracking or deployment permission.

## 2026-11-02 — 文鳥 WORLD の追加

16番目に「文鳥♬文鳥♬文鳥って嬉しいな♪」を追加。先行15カードの順序・本文・ロゴは変更せず、同じ公開ロゴをコピーしました。承認済み顔SVGの既存 support 点 temple (681,187) のみをリンクに昇格し、線の形状・既存リンクは維持しています。件数・分類・JSON-LD・llms・サイトマップ案内を同期し、公開版のカード・ロゴ・リンクもCIで確認します。

## 2026-11-14 — ゲームを独立作品として掲載

17番目に「おもちの文鳥ぐらし」を追加。並び順は既存の流れを保ち、文鳥図鑑の直後に育成ゲームを置き、知る体験から育てる体験へつなぎます。ゲームの現行URLとセーブ領域を維持。既存の foreR 点をリンクに昇格し、線と座標は保持。ゲームは本体と同じサイトマップに含まれるため robots の案内は共有します。

## 2026-12-09 — FORM / TONE の追加

21番目に「FORM / TONE」を表現分野へ追加。公開先は `/form_tone/`。作品カード・一覧・JSON-LD・llms・サイトマップ案内・件数を同期し、実サイトと同じ09の透過PNGを無加工で共有します。

顔の線画は49頂点・90本の線・座標を保持。既存の crownL / cheekOuter / cheekLow の点を、Road Talk（19）・このこ、きのこ。（20）・FORM / TONE（21）のリンクへ昇格し、全21作品を図から選べるようにします。公開前にFORM / TONEのGitHub Pagesとサイトマップを確認してください。

## 2026-12-12 — すいのキーボードーナッツ

22番目のWORLDとして「暮らし・学び」へ追加。顔の線と座標は変えず、既存の farLow を作品の入口に変更しました。

## 2026-12-12 — もしもの話

23番目のWORLDとして「暮らし・学び」へ追加。親子で話し、いっしょに試す防犯カードへつなぎます。既存のforeL点を作品の入口に変え、顔の線・座標と先行22作品を保持しました。

## 2026-12-12 — DJ KIYO MIXTAPE ARCHIVE

24番目のWORLDとして「音楽」へ追加。制作クレジットはDJ Naoyaman。既存23作品の順序・本文・ロゴを維持し、承認済みの水平ロゴを無加工で共有します。顔の線と座標は変えず、既存の crownR を作品の入口に変更しました。カード・一覧・JSON-LD・llms・サイトマップ案内・件数と検査を同期しています。

## 2026-12-12 — 縄文・弥生の教科書

25番目のWORLDとして「自然・文化」へ追加。既存24作品の順序・本文・画像と、顔の49頂点・90本の線を維持し、既存のearBase点を作品の入口に変更しました。カード・一覧・JSON-LD・llms・件数と検査を同期しています。紹介カードには、教科書の記事ヘッダーで使っているピンクの土偶ロゴSVGを使用します。元の色・形・縦横比を維持し、出典URLとSHA256を `docs/world-logos.json` に記録しています。元サイトへのリンクは `https://djnaoyaman.github.io/jomon-yayoi/` です。

## 2026-12-20 — きゃりーぱみゅぱみゅ衣装研究

26番目のWORLDとして「表現」に追加。承認済みの01のバルーンロゴを衣装研究と共有。顔の既存の眉の中央の点（browC、442・181）を入口に変え、49頂点、90本の線と先行25作品を保ちました。掲載先は https://djnaoyaman.github.io/kpp/ です。

## 2026-12-27 — 賢太郎のタイピング甲子園

27番目のWORLDとして「暮らし・学び」に追加。PC専用、ログイン不要の野球ゲームです。顔の上唇の点（mouthUp、460・390）からも https://djnaoyaman.github.io/kentaro-ballpark/ を開けます。

## 2026-12-27 — 日本酒豆知識『ききざけラジオ』大学

28番目のWORLDとして「自然・文化」に追加。顔の耳の点（earBack、795・194）を番組の非公式副読本への入口に使い、既存の輪郭とリンクを維持。大学の正式ロゴAを原寸比で掲載しました。

## 2026-12-28 — 古民家再生手帖

29番目のWORLDとして「暮らし・学び」に掲載。顔の既存の点（nearLow、529・237）、テキスト一覧、紹介カードから https://djnaoyaman.github.io/kominka-techo/ へ移動できます。ロゴは手帖で使っている15番のSVGをそのまま掲載しました。
