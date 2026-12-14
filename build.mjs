import { readFileSync, writeFileSync } from "node:fs";
import { Script } from "node:vm";

const output = new URL("bilishu.user.js", import.meta.url);
function read(file) {
  return readFileSync(new URL("src/" + file, import.meta.url), "utf8")
    .replace(/\r\n/g, "\n").replace(/\n?$/, "\n");
}

const header = read("header.js");
const version = header.match(/^\/\/ @version[ \t]+(\S+)$/m)?.[1];
if (!version) throw new Error("src/header.js 缺少 @version");

// 保留原脚本的多行样式格式. 遇到模板字符串的特殊字符时改用普通字符串.
function literal(text, raw = false) {
  if (/[`\\]|\$\{/.test(text)) return JSON.stringify(text);
  return (raw ? "String.raw" : "") + "`" + text + "`";
}
const css = name => read("styles/" + name + ".css");
const skin = name => literal("\n" + css("skins/" + name) + "  ", true);
const shared = [
  css("shared/navigation"),
  css("shared/messages"),
  css("shared/editor-media") + css("shared/profiles"),
  css("shared/popovers"),
].join("\n");
const styles = [
  ["CSS_CONVERSATION", literal("\n" + css("conversation"))],
  ["CSS_SEARCH", literal("\n" + css("search"))],
  ["CSS_DD", skin("dingtalk")],
  ["CSS_FS", skin("feishu")],
  ["CSS_WECOM", skin("wecom") + ' + "\\n" + ' + literal(css("skins/wecom-variables"), true)],
  ["CSS_CORE_EXTRA", literal(shared, true)],
  ["CSS_XHS_HOST", literal("\n" + css("layout"))],
  ["CSS_X_VIDEO", literal(css("video"))],
  ["CSS_BILI_HOST", literal("\n" + css("bilibili"))],
  ["CSS_READER", literal("\n" + css("reader"))],
  ["CSS_COMMENT_THREAD", literal("\n" + css("comment-thread"))],
].map(([name, value]) => `  const ${name} = ${value};\n`).join("");

// 各文件共享同一个闭包. 保持初始化顺序, 最后再启动页面监听.
const script = [
  header,
  '\n(function() {\n  "use strict";\n',
  read("config/colleagues.js"),
  read("utils.js"),
  read("sites/xiaohongshu.js"),
  read("sites/zhihu.js"),
  read("sites/reader.js"),
  read("config/channels.js"),
  read("config/settings.js"),
  read("config/skins.js"),
  read("ui/avatars.js"),
  read("ui/icons.js"),
  read("bilibili/page.js"),
  read("media/images.js"),
  read("media/video.js"),
  read("chat/colleagues.js"),
  styles,
  read("ui/theme.js"),
  read("bilibili/routes.js"),
  read("bilibili/comments.js"),
  read("ui/feedback.js"),
  read("comments/editor.js"),
  read("ui/search.js"),
  read("ui/titlebar.js"),
  read("bilibili/actions.js"),
  read("comments/thread.js"),
  read("chat/format.js"),
  read("chat/panel.js"),
  read("chat/quotes.js"),
  read("chat/messages.js"),
  read("comments/detail.js"),
  read("chat/actions.js"),
  read("chat/events.js"),
  read("chat/views.js"),
  read("ui/navigation.js"),
  read("ui/conversations.js"),
  read("ui/skin-menu.js"),
  read("ui/shell.js"),
  read("main.js").replace("__BILISHU_VERSION__", () => JSON.stringify(version)),
  "})();\n",
].join("").replace(/\n/g, "\r\n");

new Script(script, { filename: "bilishu.user.js" });
if (process.argv.includes("--check")) {
  if (readFileSync(output, "utf8") !== script) {
    throw new Error("bilishu.user.js 与源码不一致, 请运行 node build.mjs");
  }
  console.log(`BiliShu ${version} 校验通过`);
} else {
  writeFileSync(output, script);
  console.log(`已生成 bilishu.user.js (${version})`);
}
