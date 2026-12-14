  function escapeHtml(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  }
  function stripText(s) {
    return String(s == null ? "" : s).replace(/\s+/g, " ").trim();
  }
  function hashStr(s) {
    let h = 0;
    const str = String(s || "");
    for (let i = 0; i < str.length; i++) h = h * 31 + str.charCodeAt(i) | 0;
    return Math.abs(h);
  }
  function parseCountValue(str) {
    if (!str) return 0;
    const s = String(str).trim();
    if (!s) return 0;
    if (s.endsWith("万")) {
      const v = parseFloat(s.slice(0, -1));
      return Number.isNaN(v) ? 0 : Math.round(v * 1e4);
    }
    if (/k$/i.test(s)) {
      const v = parseFloat(s.slice(0, -1));
      return Number.isNaN(v) ? 0 : Math.round(v * 1e3);
    }
    if (/m$/i.test(s)) {
      const v = parseFloat(s.slice(0, -1));
      return Number.isNaN(v) ? 0 : Math.round(v * 1e6);
    }
    const clean = s.replace(/,/g, "");
    const n = parseInt(clean, 10);
    return Number.isNaN(n) ? 0 : n;
  }
  function formatCount(num) {
    if (num === null || num === void 0 || num === "") return "";
    const n = typeof num === "number" ? num : parseInt(String(num).replace(/,/g, ""), 10);
    if (Number.isNaN(n) || n <= 0) return "";
    if (n >= 1e4) return (n / 1e4).toFixed(1).replace(/\.0$/, "") + "万";
    if (n >= 1e3) return n.toLocaleString("en-US");
    return String(n);
  }
