  function ensureChatPanel() {
    var _a, _b, _c;
    let panel = document.querySelector(".im-chat-panel");
    if (!panel) {
      panel = document.createElement("div");
      panel.className = "im-chat-panel";
      panel.innerHTML = `
      <div class="im-chat-header">
        <div class="im-chat-head-main">
          <span class="im-chat-avatar"></span>
          <div class="im-chat-titles">
            <div class="im-chat-title-row">
              <span class="im-chat-title"></span>
              <span class="im-chat-chips"></span>
            </div>
            <div class="im-chat-sub"></div>
          </div>
        </div>
        <div class="im-chat-tools"></div>
        <div class="im-chat-actions">
          <button type="button" class="im-icon-btn" data-act="refresh" title="刷新">${ICONS.refresh}</button>
          <button type="button" class="im-icon-btn im-hide-media-toggle${isHideMedia() ? " is-on" : ""}" data-act="hide-media" title="${isHideMedia() ? "显示媒体（图片/视频）" : "隐藏媒体：纯文本摸鱼模式"}">${isHideMedia() ? ICONS.imageOff : ICONS.image}</button>
        </div>
      </div>
      <div class="im-chat-body"><div class="im-feed-col"></div></div>
      <div class="im-composer">
        <div class="im-composer-card">
          <div class="im-chat-compose" contenteditable="false" role="textbox" aria-multiline="true" data-placeholder="在原版页面评论"></div>
          <div class="im-composer-tools"><div class="spacer"></div><button type="button" class="im-send-btn">原版评论</button></div>
        </div>
      </div>`;
      (document.body || document.documentElement).appendChild(panel);
      if (reader) {
        const actions = panel.querySelector(".im-chat-actions");
        actions.insertAdjacentHTML("afterbegin", `
          <button type="button" data-reader-native title="切回原版${reader.name}">原版</button>
          <button type="button" class="im-icon-btn im-reader-search" title="搜索">${ICONS.search}</button>
          <button type="button" class="im-icon-btn xim-skin-btn" title="切换外观">${ICONS.swap}</button>`);
        actions.querySelector("[data-reader-native]").addEventListener("click", nativeMode);
        actions.querySelector(".im-reader-search").addEventListener("click", openSearchView);
      }
      bindComposer(panel);
      (_a = panel.querySelector('[data-act="hide-media"]')) == null ? void 0 : _a.addEventListener("click", (e) => {
        e.stopPropagation();
        const on = !isHideMedia();
        setHideMedia(on);
        document.documentElement.classList.toggle("im-hide-media", on);
        syncChatHeader(panel);
        const listBtn = document.querySelector(".im-list-panel .im-hide-media-toggle");
        if (listBtn) {
          listBtn.classList.toggle("is-on", on);
          listBtn.innerHTML = on ? ICONS.imageOff : ICONS.image;
        }
        toast(on ? "已开启纯文本摸鱼模式（隐藏图片与视频）" : "已恢复显示图片与视频");
      });
      (_b = panel.querySelector('[data-act="refresh"]')) == null ? void 0 : _b.addEventListener("click", (e) => {
        var _a2;
        e.stopPropagation();
        refreshHomeFeed();
        resetChatMessages();
        (_a2 = panel.querySelector(".im-feed-col")) == null ? void 0 : _a2.scrollTo(0, 0);
        setTimeout(resetChatMessages, 600);
        setTimeout(resetChatMessages, 1500);
        setTimeout(resetChatMessages, 3e3);
      });
      const body = panel.querySelector(".im-chat-body");
      const feed = body == null ? void 0 : body.querySelector(".im-feed-col");
      feed == null ? void 0 : feed.addEventListener("scroll", onChatScroll);
      feed == null ? void 0 : feed.addEventListener("wheel", onChatWheel, { passive: true });
      if (!reader) feed?.addEventListener("click", onMsgClick);
      feed == null ? void 0 : feed.addEventListener("pointerover", (e) => {
        const q = e.target.closest(".im-quote");
        if (q) showQuoteFloat(q);
      });
      feed == null ? void 0 : feed.addEventListener("pointerout", (e) => {
        const q = e.target.closest(".im-quote");
        if (!q) return;
        if (e.relatedTarget && (q.contains(e.relatedTarget) || (quoteFloat == null ? void 0 : quoteFloat.contains(e.relatedTarget)))) return;
        quoteFloatHide = setTimeout(hideQuoteFloat, 120);
      });
      (_c = panel.querySelector(".im-chat-avatar")) == null ? void 0 : _c.addEventListener("click", () => {
        var _a2;
        const h = (_a2 = panel.querySelector(".im-chat-avatar")) == null ? void 0 : _a2.dataset.handle;
        if (h) navigateX("/" + h);
      });
    }
    if (!panel.querySelector(".im-composer")) {
      panel.insertAdjacentHTML("beforeend", `
      <div class="im-composer">
        <div class="im-composer-card">
          <div class="im-chat-compose" contenteditable="false" role="textbox" aria-multiline="true" data-placeholder="在原版页面评论"></div>
          <div class="im-composer-tools"><div class="spacer"></div><button type="button" class="im-send-btn">原版评论</button></div>
        </div>
      </div>`);
      bindComposer(panel);
    }
    syncChatHeader(panel);
    syncChatMessages();
    return panel;
  }
  function syncComposerPlaceholder(panel) {
    const box = (panel || document).querySelector(".im-chat-compose");
    if (!box) return;
    box.dataset.placeholder = "在原版页面评论";
  }
  function bindComposer(panel) {
    var _a;
    if (!panel || panel.dataset.composeBound) return;
    panel.dataset.composeBound = "1";
    (_a = panel.querySelector(".im-send-btn")) == null ? void 0 : _a.addEventListener("click", () => {
      if (currentVideo()) nativeMode();
      else toast("先打开一个视频");
    });
  }
  function syncChatHeader(panel) {
    var _a, _b, _c, _d, _e, _f, _g;
    const id = chatIdFromRoute();
    const ava = panel.querySelector(".im-chat-avatar");
    const title = panel.querySelector(".im-chat-title");
    const chips = panel.querySelector(".im-chat-chips");
    const sub = panel.querySelector(".im-chat-sub");
    const refreshBtn = panel.querySelector("[data-act='refresh']");
    if (refreshBtn) refreshBtn.hidden = !(routeKind() === "explore" || routeKind() === "channel" || routeKind() === "following" || id === "explore" || id === "following");
    const mediaBtn = panel.querySelector(".im-hide-media-toggle");
    if (mediaBtn) {
      const on = isHideMedia();
      mediaBtn.classList.toggle("is-on", on);
      mediaBtn.innerHTML = on ? ICONS.imageOff : ICONS.image;
      mediaBtn.title = on ? "显示媒体（图片/视频）" : "隐藏媒体：纯文本摸鱼模式";
    }
    (_a = panel.querySelector(".im-chat-tabs")) == null ? void 0 : _a.remove();
    (_b = panel.querySelector(".im-channel-bar")) == null ? void 0 : _b.remove();
    syncComposerPlaceholder(panel);
    if (routeKind() === "search") {
      const q = new URLSearchParams(location.search).get("keyword") || new URLSearchParams(location.search).get("q") || "";
      const name2 = `搜索: “${q}”`;
      if (ava) {
        ava.style.display = "";
        delete ava.dataset.handle;
        ava.innerHTML = personAvatarHtml("im-chat-avatar", "搜索", "", "search");
      }
      if (title) title.textContent = name2;
      if (chips) chips.innerHTML = isMaskTitle() ? "" : `<a class="im-chat-chip">搜索</a>`;
      if (sub) sub.textContent = reader ? reader.name + "搜索结果" : "全网视频";
      return;
    } else if (routeKind() === "bookmark" || id === "bookmark") {
      const isLikes = location.pathname.startsWith("/i/history/likes");
      const name2 = isLikes ? "我的喜欢" : "我的书签";
      if (ava) {
        ava.style.display = "";
        delete ava.dataset.handle;
        ava.innerHTML = personAvatarHtml("im-chat-avatar", name2, "", "bookmark");
      }
      if (title) title.textContent = "收藏中心";
      if (chips) chips.innerHTML = isMaskTitle() ? "" : `<a class="im-chat-chip">${isLikes ? "喜欢" : "书签"}</a>`;
      if (sub) sub.textContent = isLikes ? "已点赞的视频" : "已收藏的视频";
      return;
    }
    if (routeKind() === "profile" || id === "profile" || id.startsWith("user:")) {
      const handle = id.startsWith("user:") ? id.slice(5) : ((_c = location.pathname.match(/\/user\/profile\/([^/?#]+)/)) == null ? void 0 : _c[1]) || "";
      const name2 = handle || "个人主页";
      const tools = panel.querySelector(".im-chat-tools");
      const status = statusInfo();
      if (status) {
        const pinEl = panel.querySelector(".im-thread-pin");
        const headName = ((_d = pinEl == null ? void 0 : pinEl.querySelector(".im-thread-pin-name")) == null ? void 0 : _d.textContent) || name2;
        const headSub = ((_e = pinEl == null ? void 0 : pinEl.querySelector(".im-thread-pin-handle")) == null ? void 0 : _e.textContent) || "@" + handle;
        if (ava) {
          ava.style.display = "";
          delete ava.style.cursor;
          ava.dataset.handle = handle;
          ava.innerHTML = personAvatarHtml("im-chat-avatar", headName, "", handle);
        }
        if (title) title.textContent = headName;
        if (chips) chips.innerHTML = isMaskTitle() ? "" : `<a class="im-chat-chip">评论区</a>`;
        if (sub) sub.textContent = headSub.replace(/·\s*$/, "") || "@" + handle;
        if (tools) {
          tools.innerHTML = `<button type="button" class="im-icon-btn xim-back-btn" title="返回">${ICONS.chevrons}</button>`;
          (_f = tools.querySelector(".xim-back-btn")) == null ? void 0 : _f.addEventListener("click", () => {
            if (history.length > 1) history.back();
            else navigateX("/explore");
          });
        }
      } else {
        if (ava) {
          ava.style.display = "";
          delete ava.style.cursor;
          ava.dataset.handle = handle;
          ava.innerHTML = personAvatarHtml("im-chat-avatar", name2, "", handle);
        }
        if (title) title.textContent = name2;
        if (chips) chips.innerHTML = isMaskTitle() ? "" : `<a class="im-chat-chip">个人主页</a>`;
        const subInfo = handle ? "@" + handle : "B 站主页";
        if (sub) sub.textContent = subInfo.slice(0, 80);
        if (tools) {
          const me = (nativeProfilePath() || "").replace(/^\//, "").toLowerCase();
          const isMe = me && (me === handle.toLowerCase() || me.endsWith(handle.toLowerCase()));
          if (!isMe && handle) {
            tools.innerHTML = `<button type="button" class="im-profile-follow${""}" data-act="profile-follow" data-handle="${escapeHtml(handle)}">${"+ 关注"}</button>`;
            (_g = tools.querySelector('[data-act="profile-follow"]')) == null ? void 0 : _g.addEventListener("click", async (e) => {
              const btn = e.currentTarget;
              btn.disabled = true;
              const res = await toggleFollowOnProfile();
              btn.disabled = false;
              if (res.ok) {
                btn.classList.toggle("on", res.following);
                btn.textContent = res.following ? "已关注" : "+ 关注";
                toast(res.following ? `已关注 @${handle}` : `已取消关注 @${handle}`);
              } else {
                toast(res.msg || "操作失败，请重试");
              }
            });
          } else {
            tools.innerHTML = "";
          }
        }
      }
      return;
    }
    const pin = PINNED.find((p) => p.id === id) || PINNED[0];
    const name = displayTitle("pin:" + pin.id, pin.name);
    if (ava) {
      ava.style.display = "";
      ava.style.cursor = "";
      delete ava.dataset.handle;
      ava.innerHTML = personAvatarHtml("im-chat-avatar", name, "", pin.id);
    }
    if (title) title.textContent = name;
    if (chips) {
      if (isMaskTitle()) chips.innerHTML = "";
      else chips.innerHTML = `<a class="im-chat-chip">${escapeHtml(pin.tag || "工作台")}</a>`;
    }
    if (sub) sub.textContent = pin.handle || "";
  }
