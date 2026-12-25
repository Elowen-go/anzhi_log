# 安之.手记

个人博客项目，包含 Astro 前台和独立的 Sanity 内容后台。

## 目录

- `anzhi_log_app/` — Astro 前台
- `studio-安之/` — Sanity Studio

## Cloudflare Pages

- Root directory: `/` (仓库根目录)
- Build command: `npm run build`
- Build output directory: `anzhi_log_app/dist`
- Environment variables:
  - `PUBLIC_SANITY_PROJECT_ID=efnitubh`
  - `PUBLIC_SANITY_DATASET=production`

仓库根目录的部署脚本会自动进入 `anzhi_log_app` 安装依赖并构建前台，`studio-安之` 不会参与前台部署。这样可以避免 Cloudflare 在双项目仓库中误用 Sanity Studio 的依赖锁文件。

## 本地运行

```bash
cd anzhi_log_app
npm install
npm run dev
```

```bash
cd studio-安之
npm install
npm run dev -- --host 127.0.0.1
```
