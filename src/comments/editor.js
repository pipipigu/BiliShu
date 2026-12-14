  let mounted = null, replyName = "";
  const css = {
    "BILI-COMMENTS": `:host{display:block!important;min-height:58px;--bg1:var(--im-chat-bg);--bg2:var(--im-field);--text1:var(--im-text);--text2:var(--im-text-2);--text3:var(--im-text-3);--brand_blue:var(--im-link);color:var(--im-text);color-scheme:inherit} #feed,#new,#continuations{display:none!important} #contents{display:none!important} :host([data-bilishu-reply]) #header{display:none!important} :host([data-bilishu-reply]) #contents,:host([data-bilishu-reply]) #feed,:host([data-bilishu-reply]) #new{display:block!important} #feed>:not([data-bilishu-active-reply]),#new>:not([data-bilishu-active-reply]){display:none!important} #reply-commentbox{padding:0!important} #reply-commentbox>bili-comment-box{padding:0!important}`,
    "BILI-COMMENT-THREAD-RENDERER": `bili-comment-renderer,bili-comment-replies-renderer,#replies,#div{display:none!important}#reply-container{display:block!important;padding:0!important}bili-comment-box{padding:0!important}`,
    "BILI-COMMENTS-HEADER-RENDERER": `#navbar{display:none!important}.bili-comments-bottom-fixed-wrapper{position:static!important;inset:auto!important;width:100%!important;z-index:auto!important}.bili-comments-bottom-fixed-wrapper,.bili-comments-bottom-fixed-wrapper>div{background:transparent!important;box-shadow:none!important}.bili-comments-bottom-fixed-wrapper>div{padding:0!important;border:0!important}#commentbox{height:auto!important;min-height:0!important}`,
    "BILI-COMMENT-BOX": `
    :host{width:100%;--bili-comment-box-display:flex;color:var(--im-text);color-scheme:inherit}
    #user-avatar{display:none!important}
    #comment-area{position:relative;display:flex!important;align-items:center;flex-wrap:wrap;gap:0 16px;box-sizing:border-box;width:100%!important;min-width:0!important;border:1px solid var(--im-field-border)!important;border-radius:11px!important;background:var(--im-field)!important;padding:10px 14px!important;min-height:58px}
    #comment-area:focus-within{border-color:var(--im-accent)!important;box-shadow:0 0 0 2px var(--im-accent-soft)}
    #body{flex:1;min-width:100px;background:transparent!important;border:0!important;border-radius:0!important}
    #editor{background:transparent!important;border:0!important;padding:4px 0!important;min-height:28px!important}
    #footer{background:transparent!important;display:flex!important;visibility:visible!important;align-items:center!important;flex-wrap:wrap;gap:12px!important;position:static!important;margin:0!important;padding:0!important;height:auto!important;min-width:0}
    #footer>.tool-btn,#footer>.bilishu-editor-tool{display:inline-flex;align-items:center;justify-content:center;flex:none;width:24px;height:28px;padding:0!important;margin:0!important;border:0!important;background:transparent!important;color:var(--im-text-2)!important;font:23px/1 sans-serif;cursor:pointer}
    #footer>:is(.tool-btn,.bilishu-editor-tool):enabled:hover,#pub button:enabled:hover{color:var(--im-link)!important;background:var(--im-accent-soft)!important;border-radius:5px}
    #footer>.tool-btn bili-icon{width:23px!important;height:23px!important;font-size:23px!important}
    #footer>.bilishu-editor-tool svg{width:23px;height:23px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
    #footer>.bilishu-editor-tool:disabled{cursor:default;opacity:.55}
    #footer button:focus-visible{outline:2px solid var(--im-link);outline-offset:3px;border-radius:3px}
    #optional{display:none!important;order:10;flex-basis:100%;font-size:12px;color:var(--im-text-3);min-height:22px}
    :host([data-bilishu-options-open]) #optional,#optional:has(bili-checkbox[checked="true"]),#optional:has(input:checked){display:block!important}
    #pub{margin:0 0 0 6px!important;padding:0!important;flex:none}
    #pub button{display:flex!important;align-items:center;justify-content:center;width:32px!important;height:30px!important;min-width:0!important;margin:0!important;padding:0!important;border:0!important;background:transparent!important;color:var(--im-link)!important;font-size:0!important;border-radius:4px!important;cursor:pointer}
    #pub button::after{content:'';display:block;width:27px;height:27px;background:currentColor;clip-path:polygon(7% 4%,96% 50%,7% 96%,18% 58%,63% 50%,18% 42%)}
    #pub button:disabled{color:var(--im-text-3)!important;opacity:.55;cursor:default}
    :host([data-bilishu-expanded]) #body{flex-basis:100%}
    :host([data-bilishu-expanded]) #editor{min-height:128px!important}
    :host([data-bilishu-expanded]) #footer{margin-left:auto!important;margin-top:8px!important}
    @media(max-width:1100px){#body{flex-basis:100%}#footer{margin-left:auto!important;margin-top:6px!important}}
  `,
    "BILI-COMMENT-RICH-TEXTAREA": `:host{background:transparent!important;color-scheme:inherit}.brt-editor{min-height:28px!important;max-height:150px!important;overflow:auto!important;color:var(--im-text)!important;caret-color:var(--im-link);background:transparent!important;font:15px/28px -apple-system,BlinkMacSystemFont,"Segoe UI","Microsoft YaHei",sans-serif!important}.brt-placeholder{color:var(--im-text-3)!important;font-size:0!important;line-height:28px!important}.brt-placeholder::after{content:attr(data-bilishu-placeholder);font-size:15px}`
  };
  const icon = (path) => `<svg viewBox="0 0 24 24" aria-hidden="true">${path}</svg>`;
  function decorateAttr(el, name, value) {
    if (!mounted.attrs.has(el)) mounted.attrs.set(el, /* @__PURE__ */ new Map());
    const before = mounted.attrs.get(el);
    if (!before.has(name)) before.set(name, el.getAttribute(name));
    if (el.getAttribute(name) !== value) el.setAttribute(name, value);
  }
  function addTool(root, attr, label, html, handler) {
    if (root.querySelector(`[${attr}]`)) return;
    const footer = root.querySelector("#footer");
    if (!footer) return;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "bilishu-editor-tool";
    button.setAttribute(attr, "");
    button.title = label;
    button.setAttribute("aria-label", label);
    button.innerHTML = html;
    if (handler) button.onclick = handler;
    else button.disabled = true;
    footer.insertBefore(button, attr === "data-bilishu-format" ? footer.firstChild : footer.querySelector("#pub"));
    mounted.nodes.add(button);
  }
  function skinNative(host) {
    var _a;
    for (const el of [host, ...deepAll("bili-comments-header-renderer,bili-comment-box,bili-comment-rich-textarea,bili-comment-thread-renderer", host.shadowRoot || host)]) {
      if (!el.shadowRoot || !css[el.tagName]) continue;
      if (!el.shadowRoot.querySelector("style[data-bilishu-editor]")) {
        const style = document.createElement("style");
        style.dataset.bilishuEditor = "1";
        style.textContent = css[el.tagName] + "\n[data-bilishu-end-hint]{display:none!important}";
        el.shadowRoot.append(style);
        mounted.styles.add(style);
      }
      const chromeHints = ["BILI-COMMENTS", "BILI-COMMENT-THREAD-RENDERER"].includes(el.tagName) ? el.shadowRoot.querySelectorAll("div,p,span") : [];
      for (const hint of chromeHints) {
        const isEnd = hint.children.length === 0 && hint.textContent.trim() === "没有更多评论";
        if (isEnd) decorateAttr(hint, "data-bilishu-end-hint", "");
        else if (hint.hasAttribute("data-bilishu-end-hint")) hint.removeAttribute("data-bilishu-end-hint");
      }
      if (el.tagName === "BILI-COMMENT-RICH-TEXTAREA") {
        const hint = el.shadowRoot.querySelector(".brt-placeholder");
        if (hint) decorateAttr(hint, "data-bilishu-placeholder", replyName ? "回复 " + replyName : "发送给 " + (((_a = document.querySelector(".im-chat-title")) == null ? void 0 : _a.textContent.trim()) || "当前会话"));
      }
      if (el.tagName === "BILI-COMMENT-BOX") {
        const root = el.shadowRoot;
        addTool(root, "data-bilishu-format", "B 站评论暂不支持富文本格式", "Aa");
        addTool(root, "data-bilishu-options", "更多发送选项", icon('<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>'), (e) => {
          const open = !el.hasAttribute("data-bilishu-options-open");
          if (open) decorateAttr(el, "data-bilishu-options-open", "");
          else el.removeAttribute("data-bilishu-options-open");
          e.currentTarget.setAttribute("aria-expanded", String(open));
        });
        addTool(root, "data-bilishu-expand", "展开输入框", icon('<path d="M14 3h7v7M21 3l-7 7M10 21H3v-7M3 21l7-7"/>'), (e) => {
          const open = !el.hasAttribute("data-bilishu-expanded");
          if (open) decorateAttr(el, "data-bilishu-expanded", "");
          else el.removeAttribute("data-bilishu-expanded");
          e.currentTarget.setAttribute("aria-expanded", String(open));
          e.currentTarget.title = open ? "收起输入框" : "展开输入框";
        });
        const send = root.querySelector("#pub button");
        if (send) {
          decorateAttr(send, "aria-label", "发送评论");
          decorateAttr(send, "title", "发送评论");
        }
      }
    }
  }
  function restoreNativeCommentEditor() {
    if (!mounted) return;
    const { host, anchor, styles, dock, panel, attrs, nodes } = mounted;
    mounted = null;
    replyName = "";
    for (const node of nodes) node.remove();
    for (const [node, before] of attrs) for (const [name, value] of before) {
      if (value === null) node.removeAttribute(name);
      else node.setAttribute(name, value);
    }
    for (const s of styles) s.remove();
    host.removeAttribute("data-bilishu-reply");
    deepAll("[data-bilishu-active-reply]", host.shadowRoot || host).forEach((el) => el.removeAttribute("data-bilishu-active-reply"));
    if (anchor.isConnected) anchor.replaceWith(host);
    else host.remove();
    dock.remove();
    panel.classList.remove("im-has-native-editor");
  }
  function syncNativeCommentEditor() {
    const panel = document.querySelector(".im-chat-panel"), key = location.pathname + location.search;
    if (getViewMode() !== "im" || !currentVideo() || !panel) {
      restoreNativeCommentEditor();
      return;
    }
    if (mounted && (mounted.key !== key || !mounted.anchor.isConnected || !mounted.host.isConnected)) restoreNativeCommentEditor();
    if (!mounted) {
      const host = document.querySelector("bili-comments");
      if (!host) return;
      const anchor = document.createComment("BiliShu native comment position");
      host.before(anchor);
      const dock = document.createElement("div");
      dock.className = "im-native-comment-dock";
      dock.innerHTML = '<div class="im-native-comment-caption"><span>评论到当前视频</span><button class="im-cancel-reply" hidden>取消回复</button><button class="im-native-comment-fallback">原版评论</button></div><div class="im-native-comment-slot"></div>';
      panel.append(dock);
      dock.querySelector(".im-native-comment-slot").append(host);
      mounted = { key, host, anchor, dock, panel, styles: /* @__PURE__ */ new Set(), attrs: /* @__PURE__ */ new Map(), nodes: /* @__PURE__ */ new Set() };
      panel.classList.add("im-has-native-editor");
      dock.querySelector(".im-native-comment-fallback").onclick = () => {
        restoreNativeCommentEditor();
        setViewMode("native");
        history.replaceState(history.state, "", location.href);
      };
      dock.querySelector(".im-cancel-reply").onclick = () => {
        replyName = "";
        host.removeAttribute("data-bilishu-reply");
        syncNativeCommentEditor();
      };
    }
    skinNative(mounted.host);
    syncColleagueIsolation();
    const caption = mounted.dock.querySelector(".im-native-comment-caption span");
    const ready = !!deepAll("bili-comment-box", mounted.host.shadowRoot || mounted.host).length;
    const text2 = replyName ? "回复 " + replyName : ready ? "评论到当前视频" : "正在加载 B 站评论编辑器…";
    if (caption.textContent !== text2) caption.textContent = text2;
    const cancel = mounted.dock.querySelector(".im-cancel-reply");
    if (cancel.hidden !== !replyName) cancel.hidden = !replyName;
  }
  function replyInSkin(id) {
    syncNativeCommentEditor();
    if (!mounted) {
      toast("评论编辑器尚未就绪");
      return;
    }
    const action = nativeReplyAction(id);
    if (!action) {
      toast("这条回复已离开原站当前页，请重新展开后回复");
      return;
    }
    replyName = action.name;
    mounted.host.setAttribute("data-bilishu-reply", "1");
    deepAll("[data-bilishu-active-reply]", mounted.host.shadowRoot || mounted.host).forEach((el) => el.removeAttribute("data-bilishu-active-reply"));
    action.container.setAttribute("data-bilishu-active-reply", "1");
    action.button.click();
    syncNativeCommentEditor();
  }
