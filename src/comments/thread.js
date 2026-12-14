  let active = null, generation = 0;
  function updateExpanded(id) {
    document.querySelectorAll(".im-comment-replies-link").forEach((el) => el.setAttribute("aria-expanded", String(el.dataset.commentId === id)));
  }
  function closeCommentThread() {
    var _a;
    generation++;
    if (!active) return;
    const id = active.id, parent = active.parent;
    active.pane.remove();
    parent.classList.remove("has-comment-thread");
    active = null;
    updateExpanded("");
    (_a = [...parent.querySelectorAll(".im-comment-replies-link")].find((el) => el.dataset.commentId === id)) == null ? void 0 : _a.focus({ preventScroll: true });
  }
  function syncCommentThread() {
    if (!active) return;
    if (!active.pane.isConnected) {
      closeCommentThread();
      return;
    }
    const data = getCommentThread(active.id);
    if (!data) {
      closeCommentThread();
      return;
    }
    updateExpanded(active.id);
    const sig = JSON.stringify([data, active.loading, active.error]);
    if (sig === active.signature) return;
    active.signature = sig;
    const { pane, render } = active, body = pane.querySelector(".im-comment-thread-scroll"), top = body.scrollTop;
    const root = { ...data, replies: [], replyCount: "", replyRef: null };
    body.innerHTML = `<div class="im-comment-thread-root">${render(root, true)}<div class="im-comment-thread-count">${ICONS.msg} ${escapeHtml(data.replyCount)}${data.replyCountKnown === false ? "+" : ""} 条回复</div></div>
    <div class="im-comment-thread-replies">${data.replies.map((reply) => render(reply, true)).join("")}</div>
    <div class="im-comment-thread-status" role="status">${active.loading ? "正在加载这一楼的回复…" : escapeHtml(active.error || (!data.replies.length ? "这一楼暂无已加载的回复" : ""))}</div>
    ${data.hasMore || active.error ? `<button class="im-comment-thread-more" type="button" ${active.loading ? "disabled" : ""}>${active.loading ? "加载中…" : active.error ? "重试" : "加载更多回复"}</button>` : ""}`;
    body.scrollTop = top;
  }
  async function load() {
    if (!active || active.loading) return;
    const selected = active, token = generation;
    selected.loading = true;
    selected.error = "";
    syncCommentThread();
    try {
      await loadCommentReplies(selected.id);
    } catch (error) {
      if (active === selected && generation === token) selected.error = error.message;
    } finally {
      if (active === selected && generation === token) {
        selected.loading = false;
        syncCommentThread();
      }
    }
  }
  function openCommentThread(parent, id, render, onMessageClick) {
    var _a;
    if (!parent || !getCommentThread(id)) return;
    if ((active == null ? void 0 : active.id) === id) {
      active.pane.querySelector(".im-comment-thread-close").focus();
      return;
    }
    closeCommentThread();
    const pane = document.createElement("aside");
    pane.className = "im-comment-thread";
    pane.setAttribute("aria-label", "评论详情页");
    pane.innerHTML = '<header><span>详情页</span><button type="button" class="im-comment-thread-close" aria-label="关闭回复详情">×</button></header><div class="im-comment-thread-scroll"></div>';
    parent.classList.add("has-comment-thread");
    parent.append(pane);
    active = { id, pane, parent, render, loading: false, error: "", signature: "" };
    pane.querySelector(".im-comment-thread-close").onclick = closeCommentThread;
    pane.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        closeCommentThread();
      }
    });
    pane.addEventListener("click", (e) => {
      if (e.target.closest(".im-comment-thread-more")) {
        load();
        return;
      }
      if (!e.target.closest(".im-comment-thread-close")) onMessageClick(e);
    });
    syncCommentThread();
    pane.querySelector(".im-comment-thread-close").focus({ preventScroll: true });
    if ((_a = getCommentThread(id)) == null ? void 0 : _a.hasMore) load();
  }
