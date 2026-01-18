# プロジェクト作業方針

## 基本ルール

- `basecode/base.tsx` は参照専用。機能は `src/` 側に再構築し、コンポーネントは基本1ファイル1コンポーネントで配置する。
- パッケージ追加時は `package.json` を直接編集せず、`pnpm add`（開発依存は `pnpm add -D`）を使う。
- `pnpm dev` は実行しない（環境側で既に動作しているため）。
- Lint設定は `basecode/**` を除外している。指示がない限りこの設定を維持する。

## ビルドと検証

- ビルド出力先は `../docs/yaml-visualizer` に設定済み。
- `pnpm lint` は ESLint のみ実行（型チェックは含まない）。
- `pnpm build` は TypeScript 型チェック（`tsc -b`）+ Vite ビルドを実行。
- コミット前には必ず `pnpm build` を実行して型エラーを含む完全な検証を行うこと。
