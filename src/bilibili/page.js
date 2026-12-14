  function getViewMode() {
    try {
      return localStorage.getItem(VIEW_KEY) || "im";
    } catch {
      return "im";
    }
  }
  function setViewMode(m) {
    try {
      localStorage.setItem(VIEW_KEY, m);
    } catch {
    }
  }
  function seasonId(href) {
    var _a;
    try {
      const u = new URL(href, "https://www.bilibili.com");
      if (u.hostname !== "www.bilibili.com" || u.protocol !== "https:") return "";
      return ((_a = u.pathname.match(/^\/bangumi\/(?:play\/(ss\d+|ep\d+)|media\/(md\d+))\/?$/)) == null ? void 0 : _a.slice(1).find(Boolean)) || "";
    } catch {
      return "";
    }
  }
  function seasonCardData(a) {
    var _a, _b, _c;
    const id = seasonId(a == null ? void 0 : a.href);
    if (!id) return null;
    const container = a.closest(".hot-item,.horizontal-ratio-item-inner,.vertical-ratio-item-inner") || a;
    const titleEl = container.querySelector(".season-cover-title,.home-cell-desc-title,.title,.hover-title");
    const title = ((_a = titleEl == null ? void 0 : titleEl.getAttribute("title")) == null ? void 0 : _a.trim()) || (titleEl == null ? void 0 : titleEl.textContent.trim()) || ((_b = a.getAttribute("title")) == null ? void 0 : _b.trim());
    if (!title) return null;
    const img = container.querySelector("img");
    let cover = "";
    const rawImage = (img == null ? void 0 : img.getAttribute("src")) || (img == null ? void 0 : img.getAttribute("data-src"));
    try {
      if (rawImage) {
        const u = new URL(rawImage, location.href);
        if (u.protocol === "https:") cover = u.href;
      }
    } catch {
    }
    return {
      id,
      href: a.href,
      text: title,
      name: (((_c = channelFromPath()) == null ? void 0 : _c.label) || "剧集") + "推荐",
      handle: "",
      avatar: "",
      photos: [],
      time: "专区推荐",
      nativeContent: true,
      linkCard: { href: a.href, title: "在 B 站打开剧集", domain: "B站原生播放页", img: cover },
      replyCount: ""
    };
  }
  function seasonCards() {
    if (!channelFromPath()) return [];
    const seen2 = /* @__PURE__ */ new Set(), out = [];
    for (const a of document.querySelectorAll('a[href*="/bangumi/play/"],a[href*="/bangumi/media/"]')) {
      if (a.closest(".im-chat-panel,.im-list-panel,.bili-header,#biliMainHeader")) continue;
      const data = seasonCardData(a);
      if (data && !seen2.has(data.id)) {
        seen2.add(data.id);
        out.push(a);
      }
    }
    return out;
  }
  const CARD = ".bili-video-card, .video-card, .video-card-reco, .video-page-card-small, .rank-item";
  const text = (root, selector) => {
    var _a, _b;
    return ((_b = (_a = root == null ? void 0 : root.querySelector(selector)) == null ? void 0 : _a.textContent) == null ? void 0 : _b.trim()) || "";
  };
  function videoId(href) {
    var _a;
    try {
      const u = new URL(href, "https://www.bilibili.com");
      if (u.hostname !== "www.bilibili.com" || u.protocol !== "https:") return "";
      return ((_a = u.pathname.match(/^\/video\/(BV[0-9A-Za-z]{10}|av\d+)(?:\/|$)/)) == null ? void 0 : _a[1]) || "";
    } catch {
      return "";
    }
  }
  function safeImage(src) {
    if (!src) return "";
    try {
      const u = new URL(src, "https://www.bilibili.com");
      if (/(^|\.)hdslb\.com$/.test(u.hostname)) u.pathname = u.pathname.split("@")[0];
      return u.protocol === "https:" ? u.href : "";
    } catch {
      return "";
    }
  }
  function currentVideo() {
    var _a, _b, _c, _d, _e, _f;
    const id = videoId(location.href);
    const title = document.querySelector("h1.video-title, #viewbox_report h1");
    if (!id || !title) return null;
    const author = document.querySelector(".up-name, .staff-name");
    const profile = (author == null ? void 0 : author.href) || "";
    return {
      id,
      href: location.href,
      text: title.getAttribute("title") || title.textContent.trim(),
      name: ((_a = author == null ? void 0 : author.textContent) == null ? void 0 : _a.trim()) || "UP主",
      handle: ((_b = profile.match(/\/([0-9]+)(?:\/|$)/)) == null ? void 0 : _b[1]) || "",
      profileHref: profile,
      avatar: safeImage(((_c = document.querySelector(".up-avatar img, .up-face img, .staff-face img")) == null ? void 0 : _c.src) || ""),
      time: text(document, ".pubdate-text"),
      photos: [],
      video: { hasVideo: true, poster: safeImage(((_d = document.querySelector('meta[property="og:image"]')) == null ? void 0 : _d.content) || "") },
      viewCount: text(document, ".view-text"),
      likeCount: text(document, ".video-like-info"),
      rtCount: text(document, ".video-fav-info"),
      replyCount: "",
      liked: (_e = document.querySelector(".video-like")) == null ? void 0 : _e.classList.contains("on"),
      retweeted: (_f = document.querySelector(".video-fav")) == null ? void 0 : _f.classList.contains("on")
    };
  }
  function allTweetArticles() {
    const cards = [...document.querySelectorAll(CARD)].filter((el) => !el.closest(".im-chat-panel,.im-list-panel") && [...el.querySelectorAll("a[href]")].some((a) => videoId(a.href)));
    const current = document.querySelector("#viewbox_report");
    return current && currentVideo() ? [current, ...cards] : [...cards, ...seasonCards()];
  }
  function extractTweet(article) {
    var _a, _b, _c, _d, _e;
    if (!article) return null;
    if (article.id === "viewbox_report") return currentVideo();
    if (article.matches('a[href*="/bangumi/"]')) return seasonCardData(article);
    const a = article.querySelector("h3 a[href], a.title[href], .info a[href]") || [...article.querySelectorAll("a[href]")].find((a2) => videoId(a2.href));
    const id = videoId(a == null ? void 0 : a.href);
    if (!id) return null;
    const titleNode = article.querySelector("h3, .title, .bili-video-card__info--tit, .bili-video-card__title, .video-name");
    const title = ((_a = titleNode == null ? void 0 : titleNode.getAttribute("title")) == null ? void 0 : _a.trim()) || ((_b = titleNode == null ? void 0 : titleNode.textContent) == null ? void 0 : _b.trim()) || a.getAttribute("title") || a.textContent.trim();
    if (!title) return null;
    const profile = ((_c = article.querySelector('a[href*="space.bilibili.com"]')) == null ? void 0 : _c.href) || "";
    const img = article.querySelector(".bili-video-card__cover img, .picture img, .pic img, img");
    const stat = article.querySelector(".bili-video-card__stats--text");
    const channelAuthor = text(article, ".bili-video-card__author");
    const channelDate = channelAuthor.match(/^(.*?)\s*·\s*(\d{2}-\d{2}|\d{4}-\d{2}-\d{2}|\d+小时前|\d+分钟前|昨天|刚刚)$/);
    return {
      id,
      href: `https://www.bilibili.com/video/${id}/`,
      text: title,
      name: (channelDate == null ? void 0 : channelDate[1].trim()) || text(article, ".bili-video-card__info--author, .bili-video-card__author, .upname, .up-name, .name") || ((_d = article.querySelector('a[href*="space.bilibili.com"]')) == null ? void 0 : _d.textContent.trim()) || "UP主",
      handle: ((_e = profile.match(/\/([0-9]+)(?:\/|$)/)) == null ? void 0 : _e[1]) || "",
      profileHref: profile,
      avatar: "",
      photos: [],
      time: (channelDate == null ? void 0 : channelDate[2]) || text(article, ".bili-video-card__info--date").replace(/^·\s*/, ""),
      video: { hasVideo: true, poster: safeImage((img == null ? void 0 : img.currentSrc) || (img == null ? void 0 : img.getAttribute("src")) || (img == null ? void 0 : img.getAttribute("data-src")) || "") },
      viewCount: (stat == null ? void 0 : stat.textContent.trim()) || text(article, ".bili-cover-card__stat span, .playinfo .play, .play, .play-text"),
      replyCount: ""
    };
  }
  function findTweetArticle(id) {
    return allTweetArticles().find((n) => {
      var _a;
      return ((_a = extractTweet(n)) == null ? void 0 : _a.id) === id;
    }) || null;
  }
  function nativeProfilePath() {
    var _a;
    return ((_a = document.querySelector('.header-avatar-wrap[href], .header-entry-mini a[href*="space.bilibili.com"]')) == null ? void 0 : _a.href) || "";
  }
  function nativeAvatarSrc() {
    var _a;
    return safeImage(((_a = document.querySelector(".header-avatar-wrap img")) == null ? void 0 : _a.src) || "");
  }
  function nativeDisplayName() {
    return text(document, ".header-avatar-wrap .nickname, .header-entry-mini .nickname") || "我";
  }
  function navigateX(path) {
    if (reader) {
      const href = readerUrl(path);
      if (href) location.assign(href);
      return;
    }
    let u;
    try {
      u = new URL(path, location.href);
    } catch {
      return;
    }
    if (u.protocol !== "https:" || !/(^|\.)bilibili\.com$/.test(u.hostname)) return;
    location.assign(u.href);
  }
  function navigateSearch(keyword) {
    if (reader) return navigateX(reader.search(keyword));
    try {
      window.sessionStorage.removeItem("bilishu-im-feed-origin");
    } catch {
    }
    navigateX("https://search.bilibili.com/all?keyword=" + encodeURIComponent(keyword));
  }
  function openUserProfile(href, id) {
    const p = href || (/^\d+$/.test(id || "") ? "https://space.bilibili.com/" + id : "");
    if (!p) return false;
    navigateX(p);
    return true;
  }
  function nativeMode() {
    setViewMode("native");
    location.reload();
  }
  function clickNativeLogin() {
    nativeMode();
    return true;
  }
  function refreshHomeFeed() {
    if (reader) return location.reload();
    const btn = [...document.querySelectorAll("button")].find((b) => !b.closest(".im-chat-panel,.im-list-panel") && b.textContent.trim() === "换一换");
    if (btn) btn.click();
    else location.reload();
  }
  let lastLoad = 0;
  function loadMoreFeed() {
    if (Date.now() - lastLoad < 900) return;
    lastLoad = Date.now();
    if (reader) {
      const root = reader.scrollRoot();
      if (root) root.scrollBy(0, Math.max(400, root.clientHeight * 0.8));
      return;
    }
    window.scrollBy(0, Math.max(400, window.innerHeight * 0.8));
  }
  function badgeCount() {
    return "";
  }
  function deepAll(selector, root = document) {
    const found = [...root.querySelectorAll(selector)];
    for (const el of root.querySelectorAll("*")) if (el.shadowRoot) found.push(...deepAll(selector, el.shadowRoot));
    return found;
  }
