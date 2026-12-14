  let detailRenderedHref = "";
  let lastThreadDetail = null;
  function applyCommentBatch(noteId, replies) {
    var _a, _b;
    if (!(replies == null ? void 0 : replies.length)) return 0;
    const detail = (lastThreadDetail == null ? void 0 : lastThreadDetail.id) === noteId ? lastThreadDetail.detail : { pin: ((_a = lastThreadDetail == null ? void 0 : lastThreadDetail.detail) == null ? void 0 : _a.pin) || null, replies: [] };
    if (!detail.pin && ((_b = lastThreadDetail == null ? void 0 : lastThreadDetail.detail) == null ? void 0 : _b.pin)) detail.pin = lastThreadDetail.detail.pin;
    const prevList = detail.replies || [];
    const signature2 = (list) => JSON.stringify(list.map((t) => [t.id, t.text, t.avatar, t.time, t.replyCount, t.hasMore, t.replies]));
    if (signature2(replies) === signature2(prevList)) {
      syncCommentThread();
      return prevList.length;
    }
    detail.replies = replies;
    lastThreadDetail = { id: noteId, detail };
    renderDetailThread(detail);
    return replies.length;
  }
  async function fillCommentsLater(noteId, el, loadedHref) {
    for (let i = 0; i < 15; i++) {
      await new Promise((r) => setTimeout(r, 260));
      if (detailView !== el || !el.classList.contains("is-open") || !(detailRenderedHref == null ? void 0 : detailRenderedHref.includes(noteId))) return;
      if (i === 1) expandCommentSoft();
      const replies = collectNoteComments(noteId);
      if (replies.length) {
        applyCommentBatch(noteId, replies);
        const allHaveAvatar = replies.every((r) => !!r.avatar);
        if (allHaveAvatar && i >= 2) break;
      }
    }
    if ((lastThreadDetail == null ? void 0 : lastThreadDetail.id) === noteId) {
      lastThreadDetail.detail.commentsPending = false;
      if (!(lastThreadDetail.detail.replies || []).length) renderDetailThread(lastThreadDetail.detail);
    }
  }
  function expandCommentSoft() {
    loadMoreComments(lastThreadDetail == null ? void 0 : lastThreadDetail.id).then((replies) => {
      if (lastThreadDetail == null ? void 0 : lastThreadDetail.id) applyCommentBatch(lastThreadDetail.id, replies);
    }).catch(() => {
    });
  }
  let commentPaging = false;
  async function pageMoreComments() {
    const noteId = lastThreadDetail == null ? void 0 : lastThreadDetail.id;
    if (!noteId || commentPaging) return;
    commentPaging = true;
    if (lastThreadDetail.detail) {
      lastThreadDetail.detail.commentsPaging = true;
      const hint2 = detailView == null ? void 0 : detailView.querySelector(".im-detail-loadmore");
      if (hint2) hint2.textContent = "正在加载更多评论…";
    }
    try {
      const replies = await loadMoreComments(noteId);
      applyCommentBatch(noteId, replies);
    } catch {
    }
    if (lastThreadDetail == null ? void 0 : lastThreadDetail.detail) lastThreadDetail.detail.commentsPaging = false;
    const hint = detailView == null ? void 0 : detailView.querySelector(".im-detail-loadmore");
    if (hint) hint.textContent = "";
    commentPaging = false;
  }
  function onDetailBodyScroll(e) {
    hideQuoteFloat();
    if (nearBottom(e.currentTarget)) pageMoreComments();
  }
  function renderDetailThread(detail) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _i;
    const el = detailView;
    if (!el) return;
    const dbody = el.querySelector(".im-detail-body");
    if (!dbody) return;
    let pt = detail.pin;
    const existingPin = dbody.querySelector(".im-thread-pin");
    if (existingPin) {
      const exName = ((_b = (_a = existingPin.querySelector(".im-thread-pin-name")) == null ? void 0 : _a.textContent) == null ? void 0 : _b.trim()) || "";
      const exText = ((_d = (_c = existingPin.querySelector(".im-thread-pin-body")) == null ? void 0 : _c.textContent) == null ? void 0 : _d.trim()) || "";
      const exAva = ((_e = existingPin.querySelector(".im-thread-pin-avatar img")) == null ? void 0 : _e.getAttribute("src")) || "";
      const exPhotos = Array.from(existingPin.querySelectorAll(".im-thread-pin-photos img")).map((i) => i.src).filter(Boolean);
      if (!pt) {
        pt = {
          name: exName,
          text: exText,
          avatar: exAva,
          photos: exPhotos,
          handle: existingPin.dataset.handle || ""
        };
      } else {
        if ((!pt.name || pt.name === "UP主") && exName && exName !== "UP主") pt.name = exName;
        if ((!pt.text || pt.text === "分享了一篇视频") && exText && exText !== "分享了一篇视频") pt.text = exText;
        if (!pt.avatar && exAva) pt.avatar = exAva;
        if (!((_f = pt.photos) == null ? void 0 : _f.length) && exPhotos.length) pt.photos = exPhotos;
      }
    }
    const title = el.querySelector(".im-detail-title");
    const sub = el.querySelector(".im-detail-sub");
    if (title) title.textContent = (pt == null ? void 0 : pt.name) || "视频详情";
    if (sub) sub.textContent = (pt == null ? void 0 : pt.handle) ? `@${pt.handle} · 评论区` : "评论区";
    const ownerLast = /* @__PURE__ */ new Map();
    let html = pt ? threadPinHtml(pt) : `<div class="im-chat-empty"><p>未找到该视频</p></div>`;
    let prevT = null;
    let threadRun = 0;
    for (const t of detail.replies || []) {
      const target = t.replyTo || t.repliedTo;
      if (target) {
        const ref = ownerLast.get(target);
        t.replyRef = {
          handle: target,
          href: (ref == null ? void 0 : ref.href) || "",
          snippet: ((_g = t.replyRef) == null ? void 0 : _g.snippet) || (ref == null ? void 0 : ref.snippet) || ""
        };
      }
      const last = ownerLast.get(t.handle || "");
      ownerLast.set(t.handle || "", { href: t.href || "", snippet: (last == null ? void 0 : last.snippet) || snip(t.text || "") });
      t.threadIdx = 0;
      if (prevT && t.handle && t.handle === prevT.handle) {
        const d0 = prevT.datetime ? new Date(prevT.datetime).getTime() : 0;
        const d1 = t.datetime ? new Date(t.datetime).getTime() : 0;
        if (d0 && d1 && d1 >= d0 && d1 - d0 < 9e4) threadRun += 1;
        else threadRun = 0;
      } else {
        threadRun = 0;
      }
      if (threadRun > 0) t.threadIdx = threadRun + 1;
      html += msgHtml(t, true);
      prevT = t;
    }
    if (!(detail.replies || []).length) {
      html += detail.commentsPending ? `<div class="im-detail-loading">正在加载评论区…</div>` : `<div class="im-chat-empty"><p>尚未读取到原站评论，可下滑加载或切回原版查看</p></div>`;
    } else {
      html += `<div class="im-detail-loadmore">${detail.commentsPaging ? "正在加载更多评论…" : ""}</div>`;
    }
    const keepTop = dbody.dataset.pinId && pt && dbody.dataset.pinId === pt.id ? dbody.scrollTop : 0;
    dbody.dataset.sig = pt ? pt.id : html;
    const nativeHost = dbody.querySelector("#bilibili-player");
    const oldMedia = nativeHost == null ? void 0 : nativeHost.closest(".im-video");
    if (oldMedia) oldMedia.remove();
    dbody.innerHTML = html;
    if (oldMedia) (_h = dbody.querySelector(".im-thread-pin .im-video")) == null ? void 0 : _h.replaceWith(oldMedia);
    if (pt) {
      dbody.dataset.pinId = pt.id;
      (_i = dbody.querySelector(".im-thread-pin")) == null ? void 0 : _i.setAttribute("data-pin-id", pt.id);
    }
    if (keepTop) dbody.scrollTop = keepTop;
    syncCommentThread();
  }
  function openTweetDetail(href, contextEl) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j, _k, _l, _m, _n, _o, _p, _q;
    if (!href) return;
    const statusId = videoId(href);
    if (!statusId) return;
    if (((_a = currentVideo()) == null ? void 0 : _a.id) !== statusId) {
      navigateX(href);
      return;
    }
    const host = document.querySelector(".im-chat-body");
    const el = host && ensureDetailView();
    if (!el) return;
    const ctx = contextEl == null ? void 0 : contextEl.closest(".im-msg");
    let pt = null;
    if (ctx) {
      const avaImg = ctx.querySelector(".im-msg-avatar img, img");
      const photos = Array.from(ctx.querySelectorAll(".im-msg-photos img")).map((i) => i.src).filter(Boolean);
      const likeBtn = ctx.querySelector("[data-action='like']");
      const repostBtn = ctx.querySelector("[data-action='repost']");
      const replyBtn = ctx.querySelector("[data-action='thread']");
      pt = {
        id: statusId || ctx.dataset.id,
        name: ((_c = (_b = ctx.querySelector(".im-msg-name")) == null ? void 0 : _b.textContent) == null ? void 0 : _c.trim()) || "视频",
        handle: ctx.dataset.handle || "",
        profileHref: ctx.dataset.profile || "",
        avatar: (avaImg == null ? void 0 : avaImg.getAttribute("src")) || (avaImg == null ? void 0 : avaImg.src) || "",
        text: ((_e = (_d = ctx.querySelector(".im-tw-body")) == null ? void 0 : _d.textContent) == null ? void 0 : _e.trim()) || "",
        photos,
        images: photos,
        likeCount: ((_f = likeBtn == null ? void 0 : likeBtn.querySelector(".im-tool-num")) == null ? void 0 : _f.textContent) || "",
        rtCount: ((_g = repostBtn == null ? void 0 : repostBtn.querySelector(".im-tool-num")) == null ? void 0 : _g.textContent) || "",
        replyCount: ((_h = replyBtn == null ? void 0 : replyBtn.querySelector(".im-tool-num")) == null ? void 0 : _h.textContent) || "",
        liked: (likeBtn == null ? void 0 : likeBtn.classList.contains("is-liked")) || false,
        retweeted: (repostBtn == null ? void 0 : repostBtn.classList.contains("is-retweeted")) || false,
        href: ctx.dataset.href || href,
        time: ((_j = (_i = ctx.querySelector(".im-msg-meta")) == null ? void 0 : _i.textContent) == null ? void 0 : _j.trim()) || ""
      };
    }
    if (statusId) {
      const art = findTweetArticle(statusId);
      const fromArt = art && extractTweet(art);
      if (fromArt) {
        if (!pt) {
          pt = fromArt;
        } else {
          if (!pt.name || pt.name === "UP主") pt.name = fromArt.name;
          if (!pt.avatar) pt.avatar = fromArt.avatar;
          if (!pt.handle || pt.handle === "UP主") pt.handle = fromArt.handle;
          if (!pt.profileHref) pt.profileHref = fromArt.profileHref;
          if (!((_k = pt.photos) == null ? void 0 : _k.length) && ((_l = fromArt.photos) == null ? void 0 : _l.length)) pt.photos = fromArt.photos;
          if ((!pt.text || pt.text === "分享了一篇视频") && fromArt.text) pt.text = fromArt.text;
        }
      }
      const cached = getCachedNoteFromState(statusId);
      if (cached) {
        const fromCached = pinFromNoteObject(cached);
        if (fromCached) {
          if (!pt) {
            pt = fromCached;
          } else {
            if (fromCached.text && fromCached.text.length > (((_m = pt.text) == null ? void 0 : _m.length) || 0)) pt.text = fromCached.text;
            if (((_n = fromCached.photos) == null ? void 0 : _n.length) && fromCached.photos.length > (((_o = pt.photos) == null ? void 0 : _o.length) || 0)) pt.photos = fromCached.photos;
            if (!pt.avatar && fromCached.avatar) pt.avatar = fromCached.avatar;
          }
        }
      }
    }
    setDetailOpen(true);
    detailRenderedHref = (pt == null ? void 0 : pt.href) || href;
    console.info(`[xhs-im:detail-open] path=${location.pathname} href=${detailRenderedHref} statusId=${statusId} pt=${!!pt}`);
    const dbody = el.querySelector(".im-detail-body");
    const title = el.querySelector(".im-detail-title");
    const sub = el.querySelector(".im-detail-sub");
    if (title) title.textContent = (pt == null ? void 0 : pt.name) || ((_p = pt == null ? void 0 : pt.author) == null ? void 0 : _p.name) || "视频详情";
    if (sub) sub.textContent = ((_q = pt == null ? void 0 : pt.author) == null ? void 0 : _q.name) ? `@${pt.author.name} · 评论区` : (pt == null ? void 0 : pt.handle) ? `@${pt.handle} · 评论区` : "评论区";
    dbody.dataset.sig = statusId || href;
    dbody.innerHTML = (pt ? threadPinHtml(pt) : `<div class="im-chat-empty"><p>正在加载视频…</p></div>`) + `<div class="im-detail-loading">正在加载评论区…</div>`;
    if (statusId) {
      const loadedHref = (pt == null ? void 0 : pt.href) || href;
      const failView = (what) => {
        console.warn(`[xhs-im:detail] 加载失败(${what}) id=${statusId}`);
        const loading = dbody.querySelector(".im-detail-loading");
        if (loading) {
          loading.outerHTML = `<div class="im-chat-empty"><p>评论区加载失败（${escapeHtml(what)}）</p></div>`;
          return;
        }
        dbody.innerHTML = `<div class="im-chat-empty"><p>该视频加载失败（${escapeHtml(what)}）</p>
        <a class="im-native-open" href="${escapeHtml(href || `/video/${statusId}/`)}" target="_blank" rel="noopener">在B 站打开</a></div>`;
      };
      fetchTweetDetail(statusId).then((detail) => {
        if (detailView !== el || !el.classList.contains("is-open") || detailRenderedHref !== loadedHref && !detailRenderedHref.includes(statusId)) return;
        if (detail) {
          try {
            lastThreadDetail = { id: statusId, detail };
            renderDetailThread(detail);
            if (!(detail.replies || []).length) fillCommentsLater(statusId, el, loadedHref);
          } catch (err) {
            console.error("[xhs-im:detail] 渲染评论抛异常:", err);
            failView("渲染异常");
          }
        } else {
          failView("接口未返回");
        }
      }).catch((err) => {
        console.error("[xhs-im:detail] fetch 评论抛异常:", err && err.message);
        failView("网络/接口错误");
      });
    }
  }
