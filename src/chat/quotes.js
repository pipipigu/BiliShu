  function quoteHtml(q) {
    var _a, _b;
    const isVideo = !!(q.video && (q.video.src || q.video.hasVideo));
    const photos = (isVideo ? [] : q.photos && q.photos.length ? q.photos : q.cover ? [q.cover] : []).slice(0, 4);
    const cover = isVideo ? ((_a = q.video) == null ? void 0 : _a.poster) || q.cover || "" : photos[0] || "";
    const body = q.text || (isVideo ? "[视频]" : cover ? "[图片]" : "");
    const mediaHtml = isVideo ? `<div class="im-quote-video" data-href="${escapeHtml(q.href || "")}" data-src="${escapeHtml(((_b = q.video) == null ? void 0 : _b.src) || "")}">
        ${cover ? `<img src="${escapeHtml(cover)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : `<div class="im-video-fallback"></div>`}
        <span class="im-video-play">${ICONS.play}</span>
      </div>` : photos.length ? `<img class="im-quote-thumb" src="${escapeHtml(photos[0])}" alt="" loading="lazy" referrerpolicy="no-referrer">` : "";
    const photoHtml = photos.length ? `<div class="im-quote-pop-photos im-photos-${photos.length}">${photos.map((src) => `<img src="${escapeHtml(src)}" alt="" loading="lazy" referrerpolicy="no-referrer">`).join("")}</div>` : "";
    return `<div class="im-quote" role="link" tabindex="0" data-href="${escapeHtml(q.href || "")}" data-quote-key="${escapeHtml(q.key || "")}">
    <div class="im-quote-main">
      <span class="im-quote-name">${escapeHtml(q.name || "引用")}</span>
      <span class="im-quote-body">${linkifyText(body)}</span>
    </div>
    ${mediaHtml}
    <div class="im-quote-pop">
      <div class="im-quote-pop-name">${escapeHtml(q.name || "引用")}</div>
      <div class="im-quote-pop-body">${linkifyText(body)}</div>
      ${isVideo && cover ? `<img src="${escapeHtml(cover)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : photoHtml}
    </div>
  </div>`;
  }
  async function playQuoteVideo(el) {
    var _a, _b;
    const quote = el.closest(".im-quote");
    const msg = el.closest(".im-msg");
    const body = el.closest(".im-detail-body");
    const poster = ((_a = (quote == null ? void 0 : quote.querySelector("img")) || el.querySelector("img")) == null ? void 0 : _a.src) || "";
    const postMatch = (v, poster2) => !poster2 || !(v == null ? void 0 : v.poster) || v.poster.split("?")[0] === poster2.split("?")[0];
    const pickV = (d) => {
      var _a2;
      const arr = (d == null ? void 0 : d.pin) ? [d.pin, ...d.replies || []] : [];
      let exact = null, fallback = null;
      for (const it of arr) {
        if (!it) continue;
        for (const v of [(_a2 = it.quote) == null ? void 0 : _a2.video, it.video]) {
          if (!(v == null ? void 0 : v.src)) continue;
          if (postMatch(v, poster)) {
            exact = v;
            break;
          }
          if (!fallback) fallback = v;
        }
        if (exact) break;
      }
      return exact || fallback;
    };
    const qHref = (quote == null ? void 0 : quote.dataset.href) || el.dataset.href || "";
    let statusId = ((_b = String(qHref).match(/status\/(\d+)/)) == null ? void 0 : _b[1]) || "";
    let src = el.dataset.src || posterVideoSrc();
    let p = poster || el.dataset.poster || "";
    const applyV = (v) => {
      if (v == null ? void 0 : v.src) {
        src = v.src;
        if (v.poster) p = v.poster;
      }
    };
    if (!src && statusId) {
      try {
        const detail = await fetchTweetDetail(statusId);
        applyV(pickV(detail));
      } catch {
      }
    }
    if (!src && (msg == null ? void 0 : msg.dataset.id)) {
      try {
        const detail = await fetchTweetDetail(msg.dataset.id);
        applyV(pickV(detail));
      } catch {
      }
    }
    if (!src && lastThreadDetail && body && body.dataset.pinId === lastThreadDetail.id) {
      applyV(pickV(lastThreadDetail.detail));
    }
    if (!src) {
      toast("视频未就绪，请重试");
      return;
    }
    openImVideoModal({ src, poster: p, tweetId: "" });
  }
  function openQuotedTweet(el) {
    var _a, _b;
    const href = (_a = el == null ? void 0 : el.dataset) == null ? void 0 : _a.href;
    if (href) {
      navigateX(href);
      return;
    }
    const key = (_b = el == null ? void 0 : el.dataset) == null ? void 0 : _b.quoteKey;
    if (!key) return;
    for (const card of document.querySelectorAll(".im-quote")) {
      if (card === el) continue;
      if (card.dataset.quoteKey === key) {
        openQuotedTweet(card);
        return;
      }
    }
  }
  let quoteFloat = null;
  let quoteFloatHide = 0;
  function hideQuoteFloat() {
    clearTimeout(quoteFloatHide);
    if (quoteFloat) quoteFloat.hidden = true;
  }
  function showQuoteFloat(anchor) {
    clearTimeout(quoteFloatHide);
    const src = anchor.querySelector(".im-quote-pop");
    if (!src) return;
    if (quoteFloat && !quoteFloat.hidden && quoteFloat.dataset.href === (anchor.dataset.href || "") && quoteFloat.dataset.quoteKey === (anchor.dataset.quoteKey || "")) return;
    if (!quoteFloat) {
      quoteFloat = document.createElement("div");
      quoteFloat.className = "im-quote-float";
      quoteFloat.addEventListener("pointerenter", () => clearTimeout(quoteFloatHide));
      quoteFloat.addEventListener("pointerleave", () => {
        quoteFloatHide = setTimeout(hideQuoteFloat, 120);
      });
      quoteFloat.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        hideQuoteFloat();
        openQuotedTweet(quoteFloat);
      });
      document.body.appendChild(quoteFloat);
    }
    quoteFloat.innerHTML = src.innerHTML;
    quoteFloat.dataset.href = anchor.dataset.href || "";
    quoteFloat.dataset.quoteKey = anchor.dataset.quoteKey || "";
    quoteFloat.hidden = false;
    const r = anchor.getBoundingClientRect();
    const w = Math.min(360, window.innerWidth - 16);
    quoteFloat.style.cssText = `position:fixed;left:${Math.max(8, Math.min(r.left, window.innerWidth - w - 8))}px;top:${r.bottom + 6}px;width:${w}px;z-index:10050;`;
    const pr = quoteFloat.getBoundingClientRect();
    if (pr.bottom > window.innerHeight - 8) {
      quoteFloat.style.top = `${Math.max(8, r.top - pr.height - 6)}px`;
    }
  }
