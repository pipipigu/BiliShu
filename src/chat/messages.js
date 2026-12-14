  function extrasHtml(t) {
    var _a, _b, _c;
    let h = "";
    if (t.video) {
      const poster = t.video.poster || "";
      h += `<div class="im-video" data-src="${escapeHtml(t.video.src || "")}" data-tweet="${escapeHtml(t.id || "")}">${poster ? `<img src="${escapeHtml(poster)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : `<div class="im-video-fallback"></div>`}<span class="im-video-play">${ICONS.play}</span></div>`;
    } else if (((_a = t.linkCard) == null ? void 0 : _a.href) || ((_b = t.linkCard) == null ? void 0 : _b.title)) {
      const c = t.linkCard;
      h += `<div class="im-link-card" data-href="${escapeHtml(c.href || "")}">${c.img ? `<img class="im-link-thumb" src="${escapeHtml(c.img)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ""}<div class="im-link-main"><span class="im-link-title">${escapeHtml(c.title || c.href || "")}</span><span class="im-link-domain">${escapeHtml(c.domain || "")}</span></div></div>`;
    }
    if ((_c = t.poll) == null ? void 0 : _c.length) {
      h += `<div class="im-poll"><div class="im-poll-hint">投票 · 只读</div><div class="im-poll-opts">${t.poll.map((o) => `<div class="im-poll-opt"><span class="im-poll-check">${ICONS.check}</span><span>${escapeHtml(o)}</span></div>`).join("")}</div></div>`;
    }
    return h;
  }
  function snip(s) {
    const t = String(s || "").replace(/\s+/g, " ").trim();
    return t.length > 64 ? [...t].slice(0, 64).join("") + "…" : t;
  }
  function photosOf(t) {
    return (t.photos || []).filter((src) => !(t.video && (src === t.video.poster || /video_thumb|amplify_video/.test(src)))).slice(0, 4);
  }
  function msgHtml(t, forceReal) {
    const side = t.mine ? "me" : "other";
    const ava = personAvatarHtml("im-msg-avatar", t.name, t.avatar, t.id || t.handle, !!forceReal);
    const ps = photosOf(t);
    const as = t.alts || [];
    const photos = ps.length ? `<div class="im-msg-photos im-photos-${ps.length}">${ps.map((src, i) => `<div class="im-photo">${as[i] ? '<span class="im-alt-badge">ALT</span>' : ""}<img src="${escapeHtml(src)}" alt="" loading="lazy" referrerpolicy="no-referrer"></div>`).join("")}</div>` : "";
    const quote = t.quote ? quoteHtml(t.quote) : "";
    const replyQuote = t.isComment && t.replyRef ? `<div class="im-comment-quote">回复 ${escapeHtml(t.replyRef.name)}${t.replyRef.snippet ? "：" + escapeHtml(t.replyRef.snippet) : ""}</div>` : t.replyRef ? `<div class="im-reply-quote" role="link" tabindex="0" data-href="${escapeHtml(t.replyRef.href || "")}" data-handle="@${escapeHtml(t.replyRef.handle || "")}">
        <span class="im-reply-quote-tag">回复</span>
        <span class="im-reply-quote-main">
          <span class="im-quote-name">@${escapeHtml(t.replyRef.handle || "")}</span>
          <span class="im-quote-body">${escapeHtml(t.replyRef.snippet || "")}</span>
        </span>
      </div>` : "";
    const long = t.isNote || (t.text || "").length > 240;
    const body = `<div class="im-tw-body${long ? " im-longtext" : ""}"${long ? ' title="点击展开全部"' : ""}>${t.html ? t.html : escapeHtml(t.text || "").replace(/\n/g, "<br>")}</div>`;
    const extras = extrasHtml(t);
    const handle = t.handle || "";
    const context = t.reposter ? `<div class="im-repost-tag">${ICONS.repost}<span><b>${escapeHtml(t.reposter)}</b> 转发了</span></div>` : "";
    const livetag = t.live ? `<div class="im-live-tag"><span class="im-live-dot"></span><span>LIVE · 实时音频</span></div>` : "";
    const nameMark = t.verified ? ICONS.verified : "";
    const metaHtml = `<span class="im-msg-meta"><span>${escapeHtml(fmtXTime(t.datetime, t.time))}${t.threadIdx ? ` · 线程 ${t.threadIdx}` : ""}</span></span>`;
    const translated = t.translated ?? "";
    const transBtnHtml = "";
    const statsSummary = [
      t.replyCount ? `评论 ${t.replyCount}` : "",
      t.rtCount ? `收藏 ${t.rtCount}` : "",
      t.likeCount ? `点赞 ${t.likeCount}` : "",
      t.bookmarkCount ? `书签 ${t.bookmarkCount}` : "",
      t.viewCount ? `浏览 ${t.viewCount}` : ""
    ].filter(Boolean).join(" · ");
    const bubbleTitle = statsSummary ? ` title="${escapeHtml(statsSummary)}"` : long ? ' title="点击展开全部"' : "";
    const followTag = t.canFollow && !t.mine && handle ? `<button type="button" class="im-msg-follow${t.isFollowing ? " on" : ""}" data-id="${escapeHtml(t.id)}" data-handle="${escapeHtml(handle)}" title="${t.isFollowing ? "已关注" : "关注"} @${escapeHtml(handle)}">${t.isFollowing ? "已关注" : "+ 关注"}</button>` : "";
    return `<div class="im-msg im-msg-${side}${t.isSub || t.repliedTo ? " is-sub" : ""}" data-native-content="${t.nativeContent ? "true" : "false"}" data-comment="${t.isComment ? "true" : "false"}" data-id="${escapeHtml(t.id)}" data-href="${escapeHtml(t.href || "")}" data-handle="${escapeHtml(handle)}" data-profile="${escapeHtml(t.profileHref || "")}" data-translated="${escapeHtml(String(translated))}">
    ${ava}
    <div class="im-msg-content">
      <span class="im-msg-head">
        <span class="im-msg-name" title="@${escapeHtml(handle)}" style="cursor:pointer">${escapeHtml(t.name)}${nameMark}</span>${followTag}${forceReal ? "" : metaHtml}
      </span>
      <div class="im-msg-bubble"${bubbleTitle}>${context}${livetag}${replyQuote}${quote}${body}${extras}${photos}</div>
      ${t.isComment && Number(t.replyCount) > 0 ? `<button type="button" class="im-comment-replies-link" data-comment-id="${escapeHtml(t.id)}" aria-expanded="false">${ICONS.msg}<span>${escapeHtml(t.replyCount)}${t.replyCountKnown === false ? "+" : ""} 条回复</span></button>` : ""}
      ${forceReal ? metaHtml : ""}
      ${t.isComment ? `<button type="button" class="im-inline-reply" data-action="native-reply" title="回复 ${escapeHtml(t.name)}">回复</button>` : ""}
      <div class="im-msg-tools">
        ${t.nativeContent ? `<button type="button" class="im-msg-tool" data-action="native-open">打开剧集</button>` : `
        ${transBtnHtml}
        ${t.isComment ? `<button type="button" class="im-msg-tool" data-action="native-reply" data-name="回复" title="回复这条评论">${ICONS.send}</button>` : ""}
        <button type="button" class="im-msg-tool" data-action="thread" data-name="评论" data-count="${escapeHtml(t.replyCount || "")}">${ICONS.msg}${t.replyCount ? `<span class="im-tool-num">${escapeHtml(t.replyCount)}</span>` : ""}</button>
        <button type="button" class="im-msg-tool${t.retweeted ? " is-retweeted" : ""}" data-action="repost" data-name="收藏" data-count="${escapeHtml(t.rtCount || "")}">${ICONS.repost}${t.rtCount ? `<span class="im-tool-num">${escapeHtml(t.rtCount)}</span>` : ""}</button>
        <button type="button" class="im-msg-tool${t.liked ? " is-liked" : ""}" data-action="like" data-name="点赞" data-count="${escapeHtml(t.likeCount || "")}">${t.liked ? ICONS.heartFilled : ICONS.plus}${t.likeCount ? `<span class="im-tool-num">${escapeHtml(t.likeCount)}</span>` : ""}</button>
        ${t.viewCount ? `<button type="button" class="im-msg-tool" data-action="analytics" data-name="浏览" data-count="${escapeHtml(t.viewCount)}">${ICONS.chart}<span class="im-tool-num">${escapeHtml(t.viewCount)}</span></button>` : ""}
`}
      </div>
    </div>
  </div>`;
  }
  function syncChatMessages() {
    var _a, _b, _c;
    // 先显示会话界面, 等原站解析完再读取卡片和移动评论组件.
    if (document.readyState === "loading") return;
    if (reader) {
      if (!document.documentElement.classList.contains(ROOT_CLASS)) return;
      syncSearchView();
      return syncReader();
    }
    syncNativeCommentEditor();
    syncSearchView();
    if (syncDetailDrawer()) return;
    const panel = document.querySelector(".im-chat-panel");
    if (panel) syncChatHeader(panel);
    const body = document.querySelector(".im-feed-col");
    if (!body) return;
    if (routeKind() === "search") {
      if (!body.querySelector("[data-open-search]")) {
        body.innerHTML = '<div class="im-chat-empty"><button data-open-search>打开搜索结果</button></div>';
        body.querySelector("[data-open-search]").addEventListener("click", openSearchView);
      }
      return;
    }
    if (routeKind() === "profile" || getChatId() === "profile") {
      syncSceneCards(body);
      syncProfileFeed(body);
      return;
    }
    syncSceneCards(body);
    const tweets = [];
    let prevT = null;
    let threadRun = 0;
    const ownerLast = /* @__PURE__ */ new Map();
    for (const article of allTweetArticles()) {
      const t = extractTweet(article);
      if (!t) continue;
      if (seen.has(t.id)) {
        const oldEl = body.querySelector(`.im-msg[data-id="${t.id}"]`);
        let needRebuild = false;
        if (oldEl) {
          if (t.translated !== void 0 && oldEl.dataset.translated !== String(t.translated ? "1" : "0")) needRebuild = true;
          const ps = photosOf(t);
          if (!needRebuild && ps.length) {
            const dom = [...oldEl.querySelectorAll(".im-msg-photos img")].map((i) => i.src || "");
            if (dom.length !== ps.length || !dom.every((s, i) => s === ps[i])) needRebuild = true;
          }
          if (!needRebuild && t.avatar && oldEl.querySelector(".im-msg-avatar.is-text-avatar, .im-msg-avatar.is-grid-mask")) {
            needRebuild = true;
          }
          if (needRebuild) {
            oldEl.outerHTML = msgHtml(t);
            prevT = t;
          } else {
            syncMsgToolStates(oldEl, t);
          }
        }
        continue;
      }
      seen.add(t.id);
      if (t.replyTo && ownerLast.has(t.replyTo)) {
        const ref = ownerLast.get(t.replyTo);
        if (ref) {
          t.replyRef = {
            handle: t.replyTo,
            href: ref.href || "",
            snippet: ref.snippet
          };
        }
      }
      const last = ownerLast.get(t.handle || "");
      ownerLast.set(t.handle || "", {
        href: t.href || "",
        snippet: (last == null ? void 0 : last.snippet) || snip(t.text || "")
      });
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
      tweets.push(t);
      prevT = t;
    }
    if (!tweets.length && !body.childElementCount) {
      const hasLoginBtn = !!document.querySelector(".login-btn, [class*='login-btn']");
      body.innerHTML = `<div class="im-chat-empty">
      <p>正在同步${escapeHtml(pinnedById(chatIdFromRoute()).handle || "B站推荐流")}…</p>
      ${hasLoginBtn ? '<p style="font-size:12px;color:var(--im-text-3);margin-top:6px;">检测到未登录状态，点击下方按钮唤起登录：</p><button type="button" class="im-guide-btn" data-act="relogin" style="margin-top:8px;">呼起登录</button>' : '<p style="font-size:12px;color:var(--im-text-3);margin-top:6px;">如果一直无内容，请点击刷新重试或检查B 站登录状态</p><button type="button" class="im-guide-btn" data-act="refresh-feed" style="margin-top:8px;">刷新信息流</button>'}
    </div>`;
      (_a = body.querySelector('[data-act="relogin"]')) == null ? void 0 : _a.addEventListener("click", () => {
        if (!clickNativeLogin()) ;
      });
      (_b = body.querySelector('[data-act="refresh-feed"]')) == null ? void 0 : _b.addEventListener("click", () => {
        refreshHomeFeed();
      });
      return;
    }
    if (!tweets.length) return;
    (_c = body.querySelector(".im-chat-empty")) == null ? void 0 : _c.remove();
    const me = nativeProfilePath();
    for (const t of tweets) {
      if (me && t.handle && me.replace(/^\//, "") === t.handle) t.mine = true;
      body.insertAdjacentHTML("beforeend", msgHtml(t));
    }
    if (body.scrollHeight <= body.clientHeight + 120) loadMoreFeed();
  }
  function nearBottom(el) {
    return el.scrollTop + el.clientHeight >= el.scrollHeight - 320;
  }
  let _feedSyncTimer = 0;
  function scheduleFeedSync() {
    if (_feedSyncTimer) return;
    _feedSyncTimer = window.setTimeout(() => {
      _feedSyncTimer = 0;
      syncChatMessages();
    }, 700);
  }
  function onChatScroll(e) {
    hideQuoteFloat();
    if (nearBottom(e.currentTarget)) {
      loadMoreFeed();
      scheduleFeedSync();
    }
  }
  function onChatWheel(e) {
    if (e.deltaY <= 0) return;
    if (nearBottom(e.currentTarget)) {
      loadMoreFeed();
      scheduleFeedSync();
    }
  }
