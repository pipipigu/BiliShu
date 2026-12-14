  function railIcon(key) {
    return getSkinIcon(key);
  }
  function itemHtml(it, active2) {
    const icon2 = railIcon(it.icon);
    return `<div class="im-rail-item${active2 ? " active" : ""}" data-key="${it.key}" data-path="${it.path || ""}" role="button" tabindex="0">
    ${icon2}<span>${it.label}</span>
    ${it.dot ? '<i class="im-rail-dot"></i>' : ""}
    <span class="im-rail-badge" hidden></span>
  </div>`;
  }
  function activeKey() {
    return "explore";
  }
  function ensureRail() {
    var _a, _b, _c, _d, _e, _f;
    const skin = SKINS[currentSkinId()];
    let rail = document.querySelector(".im-rail");
    if (!rail) {
      rail = document.createElement("nav");
      rail.className = "im-rail";
      rail.setAttribute("aria-label", "IM 导航");
      (document.body || document.documentElement).appendChild(rail);
    }
    rail.classList.toggle("im-rail-compact", !!skin.compact);
    const src = nativeAvatarSrc();
    const uname = nativeDisplayName();
    const org = getOrgName();
    const on = activeKey();
    const meHeadAva = personAvatarHtml("im-rail-me-ava", uname, src, "me", true);
    const head = skin.groups ? `<div class="im-rail-head">
        <span class="im-rail-me">${meHeadAva}<span class="im-rail-avatar-badge" hidden></span></span>
        <span class="im-rail-user-name">${escapeHtml(uname)}</span>
      </div>` : currentSkinId() === "feishu" ? `<div class="im-rail-head">
        <div class="im-rail-avatar-wrap">
          <div class="im-rail-avatar">${meHeadAva}</div>
          <span class="im-rail-avatar-badge" hidden></span>
        </div>
        <button class="im-create-trigger" aria-label="创建" aria-haspopup="menu" aria-expanded="false">+</button>
      </div>` : `<div class="im-rail-head">
        <div class="im-rail-org-chip" title="点击修改团队名称">
          <span class="im-rail-org-logo">${escapeHtml(skin.letter)}</span>
          <span class="im-rail-org-name">${escapeHtml(org)}</span>
        </div>
      </div>`;
    const real = skin.real.map((it) => itemHtml(it, it.key === on)).join("");
    const deco = skin.deco.map((it) => itemHtml(it, false)).join("");
    const search = skin.compact ? "" : `<button class="im-search-launcher" type="button" aria-label="搜索 (Ctrl + K)">${ICONS.search}<span>搜索</span><kbd>Ctrl K</kbd></button>`;
    const groups = skin.groups ? `<div class="im-rail-groups"><div class="im-rail-group-title"><span>分组</span></div>
        ${[["unread", "未读", "mail"], ["at", "@我", "at"], ["single", "单聊", "user"], ["group", "群聊", "msg"], ["marked", "标记", "bookmark"]].map(
      ([k, l, i]) => `<div class="im-rail-item" data-group="${k}" role="button">${ICONS[i] || ICONS.msg}<span>${l}</span></div>`
    ).join("")}
      </div>` : "";
    const bottomActions = skin.actions === "rail-bottom" ? `<div class="im-rail-item im-dark-toggle" role="button">${isDarkEffective() ? ICONS.sun : ICONS.moon}<span>${isDarkEffective() ? "浅色" : "深色"}</span></div>
       <div class="im-rail-item xim-skin-btn" role="button">${ICONS.swap}<span>切换外观</span></div>` : "";
    rail.innerHTML = `${head}${search}<div class="im-rail-items">${real}${deco}${groups}</div>
    <div class="im-rail-bottom">${bottomActions}<div class="im-rail-item" data-key="more" role="button">${ICONS.more}<span>更多</span></div></div>`;
    (_a = rail.querySelector(".im-rail-org-chip")) == null ? void 0 : _a.addEventListener("click", () => {
      const v = window.prompt("团队名称", getOrgName());
      if (v == null) return;
      setOrgName(v.trim() || skin.orgName);
      ensureRail();
    });
    (_b = rail.querySelector(".im-rail-me")) == null ? void 0 : _b.addEventListener("click", (e) => {
      e.stopPropagation();
      const p = nativeProfilePath();
      if (p) navigateX(p);
    });
    (_c = rail.querySelector(".im-rail-avatar")) == null ? void 0 : _c.addEventListener("click", () => {
      const p = nativeProfilePath();
      if (p) navigateX(p);
    });
    (_d = rail.querySelector(".im-search-launcher")) == null ? void 0 : _d.addEventListener("click", openSearchView);
    (_e = rail.querySelector(".im-create-trigger")) == null ? void 0 : _e.addEventListener("click", (e) => toggleCreateMenu(e.currentTarget));
    (_f = rail.querySelector(".im-dark-toggle")) == null ? void 0 : _f.addEventListener("click", () => toggleColorTheme());
    if (rail.dataset.bound !== "1") {
      rail.dataset.bound = "1";
      rail.addEventListener("keydown", (e) => {
        const input = e.target.closest(".im-rail-search-input");
        if (!input || e.key !== "Enter") return;
        const v = input.value.trim();
        if (!v) return;
        e.preventDefault();
        input.blur();
        setChatId("search");
        navigateSearch(v);
        resetChatMessages();
      });
      rail.addEventListener("click", (e) => {
        const btn = e.target.closest(".im-rail-item");
        if (!btn || !rail.contains(btn)) return;
        if (btn.classList.contains("im-dark-toggle") || btn.classList.contains("xim-skin-btn")) return;
        const path = btn.dataset.path;
        if (path) {
          navigateX(path);
          return;
        }
        toast("装饰按钮");
      });
    }
    refreshMe(rail);
    return rail;
  }
  function highlightRail() {
    const on = activeKey();
    document.querySelectorAll(".im-rail-item[data-key]").forEach((b) => {
      b.classList.toggle("active", b.dataset.key === on);
    });
  }
  function refreshMe(rail) {
    rail = rail || document.querySelector(".im-rail");
    if (!rail) return;
    const uname = nativeDisplayName();
    const src = nativeAvatarSrc();
    const headWrap = rail.querySelector(".im-rail-avatar, .im-rail-me");
    if (headWrap) {
      const next = personAvatarHtml("im-rail-me-ava", uname, src, "me", true);
      if (headWrap.dataset.ximMeSig !== next) {
        headWrap.dataset.ximMeSig = next;
        const old = headWrap.querySelector(".im-rail-me-ava");
        if (old) {
          const temp = document.createElement("div");
          temp.innerHTML = next;
          if (temp.firstElementChild) old.replaceWith(temp.firstElementChild);
        } else {
          headWrap.insertAdjacentHTML("afterbegin", next);
        }
      }
    }
  }
