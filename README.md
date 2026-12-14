# BiliShu · B 站、小红书和知乎的聊天界面

一个油猴脚本, 支持飞书、企业微信和钉钉三套皮肤.

- [B 站](https://www.bilibili.com/) 支持推荐流、分区、搜索、视频和评论.
- [小红书](https://www.xiaohongshu.com/explore) 支持推荐、搜索、笔记正文、图片和已加载的评论.
- [知乎](https://www.zhihu.com/) 支持推荐、热榜、搜索、问题下的回答、单条回答和专栏文章.

按 `Ctrl+K` 或 `⌘+K` 搜索当前站点. 小红书和知乎只展示网页已加载的内容. 如需登录、播放视频、评论或处理未显示的内容, 点击右上角的 "原版". 在原网页点 "切回 IM" 恢复皮肤.

## 效果展示

### 首页推荐流 → 飞书群聊消息

首页推荐流变成飞书群聊消息，点开卡片就能直接看视频。

![首页推荐流](1.gif)

### 不同分区 → 不同的飞书群

![分区](2.gif)

### 评论区 → 飞书消息

评论区也改成了飞书消息，可以直接在伪装的飞书皮肤内回复。

![评论区](3.gif)

### 深色模式

点击侧栏或顶栏的太阳/月亮按钮切换明暗. 在 "切换外观" 中选择 "跟随系统明暗" 可恢复自动切换.

![飞书深色模式下的视频和评论编辑器 (本地模拟页)](dark-mode.png)

## 安装

1. 浏览器安装 [Tampermonkey](https://www.tampermonkey.net/) 等用户脚本管理器
2. 点击安装脚本：[bilishu.user.js](https://raw.githubusercontent.com/pipipigu/BiliShu/main/bilishu.user.js)
3. 打开上方任一支持的网站. 从旧版更新时, 如果油猴提示新增网站权限, 确认后刷新网页. 各域名分别保存皮肤和明暗设置.

## 开发

修改 [src](src/) 下的源码. [main.js](src/main.js) 负责启动, 各 JS 文件共享同一个闭包. 新文件需按依赖顺序加入 [build.mjs](build.mjs).

- [bilibili](src/bilibili/) 适配 B 站页面和原生操作.
- [sites](src/sites/) 读取小红书和知乎的页面内容并展示为会话.
- [chat](src/chat/), [comments](src/comments/) 和 [media](src/media/) 分别处理会话, 评论和媒体.
- [ui](src/ui/) 管理界面, [styles](src/styles/) 存放样式和皮肤, [config](src/config/) 存放配置.

在仓库根目录用 Node.js 构建, 无需安装依赖.

```sh
node build.mjs          # 生成根目录的 bilishu.user.js
node build.mjs --check  # 检查语法和产物是否与源码一致, 不改写文件
```

发布新版时, 先递增 [header.js](src/header.js) 的 `@version`, 再构建并将源码和 `bilishu.user.js` 一起提交. 油猴仍从上方安装链接获取单文件更新.

## 教程

https://mp.weixin.qq.com/s/1Ep2xuzK-UG220Us9fC6Zg

## 致谢

基于 [czm15053/linuxdo-idea-ui](https://github.com/czm15053/linuxdo-idea-ui) 移植，MIT License。
