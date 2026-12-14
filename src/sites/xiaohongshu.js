  const xhsSite = {
    name: "小红书",
    label: "笔记",
    home: "https://www.xiaohongshu.com/explore",
    route(path) {
      if (/^\/(?:explore|search_result)\/[a-zA-Z0-9_-]+\/?$/.test(path) || /^\/discovery\/item\/[a-zA-Z0-9_-]+\/?$/.test(path)) return "note";
      if (/^\/search_result\/?$/.test(path)) return "search";
      if (path === "/" || /^\/explore\/?$/.test(path)) return "explore";
      return "other";
    },
    search(keyword) {
      return "https://www.xiaohongshu.com/search_result?keyword=" + encodeURIComponent(keyword) + "&source=web_explore_feed";
    },
    posts() {
      const posts = [], seen = new Set();
      for (const card of document.querySelectorAll(".note-item")) {
        if (card.closest(".im-chat-panel,.im-list-panel,.im-search-view")) continue;
        // 首个链接可能只含笔记 ID. 优先使用封面或标题的完整跳转地址.
        const links = [...card.querySelectorAll("a[href]")].map((a) => readerUrl(a.href))
          .filter((url) => url && this.route(new URL(url).pathname) === "note");
        const href = links.find((url) => new URL(url).searchParams.has("xsec_token")) || links[0];
        if (!href) continue;
        const path = new URL(href).pathname;
        if (seen.has(path)) continue;
        const image = card.querySelector(".cover img, img:not(.avatar)");
        const title = text(card, ".title, .note-title") || image?.alt || "无标题笔记";
        seen.add(path);
        const cover = readerImage(image);
        posts.push({
          href,
          title,
          text: title,
          name: text(card, ".author-wrapper .name, .author .name, .author-name") || "小红书用户",
          avatar: readerImage(card.querySelector(".author-wrapper img, .author img")),
          time: text(card, ".date, .time"),
          photos: cover ? [cover] : []
        });
      }
      return posts;
    },
    detail() {
      if (this.route(location.pathname) !== "note") return null;
      const root = document.querySelector("#noteContainer, .note-container, .note-detail-mask .note-content");
      if (!root) return null;
      const title = text(root, "#detail-title, .note-title");
      const body = text(root, "#detail-desc, .note-text, .note-content .desc");
      const photos = [...new Set([...root.querySelectorAll(".media-container img, .swiper-slide img, img.note-image")].map(readerImage).filter(Boolean))];
      if (!title && !body && !photos.length) return null;
      const comments = [];
      for (const item of root.querySelectorAll(".comment-item, .comment-item-sub")) {
        const content = text(item, ".content, .comment-content, .note-text");
        if (!content) continue;
        comments.push({
          name: text(item, ".author-wrapper .name, .user-name, .name") || "小红书用户",
          text: content,
          avatar: readerImage(item.querySelector(".avatar img, img.avatar")),
          time: text(item, ".date, .time"),
          photos: [...new Set([...item.querySelectorAll(".comment-picture img, .comment-image img")].map(readerImage).filter(Boolean))]
        });
      }
      return {
        href: readerUrl(location.href),
        title: title || (body ? "笔记正文" : "图片笔记"),
        text: body,
        name: text(root, ".author-wrapper .name, .author-container .username") || "小红书用户",
        avatar: readerImage(root.querySelector(".author-wrapper .avatar img, .author-wrapper img.avatar, .author-container img")),
        time: text(root, ".bottom-container .date, .note-content > .date"),
        photos,
        comments
      };
    },
    scrollRoot() {
      const start = this.route(location.pathname) === "note" ? ".note-scroller, #noteContainer .note-content" : ".note-item";
      for (let el = document.querySelector(start); el && el !== document.body; el = el.parentElement) {
        if (el.scrollHeight > el.clientHeight && /auto|scroll/.test(getComputedStyle(el).overflowY)) return el;
      }
      return document.scrollingElement;
    },
    blocked() {
      return [...document.querySelectorAll(".login-container, .login-modal, .fe-captcha-app, #captcha-container")].some((el) => {
        const style = getComputedStyle(el);
        return style.display !== "none" && style.visibility !== "hidden" && style.opacity !== "0" && el.getClientRects().length > 0;
      });
    }
  };
