  function applyRootAttrs() {
    const html = document.documentElement;
    const skin = currentSkinId();
    html.classList.add(ROOT_CLASS, LOCK_CLASS);
    html.setAttribute("data-xim-skin", skin);
    html.setAttribute("data-xim-mask", isMaskAvatar() ? "1" : "0");
    html.classList.toggle("im-hide-media", isHideMedia());
    applyColorMode();
    const s = SKINS[skin];
    html.style.setProperty("--im-nav", s.railWidth + "px");
    html.style.setProperty("--im-list", s.listWidth + "px");
    html.style.setProperty("--im-header-h", s.titlebarHeight + "px");
    html.style.setProperty("--im-strip", (s.stripWidth || 0) + "px");
    html.style.setProperty("--im-nav2w", "0px");
  }
  function clearRootAttrs() {
    const html = document.documentElement;
    html.classList.remove(ROOT_CLASS, DARK_CLASS, LOCK_CLASS, "im-hide-media");
    html.removeAttribute("data-xim-skin");
    html.removeAttribute("data-xim-dark");
    html.removeAttribute("data-xim-mask");
  }
  function ensureShell() {
    applyRootAttrs();
    ensureTitlebar();
    ensureRail();
    ensureStrip();
    highlightRail();
    ensureListPanel();
    ensureChatPanel();
    bindSkinButtons();
    makeFavicon();
    syncTitle();
  }
  function removeShell() {
    var _a, _b, _c, _d, _e, _f;
    closeColleagueChat();
    restoreNativeCommentEditor();
    removeSearchView();
    closeCreateMenu();
    closeImVideoModal();
    if (reader) closeImImageModal();
    (_a = document.querySelector(".im-titlebar")) == null ? void 0 : _a.remove();
    (_b = document.querySelector(".im-rail")) == null ? void 0 : _b.remove();
    (_c = document.querySelector(".im-strip")) == null ? void 0 : _c.remove();
    (_d = document.querySelector(".im-list-panel")) == null ? void 0 : _d.remove();
    (_e = document.querySelector(".im-chat-panel")) == null ? void 0 : _e.remove();
    (_f = document.querySelector(".xim-skin-menu")) == null ? void 0 : _f.remove();
    clearRootAttrs();
  }
  function syncTitle() {
    if (!document.documentElement.classList.contains(ROOT_CLASS)) return;
    const skin = SKINS[currentSkinId()];
    const id = chatIdFromRoute();
    if (id === "search") {
      document.title = `搜索 - ${skin.label}`;
      return;
    }
    if (String(id).startsWith("user:")) {
      document.title = `${id.slice(5)} - ${skin.label}`;
      return;
    }
    const pin = pinnedById(id.startsWith("note:") ? "explore" : id);
    const name = displayTitle("pin:" + pin.id, pin.name);
    document.title = `${name} - ${skin.label}`;
  }
