/* ============================================================
   HCI 独立模块 —— 首页作品卡片
   只读取 window.PORTFOLIO.miniapps，与 works / docs 模块互不耦合
   卡片结构与尺寸对齐作品卡片（.work）
   ============================================================ */
(function () {
  "use strict";

  var P = window.PORTFOLIO || {};
  var items = P.miniapps || [];

  function $(s, r) { return (r || document).querySelector(s); }
  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function show(el, on) { if (el) el.hidden = !on; }

  var ICON_UP = '<svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M3.5 10.5L10.5 3.5M10.5 3.5H5M10.5 3.5V9" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var ICON_PLAY = '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M3 1.6L10 6L3 10.4V1.6Z" fill="currentColor"/></svg>';

  function cardHtml(m, i) {
    var href = "miniapp.html?id=" + encodeURIComponent(m.id || "");
    var cover = m.cover
      ? '<img src="' + esc(m.cover) + '" alt="' + esc(m.title || "") + '" loading="lazy">'
      : "";
    var tags = (m.tags || []).map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("");
    var actions = m.play
      ? '<a class="btn btn--play" href="' + esc(m.play) + '" target="_blank" rel="noopener">' + ICON_PLAY + '在线体验</a>' +
        '<a class="btn btn--ghost btn--sm" href="' + href + '">作品详情与下载' + ICON_UP + '</a>'
      : '<a class="btn btn--play" href="' + href + '">' + ICON_PLAY + '3D 预览</a>';
    var wechatBtn = m.wechat
      ? '<button type="button" class="btn btn--ghost btn--sm" data-copy="' + esc(m.wechat) + '">打开小程序' + ICON_UP + "</button>"
      : "";
    return (
      '<article class="miniapp-card" data-reveal style="--d:' + (i * 70) + 'ms">' +
        '<div class="miniapp-card__cover">' +
          cover +
          '<span class="miniapp-card__cat">' + esc(m.category || "") + "</span>" +
          (m.badge ? '<span class="miniapp-card__badge">' + esc(m.badge) + "</span>" : "") +
        "</div>" +
        '<div class="miniapp-card__body">' +
          '<div class="miniapp-card__meta"><span>' + esc(m.year || "") + "</span><span>" + esc(m.role || "") + "</span></div>" +
          '<h3 class="miniapp-card__title"><a href="' + href + '">' + esc(m.title || "") + "</a></h3>" +
          '<p class="miniapp-card__tagline">' + esc(m.summary || m.tagline || "") + "</p>" +
          (tags ? '<ul class="miniapp-card__tags">' + tags + "</ul>" : "") +
          '<div class="miniapp-card__foot">' +
            actions + wechatBtn +
          "</div>" +
        "</div>" +
      "</article>"
    );
  }

  var grid = $("#miniappsGrid");
  if (!grid || !items.length) return;

  grid.innerHTML = items.map(cardHtml).join("");
  show($("#miniapps"), true);
  show($('[data-nav="miniapps"]'), true);

  // 微信小程序口令：浏览器无法直接唤起微信，复制后到微信聊天中打开
  grid.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-copy]");
    if (!btn) return;
    var text = btn.getAttribute("data-copy");
    var done = function () {
      var old = btn.innerHTML;
      btn.textContent = "已复制 · 微信打开";
      setTimeout(function () { btn.innerHTML = old; }, 2200);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallback(text, done); });
    } else {
      fallback(text, done);
    }
  });
  function fallback(text, done) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); done(); } catch (err) {}
    document.body.removeChild(ta);
  }

  // 独立模块的入场动画（不依赖 main.js 的观察器，单独启用也能工作）
  var reveals = Array.prototype.slice.call(grid.querySelectorAll("[data-reveal]"));
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("in");
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -6% 0px" });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("in"); });
  }
})();
