  async function toggleLike(id) {
    var _a, _b;
    const btn = document.querySelector(".video-like");
    if (((_a = currentVideo()) == null ? void 0 : _a.id) !== id || !btn) return { ok: false, msg: "请在该视频的原版页面操作" };
    const before = btn.classList.contains("on");
    btn.click();
    await new Promise((r) => setTimeout(r, 700));
    const liked = btn.classList.contains("on");
    return { ok: liked !== before, liked, count: (_b = document.querySelector(".video-like-info")) == null ? void 0 : _b.textContent.trim() };
  }
  async function toggleRetweet() {
    nativeMode();
    return { ok: false };
  }
  const toggleBookmark = toggleRetweet;
  async function toggleFollowOnProfile() {
    nativeMode();
    return { ok: false, msg: "请在原版页面操作" };
  }
