  const docIcon = '<svg viewBox="0 0 32 36" fill="none"><path d="M5 1h17l8 8v24a2 2 0 0 1-2 2H5a3 3 0 0 1-3-3V4a3 3 0 0 1 3-3Z" fill="currentColor"/><path d="M10 12h13M10 18h13M10 24h8" stroke="white" stroke-width="2" stroke-linecap="round"/></svg>';
  const sorts = ["综合排序", "最多播放", "最新发布", "最多弹幕", "最多收藏"];
  let view = null, lastRoute = "", closedRoute = "", activeTab = "综合", rendered = "", pending = null, timer = 0, originFocus = null;
  let bound$2 = false, emptySince = 0, contentObserver = null, lastContent = "";
  const routeKey = () => location.pathname + location.search;
  const query = () => new URLSearchParams(location.search).get("keyword") || new URLSearchParams(location.search).get("q") || "";
  const nativeButtons = () => [...document.querySelectorAll("button")].filter((b) => !b.closest(".im-search-view,.im-rail,.im-chat-panel,.im-list-panel,.im-create-menu"));
  function highlight(text2, keyword) {
    text2 = String(text2 || "");
    keyword = keyword.trim();
    if (!keyword) return escapeHtml(text2);
    const low = text2.toLocaleLowerCase(), needle = keyword.toLocaleLowerCase();
    let result = "", pos = 0, i;
    while ((i = low.indexOf(needle, pos)) >= 0) {
      result += escapeHtml(text2.slice(pos, i)) + "<mark>" + escapeHtml(text2.slice(i, i + keyword.length)) + "</mark>";
      pos = i + keyword.length;
    }
    return result + escapeHtml(text2.slice(pos));
  }
  function backgroundInert(on) {
    document.querySelectorAll(".im-rail,.im-strip,.im-titlebar,.im-list-panel,.im-chat-panel").forEach((el) => {
      el.inert = on;
    });
  }
  function resultRows() {
    const seen2 = /* @__PURE__ */ new Set();
    return allTweetArticles().map(extractTweet).filter((t) => t && !seen2.has(t.id) && seen2.add(t.id));
  }
  function signature(rows) {
    return JSON.stringify(rows.map((t) => [t.id, t.text, t.name, t.time]));
  }
  function clearPending() {
    pending = null;
    contentObserver == null ? void 0 : contentObserver.disconnect();
    contentObserver = null;
  }
  function waitForContent(sig) {
    clearPending();
    pending = { sig, until: Date.now() + 1e4, changed: false };
    const cards = ".bili-video-card,.video-card,.video-card-reco,.video-page-card-small,.rank-item";
    contentObserver = new MutationObserver((records2) => {
      if (!pending) return;
      if (records2.some((r) => {
        const target = r.target.nodeType === 1 ? r.target : r.target.parentElement;
        if (target == null ? void 0 : target.closest(".im-search-view,.im-chat-panel,.im-list-panel")) return false;
        return !!(target == null ? void 0 : target.closest(cards)) || [...r.addedNodes].some((n) => n.nodeType === 1 && (n.matches(cards) || n.querySelector(cards)));
      })) {
        pending.changed = true;
        renderResults();
      }
    });
    contentObserver.observe(document.querySelector("#app") || document.body, { childList: true, subtree: true, characterData: true });
  }
  function replaceResults(html) {
    if (rendered === html) return;
    rendered = html;
    view.querySelector(".im-search-results").innerHTML = html;
  }
  function scheduleRefresh() {
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      timer = 0;
      if (view) renderResults();
    }, 1e3);
  }
  function renderResults() {
    var _a, _b, _c;
    if (!view || reader) return;
    const keyword = view.querySelector(".im-search-query").value.trim();
    const groups = keyword ? PINNED.filter((p) => p.id.startsWith("channel:") && (p.name + p.handle).includes(keyword)) : [];
    const groupHTML = groups.length ? '<h2>群组</h2><div class="im-search-section">' + groups.map((p) => `<a class="im-search-result" href="https://www.bilibili.com${escapeHtml(p.path)}"><span class="im-search-group-icon">${ICONS.msg}</span><span class="im-search-result-copy"><span class="im-search-result-title">${highlight(p.name, keyword)}</span><span class="im-search-result-meta">${escapeHtml(p.handle)} · 分区视频推送</span></span></a>`).join("") + "</div>" : "";
    if (!keyword) {
      replaceResults('<div class="im-search-empty">输入关键词，按 Enter 搜索</div>');
      return;
    }
    if (activeTab === "群组") {
      replaceResults(groupHTML || '<div class="im-search-empty">没有匹配的分区群组</div>');
      return;
    }
    if (routeKind() !== "search" || keyword !== query().trim()) {
      replaceResults((activeTab === "综合" ? groupHTML : "") + '<div class="im-search-empty">按 Enter 搜索 “' + escapeHtml(keyword) + "”</div>");
      return;
    }
    const rows = resultRows(), sig = signature(rows);
    if (pending) {
      if ((sig !== pending.sig || pending.changed) && rows.length) {
        clearPending();
      } else if (Date.now() < pending.until) {
        replaceResults('<div class="im-search-empty" role="status">正在更新搜索结果…</div>');
        scheduleRefresh();
        return;
      } else {
        replaceResults('<div class="im-search-empty">搜索结果尚未更新，请重试或查看原始结果。<div><button data-search-retry>重试</button><button data-search-native>查看原始结果</button></div></div>');
        return;
      }
    }
    if (!rows.length) {
      if (!emptySince) emptySince = Date.now();
      const nativeText = ((_a = document.querySelector("#app")) == null ? void 0 : _a.textContent) || "";
      const empty = /没有找到|暂无结果|无搜索结果/.test(nativeText);
      const message = empty ? "未找到相关视频" : Date.now() - emptySince < 1e4 ? "正在加载搜索结果…" : "未能读取搜索结果，请刷新或查看 B 站原始结果";
      replaceResults((activeTab === "综合" ? groupHTML : "") + `<div class="im-search-empty" role="status">${message}<div><button data-search-retry>刷新结果</button><button data-search-native>查看原始结果</button></div></div>`);
      if (!empty && Date.now() - emptySince < 1e4) scheduleRefresh();
      return;
    }
    emptySince = 0;
    lastContent = sig;
    const videos = rows.map((t) => `<a class="im-search-result" href="${escapeHtml(t.href)}"><span class="im-search-document-icon">${docIcon}</span><span class="im-search-result-copy"><span class="im-search-result-title">${highlight(t.text, keyword)}</span><span class="im-search-result-meta">${escapeHtml([t.name, t.time, t.viewCount ? t.viewCount + " 播放" : ""].filter(Boolean).join(" ｜ "))}</span></span></a>`).join("");
    const page = ((_c = (_b = document.querySelector('.vui_pagenation [aria-current="page"]')) == null ? void 0 : _b.textContent) == null ? void 0 : _c.trim()) || new URLSearchParams(location.search).get("page") || "1";
    const prev = document.querySelector('.vui_pagenation button[aria-label="上一页"]'), next = document.querySelector('.vui_pagenation button[aria-label="下一页"]');
    const pages = prev || next ? `<div class="im-search-pages"><button data-page="prev" ${!prev || prev.disabled ? "disabled" : ""}>上一页</button><span>第 ${escapeHtml(page)} 页</span><button data-page="next" ${!next || next.disabled ? "disabled" : ""}>下一页</button></div>` : "";
    replaceResults((activeTab === "综合" ? groupHTML : "") + '<h2>视频</h2><div class="im-search-section">' + videos + "</div>" + pages);
  }
  function nativeAction(button) {
    if (!button || button.disabled) return;
    waitForContent(signature(resultRows()));
    rendered = "";
    view.querySelector(".im-search-results").scrollTop = 0;
    renderResults();
    button.click();
  }
  function closeSearchView() {
    var _a;
    if (!view) return;
    closedRoute = routeKind() === "search" ? routeKey() : "";
    view.remove();
    view = null;
    rendered = "";
    clearPending();
    clearTimeout(timer);
    backgroundInert(false);
    if (originFocus == null ? void 0 : originFocus.isConnected) originFocus.focus();
    else (_a = document.querySelector(".im-search-launcher")) == null ? void 0 : _a.focus();
  }
  function openSearchView() {
    if (getViewMode() !== "im" || !document.documentElement.classList.contains(ROOT_CLASS)) return;
    if (view) {
      view.querySelector(".im-search-query").focus();
      return;
    }
    originFocus = document.activeElement;
    closedRoute = "";
    rendered = "";
    activeTab = "综合";
    emptySince = 0;
    view = document.createElement("section");
    view.className = "im-search-view";
    view.setAttribute("role", "dialog");
    view.setAttribute("aria-modal", "true");
    view.setAttribute("aria-label", "搜索");
    view.innerHTML = `<div class="im-search-top"><form class="im-search-form" role="search"><div class="im-search-input-wrap">${ICONS.search}<input class="im-search-query" aria-label="搜索关键词" placeholder="搜索" autocomplete="off" value="${escapeHtml(routeKind() === "search" ? query() : "")}"/><button type="button" data-search-clear>清除</button></div><button class="im-search-submit" type="submit">搜索</button><button type="button" class="im-search-close" data-search-close aria-label="关闭搜索">×</button></form><div class="im-search-toolbar"><div class="im-search-tabs" role="tablist" aria-label="搜索类型">${["综合", "视频", "群组"].map((t, i) => `<button role="tab" aria-selected="${i === 0}" data-search-tab="${t}">${t}</button>`).join("")}</div><button class="im-search-filter" aria-expanded="false">${ICONS.sortDown} 筛选</button></div><div class="im-search-filters" hidden>${sorts.map((s) => `<button data-sort="${s}">${s}</button>`).join("")}</div></div><div class="im-search-results" aria-live="polite"></div><footer class="im-search-footer"><span>Enter 搜索</span><span>Esc 退出搜索</span></footer>`;
    if (reader) {
      view.querySelector(".im-search-query").placeholder = "搜索" + reader.name;
      view.querySelector(".im-search-toolbar").remove();
      view.querySelector(".im-search-filters").remove();
      view.querySelector(".im-search-results").remove();
    }
    document.body.append(view);
    backgroundInert(true);
    view.querySelector("form").addEventListener("submit", (e) => {
      e.preventDefault();
      const val = view.querySelector("input").value.trim();
      if (reader && val) closeSearchView();
      if (val) navigateSearch(val);
    });
    view.querySelector("input").addEventListener("input", renderResults);
    view.querySelector("input").addEventListener("keydown", (e) => {
      if (e.isComposing && e.key === "Enter") e.preventDefault();
    });
    view.addEventListener("click", (e) => {
      if (e.target.closest("[data-search-close]")) {
        closeSearchView();
        return;
      }
      if (e.target.closest("[data-search-clear]")) {
        view.querySelector("input").value = "";
        view.querySelector("input").focus();
        renderResults();
        return;
      }
      const tab = e.target.closest("[data-search-tab]");
      if (tab) {
        activeTab = tab.dataset.searchTab;
        view.querySelectorAll("[data-search-tab]").forEach((b) => b.setAttribute("aria-selected", String(b === tab)));
        renderResults();
        return;
      }
      if (e.target.closest(".im-search-filter")) {
        const filters = view.querySelector(".im-search-filters");
        filters.hidden = !filters.hidden;
        view.querySelector(".im-search-filter").setAttribute("aria-expanded", String(!filters.hidden));
        return;
      }
      const sort = e.target.closest("[data-sort]");
      if (sort) {
        if (routeKind() !== "search" || view.querySelector("input").value.trim() !== query().trim()) return;
        const native = nativeButtons().find((b) => b.textContent.trim() === sort.dataset.sort);
        if (native) {
          if (native.classList.contains("vui_button--active") || native.getAttribute("aria-pressed") === "true") return;
          view.querySelectorAll("[data-sort]").forEach((b) => b.classList.toggle("active", b === sort));
          nativeAction(native);
        }
        return;
      }
      const page = e.target.closest("[data-page]");
      if (page) {
        nativeAction(document.querySelector(`.vui_pagenation button[aria-label="${page.dataset.page === "next" ? "下一页" : "上一页"}"]`));
        return;
      }
      if (e.target.closest("[data-search-retry]")) {
        navigateSearch(view.querySelector("input").value.trim());
        return;
      }
      if (e.target.closest("[data-search-native]")) nativeMode();
    });
    view.addEventListener("keydown", (e) => {
      if (e.key !== "Tab") return;
      const focusable = [...view.querySelectorAll("button:not(:disabled),input,a[href]")].filter((el) => !el.closest("[hidden]"));
      const first2 = focusable[0], last = focusable.at(-1);
      if (e.shiftKey && document.activeElement === first2) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first2.focus();
      }
    });
    renderResults();
    view.querySelector("input").focus();
  }
  function syncSearchView() {
    if (getViewMode() !== "im" || !document.documentElement.classList.contains(ROOT_CLASS)) {
      removeSearchView();
      return;
    }
    if (!bound$2) {
      bound$2 = true;
      document.addEventListener("keydown", (e) => {
        if (!document.documentElement.classList.contains(ROOT_CLASS)) return;
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
          e.preventDefault();
          openSearchView();
        } else if (e.key === "Escape" && view) {
          e.preventDefault();
          e.stopImmediatePropagation();
          closeSearchView();
        }
      }, true);
    }
    if (reader) return;
    const key = routeKind() === "search" ? routeKey() : "";
    if (key !== lastRoute) {
      const wasSearch = !!lastRoute;
      lastRoute = key;
      closedRoute = "";
      emptySince = 0;
      if (key) {
        if (view) {
          view.querySelector("input").value = query();
          if (wasSearch && !pending && lastContent && signature(resultRows()) === lastContent) waitForContent(lastContent);
        } else openSearchView();
      } else if (view) closeSearchView();
    }
    if (key && !view && closedRoute !== key) openSearchView();
    if (view) {
      backgroundInert(true);
      view.querySelectorAll("[data-sort]").forEach((b) => {
        const native = nativeButtons().find((n) => n.textContent.trim() === b.dataset.sort);
        b.disabled = !native || routeKind() !== "search" || view.querySelector("input").value.trim() !== query().trim();
        b.classList.toggle("active", !!(native == null ? void 0 : native.classList.contains("vui_button--active")));
      });
      renderResults();
    }
  }
  function removeSearchView() {
    closeSearchView();
    lastRoute = "";
    closedRoute = "";
  }
