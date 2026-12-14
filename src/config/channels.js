  const entries$1 = [
    ["anime", "番剧", "/anime/"],
    ["guochuang", "国创", "/guochuang/"],
    ["variety", "综艺", "/variety/"],
    ["douga", "动画", "/c/douga/"],
    ["kichiku", "鬼畜", "/c/kichiku/"],
    ["dance", "舞蹈", "/c/dance/"],
    ["ent", "娱乐", "/c/ent/"],
    ["tech", "科技数码", "/c/tech/"],
    ["food", "美食", "/c/food/"],
    ["car", "汽车", "/c/car/"],
    ["sports", "体育运动", "/c/sports/"],
    ["movie", "电影", "/movie/"],
    ["tv", "电视剧", "/tv/"],
    ["documentary", "纪录片", "/documentary/"],
    ["game", "游戏", "/c/game/"],
    ["music", "音乐", "/c/music/"],
    ["cinephile", "影视", "/c/cinephile/"],
    ["knowledge", "知识", "/c/knowledge/"],
    ["information", "资讯", "/c/information/"],
    ["shortplay", "小剧场", "/c/shortplay/"],
    ["fashion", "时尚美妆", "/c/fashion/"]
  ];
  const CHANNELS = entries$1.map(([key, label, pathname]) => ({
    id: "channel:" + key,
    label,
    pathname,
    name: label + "交流群",
    path: "https://www.bilibili.com" + pathname,
    preview: label + "专区 · 视频推送",
    handle: label + "专区",
    tag: "群聊",
    bio: "B 站" + label + "专区推荐"
  }));
  function channelFromPath(pathname = location.pathname) {
    const path = pathname.replace(/\/+$/, "");
    return CHANNELS.find((c) => c.pathname.replace(/\/+$/, "") === path) || null;
  }
