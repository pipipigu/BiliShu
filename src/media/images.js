  let activeImgModal = null;
  function openImImageModal(src, photos = []) {
    if (!src) return;
    closeImVideoModal();
    closeImImageModal();
    const list = Array.isArray(photos) && photos.length ? [...photos].filter(Boolean) : [src];
    let idx = list.indexOf(src);
    if (idx < 0) idx = 0;
    const multi = list.length > 1;
    let scale = 1;
    let rotate = 0;
    let isDragging = false;
    let startX = 0, startY = 0;
    let translateX = 0, translateY = 0;
    const modal = document.createElement("div");
    modal.className = "im-img-modal";
    modal.tabIndex = -1;
    modal.innerHTML = `
    <div class="im-img-modal-backdrop"></div>
    <div class="im-img-modal-toolbar">
      <button type="button" class="im-img-btn" data-action="zoom-in" title="放大">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>
      </button>
      <button type="button" class="im-img-btn" data-action="zoom-out" title="缩小">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="8" y1="11" x2="14" y2="11"/></svg>
      </button>
      <button type="button" class="im-img-btn" data-action="reset" title="还原">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="12" cy="12" r="3"/></svg>
      </button>
      <button type="button" class="im-img-btn" data-action="rotate" title="旋转">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/></svg>
      </button>
      <a href="${escapeHtml(list[idx])}" target="_blank" rel="noopener noreferrer" class="im-img-btn im-img-open" title="在新标签页打开原图">${ICONS.external}</a>
      ${multi ? `<span class="im-img-count"></span>` : ""}
      <button type="button" class="im-img-btn im-img-close" data-action="close" title="关闭 (Esc)">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>
    <div class="im-img-modal-stage">
      ${multi ? `<button type="button" class="im-img-nav im-img-prev" title="上一张 (←)"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg></button>` : ""}
      <img class="im-img-modal-img" src="${escapeHtml(list[idx])}" alt="预览图片" draggable="false">
      ${multi ? `<button type="button" class="im-img-nav im-img-next" title="下一张 (→)"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg></button>` : ""}
    </div>`;
    document.body.appendChild(modal);
    activeImgModal = modal;
    const img = modal.querySelector(".im-img-modal-img");
    const backdrop = modal.querySelector(".im-img-modal-backdrop");
    const stage = modal.querySelector(".im-img-modal-stage");
    function updateTransform(smooth = false) {
      if (!img) return;
      img.style.transition = smooth ? "transform 0.2s cubic-bezier(0.2, 0, 0.2, 1)" : "none";
      img.style.transform = `translate3d(${translateX}px, ${translateY}px, 0) scale(${scale}) rotate(${rotate}deg)`;
      img.style.cursor = scale > 1.05 ? isDragging ? "grabbing" : "grab" : "zoom-in";
    }
    requestAnimationFrame(() => {
      modal.classList.add("is-active");
      updateTransform(true);
    });
    function close2() {
      if (!modal.isConnected) return;
      modal.classList.remove("is-active");
      modal.classList.add("is-closing");
      setTimeout(() => {
        modal.remove();
        if (activeImgModal === modal) activeImgModal = null;
      }, 200);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    }
    function onKeyDown(e) {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        close2();
        return;
      }
      if (multi && img) {
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          if (idx > 0) show(idx - 1);
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          if (idx < list.length - 1) show(idx + 1);
        }
      }
    }
    document.addEventListener("keydown", onKeyDown);
    modal.addEventListener("click", (e) => {
      const navBtn = e.target.closest(".im-img-nav");
      if (navBtn && multi) {
        const dir = navBtn.classList.contains("im-img-next") ? 1 : -1;
        const next = idx + dir;
        if (next >= 0 && next < list.length) show(next);
        return;
      }
      const btn = e.target.closest(".im-img-btn");
      if (btn) {
        const action = btn.dataset.action;
        if (action === "close") close2();
        else if (action === "zoom-in") {
          scale = Math.min(scale * 1.3, 5);
          updateTransform(true);
        } else if (action === "zoom-out") {
          scale = Math.max(scale / 1.3, 0.3);
          updateTransform(true);
        } else if (action === "reset") {
          scale = 1;
          translateX = 0;
          translateY = 0;
          rotate = 0;
          updateTransform(true);
        } else if (action === "rotate") {
          rotate = (rotate + 90) % 360;
          updateTransform(true);
        }
        return;
      }
      if (e.target === backdrop || e.target === stage) close2();
    });
    modal.addEventListener("wheel", (e) => {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 1.15 : 0.88;
      scale = Math.min(Math.max(scale * delta, 0.3), 6);
      updateTransform(false);
    }, { passive: false });
    img.addEventListener("mousedown", (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      isDragging = true;
      startX = e.clientX - translateX;
      startY = e.clientY - translateY;
      img.style.cursor = "grabbing";
    });
    function onMove(e) {
      if (!isDragging) return;
      translateX = e.clientX - startX;
      translateY = e.clientY - startY;
      updateTransform(false);
    }
    function onUp() {
      if (!isDragging) return;
      isDragging = false;
      updateTransform(false);
    }
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    img.addEventListener("dblclick", (e) => {
      e.preventDefault();
      if (scale > 1.2) {
        scale = 1;
        translateX = 0;
        translateY = 0;
      } else {
        scale = 2;
      }
      updateTransform(true);
    });
    function show(i, smooth = true) {
      idx = Math.max(0, Math.min(list.length - 1, i));
      if (img) img.src = list[idx];
      const open = modal.querySelector(".im-img-open");
      if (open) open.setAttribute("href", list[idx]);
      const count = modal.querySelector(".im-img-count");
      if (count) count.textContent = `${idx + 1} / ${list.length}`;
      const prev = modal.querySelector(".im-img-prev");
      const next = modal.querySelector(".im-img-next");
      if (prev) prev.disabled = idx === 0;
      if (next) next.disabled = idx === list.length - 1;
      scale = 1;
      rotate = 0;
      translateX = 0;
      translateY = 0;
      updateTransform(smooth);
    }
    if (multi) show(idx, false);
  }
  function closeImImageModal() {
    if (activeImgModal) {
      activeImgModal.remove();
      activeImgModal = null;
    }
  }
