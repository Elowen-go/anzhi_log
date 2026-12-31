# Sanity Clean Content Studio

## 分类管理

在左侧的“文章分类”或“图片分类”中新增分类，填写名称和显示顺序后发布。数字越小，前台越靠前。文章和图片使用两套独立的分类。

编辑文章或图片时，在“分类”中选择已发布的分类，也可以从选择框直接新建。修改分类名称会同步更新引用它的内容；被文章或图片引用的分类不能直接删除，应先为这些内容更换分类。

前台读取已发布的分类，包括暂时没有内容的分类。分类改动发布后，会通过现有的 Cloudflare Pages webhook 触发网站更新，等待构建完成后即可看到。只改分类也需要触发构建，因此 webhook 过滤条件包含 `articleCategory` 和 `photoCategory`。

### 兼容已有内容

旧的字符串分类保留为隐藏字段 `category`，新编辑器使用 `categoryRef` 引用分类文档。前台优先读取引用的名称，兼容尚未迁移的旧内容。

迁移脚本从现有文章和图片中提取分类，补上原有预设分类，并为已有内容设置引用。不会修改正文或旧分类，执行前会将原始文档备份到本地 `work/backups/`，该目录不会提交到 Git。已有引用不会覆盖；使用文档版本号避免覆盖迁移期间的其他编辑。

在当前 Studio 目录中运行：

```bash
# 先预览改动
npx sanity exec scripts/migrate-categories.mjs --with-user-token
# 应用迁移；重复运行不会重复创建分类
npx sanity exec scripts/migrate-categories.mjs --with-user-token -- --apply
# 验证迁移逻辑
node --test scripts/*.test.mjs
```

Congratulations, you have now installed the Sanity Content Studio, an open-source real-time content editing environment connected to the Sanity backend.

Now you can do the following things:

- [Read “getting started” in the docs](https://www.sanity.io/docs/introduction/getting-started?utm_source=readme)
- [Join the Sanity community](https://www.sanity.io/community/join?utm_source=readme)
- [Extend and build plugins](https://www.sanity.io/docs/content-studio/extending?utm_source=readme)
