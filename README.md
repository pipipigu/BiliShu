# BiliShu · B站飞书皮肤

把 B 站伪装成飞书的油猴脚本。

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
3. 打开 [bilibili.com](https://www.bilibili.com/) 即可

## 开发

修改 [src](src/) 下的源码. [main.js](src/main.js) 负责启动, 各 JS 文件共享同一个闭包. 新文件需按依赖顺序加入 [build.mjs](build.mjs).

- [bilibili](src/bilibili/) 适配 B 站页面和原生操作.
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
