  function ensureStrip() {
    var _a;
    const skin = SKINS[currentSkinId()];
    const items = skin.strip || [];
    if (!skin.stripWidth) {
      (_a = document.querySelector(".im-strip")) == null ? void 0 : _a.remove();
      return null;
    }
    let strip = document.querySelector(".im-strip");
    if (!strip) {
      strip = document.createElement("nav");
      strip.className = "im-strip";
      strip.setAttribute("aria-label", "快捷");
      (document.body || document.documentElement).appendChild(strip);
      strip.addEventListener("click", (e) => {
        const btn = e.target.closest(".im-strip-item");
        if (!(btn == null ? void 0 : btn.dataset.path)) return;
        navigateX(btn.dataset.path);
      });
    }
    const kind = routeKind();
    const on = kind === "notify" ? "notify" : kind === "msg" ? "msg" : kind === "bookmark" ? "bookmark" : kind === "explore" ? "explore" : "";
    strip.innerHTML = items.map((it) => {
      it.path ? badgeCount(it.path) : 0;
      return `<button type="button" class="im-strip-item${it.key === on ? " active" : ""}" data-key="${it.key}" data-path="${it.path || ""}" title="${it.label}">
      ${getSkinIcon(it.icon)}
      ${""}
    </button>`;
    }).join("");
    return strip;
  }
  let menu = null;
  let bound = false;
  function close() {
    menu == null ? void 0 : menu.remove();
    menu = null;
  }
  function toggleSkinMenu(anchor) {
    if (menu) {
      close();
      return;
    }
    const el = document.createElement("div");
    el.className = "xim-skin-menu";
    const auto = getColorTheme() === "auto";
    el.innerHTML = `<button type="button" class="xim-skin-item${currentSkinId() === DEFAULT_SKIN_ID ? " active" : ""}" data-mode="default">
      <span>切回默认 · ${SKINS[DEFAULT_SKIN_ID].label}</span>${currentSkinId() === DEFAULT_SKIN_ID ? `<span class="ok">${ICONS.check}</span>` : ""}
    </button>
    <div class="xim-skin-sep"></div>` + SKIN_ORDER.map(
      (id) => `<button type="button" class="xim-skin-item${id === currentSkinId() ? " active" : ""}" data-skin="${id}">
        <span>${SKINS[id].label}</span>${id === currentSkinId() ? `<span class="ok">${ICONS.check}</span>` : ""}
      </button>`
    ).join("") + `<div class="xim-skin-sep"></div>
      <button type="button" class="xim-skin-item" data-mode="auto" aria-pressed="${auto}">
        <span>跟随系统明暗</span>${auto ? `<span class="ok">${ICONS.check}</span>` : ""}
      </button>
      <button type="button" class="xim-skin-item" data-mode="native"><span>原版 ${reader ? reader.name : "B 站"}</span></button>`;
    el.addEventListener("click", (e) => {
      if (e.target.closest("[data-mode='auto']")) {
        close();
        setColorTheme(auto ? (isDarkEffective() ? "dark" : "light") : "auto");
        return;
      }
      const def = e.target.closest("[data-mode='default']");
      if (def) {
        setSkinId(DEFAULT_SKIN_ID);
        close();
        location.reload();
        return;
      }
      const nat = e.target.closest("[data-mode='native']");
      if (nat) {
        setViewMode("native");
        close();
        location.reload();
        return;
      }
      const item = e.target.closest("[data-skin]");
      if (!item) return;
      setSkinId(item.dataset.skin);
      close();
      location.reload();
    });
    document.body.appendChild(el);
    const r = anchor.getBoundingClientRect();
    const w = el.offsetWidth || 160;
    const h = el.offsetHeight || 180;
    let left = Math.max(8, Math.min(r.right - w, innerWidth - w - 8));
    let top = r.bottom + 6;
    if (top + h > innerHeight - 8) top = Math.max(8, r.top - h - 6);
    el.style.left = `${left}px`;
    el.style.top = `${top}px`;
    menu = el;
  }
  function onDocClick(e) {
    const btn = e.target.closest(".xim-skin-btn");
    if (btn) {
      e.preventDefault();
      e.stopPropagation();
      toggleSkinMenu(btn);
      return;
    }
    if (menu && !menu.contains(e.target)) close();
  }
  function bindSkinButtons() {
    if (bound) return;
    bound = true;
    document.addEventListener("click", onDocClick, true);
  }
  function ensureNativeFab() {
    var _a;
    if (getViewMode() !== "native") {
      (_a = document.querySelector(".xim-fab")) == null ? void 0 : _a.remove();
      return;
    }
    if (document.querySelector(".xim-fab")) return;
    const fab = document.createElement("button");
    fab.type = "button";
    fab.className = "xim-fab";
    fab.style.cssText = "position:fixed;right:16px;bottom:16px;z-index:10001;height:38px;padding:0 16px;border-radius:19px;border:none;background:#1A87FF;color:#fff;font:700 14px/1 system-ui,sans-serif;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.22);display:flex;align-items:center;gap:6px;";
    fab.textContent = "⇄ 切回 IM";
    fab.title = "切回 IM 三合一界面";
    fab.addEventListener("click", () => {
      setViewMode("im");
      location.reload();
    });
    document.body.appendChild(fab);
  }
