  function run() {
    if (window.top !== window.self || routeKind() === "other") return;
    // document-start 可能早于 <html>. 在 body 出现的同一轮挂载, 不等首帧或外部脚本.
    if (!document.body) {
      const ready = new MutationObserver(() => {
        if (!document.body) return;
        ready.disconnect();
        run();
      });
      ready.observe(document, { childList: true, subtree: true });
      return;
    }
    document.addEventListener("play", (e) => {
      if (getViewMode() === "im" && document.documentElement.classList.contains(ROOT_CLASS) && e.target.tagName === "VIDEO" && (document.documentElement.classList.contains("im-hide-media") || !e.target.closest(".xim-video-lifted"))) e.target.pause();
    }, true);
    new MutationObserver(() => {
      if (getViewMode() !== "im" || !document.documentElement.classList.contains(ROOT_CLASS)) return;
      document.querySelectorAll("video").forEach((v) => {
        if (document.documentElement.classList.contains("im-hide-media") || !v.closest(".xim-video-lifted")) {
          if (!v.paused) v.pause();
        }
      });
    }).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    const version = __BILISHU_VERSION__;
    console.info(`[xhs-im] v${version} loaded, skin=${currentSkinId()}`);
    installSearchCapture();
    let shadowSyncTimer = 0;
    document.addEventListener("bilishu-native-update", () => {
      if (shadowSyncTimer || getViewMode() !== "im") return;
      shadowSyncTimer = window.setTimeout(() => {
        shadowSyncTimer = 0;
        syncChatMessages();
      }, 100);
    });
    if (typeof window !== "undefined" && window.matchMedia) {
      try {
        window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => applyTheme());
      } catch {
      }
    }
    let scheduled = false;
    function scheduleApply() {
      if (scheduled) return;
      scheduled = true;
      requestAnimationFrame(() => {
        scheduled = false;
        applyTheme();
      });
    }
    function injectStyle() {
      let style = document.getElementById(STYLE_ID);
      if (!style) {
        style = document.createElement("style");
        style.id = STYLE_ID;
        (document.head || document.documentElement).appendChild(style);
      }
      style.textContent = skinCss();
    }
    function applyTheme() {
      var _a, _b, _c;
      const html = document.documentElement;
      if (!html) return;
      if (routeKind() === "other") {
        removeShell();
        (_a = document.getElementById(STYLE_ID)) == null ? void 0 : _a.remove();
        removeFavicon();
        return;
      }
      ensureNativeFab();
      if (getViewMode() !== "im") {
        (_b = document.getElementById(STYLE_ID)) == null ? void 0 : _b.remove();
        removeShell();
        removeFavicon();
        return;
      }
      injectStyle();
      const kind = routeKind();
      if (kind === "compose" || kind === "other") {
        removeChatPanel();
        (_c = document.querySelector(".im-list-panel")) == null ? void 0 : _c.remove();
        ensureTitlebar();
        ensureRail();
        bindSkinButtons();
        syncTitle();
        return;
      }
      setChatId(chatIdFromRoute());
      ensureShell();
      const pathKey = location.pathname + location.search;
      if (applyTheme._path !== pathKey) {
        const prev = applyTheme._path || "";
        applyTheme._path = pathKey;
        setChatId(chatIdFromRoute());
        if (prev !== pathKey) {
          closeColleagueChat();
          resetChatMessages();
        }
      }
      highlightRail();
      ensureListPanel();
      ensureChatPanel();
      syncChatMessages();
      syncTitle();
    }
    onColorThemeChange(() => {
      if (getViewMode() !== "im") return;
      ensureTitlebar();
      ensureRail();
      bindSkinButtons();
    });
    function bootstrap() {
      applyTheme();
      patchHistory(scheduleApply);
      if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => {
          if (!document.documentElement.classList.contains(ROOT_CLASS)) return;
          syncChatMessages();
          syncTitle();
        }, { once: true });
      }
      window.addEventListener("pageshow", (event) => {
        if (event.persisted) applyTheme();
      });
      let moTimer = 0;
      const mo = new MutationObserver((records2) => {
        if (!records2.some((r) => {
          var _a;
          return !((_a = r.target.nodeType === 1 ? r.target : r.target.parentElement) == null ? void 0 : _a.closest(".im-chat-panel,.im-list-panel,.im-rail,.im-strip,.im-titlebar,.xim-skin-menu,.im-search-view,.im-create-menu"));
        })) return;
        if (getViewMode() !== "im") return;
        if (moTimer) return;
        moTimer = window.setTimeout(() => {
          moTimer = 0;
          syncChatMessages();
          syncListFromFeed();
          refreshMe();
        }, 200);
      });
      mo.observe(document.body, { childList: true, subtree: true });
    }
    bootstrap();
  }
  run();
