  function interpolate(css2, s) {
    return css2.replace(/__ROOT_CLASS__/g, ROOT_CLASS).replace(/__DARK_CLASS__/g, DARK_CLASS).replace(/__LOCK_CLASS__/g, LOCK_CLASS).replace(/__RAIL_WIDTH__/g, String(s.railWidth)).replace(/__NAV2_WIDTH__/g, "0").replace(/__STRIP_WIDTH__/g, String(s.stripWidth || 0)).replace(/__LIST_WIDTH__/g, String(s.listWidth)).replace(/__TITLEBAR_HEIGHT__/g, String(s.titlebarHeight));
  }
  function skinCss() {
    const id = currentSkinId();
    const s = SKINS[id];
    let css2;
    if (id === "feishu") css2 = CSS_FS + "\n" + CSS_CORE_EXTRA;
    else if (id === "wecom") css2 = CSS_WECOM + "\n" + CSS_CORE_EXTRA;
    else css2 = CSS_DD + "\n" + CSS_CORE_EXTRA;
    return interpolate(css2, s) + "\n" + CSS_XHS_HOST + "\n" + CSS_X_VIDEO + "\n" + CSS_BILI_HOST + "\n" + CSS_COMMENT_THREAD + "\n" + CSS_SEARCH + "\n" + CSS_CONVERSATION;
  }
  const listeners = [];
  function onColorThemeChange(fn) {
    listeners.push(fn);
  }
  function getColorTheme() {
    try {
      return localStorage.getItem(COLOR_THEME_KEY) || "auto";
    } catch {
      return "auto";
    }
  }
  function setColorTheme(v) {
    try {
      localStorage.setItem(COLOR_THEME_KEY, v);
    } catch {
    }
    applyColorMode();
  }
  function toggleColorTheme() {
    const cur = getColorTheme();
    setColorTheme(cur === "auto" ? "dark" : cur === "dark" ? "light" : "auto");
  }
  function systemDark() {
    var _a;
    return ((_a = window.matchMedia) == null ? void 0 : _a.call(window, "(prefers-color-scheme: dark)").matches) ?? false;
  }
  function isDarkEffective() {
    const t = getColorTheme();
    if (t === "dark") return true;
    if (t === "light") return false;
    return systemDark();
  }
  function applyColorMode() {
    const html = document.documentElement;
    if (!html) return;
    html.classList.toggle(DARK_CLASS, isDarkEffective());
    html.setAttribute("data-xim-dark", isDarkEffective() ? "1" : "0");
    html.style.colorScheme = isDarkEffective() ? "dark" : "light";
    html.classList.add(ROOT_CLASS);
    for (const fn of listeners) fn();
  }
  let observer = null;
  let applying = false;
  function svgHref(skin) {
    const s = SKINS[skin] || SKINS.dingtalk;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${s.accent}"/><text x="32" y="42" text-anchor="middle" font-size="28" fill="#fff" font-family="sans-serif">${s.letter}</text></svg>`;
    return "data:image/svg+xml," + encodeURIComponent(svg);
  }
  function makeFavicon() {
    const head = document.head;
    if (!head || applying) return;
    applying = true;
    try {
      const href = svgHref(currentSkinId());
      for (const icon2 of head.querySelectorAll("link[rel='icon'], link[rel~='icon']")) {
        if (icon2.id && icon2.id !== FAVICON_ID) icon2.removeAttribute("id");
        if (icon2.getAttribute("href") !== href) icon2.setAttribute("href", href);
      }
      let link = document.getElementById(FAVICON_ID);
      if (!link) {
        link = document.createElement("link");
        link.id = FAVICON_ID;
        link.rel = "icon";
        link.type = "image/svg+xml";
        link.setAttribute("href", href);
        head.appendChild(link);
      } else if (link.getAttribute("href") !== href) {
        link.setAttribute("href", href);
      }
      if (!observer) {
        observer = new MutationObserver(() => {
          if (applying) return;
          if (document.getElementById(STYLE_ID)) makeFavicon();
        });
        observer.observe(head, { childList: true, subtree: true, attributes: true, attributeFilter: ["href"] });
      }
    } finally {
      applying = false;
    }
  }
  function removeFavicon() {
    var _a;
    observer == null ? void 0 : observer.disconnect();
    observer = null;
    (_a = document.getElementById(FAVICON_ID)) == null ? void 0 : _a.remove();
  }
