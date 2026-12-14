  function syncSceneCards(body) {
    var _a;
    const kind = routeKind();
    let profEl = body.querySelector(".im-profile-card");
    if (kind === "profile") {
      const html = profileCardHtml();
      if (profEl) {
        if (profEl.dataset.sig !== html) {
          profEl.dataset.sig = html;
          profEl.innerHTML = html;
        }
      } else {
        profEl = document.createElement("div");
        profEl.className = "im-profile-card";
        profEl.dataset.sig = html;
        profEl.innerHTML = html;
        body.prepend(profEl);
      }
    } else if (profEl) {
      profEl.remove();
    }
    (_a = body.querySelector(".im-chat-guide")) == null ? void 0 : _a.remove();
  }
  function syncProfileFeed(body) {
    var _a;
    const profileArticles = Array.from(
      document.querySelectorAll("#userPostedFeeds .note-item, #userPageContainer .note-item, .user-page .note-item, .profile-container .note-item, .user-tab .note-item, [class*='user-page'] .note-item, [class*='profile'] .note-item")
    ).filter((n) => !n.closest("#exploreFeeds"));
    const source = profileArticles.length ? profileArticles : Array.from(document.querySelectorAll(".note-item")).filter(
      (n) => !n.closest("#exploreFeeds")
    );
    const me = nativeProfilePath() || "";
    let renderedCount = 0;
    for (const art of source) {
      const t = extractTweet(art);
      if (!t || !t.id) continue;
      if (me && t.handle && me.replace(/^\//, "") === t.handle) t.mine = true;
      const oldEl = body.querySelector(`.im-msg[data-id="${t.id}"]`);
      if (oldEl) {
        renderedCount++;
        continue;
      }
      body.insertAdjacentHTML("beforeend", msgHtml(t, true));
      renderedCount++;
    }
    const existingEmpty = body.querySelector(".im-chat-empty");
    if (renderedCount === 0 && !source.length) {
      const emptyMsg = "该分类下暂无视频";
      if (!existingEmpty) {
        body.insertAdjacentHTML("beforeend", `<div class="im-chat-empty"><p>${escapeHtml(emptyMsg)}</p></div>`);
      } else if (((_a = existingEmpty.querySelector("p")) == null ? void 0 : _a.textContent) !== emptyMsg) {
        existingEmpty.innerHTML = `<p>${escapeHtml(emptyMsg)}</p>`;
      }
    } else if (existingEmpty && renderedCount > 0) {
      existingEmpty.remove();
    }
  }
  let detailView = null;
  function setDetailOpen(open) {
    detailView == null ? void 0 : detailView.classList.toggle("is-open", open);
    syncComposerPlaceholder();
  }
  function closeDetailTo() {
    if (!reader && !statusInfo()) return closeDetailDrawer();
    // 导航期间保留详情, 避免先露出底层页面. 只有上一页确实是站内列表时才后退.
    const nav = window.navigation;
    const previous = nav?.currentEntry && nav.entries()[nav.currentEntry.index - 1]?.url;
    if (previous) {
      const url = new URL(previous);
      const lists = reader ? ["explore", "search"] : ["explore", "channel"];
      if (url.origin === location.origin && lists.includes(routeKind(url.pathname))) {
        history.back();
        return;
      }
    }
    navigateX(pinnedById(chatIdFromRoute()).path);
  }
  function ensureDetailView() {
    var _a, _b, _c;
    if (detailView && detailView.isConnected) return detailView;
    const host = document.querySelector(".im-chat-body");
    if (!host) return null;
    const el = document.createElement("div");
    el.className = "im-detail-view";
    el.innerHTML = `
    <div class="im-detail-head">
      <button type="button" class="im-icon-btn im-detail-back" title="返回">${ICONS.chevrons}</button>
      <div class="im-detail-titles">
        <span class="im-detail-title"></span>
        <span class="im-detail-sub"></span>
      </div>
      <span class="im-detail-actions">
        <button type="button" class="im-icon-btn im-detail-expand" title="加载更多原站评论">${ICONS.expand}</button>
        <button type="button" class="im-icon-btn im-detail-export" title="导出评论">${ICONS.download || ICONS.file}</button>
      </span>
    </div>
    <div class="im-detail-body"></div>`;
    host.appendChild(el);
    detailView = el;
    const gutter = document.createElement("div");
    gutter.className = "im-detail-gutter";
    el.appendChild(gutter);
    el.style.setProperty("--detail-w", "0px");
    let dragging = 0;
    gutter.addEventListener("pointerdown", (e) => {
      var _a2;
      dragging = 1;
      (_a2 = gutter.setPointerCapture) == null ? void 0 : _a2.call(gutter, e.pointerId);
      e.preventDefault();
    });
    gutter.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const hr = host.getBoundingClientRect();
      const w = hr.right - e.clientX;
      el.style.width = `${Math.round(Math.max(120, Math.min(hr.width - 220, w)))}px`;
    });
    gutter.addEventListener("pointerup", () => {
      dragging = 0;
    });
    (_a = el.querySelector(".im-detail-back")) == null ? void 0 : _a.addEventListener("click", closeDetailTo);
    if (reader) {
      el.querySelector(".im-detail-actions").remove();
      const body = el.querySelector(".im-detail-body");
      body.addEventListener("click", onMsgClick);
      body.addEventListener("scroll", onChatScroll);
      body.addEventListener("wheel", onChatWheel, { passive: true });
      return el;
    }
    (_b = el.querySelector(".im-detail-expand")) == null ? void 0 : _b.addEventListener("click", async (e) => {
      e.stopPropagation();
      const btn = e.currentTarget;
      btn.disabled = true;
      btn.title = "展开中…";
      const n = await expandAllComments();
      const replies = collectNoteComments(lastThreadDetail == null ? void 0 : lastThreadDetail.id);
      if (lastThreadDetail == null ? void 0 : lastThreadDetail.detail) {
        lastThreadDetail.detail.replies = replies;
        renderDetailThread(lastThreadDetail.detail);
      }
      toast(n ? `已展开 ${n} 处折叠评论` : replies.length ? "没有更多折叠评论" : "暂无评论");
      btn.disabled = false;
      btn.title = "加载更多原站评论";
    });
    (_c = el.querySelector(".im-detail-export")) == null ? void 0 : _c.addEventListener("click", (e) => {
      var _a2, _b2;
      e.stopPropagation();
      const pin = (_a2 = lastThreadDetail == null ? void 0 : lastThreadDetail.detail) == null ? void 0 : _a2.pin;
      const replies = ((_b2 = lastThreadDetail == null ? void 0 : lastThreadDetail.detail) == null ? void 0 : _b2.replies) || harvestCommentThreads();
      if (!pin) {
        toast("请先打开一篇视频");
        return;
      }
      downloadNoteCommentsAsTxt(pin, replies);
      toast("评论已导出");
    });
    const dbody = el.querySelector(".im-detail-body");
    dbody == null ? void 0 : dbody.addEventListener("scroll", onDetailBodyScroll);
    dbody == null ? void 0 : dbody.addEventListener("click", onMsgClick);
    dbody == null ? void 0 : dbody.addEventListener("pointerover", (e) => {
      const q = e.target.closest(".im-quote");
      if (q) showQuoteFloat(q);
    });
    dbody == null ? void 0 : dbody.addEventListener("pointerout", (e) => {
      const q = e.target.closest(".im-quote");
      if (!q) return;
      if (e.relatedTarget && (q.contains(e.relatedTarget) || (quoteFloat == null ? void 0 : quoteFloat.contains(e.relatedTarget)))) return;
      quoteFloatHide = setTimeout(hideQuoteFloat, 120);
    });
    return el;
  }
  function syncDetailDrawer() {
    var _a;
    if ((detailView == null ? void 0 : detailView.classList.contains("is-open")) && detailRenderedHref) {
      const current = currentVideo();
      if ((lastThreadDetail == null ? void 0 : lastThreadDetail.id) === (current == null ? void 0 : current.id)) {
        const old = lastThreadDetail.detail.pin;
        if (["text", "name", "avatar", "time", "viewCount", "likeCount", "rtCount"].some((k) => current[k] !== (old == null ? void 0 : old[k]))) {
          lastThreadDetail.detail.pin = current;
          renderDetailThread(lastThreadDetail.detail);
        }
        applyCommentBatch(lastThreadDetail.id, collectNoteComments(lastThreadDetail.id));
      }
      return true;
    }
    const status = statusInfo();
    if (status && !currentVideo()) return false;
    if (!status) {
      if (detailView == null ? void 0 : detailView.classList.contains("is-open")) console.info(`[xhs-im:drawer] closing: path=${location.pathname} statusInfo=null detailHref=${detailRenderedHref}`);
      closeDetailDrawer();
      return false;
    }
    if ((detailView == null ? void 0 : detailView.classList.contains("is-open")) && detailRenderedHref && detailRenderedHref.includes(status.id)) return true;
    const host = document.querySelector(".im-chat-body");
    if (!host) return true;
    const el = ensureDetailView();
    if (!el) return true;
    setDetailOpen(true);
    const dbody = el.querySelector(".im-detail-body");
    const art = findTweetArticle(status.id);
    let pt = art && extractTweet(art);
    if (!pt) {
      const cached = getCachedNoteFromState(status.id);
      if (cached) pt = pinFromNoteObject(cached, status.id);
    }
    detailRenderedHref = `/video/${status.id}/`;
    const title = el.querySelector(".im-detail-title");
    const sub = el.querySelector(".im-detail-sub");
    if (title) title.textContent = (pt == null ? void 0 : pt.name) || "视频详情";
    if (sub) sub.textContent = (pt == null ? void 0 : pt.handle) ? `@${pt.handle} · 评论区` : "评论区";
    if (dbody && (dbody.dataset.sig || "") !== String(status.id)) {
      dbody.dataset.sig = String(status.id);
      dbody.innerHTML = (pt ? threadPinHtml(pt) : `<div class="im-chat-empty"><p>正在加载视频…</p></div>`) + `<div class="im-detail-loading">正在加载评论区…</div>`;
      if (pt) (_a = dbody.querySelector(".im-thread-pin")) == null ? void 0 : _a.setAttribute("data-pin-id", status.id);
      const loadedHref = `/video/${status.id}/`;
      fetchTweetDetail(status.id).then((detail) => {
        if (detailView !== el || !el.classList.contains("is-open") || detailRenderedHref !== loadedHref && !detailRenderedHref.includes(status.id)) return;
        if (detail) {
          try {
            lastThreadDetail = { id: String(status.id), detail };
            renderDetailThread(detail);
          } catch (err) {
            console.error("[xhs-im:detail] 兜底渲染评论抛异常:", err);
            dbody.innerHTML = `<div class="im-chat-empty"><p>该视频渲染失败</p>
              <a class="im-native-open" href="/video/${status.id}/" target="_blank" rel="noopener">在B 站打开</a></div>`;
          }
        } else {
          dbody.innerHTML = `<div class="im-chat-empty"><p>该视频加载失败</p>
            <a class="im-native-open" href="/video/${status.id}/" target="_blank" rel="noopener">在B 站打开</a></div>`;
        }
      }).catch((err) => {
        console.error("[xhs-im:detail] 兜底 fetch 评论抛异常:", err && err.message);
        dbody.innerHTML = `<div class="im-chat-empty"><p>该视频加载失败（网络/接口错误）</p>
          <a class="im-native-open" href="/video/${status.id}/" target="_blank" rel="noopener">在B 站打开</a></div>`;
      });
    }
    return true;
  }
  function closeDetailDrawer() {
    closeCommentThread();
    closeImVideoModal();
    setDetailOpen(false);
    detailRenderedHref = "";
  }
  function removeChatPanel() {
    var _a;
    closeColleagueChat();
    restoreNativeCommentEditor();
    closeCommentThread();
    (_a = document.querySelector(".im-chat-panel")) == null ? void 0 : _a.remove();
    detailView == null ? void 0 : detailView.remove();
    detailView = null;
    seen.clear();
  }
  function resetChatMessages() {
    closeDetailDrawer();
    if (reader) {
      detailView?.remove();
      detailView = null;
      closeImImageModal();
    }
    closeImVideoModal();
    seen.clear();
    const feed = document.querySelector(".im-feed-col");
    if (feed) {
      feed.innerHTML = "";
      if (reader) delete feed._readerRows;
    }
    syncChatMessages();
  }
