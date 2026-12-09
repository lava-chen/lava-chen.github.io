# Lava Chen

Personal academic site and blog about hydrology, machine learning, and agent systems.

## Development

Use Node.js 24 and the pnpm version specified in `package.json`.

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm build
node scripts/verify-export.mjs
```

Write posts in `content/blog/<slug>.md` with `title`, `date`, `tags`, and an optional
`summary` and `draft: true`. Published posts appear in the archive and RSS feed.
Markdown supports tables, code blocks, and LaTeX.

## Deployment

- GitHub Actions builds and verifies the static export on pull requests, `site/**`
  branches, and `main`. The GitHub Pages workflow also serves the existing custom
  domain [lavachen.xyz](https://lavachen.xyz).
- The static export requires no database or private API token. If the repository
  is linked to Vercel in the future, use the same install, build and verification
  commands there. Domain migration is separate from a normal content release.

The academic layout draws on [AstroPaper](https://astro-paper.pages.dev/) while
keeping the original Next.js application and article URLs.

## 博客分发

`main` 更新的公开博客文章随站点部署成功后，Actions 会生成 **blog-distribution** 下载包。进入对应的 [Build and verify website](https://github.com/lava-chen/lava-chen.github.io/actions/workflows/deploy.yml) 运行，在 **Artifacts** 下载。包内有 X、LinkedIn、小红书文案，公众号和掘金的 Markdown，DEV 草稿数据，Medium 导入指引，以及配图和各渠道的 UTM 链接。没有自动对外发帖，也不需要配置第三方密钥。

本地准备一篇，或在 Actions 的 **Run workflow** 中填入同一个 slug：

```sh
node scripts/prepare-distribution.mjs --slug ptc-agent-workflows
```

可选 frontmatter：

```yaml
distribution:
  linkedin: "A short English draft for LinkedIn."
  x: "给 X 的短文案"
  xiaohongshu: "给小红书的短文案"
  published:
    wechat: true  # 已发布但还没回填链接；也可填真实 HTTPS 链接
```

不填时沿用文章标题、摘要和语言，不会自动翻译。用 `distribution: false` 跳过分发。草稿文章永远不会出现在包里。仓库和 Actions 工件是公开的，不要把未公开的营销文案或凭据写入 frontmatter。

各平台接口与限制见[博客分发说明](docs/blog-distribution.md)。
