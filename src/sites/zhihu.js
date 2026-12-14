  const zhihuSite = (() => {
    const own = ".im-chat-panel,.im-list-panel,.im-search-view,.im-rail,.im-strip,.im-titlebar";
    const native = (selector, root = document) => [...root.querySelectorAll(selector)].filter((el) => !el.closest(own));
    const meta = (root, prop) => root.querySelector(`meta[itemprop="${prop}"]`)?.content?.trim() || "";
    const bodyText = (el) => el ? (el.innerText || el.textContent || "").trim() : "";
    const photos = (root) => root ? [...new Set([...root.querySelectorAll("img:not([data-zhihu-emoticon])")].map(readerImage).filter(Boolean))] : [];
    const questionTitle = () => bodyText(native(".QuestionHeader-title")[0]);
    function contentLink(raw) {
      const href = readerUrl(raw);
      if (!href) return "";
      const url = new URL(href);
      if (url.hostname === "zhuanlan.zhihu.com") return /^\/p\/\d+\/?$/.test(url.pathname) ? href : "";
      return /^\/question\/\d+(?:\/answer\/\d+)?\/?$/.test(url.pathname) ? href : "";
    }
    function author(root) {
      return text(root, ".AuthorInfo-name,.Post-Author .UserLink-link,.AuthorInfo .UserLink-link") || meta(root.querySelector(".AuthorInfo") || root, "name") || "知乎用户";
    }
    function comments(root) {
      return native(".CommentItem,.CommentItemV2", root).map((el) => ({
        name: text(el, ".CommentItem-meta .UserLink-link,.CommentItemV2-meta .UserLink-link,.UserLink-link") || "知乎用户",
        text: text(el, ".CommentItem-content,.CommentItemV2-content,.CommentRichText"),
        avatar: readerImage(el.querySelector(".Avatar")),
        time: text(el, ".CommentItem-time,.CommentItemV2-time"),
        photos: photos(el.querySelector(".CommentItem-content,.CommentItemV2-content"))
      })).filter((item) => item.text || item.photos.length);
    }
    function read(root, href, title) {
      const content = root.querySelector(".RichContent-inner .RichText,.RichContent-inner,.Post-RichText,.RichText.ztext,.RichContent .RichText");
      const fallback = root.querySelector(".RichContent .RichText,.RichContent,.ContentItem-excerpt");
      const titleNode = root.querySelector(".ContentItem-title,.Post-Title");
      const question = root.querySelector('[itemprop="zhihu:question"]');
      const heading = title || bodyText(titleNode) || (question && meta(question, "name")) || questionTitle();
      const value = bodyText(content || fallback);
      if (!href || !heading && !value) return null;
      return {
        href,
        title: heading || "知乎回答",
        text: value || heading,
        name: author(root),
        avatar: readerImage(root.querySelector(".AuthorInfo-avatar,.AuthorInfo .Avatar,.Post-Author .Avatar")),
        time: text(root, ".ContentItem-time,.Post-Time") || meta(root, "dateModified") || meta(root, "dateCreated"),
        photos: photos(content || fallback),
        comments: comments(root)
      };
    }
    function cardLink(root) {
      const candidates = [
        ...root.querySelectorAll(".ContentItem-time a[href],a[itemprop='url'][href]"),
        ...root.querySelectorAll("meta[itemprop='url']"),
        ...root.querySelectorAll(".ContentItem-title a[href],a[href*='/question/'],a[href*='zhuanlan.zhihu.com/p/']")
      ].filter((node) => !node.closest(".RichText,.RichContent-inner"))
        .map((node) => contentLink(node.content || node.getAttribute("href"))).filter(Boolean);
      const answer = candidates.find((href) => /\/answer\/\d+/.test(new URL(href).pathname));
      if (answer) return answer;
      const id = root.getAttribute("data-aid");
      if (/^\d+$/.test(id)) {
        const question = candidates.find((url) => /^\/question\/\d+\/?$/.test(new URL(url).pathname));
        const path = question ? new URL(question).pathname : location.pathname;
        if (/^\/question\/\d+\/?$/.test(path)) return "https://www.zhihu.com" + path.replace(/\/$/, "") + "/answer/" + id;
        return "";
      }
      return candidates[0] || "";
    }
    return {
      name: "知乎",
      label: "问答",
      home: "https://www.zhihu.com/",
      route(path) {
        if (location.hostname === "zhuanlan.zhihu.com") return /^\/p\/\d+\/?$/.test(path) ? "note" : "other";
        if (location.hostname !== "www.zhihu.com") return "other";
        if (/^\/question\/\d+\/answer\/\d+\/?$/.test(path)) return "note";
        if (path === "/search" || path === "/search/") return "search";
        if (["/", "/explore", "/explore/", "/hot", "/hot/", "/follow", "/follow/"].includes(path) || /^\/question\/\d+\/?$/.test(path)) return "explore";
        return "other";
      },
      search(keyword) {
        return "https://www.zhihu.com/search?type=content&q=" + encodeURIComponent(keyword);
      },
      posts() {
        const seen = new Set(), result = [];
        for (const root of native(".ContentItem,.HotItem")) {
          if (root.parentElement?.closest(".ContentItem,.HotItem")) continue;
          let item;
          if (root.matches(".HotItem")) {
            const href = contentLink(root.querySelector("a[href]")?.getAttribute("href"));
            const title = text(root, ".HotItem-title");
            if (href && title) item = { href, title, text: text(root, ".HotItem-excerpt") || title, name: "知乎热榜", photos: photos(root.querySelector(".HotItem-img")), time: text(root, ".HotItem-metrics") };
          } else {
            item = read(root, cardLink(root));
          }
          if (!item || seen.has(item.href)) continue;
          seen.add(item.href);
          result.push(item);
        }
        return result;
      },
      detail() {
        const href = contentLink(location.href);
        if (!href) return null;
        if (location.hostname === "zhuanlan.zhihu.com") {
          const root = native("article.Post-Main,article.Post-MainColumn,.Post-Main,.Post-MainColumn")[0];
          return root ? read(root, href, bodyText(native(".Post-Title")[0])) : null;
        }
        const answerId = location.pathname.match(/\/answer\/(\d+)/)?.[1];
        if (!answerId) return null;
        const roots = native(".AnswerItem");
        const root = roots.find((el) => {
          const id = el.getAttribute("data-aid");
          if (id) return id === answerId;
          const link = cardLink(el);
          if (!link) return roots.length === 1;
          return new URL(link).pathname.replace(/\/$/, "").endsWith("/answer/" + answerId);
        });
        return root ? read(root, href, questionTitle()) : null;
      },
      scrollRoot() {
        return document.scrollingElement || document.documentElement;
      },
      blocked() {
        return native(".signFlowModal,.SignFlow,.SignContainer-inner,.Captcha-container,.Captcha,.Unhuman-captcha").some((el) => {
          const style = getComputedStyle(el);
          return !!el.getClientRects().length && style.display !== "none" && style.visibility !== "hidden";
        });
      }
    };
  })();
