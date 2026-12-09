# 博客分发：哪些步骤适合自动化

| 渠道 | 官方能力 | 这一阶段的做法 |
| --- | --- | --- |
| DEV | [Forem API](https://developers.forem.com/api/v1) 可创建文章草稿（`published: false`），保留 `canonical_url`。 | 优先接站内草稿。按博客 slug 保存返回的文章 ID；重跑更新该草稿，而不是再次创建。 |
| X | [短帖 API](https://docs.x.com/x-api/posts/create-post) 和 [长文 Articles API](https://docs.x.com/x-api/articles/introduction) 是两条链路。长文支持先创建富文本草稿，再单独发布，使用用户 OAuth；发布响应带 post ID。 | 门槛要用自己的 Developer 项目核实。若官方权限和费用合适，再接长文草稿、媒体上传和 URL 回填，发布保留手动确认。 |
| LinkedIn | [Share on LinkedIn](https://learn.microsoft.com/en-us/linkedin/consumer/integrations/self-serve/share-on-linkedin) 支持获授权后的个人 feed 帖子；[Posts API](https://learn.microsoft.com/en-us/linkedin/marketing/community-management/shares/posts-api?view=li-lms-2026-09) 的 article post 是链接卡片，不等同于编辑器里的原生长文。 | 优先发简短英文帖导向个人网站。需要原生长文，用 [网页编辑器](https://www.linkedin.com/help/linkedin/answer/a522427)。 |
| 微信公众号 | 官方有[草稿](https://developers.weixin.qq.com/doc/offiaccount/Draft_Box/Add_draft.html)和[发布](https://developers.weixin.qq.com/doc/offiaccount/Publish/Publish.html)接口；能否调用以该号后台权限为准。本次未登录核验。发布与群发是不同动作。 | 如果该号可用，先自动上传封面/正文图并建草稿，再进公众号后台审核、手动发布。 |
| 小红书 | [小程序发笔记组件](https://miniapp.xiaohongshu.com/doc/DC137160)可传素材给发布器，由用户完成发布；未找到适用于个人号的公开通用后台发笔记接口。 | 只自动备稿和配图，不接非官方扫码会话、Cookie 或反向接口。 |
| 掘金 | 未查到公开通用的个人文章发布 API。 | 用备好的 Markdown 手动发布，保留原文入口。 |
| Medium | 官方[不再发新的集成令牌](https://help.medium.com/hc/en-us/articles/213480228-API-Importing)。[Import](https://help.medium.com/hc/en-us/articles/214550207-Importing-a-post-to-Medium) 会带原文 canonical。 | 用网站原始 URL 手动导入，检查图和代码块；不用为转载单独开发 API。 |

当前 workflow 仅生成公开文章的审核素材，不调用社交 API，也不发帖。未来加写入时，单独跑授权任务；用「渠道 + slug」去重，状态不明先核对平台记录，不盲目重试。UTM 用来归因，但流量统计仍需网站已有分析工具支持。
