# nupper-kun-web

<!-- このファイルは AI エージェント（Claude Code・Codex など）と人の両方に向けた、このリポジトリの作業規則。
     「プロジェクト固有」の節はプロジェクトごとに書き換え、「共通の規則」の節は sahokun の全リポジトリで共通に保つ。 -->

## プロジェクト固有

### 概要

nupper-kun-web。My Crypto Heroes 関連のブロックチェーン上の情報（残高・LP/VP など）を見る React の Web アプリ。GitHub Pages（https://sahokun.github.io/nupper-kun-web/）で公開する。

### 技術スタックと構成

- React 19・TypeScript 7・Vite。スタイルは Primer CSS と SCSS。チェーンの読み取りに viem を使う（web3.js は開発が終了しているため使わない）。
  - `src/views/`: 画面（`HomeView`・`BalanceChecker`・`LpVpView`）。
  - `src/config/`: 対象のチェーンとコントラクトの定義。
  - `src/utils/`: `chain.ts`（通信を伴う読み取り）、`input.ts`（入力の検証）、`amount.ts`（数量と LP の計算）。
  - `src/__tests__/` と各ディレクトリの `__tests__/`: Vitest のテスト。
- パッケージの管理は npm（`package-lock.json`）。Node は `.nvmrc` の版を使う。
  - `.npmrc` の `min-release-age=7` は npm 11.10.0 以降だけが解釈し、古い npm は黙って無視する。そのため `engines` と `engine-strict=true` で、古い npm のインストールを失敗させる。
  - `.npmrc` の `ignore-scripts=true` で、インストール時のライフサイクルスクリプトを無効にする（サプライチェーン対策）。`pre`・`post` の付くスクリプトも実行されない。
  - `engines.node` は `>=24` とする。Dependabot の実行環境が Node 24 のため。
- `package.json` の `overrides` で `ws` を 8.23.1 以上にする。viem 2.58.8 が指定する `ws` に脆弱性があるため。
  - TODO: viem を 2.58.10 以降に上げたら、この `overrides` を削除する。
- Primer CSS は依存パッケージから読み込む。CDN からの読み込みは、`package-lock.json` と 7 日の制限が効かないため使わない。
- lint は oxlint（`.oxlintrc.json`）を使う。ESLint は、`typescript-eslint` が TypeScript 7 の API に対応しないため使わない。
- テストは Vitest だけを使う。ブラウザを自動操作する E2E テストは、画面の規模に対して保守の手間が見合わないため持たない。
- `index.html` と `public/404.html` は、GitHub Pages で SPA の直接アクセスを復元する。
- `.github/workflows/deploy.yml` が main への push で GitHub Pages にデプロイする。`ci.yml` は main への PR で lint・テスト・ビルド（型チェックを含む）を確かめる。ジョブ名 `build` は必須チェックの名前なので変えない。

### 確認の手順

```bash
npm ci
npm run lint
npm run test:unit
npm run build:pages     # 型チェックと GitHub Pages 向けのビルド（CI と同じ）
```

## 共通の規則

### ブランチと PR

<!-- branch-model:begin -->
- 既定のブランチは `main`。作業はブランチを切り、`main` への PR にする。
- PR は squash merge で取り込む。main の履歴には PR のタイトルだけが 1 コミットとして残る。
<!-- branch-model:end -->
- PR のタイトルは Conventional Commits（`feat: ...`・`fix: ...` など）で、変更の内容が 1 行で分かるように書く。
- PR がマージされたら、作業ブランチは自動で削除される。

### 履歴と公開物に書かないもの

- メールアドレス・トークン・パスワード・個人の環境の情報・AI エージェントのセッションへのリンクを、コミット・PR・Issue・コメントに書かない。
  - 作業ブランチのコミットと PR は、マージ後も GitHub に残り続け、所有者でも消せない。main の履歴も書き換えには強制 push とサポートへの依頼が要る。PR の本文だけは後から編集で直せる。
- コミットの作成者のメールアドレスは、GitHub の noreply アドレス（`<ID>+<ユーザー名>@users.noreply.github.com`）を使う。
- `.env`・鍵ファイル・ローカル設定（`.claude/settings.local.json` など）はコミットしない。

### 依存関係

- 追加・更新する依存は、公開から 7 日以上たったバージョンに限る。公開直後に乗っ取り・差し替えが見つかる事例が多いため。
  - Dependabot のバージョン更新は `cooldown` で 7 日待つ。npm は `.npmrc` の `min-release-age=7` で手作業の更新にも同じ制限を掛ける。
- GitHub Actions のアクションは、フル SHA（40 桁）で固定し、行末にバージョンをコメントで残す（例: `actions/checkout@<SHA> # v7.0.1`）。タグは差し替えられるため。
- Dependabot の PR は、更新を知らせる合図として扱う。CI が通ることと、メジャー更新では変更点を確かめてから取り込む。
