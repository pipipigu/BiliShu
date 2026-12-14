  function readerSite(host) {
    if (host === "www.xiaohongshu.com") return xhsSite;
    if (host === "www.zhihu.com" || host === "zhuanlan.zhihu.com") return zhihuSite;
    return null;
  }
  const reader = readerSite(location.hostname);
  const siteHome = reader ? reader.home : "https://www.bilibili.com/";

  function readerUrl(raw) {
    if (!raw || !reader) return "";
    try {
      const url = new URL(raw, location.href);
      if (url.protocol === "https:" && !url.username && !url.password && !url.port && readerSite(url.hostname) === reader) return url.href;
    } catch {
    }
    return "";
  }
  function readerImage(img) {
    if (!img) return "";
    const raw = img.dataset.original || img.dataset.actualsrc || img.dataset.src || img.currentSrc || img.getAttribute("src");
    if (!raw) return "";
    try {
      const url = new URL(raw, location.href);
      if (url.protocol === "http:" && /\.(xhscdn|zhimg)\.com$/.test(url.hostname)) url.protocol = "https:";
      if (url.protocol === "https:" && !url.username && !url.password) return url.href;
    } catch {
    }
    return "";
  }
  function readerPhotos(photos = []) {
    if (!photos.length) return "";
    return '<div class="im-thread-pin-photos">' + photos.map((src, i) =>
      `<img src="${escapeHtml(src)}" alt="图片 ${i + 1}" loading="lazy" referrerpolicy="no-referrer">`
    ).join("") + "</div>";
  }
  function readerMessage(post, link) {
    const name = post.name || reader.name;
    const title = post.title || "";
    const body = post.text && post.text !== title ? post.text : "";
    const preview = link && body.length > 180 ? body.slice(0, 180) + "…" : body;
    const cover = link && post.photos?.[0];
    const bubble = link ? `a href="${escapeHtml(link)}"` : "div";
    return `${personAvatarHtml("im-msg-avatar", name, post.avatar, name)}
      <div class="im-msg-content">
        <span class="im-msg-head"><span class="im-msg-name">${escapeHtml(name)}</span></span>
        <${bubble} class="im-msg-bubble">
          ${cover ? `<img class="im-reader-cover" src="${escapeHtml(cover)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ""}
          ${title ? `<strong>${escapeHtml(title)}</strong>` : ""}
          ${preview ? `<span class="im-reader-text">${escapeHtml(preview)}</span>` : ""}
          ${link ? "" : readerPhotos(post.photos)}
        </${link ? "a" : "div"}>
        ${post.time ? `<span class="im-msg-meta">${escapeHtml(post.time)}</span>` : ""}
      </div>`;
  }
  function readerWaiting(container) {
    if (container.childElementCount) return;
    const hint = document.createElement("div");
    hint.className = "im-chat-empty";
    hint.textContent = "正在读取" + reader.label + "…";
    container.append(hint);
    setTimeout(() => {
      if (hint.isConnected) hint.textContent = "暂无可显示的内容, 可点击右上角的「原版」查看或登录.";
    }, 5000);
  }
  function syncReaderDetail() {
    const drawer = ensureDetailView();
    if (!drawer) return;
    setDetailOpen(true);
    const body = drawer.querySelector(".im-detail-body");
    const post = reader.detail();
    if (!post) {
      readerWaiting(body);
      return;
    }
    const title = post.title || reader.label;
    const name = post.name || reader.name;
    const comments = post.comments || [];
    const html = `<article class="im-thread-pin">
      <div class="im-thread-pin-head">
        ${personAvatarHtml("im-thread-pin-avatar", name, post.avatar, name)}
        <div class="im-thread-pin-names">
          <span class="im-thread-pin-name">${escapeHtml(name)}</span>
          <span class="im-thread-pin-handle">${escapeHtml(post.time)}</span>
        </div>
      </div>
      <h2 class="im-reader-heading">${escapeHtml(title)}</h2>
      ${post.text && post.text !== title ? `<div class="im-reader-text">${escapeHtml(post.text)}</div>` : ""}
      ${readerPhotos(post.photos)}
    </article>` + comments.map((item) => `<div class="im-msg im-msg-other">${readerMessage(item)}</div>`).join("");
    if (body._readerHtml === html) return;
    body._readerHtml = html;
    drawer.querySelector(".im-detail-title").textContent = title;
    drawer.querySelector(".im-detail-sub").textContent = name;
    body.innerHTML = html;
  }
  function syncReader() {
    const feed = document.querySelector(".im-feed-col");
    if (!feed) return;
    if (routeKind() === "note") return syncReaderDetail();
    // 小红书会回收视口上方的卡片. 保留已读消息, 同一链接只更新内容.
    const rows = feed._readerRows ??= new Map();
    for (const post of reader.posts()) {
      const href = readerUrl(post.href);
      if (!href) continue;
      const key = new URL(href).pathname;
      let row = rows.get(key);
      if (!row) {
        feed.querySelector(".im-chat-empty")?.remove();
        row = document.createElement("div");
        row.className = "im-msg im-msg-other";
        rows.set(key, row);
        feed.append(row);
      }
      const html = readerMessage(post, href);
      if (row._readerHtml === html) continue;
      row._readerHtml = html;
      row.innerHTML = html;
    }
    readerWaiting(feed);
  }
