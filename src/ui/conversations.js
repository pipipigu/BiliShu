  let filterUnread = false;
  function ensureListPanel() {
    let panel = document.querySelector(".im-list-panel");
    if (!panel) {
      panel = document.createElement("section");
      panel.className = "im-list-panel";
      (document.body || document.documentElement).appendChild(panel);
      panel.addEventListener("click", onListClick);
      panel.addEventListener("keydown", onListKeydown);
    }
    renderListHeader(panel);
    renderListBody(panel);
    return panel;
  }
  function renderListHeader(panel) {
    const skin = SKINS[currentSkinId()];
    let head = panel.querySelector(".im-list-header");
    if (!head) {
      head = document.createElement("div");
      head.className = "im-list-header";
      panel.appendChild(head);
    }
    const kw = skin.compact && routeKind() === "search" ? new URLSearchParams(location.search).get("keyword") || new URLSearchParams(location.search).get("q") || "" : "";
    const searchHtml = skin.compact ? `<div class="im-list-search">${ICONS.search}<input class="im-list-search-input" type="text" placeholder="搜索${reader ? reader.label : "视频"}" value="${escapeHtml(kw)}" /></div>` : "";
    const titleOrChips = `<div class="im-list-chips">
      <button type="button" class="im-chip${filterUnread ? "" : " active"}" data-chip="all">消息</button>
      <button type="button" class="im-chip${filterUnread ? " active" : ""}" data-chip="unread">未读</button>
    </div>`;
    const html = `
    ${searchHtml}
    ${titleOrChips}
    <div class="im-list-actions">
      <button type="button" class="im-icon-btn im-mask-anon-toggle${isMaskAvatar() && isMaskTitle() ? " is-on" : ""}" data-act="mask-anon" title="匿名模式：一键开关头像与标题伪装">${ICONS.disguise}</button>
      <button type="button" class="im-icon-btn im-mask-avatar-toggle${isMaskAvatar() ? " is-on" : ""}" data-act="mask-ava" title="伪装头像">${ICONS.eyes}</button>
      <button type="button" class="im-icon-btn im-mask-title-toggle${isMaskTitle() ? " is-on" : ""}" data-act="mask-title" title="伪装标题">${ICONS.win}</button>
      <button type="button" class="im-icon-btn im-hide-media-toggle${isHideMedia() ? " is-on" : ""}" data-act="hide-media" title="${isHideMedia() ? "显示媒体（图片/视频）" : "隐藏媒体：纯文本摸鱼模式"}">${isHideMedia() ? ICONS.imageOff : ICONS.image}</button>
      <button type="button" class="im-icon-btn xim-skin-btn" title="切换外观">${ICONS.swap}</button>
    </div>`;
    if (head.dataset.sig === html) return;
    head.dataset.sig = html;
    head.innerHTML = html;
  }
  const FAKE_TEMPLATES = [
    ["产品需求评审", "李磊：OK，我这边明天出初稿。"],
    ["前端样式对齐", "王芳：收到，已同步测试同学。"],
    ["线上问题排查", "张伟：问题已定位，等修复上线。"],
    ["早会纪要", "系统：3 条新消息已折叠"],
    ["排期表同步", "赵敏：[链接] 排期表 v2.3"],
    ["灰度发布值班", "陈静：@所有人 下午三点对齐"],
    ["回归范围确认", "刘洋：灰度比例先调到 10%"],
    ["设计走查", "孙悦：图片 2 张"],
    ["踩坑备忘录", "周杰：这个坑我踩过，别走老路"],
    ["文档更新中心", "吴迪：文档已更新"],
    ["发版窗口确认", "郑爽：明天发版窗口确认一下"],
    ["故障复盘", "冯刚：告警已恢复，复盘跟进中"],
    ["方案选型", "何娟：方案 B 整体成本更低"],
    ["测试用例补充", "罗强：测试用例已补完，可回归"],
    ["Merge 合并", "林琳：PR 已合并，主干绿了"],
    ["需求回溯", "许峰：回溯会安排在下周一"]
  ];
  const FAKE_UNREAD = [3, 0, 5, 0, 0, 2, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0];
  const FAKE_TIMES = ["09:32", "昨天", "昨天", "周一", "上周", "09:12", "08:45", "周日", "周六", "周五", "周四", "周三", "周二", "10:03", "周一", "上周五"];
  function fakeRows(active2) {
    const out = [];
    for (let i = 0; i < FAKE_TEMPLATES.length; i++) {
      const [nm, prev] = FAKE_TEMPLATES[i];
      const unread = FAKE_UNREAD[i];
      if (filterUnread && !unread) continue;
      const id = "fake:" + i;
      out.push(convRow({
        id,
        href: "#",
        name: isMaskTitle() ? disguiseTitle("fake:" + i) : nm,
        preview: prev,
        time: FAKE_TIMES[i],
        unread,
        avatar: "",
        active: id === active2
      }));
    }
    return out;
  }
  function renderListBody(panel) {
    let body = panel.querySelector(".im-list-body");
    if (!body) {
      body = document.createElement("div");
      body.className = "im-list-body";
      panel.appendChild(body);
    }
    const active2 = activeColleagueId() || chatIdFromRoute();
    const rows = [];
    {
      for (const p of filterUnread ? [] : PINNED) {
        const name = displayTitle("pin:" + p.id, p.name);
        rows.push(convRow({
          id: p.id,
          href: p.path,
          name,
          preview: p.preview,
          time: p.id === active2 ? "现在" : "",
          unread: 0,
          tag: isMaskTitle() ? "" : p.tag,
          avatar: "",
          active: p.id === active2
        }));
        if (p.id === "explore") rows.push(...fakeRows(active2));
      }
      if (filterUnread) rows.push(...fakeRows(active2));
    }
    const html = rows.join("") || `<div class="im-list-status">${filterUnread ? "暂无未读消息" : "暂无会话"}</div>`;
    if (body.dataset.sig === html) return;
    body.dataset.sig = html;
    body.innerHTML = html;
  }
  function convRow(it) {
    return `<a class="im-conv${it.active ? " active" : ""}" href="${escapeHtml(it.href || "#")}" data-id="${escapeHtml(it.id)}">
    ${convAvatarHtml(it.id, it.name, it.avatar, true)}
    <span class="im-conv-info">
      <span class="im-conv-top">
        <span class="im-conv-name">${escapeHtml(it.name)}</span>
        <span class="im-conv-time">${escapeHtml(it.time || "")}</span>
      </span>
      <span class="im-conv-bottom">
        <span class="im-conv-msg">${escapeHtml(stripText(it.preview))}</span>
        ${it.unread ? `<span class="im-conv-badge">${it.unread > 99 ? "99+" : it.unread}</span>` : ""}
      </span>
    </span>
  </a>`;
  }
  function onListKeydown(e) {
    const input = e.target.closest(".im-list-search-input");
    if (!input || e.key !== "Enter") return;
    const kw = input.value.trim();
    if (!kw) return;
    e.preventDefault();
    input.blur();
    setChatId("search");
    navigateSearch(kw);
    resetChatMessages();
  }
  function onListClick(e) {
    var _a;
    const chip = e.target.closest("[data-chip]");
    if (chip) {
      filterUnread = chip.dataset.chip === "unread";
      ensureListPanel();
      return;
    }
    const act = e.target.closest("[data-act]");
    if (act) {
      const a = act.dataset.act;
      if (a === "mask-anon") {
        const on = !(isMaskAvatar() && isMaskTitle());
        setMaskAvatar(on);
        setMaskTitle(on);
        refreshMaskedChrome();
      } else if (a === "mask-ava") {
        setMaskAvatar(!isMaskAvatar());
        refreshMaskedChrome();
      } else if (a === "mask-title") {
        setMaskTitle(!isMaskTitle());
        refreshMaskedChrome();
      } else if (a === "hide-media") {
        const on = !isHideMedia();
        setHideMedia(on);
        document.documentElement.classList.toggle("im-hide-media", on);
        ensureListPanel();
        const chatBtn = document.querySelector(".im-chat-panel .im-hide-media-toggle");
        if (chatBtn) {
          chatBtn.classList.toggle("is-on", on);
          chatBtn.innerHTML = on ? ICONS.imageOff : ICONS.image;
          chatBtn.title = on ? "显示媒体（图片/视频）" : "隐藏媒体：纯文本摸鱼模式";
        }
        toast(on ? "已开启纯文本摸鱼模式（隐藏图片与视频）" : "已恢复显示图片与视频");
      }
      return;
    }
    const conv = e.target.closest(".im-conv");
    if (!conv) return;
    e.preventDefault();
    const id = conv.dataset.id;
    if (id.startsWith("fake:")) {
      const idx = Number(id.slice(5));
      if (Number.isFinite(idx) && FAKE_UNREAD[idx] > 0) {
        FAKE_UNREAD[idx] = 0;
        ensureListPanel();
      }
      openColleagueChat(id);
      ensureListPanel();
      return;
    }
    closeColleagueChat();
    setChatId(id);
    if (id.startsWith("dm:")) {
      navigateX(conv.getAttribute("href") || `/messages/${id.slice(3)}`);
      resetChatMessages();
      return;
    }
    const pin = PINNED.find((p) => p.id === id);
    if (pin) {
      if (pin.id === "profile") {
        const p = nativeProfilePath();
        navigateX(p || pin.path);
      } else if (!reader && pin.id === chatIdFromRoute() && (routeKind() === "explore" || routeKind() === "channel")) {
        refreshHomeFeed();
      } else {
        navigateX(pin.path);
        return;
      }
      resetChatMessages();
      (_a = document.querySelector(".im-feed-col")) == null ? void 0 : _a.scrollTo(0, 0);
      setTimeout(resetChatMessages, 600);
      setTimeout(resetChatMessages, 1500);
    }
  }
  function refreshMaskedChrome() {
    ensureListPanel();
    ensureRail();
    ensureTitlebar();
    resetChatMessages();
  }
  function syncListFromFeed() {
    const panel = document.querySelector(".im-list-panel");
    if (panel) renderListBody(panel);
  }
  document.addEventListener("bilishu-colleague-change", syncListFromFeed);
