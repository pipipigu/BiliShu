  const ROOT_CLASS = "im-theme";
  const DARK_CLASS = "im-dark";
  const LOCK_CLASS = "im-skin-lock";
  const STYLE_ID = "bilishu-im-theme";
  const FAVICON_ID = "bilishu-favicon";
  const SKIN_KEY = "bilishu-im-skin";
  const VIEW_KEY = "bilishu-im-view";
  const COLOR_THEME_KEY = "bilishu-im-color-theme";
  const MASK_AVATAR_KEY = "bilishu-im-mask-avatar";
  const MASK_TITLE_KEY = "bilishu-im-mask-title";
  const CHAT_KEY = "bilishu-im-chat";
  const ORG_NAME_KEY = "bilishu-im-org-name";
  const HIDE_MEDIA_KEY = "bilishu-im-hide-media";
  const PINNED = reader ? [
    { id: "explore", name: reader.label + "精选", handle: reader.name, path: reader.home, preview: "推荐" + reader.label, tag: "工作台" }
  ] : [
    { id: "explore", name: "推荐流", handle: "For You", path: "https://www.bilibili.com/", tab: "explore", preview: "推荐信息流同步中", tag: "工作台", bio: "B 站推荐流，按 IM 会话展示。" },
    ...CHANNELS
  ];
  function isHideMedia() {
    try {
      return localStorage.getItem(HIDE_MEDIA_KEY) === "1";
    } catch {
      return false;
    }
  }
  function setHideMedia(on) {
    try {
      localStorage.setItem(HIDE_MEDIA_KEY, on ? "1" : "0");
    } catch {
    }
  }
  function isMaskAvatar() {
    try {
      return localStorage.getItem(MASK_AVATAR_KEY) === "1";
    } catch {
      return false;
    }
  }
  function setMaskAvatar(on) {
    try {
      localStorage.setItem(MASK_AVATAR_KEY, on ? "1" : "0");
    } catch {
    }
  }
  function isMaskTitle() {
    try {
      return localStorage.getItem(MASK_TITLE_KEY) === "1";
    } catch {
      return false;
    }
  }
  function setMaskTitle(on) {
    try {
      localStorage.setItem(MASK_TITLE_KEY, on ? "1" : "0");
    } catch {
    }
  }
  function getChatId() {
    try {
      return localStorage.getItem(CHAT_KEY) || "home";
    } catch {
      return "home";
    }
  }
  function setChatId(id) {
    try {
      localStorage.setItem(CHAT_KEY, id);
    } catch {
    }
  }
