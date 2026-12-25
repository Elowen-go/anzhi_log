# 安之.手记

使用 Astro 搭建的个人内容网站前台，采用暖白底、轻量导航、开放式文章流和独立图片记录。支持深浅色主题，当前使用本地示例数据，尚未连接 Sanity 或部署到 Cloudflare。

## 本地开发

需要 Node.js 22.12.0 或更高版本，建议使用 `.node-version` 中指定的版本。

```bash
npm install
npm run dev
```

打开终端提示的本地地址，默认是 http://127.0.0.1:4321/。

```bash
npm run check   # Astro / TypeScript 检查
npm run build   # 生成静态文件到 dist/
npm run preview # 预览构建结果
```

## 页面与功能

| 地址 | 内容 |
| --- | --- |
| `/` | 个人介绍、最近文章、项目和图片 |
| `/articles/` | 文章列表，支持分类筛选 |
| `/articles/[slug]/` | 文章正文、插图、代码高亮、代码复制和目录 |
| `/projects/` | 项目介绍列表 |
| `/projects/[slug]/` | 项目详情、技术标签及相关地址 |
| `/photos/` | 图片列表，支持分类筛选 |
| `/photos/[id]/` | 图片大图、备注、时间、地点及来源 |
| `/friends/` | 友链展示 |
| `/about/` | 关于小站 |
| `/404.html` | 自定义未找到页面 |

全站提供文章搜索（点击放大镜或按 `/`）、移动端导航与深浅色切换。列表筛选保存在 URL 中，支持刷新和浏览器后退。

## 修改内容与风格

- 站名、介绍、头像和社交链接：`src/config/site.ts`
- 示例文章、项目、图片备注和友链：`src/data/content.ts`
- 当前配色、字体、间距、响应式布局：`src/styles/design.css`
- 基础重置和组件结构：`src/styles/global.css`
- 共用页面结构：`src/layouts/BaseLayout.astro`

图片放在 `public/images/`。个人资料和社交链接在 `src/config/site.ts` 修改：

```ts
author: '安之.',
introduction: '把写过的代码、做过的小项目和日常想法，慢慢整理在这里。',
socialLinks: [
  { label: 'GitHub', icon: 'github', url: 'https://github.com/你的账号' },
  { label: 'CSDN', icon: 'csdn', url: '' },
],
```

当前不使用全站图片背景或纸纹装饰。个人头像使用用户提供的蓝发人物插画，浏览器图标使用同一张图片；首页侧栏展示 `photos` 中的艾拉插画，并链接到对应的图片详情。旧的背景与 hero 配置保留，首页已不再渲染 `heroImage`。深浅色配色使用一套语义变量，后续调整颜色不需要逐页修改。

拉丁文字体由本地 WOFF2 提供，中文界面和正文优先使用系统无衬线字体。标志与项目示意图保留本地精简版 Noto Serif SC，不加载远程字体；需要更新这些部分的字形时可运行 `python work/subset-chinese-font.py`。

项目没有提供真实地址时不会生成无效跳转按钮。配置 `projects[].links` 后才展示源码或演示入口：

```ts
links: [
  { label: '源码地址', url: 'https://github.com/你的账号/你的项目' },
],
```

## 原型范围

“安之.手记”“安之.”是暂定名称。文章、部分项目、日期、地点、图片备注都是示例；友链使用真实公开网站作排版演示，不代表互换友链。配图来自 Unsplash，详见 `docs/图片来源.md`。

当前页面不会保存或上传内容，也没有管理后台。后续将连接 Sanity，保留前台路由和展示组件，替换数据读取层。无需在本站新增访客注册、登录或评论。

原型设置了 `noindex` 和 `robots.txt: Disallow: /`，避免示例内容被收录。正式上线时再配置真实域名、canonical、站点地图和社交分享图，并移除原型的禁止收录设置。

## Cloudflare Pages 部署参数

- 构建命令：`npm run build`
- 输出目录：`dist`
- Node.js：`22.23.4`

仓库、线上资源和账号连接尚未创建。内容发布后触发构建的 Sanity webhook 将在接入后台时配置。
