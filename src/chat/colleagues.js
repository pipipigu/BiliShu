  let active$1 = null;
  const messages = /* @__PURE__ */ new Map();
  function changed() {
    document.dispatchEvent(new Event("bilishu-colleague-change"));
  }
  function activeColleagueId() {
    return (active$1 == null ? void 0 : active$1.pane.isConnected) ? active$1.id : "";
  }
  function syncColleagueIsolation() {
    if (!(active$1 == null ? void 0 : active$1.pane.isConnected)) return;
    for (const el of active$1.pane.parentElement.children) {
      if (el === active$1.pane) continue;
      if (!active$1.inert.some(([old]) => old === el)) active$1.inert.push([el, el.inert]);
      el.inert = true;
    }
  }
  function closeColleagueChat() {
    if (!active$1) return;
    const old = active$1;
    active$1 = null;
    old.pane.remove();
    for (const [el, inert] of old.inert) if (el.isConnected) el.inert = inert;
    changed();
  }
  function row(name, text2, time, self = false) {
    return `<div class="im-colleague-message${self ? " me" : ""}">${personAvatarHtml("im-msg-avatar", name, "", name, true)}<div><div class="im-colleague-author">${escapeHtml(name)} <time>${escapeHtml(time)}</time></div><div class="im-colleague-bubble">${escapeHtml(text2).replace(/\n/g, "<br>")}</div></div></div>`;
  }
  function openColleagueChat(id) {
    const data = COLLEAGUES.find((c) => c.id === id), panel = document.querySelector(".im-chat-panel");
    if (!data || !panel) return;
    if ((active$1 == null ? void 0 : active$1.id) === id) return;
    closeColleagueChat();
    closeImVideoModal();
    const pane = document.createElement("section");
    pane.className = "im-colleague-view";
    pane.dataset.id = id;
    pane.setAttribute("aria-label", data.name);
    pane.innerHTML = `<header><div>${personAvatarHtml("im-msg-avatar", data.author, "", id, true)}<strong>${escapeHtml(displayTitle(id, data.name))}</strong></div><button class="im-colleague-close" aria-label="返回视频会话">×</button></header><div class="im-colleague-history"></div><form class="im-colleague-compose"><textarea aria-label="本地会话输入" placeholder="发送给 ${escapeHtml(data.name)}"></textarea><div><small>仅本地模拟会话</small><button type="submit">发送</button></div></form>`;
    const inert = [...panel.children].map((el) => [el, el.inert]);
    inert.forEach(([el]) => {
      el.inert = true;
    });
    panel.append(pane);
    active$1 = { id, pane, inert };
    function render() {
      const body = pane.querySelector(".im-colleague-history");
      body.innerHTML = row(data.author, data.text, data.time) + (messages.get(id) || []).map((m) => row("我", m.text, m.time, true)).join("");
      body.scrollTop = body.scrollHeight;
    }
    pane.querySelector(".im-colleague-close").onclick = closeColleagueChat;
    pane.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        closeColleagueChat();
      }
    });
    pane.querySelector("form").onsubmit = (e) => {
      e.preventDefault();
      const box = pane.querySelector("textarea"), text2 = box.value.trim();
      if (!text2) return;
      const list = messages.get(id) || [];
      list.push({ text: text2.slice(0, 5e3), time: (/* @__PURE__ */ new Date()).toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" }) });
      messages.set(id, list.slice(-100));
      box.value = "";
      render();
    };
    pane.querySelector("textarea").addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
        e.preventDefault();
        pane.querySelector("form").requestSubmit();
      }
    });
    render();
    changed();
    pane.querySelector("textarea").focus();
  }
