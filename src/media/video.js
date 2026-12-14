  let activeVideoModal = null;
  let parkedVideo = null;
  function restoreParkedVideo() {
    var _a;
    if (!parkedVideo) return;
    const { host, parent, next, style } = parkedVideo;
    parkedVideo = null;
    try {
      (_a = host.querySelector("video")) == null ? void 0 : _a.pause();
      host.classList.remove("xim-video-lifted", "xim-video-inline");
      if (style == null) host.removeAttribute("style");
      else host.setAttribute("style", style);
      if (parent == null ? void 0 : parent.isConnected) parent.insertBefore(host, (next == null ? void 0 : next.parentNode) === parent ? next : null);
    } catch {
    }
  }
  function closeImVideoModal() {
    restoreParkedVideo();
    if (activeVideoModal) {
      activeVideoModal.remove();
      activeVideoModal = null;
    }
  }
  function bindHoverControls(host, vid) {
    if (vid.__ximHover) return;
    vid.__ximHover = true;
    vid.controls = false;
    let timer2 = 0;
    host.addEventListener("mouseenter", () => {
      window.clearTimeout(timer2);
      vid.controls = true;
    });
    host.addEventListener("mouseleave", () => {
      window.clearTimeout(timer2);
      timer2 = window.setTimeout(() => {
        vid.controls = false;
      }, 500);
    });
  }
  function playNativeHost(host, hoverControls = false) {
    var _a, _b;
    if (host.id === "bilibili-player") {
      (_b = (_a = host.querySelector("video")) == null ? void 0 : _a.play()) == null ? void 0 : _b.catch(() => {
      });
      return;
    }
    const vid = host.querySelector("video");
    if (vid) {
      vid.playsInline = true;
      vid.setAttribute("playsinline", "");
      if (hoverControls) bindHoverControls(host, vid);
      else vid.controls = true;
    }
    const tryPlay = () => {
      var _a2;
      return (_a2 = vid == null ? void 0 : vid.play) == null ? void 0 : _a2.call(vid).catch(() => {
      });
    };
    tryPlay();
    const btn = host.querySelector(
      '[aria-label="Play"], [aria-label="Play video"], [aria-label="Play Gif"], [aria-label="播放"], [aria-label="播放视频"], [aria-label="播放 Gif"], [data-testid="play"]'
    );
    if (btn) btn.click();
    else if (vid && vid.paused) host.click();
    setTimeout(tryPlay, 80);
  }
  function waitForNativeVideo(root, ms = 2500) {
    return new Promise((resolve) => {
      const t0 = Date.now();
      const tick = () => {
        const vid = root == null ? void 0 : root.querySelector("video");
        if (vid && (vid.currentSrc || vid.src || vid.readyState >= 1)) {
          resolve(vid);
          return;
        }
        if (Date.now() - t0 > ms) {
          resolve(vid || null);
          return;
        }
        requestAnimationFrame(tick);
      };
      tick();
    });
  }
  function liftHostInto(stage, host, inline, hoverControls = false) {
    if (!host) return false;
    if (host === stage || stage.contains(host) || host.contains(stage)) {
      stage.classList.add("is-playing");
      const v = stage.querySelector("video");
      if (v) {
        bindHoverControls(stage, v);
        v.play().catch(() => {
        });
      }
      return true;
    }
    if (!host.isConnected) return false;
    restoreParkedVideo();
    parkedVideo = {
      host,
      parent: host.parentNode,
      next: host.nextSibling,
      style: host.getAttribute("style")
    };
    host.classList.add("xim-video-lifted");
    if (inline) host.classList.add("xim-video-inline");
    host.style.cssText = inline ? "position:absolute;inset:0;width:100%;height:100%;opacity:1;pointer-events:auto;background:#000;" : "position:relative;width:min(960px,92vw);max-height:80vh;opacity:1;pointer-events:auto;background:#000;";
    stage.classList.add("is-playing");
    stage.innerHTML = "";
    stage.appendChild(host);
    playNativeHost(host, hoverControls);
    return true;
  }
  const cleanVideoUrl = (u) => u && typeof u === "string" && !u.startsWith("blob:") ? u : "";
  async function playInlineVideo(container, { src = "", poster = "", tweetId = "" } = {}) {
    if (!container) return;
    if (container.__ximBusy) return;
    container.__ximBusy = true;
    try {
      await doPlayInlineVideo(container, { src, poster, tweetId });
    } finally {
      container.__ximBusy = false;
    }
  }
  async function doPlayInlineVideo(container, { src = "", poster = "", tweetId = "" }) {
    var _a, _b;
    if (tweetId && ((_a = currentVideo()) == null ? void 0 : _a.id) !== tweetId) {
      navigateX(`https://www.bilibili.com/video/${tweetId}/`);
      return;
    }
    const bili = document.getElementById("bilibili-player");
    if (bili && tweetId === ((_b = currentVideo()) == null ? void 0 : _b.id)) {
      if (container.contains(bili)) return;
      closeImVideoModal();
      liftHostInto(container, bili, true, false);
      return;
    }
    if (container.classList.contains("is-playing")) {
      const v = container.querySelector("video");
      if (v) {
        if (v.paused) v.play().catch(() => {
        });
        else v.pause();
        return;
      }
      container.classList.remove("is-playing");
    }
    closeImVideoModal();
    const article = findTweetArticle(tweetId);
    let vid = null;
    if (article) {
      vid = await waitForNativeVideo(article, 2800);
    }
    const playable = cleanVideoUrl(src) || cleanVideoUrl(vid == null ? void 0 : vid.currentSrc) || cleanVideoUrl(vid == null ? void 0 : vid.src) || "";
    const playBtn = container.querySelector(".im-video-play");
    playBtn == null ? void 0 : playBtn.setAttribute("hidden", "");
    if (vid) {
      const host = vid.closest('[data-testid="videoPlayer"], [data-testid="videoComponent"]') || vid.parentElement || vid;
      if (liftHostInto(container, host, true, true)) return;
      container.classList.remove("is-playing");
    }
    if (playable) {
      restoreParkedVideo();
      const v = document.createElement("video");
      v.autoplay = true;
      v.playsInline = true;
      v.setAttribute("playsinline", "");
      if (poster) v.poster = poster;
      v.src = playable;
      container.innerHTML = "";
      container.appendChild(v);
      container.classList.add("is-playing");
      bindHoverControls(container, v);
      return;
    }
    playBtn == null ? void 0 : playBtn.removeAttribute("hidden");
  }
  async function openImVideoModal({ src = "", poster = "", tweetId = "" } = {}) {
    closeImImageModal();
    closeImVideoModal();
    const article = findTweetArticle(tweetId);
    const marked = tweetId ? document.querySelector(`[data-xim-video="${tweetId}"]`) : null;
    let host = marked || (article == null ? void 0 : article.querySelector('[data-testid="videoPlayer"], [data-testid="videoComponent"]')) || null;
    const nativeVid = (host == null ? void 0 : host.querySelector("video")) || (article == null ? void 0 : article.querySelector("video"));
    const playable = cleanVideoUrl(src) || cleanVideoUrl(nativeVid == null ? void 0 : nativeVid.currentSrc) || cleanVideoUrl(nativeVid == null ? void 0 : nativeVid.src) || "";
    const modal = document.createElement("div");
    modal.className = "im-img-modal im-video-modal";
    modal.tabIndex = -1;
    modal.innerHTML = `
    <div class="im-img-modal-backdrop"></div>
    <div class="im-img-modal-toolbar">
      <button type="button" class="im-img-btn im-img-close" data-action="close" title="关闭 (Esc)">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>
    <div class="im-img-modal-stage"></div>`;
    const stage = modal.querySelector(".im-img-modal-stage");
    if (poster && !playable) {
      const img = document.createElement("img");
      img.className = "im-video-modal-el";
      img.src = poster;
      img.alt = "视频加载中";
      stage.appendChild(img);
    }
    document.body.appendChild(modal);
    activeVideoModal = modal;
    requestAnimationFrame(() => modal.classList.add("is-active"));
    function close2() {
      if (!modal.isConnected) return;
      restoreParkedVideo();
      modal.classList.remove("is-active");
      modal.classList.add("is-closing");
      setTimeout(() => {
        modal.remove();
        if (activeVideoModal === modal) activeVideoModal = null;
      }, 200);
      document.removeEventListener("keydown", onKeyDown);
    }
    function onKeyDown(e) {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        close2();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    modal.addEventListener("click", (e) => {
      if (e.target.closest("[data-action='close']") || e.target === modal.querySelector(".im-img-modal-backdrop")) close2();
    });
    const vid = await waitForNativeVideo(article || host, 2800);
    if (activeVideoModal !== modal) return;
    if (vid) {
      host = vid.closest('[data-testid="videoPlayer"], [data-testid="videoComponent"]') || vid.parentElement || host;
      if (host && liftHostInto(stage, host)) return;
      vid.controls = true;
      vid.autoplay = true;
      vid.muted = false;
      vid.classList.add("im-video-modal-el");
      stage.innerHTML = "";
      stage.appendChild(vid);
      vid.play().catch(() => {
      });
      return;
    }
    if (playable) {
      const v = document.createElement("video");
      v.className = "im-video-modal-el";
      v.controls = true;
      v.autoplay = true;
      v.playsInline = true;
      v.setAttribute("playsinline", "");
      if (poster) v.poster = poster;
      v.src = playable;
      stage.innerHTML = "";
      stage.appendChild(v);
      return;
    }
    if (!stage.childElementCount) {
      stage.innerHTML = `<div class="im-video-miss">视频未就绪，请再点一次</div>`;
    }
  }
