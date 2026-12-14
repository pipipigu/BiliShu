  function onMsgClick(e) {
    var _a;
    const nativeReply = e.target.closest('[data-action="native-reply"]');
    if (nativeReply) {
      e.preventDefault();
      e.stopPropagation();
      replyInSkin(nativeReply.closest(".im-msg").dataset.id);
      return;
    }
    const nativeContent = e.target.closest('.im-msg[data-native-content="true"]');
    if (nativeContent && e.target.closest(".im-msg-bubble,.im-msg-tool")) {
      e.preventDefault();
      e.stopPropagation();
      navigateX(nativeContent.dataset.href);
      return;
    }
    const repliesLink = e.target.closest(".im-comment-replies-link");
    const commentTool = e.target.closest('.im-msg[data-comment="true"] .im-msg-tool[data-action="thread"]');
    if (repliesLink || commentTool) {
      e.preventDefault();
      e.stopPropagation();
      const id = (repliesLink == null ? void 0 : repliesLink.dataset.commentId) || commentTool.closest(".im-msg").dataset.id;
      openCommentThread(detailView, id, msgHtml, onMsgClick);
      return;
    }
    const profTab = e.target.closest(".im-profile-tab-btn");
    if (profTab) {
      e.preventDefault();
      e.stopPropagation();
      const idx = parseInt(profTab.dataset.tabIdx, 10);
      const nativeTabs = document.querySelectorAll(".xhs-user-page-primary-tabs .reds-tab-item, .user-page-sticky .reds-tab-item");
      if (nativeTabs[idx]) {
        nativeTabs[idx].click();
        const body = document.querySelector(".im-chat-body");
        if (body) {
          body.querySelectorAll(".im-msg, .im-chat-empty").forEach((el) => el.remove());
        }
      }
      return;
    }
    const nativeLink = e.target.closest(".im-tw-body a");
    if (nativeLink) return;
    const extLink = e.target.closest(".im-thread-pin-body a, .im-quote-body a, .im-quote-pop-body a");
    if (extLink) return;
    const guideAct = e.target.closest("[data-guide]");
    if (guideAct) {
      navigateX(guideAct.dataset.guide);
      return;
    }
    const media = e.target.closest(".im-msg-photos img, .im-msg-bubble > img, .im-thread-pin-photos img");
    if (media) {
      const group = media.closest(".im-msg-photos, .im-thread-pin-photos");
      const photos = group ? [...group.querySelectorAll("img")].map((i) => i.src || "").filter(Boolean) : [];
      openImImageModal(media.src, photos);
      return;
    }
    if (reader) return;
    const longtext = e.target.closest(".im-longtext");
    if (longtext) {
      longtext.classList.toggle("is-open");
      return;
    }
    const video = e.target.closest(".im-video");
    if (video) {
      e.stopPropagation();
      if (video.classList.contains("is-playing") && e.target.closest("button, [role='button'], [role='slider'], input")) return;
      playInlineVideo(video, {
        src: video.dataset.src || "",
        poster: ((_a = video.querySelector("img")) == null ? void 0 : _a.src) || "",
        tweetId: video.dataset.tweet || ""
      });
      return;
    }
    const linkCard = e.target.closest(".im-link-card");
    if (linkCard) {
      const href = linkCard.dataset.href;
      if (href) {
        window.open(href, "_blank", "noopener");
        return;
      }
      e.stopPropagation();
      return;
    }
    const replyQuote = e.target.closest(".im-reply-quote");
    if (replyQuote) {
      e.preventDefault();
      e.stopPropagation();
      const href = replyQuote.dataset.href || "";
      openTweetDetail(href, replyQuote);
      return;
    }
    const qVideo = e.target.closest(".im-quote-video");
    if (qVideo) {
      e.preventDefault();
      e.stopPropagation();
      hideQuoteFloat();
      playQuoteVideo(qVideo);
      return;
    }
    const quote = e.target.closest(".im-quote");
    if (quote) {
      e.preventDefault();
      e.stopPropagation();
      hideQuoteFloat();
      openQuotedTweet(quote);
      return;
    }
    const pinFollow = e.target.closest(".im-pin-follow-btn");
    if (pinFollow) {
      const handle = pinFollow.dataset.handle;
      pinFollow.disabled = true;
      toggleFollowOnProfile().then((res) => {
        pinFollow.disabled = false;
        if (res.ok) {
          pinFollow.classList.toggle("on", res.following);
          pinFollow.textContent = res.following ? "已关注" : "+ 关注";
          toast(res.following ? `已关注 @${handle}` : `已取消关注 @${handle}`);
        } else {
          toast(res.msg || "操作失败，请重试");
        }
      });
      return;
    }
    const pinAct = e.target.closest(".im-thread-pin-act");
    if (pinAct) {
      const pinEl = pinAct.closest(".im-thread-pin");
      const pinId = (pinEl == null ? void 0 : pinEl.dataset.pinId) || "";
      const art = findTweetArticle(pinId) || pinId && allTweetArticles().find((n) => (n.innerHTML || "").includes(pinId));
      if (pinAct.dataset.act === "open") {
        art == null ? void 0 : art.querySelector('a[href*="/explore/"], a[href*="/discovery/item/"]');
        nativeMode();
      } else if (pinAct.dataset.act === "trans") {
        toggleTranslation(pinAct.closest(".im-thread-pin") || pinEl, pinId);
      } else if (pinAct.dataset.act === "like") {
        handlePinLike(pinAct, pinId);
      } else if (pinAct.dataset.act === "repost") {
        handlePinRetweet(pinAct, pinId);
      } else if (pinAct.dataset.act === "bookmark") {
        handlePinBookmark(pinAct, pinId);
      }
      return;
    }
    const msgFollow = e.target.closest(".im-msg-follow");
    if (msgFollow) {
      e.preventDefault();
      e.stopPropagation();
      const handle = msgFollow.dataset.handle;
      msgFollow.disabled = true;
      toggleFollowOnProfile().then((res) => {
        msgFollow.disabled = false;
        if (res.ok) {
          msgFollow.classList.toggle("on", res.following);
          msgFollow.textContent = res.following ? "已关注" : "+ 关注";
          if (res.already) {
            toast(`已在关注列表中 (@${handle})`);
          } else {
            toast(res.following ? `已关注 @${handle}` : `已取消关注 @${handle}`);
          }
        } else {
          toast(res.msg || "关注失败，请重试");
        }
      });
      return;
    }
    const person = e.target.closest(".im-msg-avatar, .im-msg-name, .im-thread-pin-avatar, .im-thread-pin-name");
    if (person) {
      const host = person.closest(".im-msg, .im-thread-pin");
      const ok = openUserProfile(host == null ? void 0 : host.dataset.profile, host == null ? void 0 : host.dataset.handle);
      if (!ok) toast("未找到用户主页链接");
      return;
    }
    const tool = e.target.closest(".im-msg-tool");
    if (tool) {
      const msg = tool.closest(".im-msg");
      const id = msg == null ? void 0 : msg.dataset.id;
      findTweetArticle(id) || allTweetArticles().find((n) => (n.innerHTML || "").includes(id || ""));
      if (tool.dataset.action === "thread") {
        const href = (msg == null ? void 0 : msg.dataset.href) || (id ? `/video/${id}/` : "");
        openTweetDetail(href, msg);
      } else if (tool.dataset.action === "repost") {
        handleToolRetweet(tool, id);
      } else if (tool.dataset.action === "like") {
        handleToolLike(tool, id);
      } else if (tool.dataset.action === "bookmark") {
        handleToolBookmark(tool, id);
      } else if (tool.dataset.action === "trans") {
        toggleTranslation(tool.closest(".im-msg") || msg, id);
      } else if (tool.dataset.action === "analytics") {
        const href = msg == null ? void 0 : msg.dataset.href;
        if (href) navigateX(href);
      }
      return;
    }
    const notifSnippet = e.target.closest(".im-notify-snippet");
    if (notifSnippet && notifSnippet.dataset.href) {
      openTweetDetail(notifSnippet.dataset.href);
      return;
    }
    const userCell = e.target.closest(".im-user-cell");
    if (userCell && userCell.dataset.handle) {
      navigateX("/" + userCell.dataset.handle);
      return;
    }
    const bubbleHit = e.target.closest(".im-msg");
    if (bubbleHit && !e.target.closest("button, a, .im-msg-tools, .im-msg-name, .im-msg-avatar, .im-msg-meta")) {
      openTweetDetail(bubbleHit.dataset.href, bubbleHit);
    }
  }
