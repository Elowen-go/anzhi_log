# 安之.手记

个人博客项目，包含 Astro 前台和独立的 Sanity 内容后台。

## 目录

- `anzhi_log_app/` — Astro 前台
- `studio-安之/` — Sanity Studio

## Cloudflare Pages

- Root directory: `anzhi_log_app`
- Build command: `npm run build`
- Build output directory: `dist`
- Environment variables:
  - `PUBLIC_SANITY_PROJECT_ID=efnitubh`
  - `PUBLIC_SANITY_DATASET=production`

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
