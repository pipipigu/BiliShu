  const entries = [
    ["专栏投稿", "https://member.bilibili.com/platform/upload/text/apply", "doc"],
    ["视频投稿", "https://member.bilibili.com/platform/upload/video/frame", "video"],
    ["投稿管理", "https://member.bilibili.com/platform/upload-manager/article", "folder"]
  ];
  let menu$1 = null, trigger = null, bound$1 = false;
  function closeCreateMenu() {
    menu$1 == null ? void 0 : menu$1.remove();
    menu$1 = null;
    trigger == null ? void 0 : trigger.setAttribute("aria-expanded", "false");
  }
  function toggleCreateMenu(button) {
    if (menu$1) {
      closeCreateMenu();
      return;
    }
    trigger = button;
    menu$1 = document.createElement("div");
    menu$1.className = "im-create-menu";
    menu$1.setAttribute("role", "menu");
    menu$1.setAttribute("aria-label", "投稿入口");
    menu$1.innerHTML = entries.map(([label, href, icon2]) => `<a role="menuitem" href="${href}" target="_blank" rel="noopener noreferrer">${ICONS[icon2] || ICONS.msg}<span>${label}</span></a>`).join("");
    document.body.append(menu$1);
    const rect = button.getBoundingClientRect();
    menu$1.style.left = Math.max(8, Math.min(window.innerWidth - 246, rect.right + 8)) + "px";
    menu$1.style.top = Math.max(8, Math.min(window.innerHeight - 180, rect.top)) + "px";
    button.setAttribute("aria-expanded", "true");
    menu$1.querySelector("a").focus();
    menu$1.addEventListener("click", () => closeCreateMenu());
    menu$1.addEventListener("keydown", (e) => {
      const links = [...menu$1.querySelectorAll("a")], i = links.indexOf(document.activeElement);
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        links[(i + (e.key === "ArrowDown" ? 1 : links.length - 1)) % links.length].focus();
      }
      if (e.key === "Tab") closeCreateMenu();
    });
    if (!bound$1) {
      bound$1 = true;
      document.addEventListener("click", (e) => {
        if (menu$1 && !menu$1.contains(e.target) && !e.target.closest(".im-create-trigger")) closeCreateMenu();
      });
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && menu$1) {
          e.preventDefault();
          closeCreateMenu();
          trigger == null ? void 0 : trigger.focus();
        }
      }, true);
      window.addEventListener("resize", closeCreateMenu);
    }
  }
  function bindTitlebarOnce(bar) {
    if (bar.dataset.bound === "1") return;
    bar.dataset.bound = "1";
    bar.addEventListener("click", (e) => {
      if (e.target.closest(".im-dark-toggle")) {
        toggleColorTheme();
        return;
      }
      const act = e.target.closest("[data-act]");
      if (!act || !bar.contains(act)) return;
      toast(act.dataset.act === "create" ? "装饰按钮 · 创建" : "装饰按钮 · 投屏");
    });
  }
  function ensureTitlebar() {
    const skin = SKINS[currentSkinId()];
    let bar = document.querySelector(".im-titlebar");
    if (skin.titlebarHeight === 0) {
      bar == null ? void 0 : bar.remove();
      return null;
    }
    if (!bar) {
      bar = document.createElement("header");
      bar.className = "im-titlebar";
      (document.body || document.documentElement).appendChild(bar);
    }
    bindTitlebarOnce(bar);
    const src = nativeAvatarSrc();
    const name = nativeDisplayName();
    const html = `
    <div class="me-chip" title="${escapeHtml(name)}">
      <div class="im-rail-avatar">${personAvatarHtml("im-rail-me-ava", name, src, "me", true)}</div>
    </div>
    <div class="title-actions">
      <button type="button" class="t-btn im-dark-toggle" title="切换到${isDarkEffective() ? "浅色" : "深色"}模式">${isDarkEffective() ? ICONS.sun : ICONS.moon}</button>
      <button type="button" class="t-btn" data-act="cast" title="投屏"><span class="dot"></span>${ICONS.monitor}</button>
      <button type="button" class="t-btn" data-act="create" title="创建">${ICONS.plus}</button>
    </div>`;
    if (bar.dataset.sig === html) return bar;
    bar.dataset.sig = html;
    bar.innerHTML = html;
    return bar;
  }
