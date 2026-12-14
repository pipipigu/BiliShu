  const seen = /* @__PURE__ */ new Set();
  function fmtXTime(dt, fallback) {
    if (!dt && fallback && fallback !== "刚刚") return fallback;
    const d = dt ? new Date(dt) : null;
    if (!d || Number.isNaN(d.getTime())) return fallback || "刚刚";
    const now = /* @__PURE__ */ new Date();
    const diffSec = Math.floor((now - d) / 1e3);
    if (diffSec >= 0 && diffSec < 60) return "刚刚";
    if (diffSec >= 60 && diffSec < 3600) return `${Math.floor(diffSec / 60)}分钟前`;
    const hh = String(d.getHours()).padStart(2, "0");
    const mm = String(d.getMinutes()).padStart(2, "0");
    if (d.toDateString() === now.toDateString()) return `${hh}:${mm}`;
    const yest = new Date(now);
    yest.setDate(now.getDate() - 1);
    if (d.toDateString() === yest.toDateString()) return `昨天 ${hh}:${mm}`;
    const qst = new Date(now);
    qst.setDate(now.getDate() - 2);
    if (d.toDateString() === qst.toDateString()) return `前天 ${hh}:${mm}`;
    if (d.getFullYear() === now.getFullYear()) return `${d.getMonth() + 1}月${d.getDate()}日`;
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  }
  function statusInfo() {
    const id = videoId(location.href);
    return id ? { id } : null;
  }
  function profileCardHtml(prof) {
    return "";
  }
  function linkifyText(text2) {
    return escapeHtml(text2 || "").replace(/(https?:\/\/[^\s<&]+(?:(?:&amp;)[^\s<]*)*)/g, (m) => {
      const href = m.replace(/&amp;/g, "&");
      return `<a href="${href}" target="_blank" rel="noopener">${m}</a>`;
    }).replace(/\n/g, "<br>");
  }
  async function toggleTranslation(box, id) {
    const body = box.querySelector(".im-thread-pin-body") || box.querySelector(".im-tw-body");
    if (!body) return;
    const btn = box.querySelector('[data-action="trans"], [data-act="trans"]');
    const setLang = (lang, html) => {
      box.dataset.transLang = lang;
      if (html !== void 0) body.innerHTML = html;
      if (btn) btn.textContent = lang === "zh" ? "原文" : "译文";
    };
    if (box.dataset.transLang === "zh") {
      setLang("orig", box.dataset.transOrig || "");
      return;
    }
    if (box.dataset.transOrig === void 0) box.dataset.transOrig = body.innerHTML;
    if (btn) btn.textContent = "翻译中…";
    let p = transReqCache.get(String(id));
    if (!p) {
      p = requestXTranslation();
      transReqCache.set(String(id), p);
    }
    const s = await p.catch(() => "");
    if (!s) {
      if (btn) btn.textContent = "译文";
      toast("X 翻译没能用（接口受限或该推文不可译）");
      return;
    }
    setLang("zh", linkifyText(s));
  }
  const transReqCache = /* @__PURE__ */ new Map();
  function threadPinHtml(t) {
    const ava = personAvatarHtml("im-thread-pin-avatar", t.name, t.avatar, t.id, true);
    const photos = (t.photos || []).map((src) => `<img src="${escapeHtml(src)}" alt="" loading="lazy" referrerpolicy="no-referrer">`).join("");
    const body = linkifyText(t.text || "");
    const quote = t.quote ? quoteHtml(t.quote) : "";
    const transAct = "";
    const me = (nativeProfilePath() || "").replace(/^\//, "").toLowerCase();
    me && t.handle && me === t.handle.toLowerCase();
    const followBtnHtml = "";
    return `<div class="im-thread-pin" data-pin-id="${escapeHtml(t.id || "")}" data-profile="${escapeHtml(t.profileHref || "")}" data-handle="${escapeHtml(t.handle || "")}" data-lang="orig">
    <div class="im-thread-pin-head">
      ${ava}
      <div class="im-thread-pin-names">
        <span class="im-thread-pin-name">${escapeHtml(t.name)}</span>
        <span class="im-thread-pin-handle">@${escapeHtml(t.handle || "")} · ${escapeHtml(t.time || "")}</span>
      </div>
      ${followBtnHtml}
    </div>
    <div class="im-thread-pin-body">${body}</div>
    ${quote}
    ${extrasHtml(t)}
    ${photos ? `<div class="im-thread-pin-photos">${photos}</div>` : ""}
    <div class="im-thread-pin-actions">
      ${transAct}
      <button type="button" class="im-thread-pin-act${t.retweeted ? " is-retweeted" : ""}" data-act="repost" data-count="${escapeHtml(t.rtCount || "")}" title="切回原版选择收藏夹">${ICONS.repost}<span>${t.rtCount ? `收藏 ${escapeHtml(t.rtCount)}` : "收藏"}</span></button>
      <button type="button" class="im-thread-pin-act${t.liked ? " is-liked" : ""}" data-act="like" data-count="${escapeHtml(t.likeCount || "")}" title="点赞">${t.liked ? ICONS.heartFilled : ICONS.plus}<span>${t.likeCount ? `点赞 ${escapeHtml(t.likeCount)}` : "点赞"}</span></button>
      <button type="button" class="im-thread-pin-act${t.bookmarked ? " is-bookmarked" : ""}" data-act="bookmark" data-count="${escapeHtml(t.bookmarkCount || "")}" title="书签">${t.bookmarked ? ICONS.bookmarkFill : ICONS.bookmark}<span>${t.bookmarkCount ? `书签 ${escapeHtml(t.bookmarkCount)}` : "书签"}</span></button>
      ${t.viewCount ? `<span class="im-thread-pin-act im-thread-pin-stat" title="浏览量">${ICONS.chart}<span>${escapeHtml(t.viewCount)} 次浏览</span></span>` : ""}
      <button type="button" class="im-thread-pin-act" data-act="open" title="在B 站打开">${ICONS.swap}<span>查看原文</span></button>
    </div>
  </div>`;
  }
