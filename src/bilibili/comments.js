  let scope = "", scopeHost = null, serial = 0;
  let records = /* @__PURE__ */ new WeakMap();
  const threads = /* @__PURE__ */ new Map(), pending$1 = /* @__PURE__ */ new Map();
  const ROOT = "bili-comment-renderer, .reply-item";
  const CHILD = "bili-comment-reply-renderer, .sub-reply-item";
  const first = (selector, root) => root && deepAll(selector, root)[0];
  function textWithEmoji(node) {
    if (!node) return "";
    if (node.nodeType === 3) return node.textContent;
    if (node.nodeType !== 1) return "";
    if (node.tagName === "IMG") return node.getAttribute("alt") || "";
    if (node.tagName === "BR") return "\n";
    return [...node.childNodes].map(textWithEmoji).join("");
  }
  function readComment(host) {
    var _a, _b;
    const root = host.shadowRoot || host;
    const body = first("#contents, .reply-content, .sub-reply-content", root);
    const name = first("#user-name, .user-name, .sub-user-name", root);
    const photos = deepAll("bili-comment-pictures-renderer", root).flatMap((el) => deepAll("img", el.shadowRoot || el).map((i) => safeImage(i.src))).filter(Boolean);
    const text2 = textWithEmoji(body).trim();
    if (!(name == null ? void 0 : name.textContent.trim()) || !text2 && !photos.length) return null;
    const avatar = first("#user-avatar", root);
    const img = avatar && first("img", avatar.shadowRoot || avatar);
    return {
      name: name.textContent.trim(),
      text: text2 || "[图片]",
      avatar: safeImage((img == null ? void 0 : img.src) || ""),
      profileHref: name.href || ((_a = name.querySelector("a")) == null ? void 0 : _a.href) || (avatar == null ? void 0 : avatar.href) || "",
      handle: "",
      time: ((_b = first("#pubdate, .reply-time, .sub-reply-time", root)) == null ? void 0 : _b.textContent.trim()) || "",
      photos,
      isComment: true,
      replyCount: "",
      rpid: host.getAttribute("data-id") || host.getAttribute("rpid") || ""
    };
  }
  function ancestorThread(host) {
    var _a, _b;
    let el = host;
    while (el) {
      if ((_a = el.matches) == null ? void 0 : _a.call(el, "bili-comment-thread-renderer, .reply-item")) return el;
      el = el.parentElement || ((_b = el.getRootNode()) == null ? void 0 : _b.host);
    }
    return host;
  }
  function control(root) {
    const more = first("#view-more bili-text-button, #view-more button, .view-more .view-more-btn", root);
    if (more) return more;
    return deepAll("#pagination-body bili-text-button, .reply-page .next", root).find((e) => /^(下一页|下页)$/.test(e.textContent.trim()) && !e.hasAttribute("disabled") && !e.classList.contains("disabled"));
  }
  function signature$1(root) {
    return JSON.stringify(deepAll(CHILD, root).map((h) => {
      const c = readComment(h);
      return c ? [c.rpid, c.name, c.time, c.text, c.photos] : null;
    }));
  }
  function resetScope() {
    const next = location.pathname + location.search, host = document.querySelector("bili-comments");
    if (next !== scope || host !== scopeHost) {
      scope = next;
      scopeHost = host;
      records = /* @__PURE__ */ new WeakMap();
      threads.clear();
      pending$1.clear();
    }
  }
  function harvestCommentThreads() {
    var _a;
    resetScope();
    const out = [];
    for (const host of deepAll(ROOT)) {
      if (host.closest(".im-chat-panel") || host.matches(".sub-reply-item")) continue;
      const comment = readComment(host);
      if (!comment) continue;
      const container = ancestorThread(host), root = container.shadowRoot || container;
      const identity = comment.rpid || JSON.stringify([comment.profileHref, comment.name, comment.text, comment.photos]);
      let record = records.get(host);
      if (!record || record.identity !== identity) {
        if (record) threads.delete(record.id);
        record = { id: "bili-comment-" + ++serial, identity, host, container, children: /* @__PURE__ */ new Map(), replyHosts: /* @__PURE__ */ new Map(), total: null };
        records.set(host, record);
        threads.set(record.id, record);
      }
      const countText = ((_a = first("#view-more, .view-more", root)) == null ? void 0 : _a.textContent) || "";
      const count = countText.match(/共\s*([\d,]+)\s*条回复/);
      if (count) record.total = Number(count[1].replace(/,/g, ""));
      const occurrences = /* @__PURE__ */ new Map();
      record.replyHosts.clear();
      for (const child of deepAll(CHILD, root)) {
        const reply = readComment(child);
        if (!reply) continue;
        const base = reply.rpid || JSON.stringify([reply.profileHref, reply.name, reply.time, reply.text, reply.photos]);
        const n = occurrences.get(base) || 0;
        occurrences.set(base, n + 1);
        const key = base + "|" + n;
        const old = record.children.get(key);
        record.children.set(key, { ...reply, id: (old == null ? void 0 : old.id) || record.id + "-reply-" + ++serial, rootId: record.id });
        record.replyHosts.set(record.children.get(key).id, child);
      }
      const replies = [...record.children.values()].map((r) => ({ ...r }));
      for (const reply of replies) {
        const match = reply.text.match(/^回复\s*@?(.+?)\s*[:：]\s*/);
        const target = match == null ? void 0 : match[1].trim();
        const candidates = target ? [comment, ...replies].filter((r) => r.name === target && r.id !== reply.id) : [comment];
        const ref = candidates.length === 1 ? candidates[0] : null;
        reply.replyRef = { name: target || comment.name, snippet: (ref == null ? void 0 : ref.text.slice(0, 100)) || "" };
        if (match) reply.text = reply.text.slice(match[0].length);
      }
      const hasMore = !!control(root);
      record.data = {
        ...comment,
        id: record.id,
        replies,
        replyCount: String(record.total ?? replies.length),
        replyCountKnown: record.total !== null || !hasMore,
        hasMore
      };
      out.push(record.data);
    }
    for (const [id, r] of threads) if (!r.host.isConnected) threads.delete(id);
    return out;
  }
  function getCommentThread(id) {
    var _a;
    harvestCommentThreads();
    return ((_a = threads.get(id)) == null ? void 0 : _a.data) || null;
  }
  function nativeReplyAction(id) {
    var _a;
    harvestCommentThreads();
    for (const record of threads.values()) {
      const host = record.id === id ? record.host : record.replyHosts.get(id);
      if (!(host == null ? void 0 : host.isConnected)) continue;
      const root = host.shadowRoot || host;
      const button = deepAll("button,bili-text-button", root).find((b) => b.textContent.trim() === "回复") || deepAll("#reply", root).find((b) => b.textContent.trim() === "回复");
      if (button) return { button, container: record.container, name: record.id === id ? record.data.name : ((_a = [...record.children.values()].find((c) => c.id === id)) == null ? void 0 : _a.name) || "" };
    }
    return null;
  }
  function loadCommentReplies(id) {
    if (pending$1.has(id)) return pending$1.get(id);
    const task = (async () => {
      const data = getCommentThread(id), record = threads.get(id);
      if (!record || !data) throw new Error("原评论已离开当前页面，请重新打开这一楼。");
      const root = record.container.shadowRoot || record.container, btn = control(root);
      if (!btn) {
        if (Number(data.replyCount) > data.replies.length) throw new Error("原站暂未提供更多回复，已保留读到的内容。");
        return data;
      }
      const before = signature$1(root), expectedScope = scope;
      btn.click();
      let lastChange = "";
      for (let n = 0; n < 80; n++) {
        await new Promise((r) => setTimeout(r, 100));
        if (location.pathname + location.search !== expectedScope || !record.host.isConnected) throw new Error("页面已切换，请重新打开评论。");
        const after = signature$1(root);
        if (after !== before && deepAll(CHILD, root).some((h) => readComment(h))) {
          if (after === lastChange) return getCommentThread(id);
          lastChange = after;
        } else lastChange = "";
      }
      throw new Error("回复加载超时，请重试或到原版检查登录状态。");
    })();
    pending$1.set(id, task);
    task.finally(() => {
      if (pending$1.get(id) === task) pending$1.delete(id);
    }).catch(() => {
    });
    return task;
  }
  function pinFromNoteObject(note) {
    return note;
  }
  function getCachedNoteFromState(id) {
    var _a;
    return ((_a = currentVideo()) == null ? void 0 : _a.id) === id ? currentVideo() : allTweetArticles().map(extractTweet).find((t) => (t == null ? void 0 : t.id) === id);
  }
  function collectNoteComments(id) {
    var _a;
    return ((_a = currentVideo()) == null ? void 0 : _a.id) === id ? harvestCommentThreads() : [];
  }
  async function fetchTweetDetail(id) {
    const pin = getCachedNoteFromState(id);
    if (!pin) return null;
    return { pin, replies: collectNoteComments(id), commentsPending: false, commentsPaging: false };
  }
  async function loadMoreComments(id) {
    loadMoreFeed();
    return collectNoteComments(id);
  }
  async function expandAllComments() {
    loadMoreFeed();
    return 0;
  }
  function downloadNoteCommentsAsTxt(pin, replies) {
    const blob = new Blob([pin.text + "\n\n" + replies.map((r) => `${r.name}：${r.text}`).join("\n\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${pin.id}-comments.txt`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1e3);
  }
  function installSearchCapture() {
    const observed = /* @__PURE__ */ new WeakSet();
    const observers = [];
    const changed2 = () => document.dispatchEvent(new Event("bilishu-native-update"));
    const scan = (root) => {
      for (const el of root.querySelectorAll("*")) {
        if (!el.shadowRoot) continue;
        if (!observed.has(el.shadowRoot)) {
          observed.add(el.shadowRoot);
          const observer2 = new MutationObserver(changed2);
          observer2.observe(el.shadowRoot, { childList: true, subtree: true, characterData: true });
          observers.push(observer2);
          changed2();
        }
        scan(el.shadowRoot);
      }
    };
    const timer2 = window.setInterval(() => {
      const host = document.querySelector("bili-comments");
      if (!host || !document.documentElement.classList.contains("im-theme")) return;
      scan(host.parentNode);
    }, 1e3);
    window.addEventListener("pagehide", (event) => {
      if (event.persisted) return;
      clearInterval(timer2);
      observers.forEach((o) => o.disconnect());
    });
  }
