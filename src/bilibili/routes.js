  let entryChecked = false;
  function routeKind(pathname = location.pathname) {
    if (reader) return reader.route(pathname);
    if (/^\/video\/(BV[0-9A-Za-z]{10}|av\d+)(\/|$)/.test(pathname)) return "note";
    if (location.hostname === "search.bilibili.com" || pathname === "/all") return "search";
    if (channelFromPath(pathname)) return "channel";
    if (pathname === "/" || pathname.startsWith("/v/popular")) return "explore";
    return "other";
  }
  function chatIdFromRoute() {
    if (reader) return routeKind() === "search" ? "search" : "explore";
    if (!entryChecked) {
      entryChecked = true;
      try {
        if (new URL(document.referrer).hostname === "search.bilibili.com") window.sessionStorage.removeItem("bilishu-im-feed-origin");
      } catch {
      }
    }
    const channel = channelFromPath(), kind = routeKind();
    if (channel) {
      try {
        window.sessionStorage.setItem("bilishu-im-feed-origin", channel.id);
      } catch {
      }
      return channel.id;
    }
    if (kind === "note") {
      try {
        const id = window.sessionStorage.getItem("bilishu-im-feed-origin");
        if (PINNED.some((p) => p.id === id)) return id;
      } catch {
      }
      return "explore";
    }
    if (kind === "search") {
      try {
        window.sessionStorage.removeItem("bilishu-im-feed-origin");
      } catch {
      }
      return "search";
    }
    if (kind === "explore") try {
      window.sessionStorage.setItem("bilishu-im-feed-origin", "explore");
    } catch {
    }
    return "explore";
  }
  function pinnedById(id) {
    return PINNED.find((p) => p.id === id) || PINNED[0];
  }
  function patchHistory(onChange) {
    for (const key of ["pushState", "replaceState"]) {
      const old = history[key];
      history[key] = function(...args) {
        const out = old.apply(this, args);
        onChange();
        return out;
      };
    }
    window.addEventListener("popstate", onChange);
  }
