  function syncMsgToolStates(el, t) {
    if (!el || !t) return;
    const likeBtn = el.querySelector('[data-action="like"]');
    if (likeBtn && t.liked !== void 0) {
      const isLiked = !!t.liked;
      if (likeBtn.classList.contains("is-liked") !== isLiked) {
        likeBtn.classList.toggle("is-liked", isLiked);
        likeBtn.innerHTML = (isLiked ? ICONS.heartFilled : ICONS.plus) + (t.likeCount ? `<span class="im-tool-num">${escapeHtml(t.likeCount)}</span>` : "");
      }
      if (t.likeCount && likeBtn.dataset.count !== t.likeCount) {
        likeBtn.dataset.count = t.likeCount;
        const num = likeBtn.querySelector(".im-tool-num");
        if (num) num.textContent = t.likeCount;
      }
    }
    const rtBtn = el.querySelector('[data-action="repost"]');
    if (rtBtn && t.retweeted !== void 0) {
      rtBtn.classList.toggle("is-retweeted", !!t.retweeted);
      if (t.rtCount && rtBtn.dataset.count !== t.rtCount) {
        rtBtn.dataset.count = t.rtCount;
        const num = rtBtn.querySelector(".im-tool-num");
        if (num) num.textContent = t.rtCount;
      }
    }
    const bmBtn = el.querySelector('[data-action="bookmark"]');
    if (bmBtn && t.bookmarked !== void 0) {
      const isBm = !!t.bookmarked;
      if (bmBtn.classList.contains("is-bookmarked") !== isBm) {
        bmBtn.classList.toggle("is-bookmarked", isBm);
        bmBtn.innerHTML = (isBm ? ICONS.bookmarkFill : ICONS.bookmark) + (t.bookmarkCount ? `<span class="im-tool-num">${escapeHtml(t.bookmarkCount)}</span>` : "");
      }
      if (t.bookmarkCount && bmBtn.dataset.count !== t.bookmarkCount) {
        bmBtn.dataset.count = t.bookmarkCount;
        const num = bmBtn.querySelector(".im-tool-num");
        if (num) num.textContent = t.bookmarkCount;
      }
    }
  }
  async function handleToolLike(btn, id, art) {
    var _a;
    if (!id) return;
    const wasLiked = btn.classList.contains("is-liked");
    const nextLiked = !wasLiked;
    const prevCount = btn.dataset.count || "";
    btn.classList.toggle("is-liked", nextLiked);
    const curVal = parseCountValue(prevCount);
    const optVal = Math.max(0, curVal + (nextLiked ? 1 : -1));
    const optCount = optVal > 0 ? curVal > 0 ? formatCount(optVal) : "1" : "";
    btn.dataset.count = optCount;
    btn.innerHTML = (nextLiked ? ICONS.heartFilled : ICONS.plus) + (optCount ? `<span class="im-tool-num">${escapeHtml(optCount)}</span>` : "");
    const res = await toggleLike(id);
    if (res.ok) {
      if (res.count !== void 0 && res.count !== "") {
        btn.dataset.count = res.count;
        const numSpan = btn.querySelector(".im-tool-num");
        if (numSpan) numSpan.textContent = res.count;
        else btn.insertAdjacentHTML("beforeend", `<span class="im-tool-num">${escapeHtml(res.count)}</span>`);
      }
      if (res.liked !== void 0) {
        btn.classList.toggle("is-liked", res.liked);
        (_a = btn.querySelector("svg")) == null ? void 0 : _a.remove();
        btn.insertAdjacentHTML("afterbegin", res.liked ? ICONS.heartFilled : ICONS.plus);
      }
    } else {
      btn.classList.toggle("is-liked", wasLiked);
      btn.dataset.count = prevCount;
      btn.innerHTML = (wasLiked ? ICONS.heartFilled : ICONS.plus) + (prevCount ? `<span class="im-tool-num">${escapeHtml(prevCount)}</span>` : "");
      toast("未确认点赞成功，请在原版页面检查");
    }
  }
  async function handleToolRetweet(btn, id, art) {
    if (!id) return;
    const wasRt = btn.classList.contains("is-retweeted");
    const nextRt = !wasRt;
    const prevCount = btn.dataset.count || "";
    btn.classList.toggle("is-retweeted", nextRt);
    const curVal = parseCountValue(prevCount);
    const optVal = Math.max(0, curVal + (nextRt ? 1 : -1));
    const optCount = optVal > 0 ? curVal > 0 ? formatCount(optVal) : "1" : "";
    btn.dataset.count = optCount;
    btn.innerHTML = ICONS.repost + (optCount ? `<span class="im-tool-num">${escapeHtml(optCount)}</span>` : "");
    const res = await toggleRetweet();
    if (res.ok) {
      if (res.count !== void 0 && res.count !== "") {
        btn.dataset.count = res.count;
        const numSpan = btn.querySelector(".im-tool-num");
        if (numSpan) numSpan.textContent = res.count;
        else btn.insertAdjacentHTML("beforeend", `<span class="im-tool-num">${escapeHtml(res.count)}</span>`);
      }
      if (res.retweeted !== void 0) {
        btn.classList.toggle("is-retweeted", res.retweeted);
      }
    } else {
      btn.classList.toggle("is-retweeted", wasRt);
      btn.dataset.count = prevCount;
      btn.innerHTML = ICONS.repost + (prevCount ? `<span class="im-tool-num">${escapeHtml(prevCount)}</span>` : "");
      toast("请在原版页面选择收藏夹");
    }
  }
  async function handleToolBookmark(btn, id, art) {
    var _a;
    if (!id) return;
    const wasBm = btn.classList.contains("is-bookmarked");
    const nextBm = !wasBm;
    const prevCount = btn.dataset.count || "";
    btn.classList.toggle("is-bookmarked", nextBm);
    const curVal = parseCountValue(prevCount);
    const optVal = Math.max(0, curVal + (nextBm ? 1 : -1));
    const optCount = optVal > 0 ? curVal > 0 ? formatCount(optVal) : "1" : "";
    btn.dataset.count = optCount;
    btn.innerHTML = (nextBm ? ICONS.bookmarkFill : ICONS.bookmark) + (optCount ? `<span class="im-tool-num">${escapeHtml(optCount)}</span>` : "");
    const res = await toggleBookmark();
    if (res.ok) {
      if (res.count !== void 0 && res.count !== "") {
        btn.dataset.count = res.count;
        const numSpan = btn.querySelector(".im-tool-num");
        if (numSpan) numSpan.textContent = res.count;
        else btn.insertAdjacentHTML("beforeend", `<span class="im-tool-num">${escapeHtml(res.count)}</span>`);
      }
      if (res.bookmarked !== void 0) {
        btn.classList.toggle("is-bookmarked", res.bookmarked);
        (_a = btn.querySelector("svg")) == null ? void 0 : _a.remove();
        btn.insertAdjacentHTML("afterbegin", res.bookmarked ? ICONS.bookmarkFill : ICONS.bookmark);
      }
    } else {
      btn.classList.toggle("is-bookmarked", wasBm);
      btn.dataset.count = prevCount;
      btn.innerHTML = (wasBm ? ICONS.bookmarkFill : ICONS.bookmark) + (prevCount ? `<span class="im-tool-num">${escapeHtml(prevCount)}</span>` : "");
    }
  }
  async function handlePinLike(btn, id, art) {
    var _a, _b, _c;
    if (!id) return;
    const wasLiked = btn.classList.contains("is-liked");
    const nextLiked = !wasLiked;
    const prevCount = btn.dataset.count || "";
    btn.classList.toggle("is-liked", nextLiked);
    const curVal = parseCountValue(prevCount);
    const optVal = Math.max(0, curVal + (nextLiked ? 1 : -1));
    const optCount = optVal > 0 ? curVal > 0 ? formatCount(optVal) : "1" : "";
    btn.dataset.count = optCount;
    const span = btn.querySelector("span");
    if (span) span.textContent = optCount ? `点赞 ${optCount}` : "点赞";
    (_a = btn.querySelector("svg")) == null ? void 0 : _a.remove();
    btn.insertAdjacentHTML("afterbegin", nextLiked ? ICONS.heartFilled : ICONS.plus);
    const res = await toggleLike(id);
    if (res.ok) {
      if (res.count !== void 0 && res.count !== "") {
        btn.dataset.count = res.count;
        if (span) span.textContent = `点赞 ${res.count}`;
      }
      if (res.liked !== void 0) {
        btn.classList.toggle("is-liked", res.liked);
        (_b = btn.querySelector("svg")) == null ? void 0 : _b.remove();
        btn.insertAdjacentHTML("afterbegin", res.liked ? ICONS.heartFilled : ICONS.plus);
      }
    } else {
      btn.classList.toggle("is-liked", wasLiked);
      btn.dataset.count = prevCount;
      if (span) span.textContent = prevCount ? `点赞 ${prevCount}` : "点赞";
      (_c = btn.querySelector("svg")) == null ? void 0 : _c.remove();
      btn.insertAdjacentHTML("afterbegin", wasLiked ? ICONS.heartFilled : ICONS.plus);
      toast("未确认点赞成功，请在原版页面检查");
    }
  }
  async function handlePinRetweet(btn, id, art) {
    if (!id) return;
    const wasRt = btn.classList.contains("is-retweeted");
    const nextRt = !wasRt;
    const prevCount = btn.dataset.count || "";
    btn.classList.toggle("is-retweeted", nextRt);
    const curVal = parseCountValue(prevCount);
    const optVal = Math.max(0, curVal + (nextRt ? 1 : -1));
    const optCount = optVal > 0 ? curVal > 0 ? formatCount(optVal) : "1" : "";
    btn.dataset.count = optCount;
    const span = btn.querySelector("span");
    if (span) span.textContent = optCount ? `收藏 ${optCount}` : "转推";
    const res = await toggleRetweet();
    if (res.ok) {
      if (res.count !== void 0 && res.count !== "") {
        btn.dataset.count = res.count;
        if (span) span.textContent = `收藏 ${res.count}`;
      }
      if (res.retweeted !== void 0) {
        btn.classList.toggle("is-retweeted", res.retweeted);
      }
    } else {
      btn.classList.toggle("is-retweeted", wasRt);
      btn.dataset.count = prevCount;
      if (span) span.textContent = prevCount ? `收藏 ${prevCount}` : "转推";
      toast("请在原版页面选择收藏夹");
    }
  }
  async function handlePinBookmark(btn, id, art) {
    var _a, _b, _c;
    if (!id) return;
    const wasBm = btn.classList.contains("is-bookmarked");
    const nextBm = !wasBm;
    const prevCount = btn.dataset.count || "";
    btn.classList.toggle("is-bookmarked", nextBm);
    const curVal = parseCountValue(prevCount);
    const optVal = Math.max(0, curVal + (nextBm ? 1 : -1));
    const optCount = optVal > 0 ? curVal > 0 ? formatCount(optVal) : "1" : "";
    btn.dataset.count = optCount;
    const span = btn.querySelector("span");
    if (span) span.textContent = optCount ? `书签 ${optCount}` : "书签";
    (_a = btn.querySelector("svg")) == null ? void 0 : _a.remove();
    btn.insertAdjacentHTML("afterbegin", nextBm ? ICONS.bookmarkFill : ICONS.bookmark);
    const res = await toggleBookmark();
    if (res.ok) {
      if (res.count !== void 0 && res.count !== "") {
        btn.dataset.count = res.count;
        if (span) span.textContent = `书签 ${res.count}`;
      }
      if (res.bookmarked !== void 0) {
        btn.classList.toggle("is-bookmarked", res.bookmarked);
        (_b = btn.querySelector("svg")) == null ? void 0 : _b.remove();
        btn.insertAdjacentHTML("afterbegin", res.bookmarked ? ICONS.bookmarkFill : ICONS.bookmark);
      }
    } else {
      btn.classList.toggle("is-bookmarked", wasBm);
      btn.dataset.count = prevCount;
      if (span) span.textContent = prevCount ? `书签 ${prevCount}` : "书签";
      (_c = btn.querySelector("svg")) == null ? void 0 : _c.remove();
      btn.insertAdjacentHTML("afterbegin", wasBm ? ICONS.bookmarkFill : ICONS.bookmark);
    }
  }
