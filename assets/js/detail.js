/* ============================================================
   作品详情页脚本（game.html?id=<作品id>）
   内容来自 assets/js/data.js，一般不需要改这个文件
   ============================================================ */
(function () {
  "use strict";

  var P = window.PORTFOLIO || {};
  var p = P.profile || {};
  var works = P.works || [];

  function $(id) { return document.getElementById(id); }
  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  // 把 [[k, v], ...] 或 [{ k, v }, ...] 统一成二维数组
  function pairs(list) {
    return (list || []).map(function (x) {
      return Array.isArray(x) ? [x[0], x[1]] : [x.k, x.v];
    });
  }
  function shortName(w) {
    return String(w.title || "").split(/\s+\/\s+/)[0] || w.title || "";
  }

  var params = new URLSearchParams(window.location.search || "");
  var id = params.get("id") || params.get("play") || "";
  var idx = -1;
  // 不带参数直接打开 game.html 时，默认展示第一个作品
  if (!id) {
    idx = 0;
  } else {
    for (var i = 0; i < works.length; i++) {
      if (works[i].id === id) { idx = i; break; }
    }
  }
  // 未知 id 或页面结构不对：回到首页的作品区
  if (idx < 0 || idx >= works.length || !$("edFrame")) {
    window.location.replace("index.html#works");
    return;
  }

  var w = works[idx];
  var d = w.detail || {};
  var play = w.play && w.play.url ? w.play : null;
  var reduce = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  /* ---------------- 标题区 ---------------- */
  var parts = String(w.title || "").split(/\s+\/\s+/);
  var mainTitle = parts[0] || w.title || "";
  var enTitle = d.en || parts[1] || "";

  document.title = mainTitle + (enTitle ? " / " + enTitle : "") + " · " + (p.name || "作品集");

  $("edName").textContent = p.name || "";
  $("edIndex").textContent = (w.play ? "GAME" : "WORK") + " / NO. " + ("0" + (idx + 1)).slice(-2);
  $("edMeta").innerHTML =
    (w.year ? "<b>" + esc(w.year) + "</b>" : "") +
    (d.meta || [w.role, w.category]).filter(Boolean).map(esc).join("<br>");
  $("edTitle").textContent = mainTitle;
  $("edAlt").innerHTML =
    (enTitle ? "<em>" + esc(enTitle) + "</em>" : "") +
    (d.alt || w.category ? "<span>" + esc(d.alt || w.category) + "</span>" : "");
  $("edLede").textContent = d.lede || w.summary || "";
  if (!d.lede && !w.summary) $("edLede").hidden = true;

  /* ---------------- 参数表 + 按钮 ---------------- */
  var facts = pairs(d.facts);
  $("edFacts").innerHTML = facts.map(function (row) {
    return '<div class="row"><span>' + esc(row[0]) + "</span><b>" + esc(row[1]) + "</b></div>";
  }).join("");
  $("edFacts").hidden = !facts.length;

  var ctaHtml = "";
  if (play) {
    ctaHtml += '<button class="cta" type="button" id="edCtaBtn"><span>开始游玩</span><span>↗</span></button>';
  } else if (w.play) {
    ctaHtml += '<button class="cta" type="button" disabled><span>' + esc(w.play.pending || "试玩待上线") + "</span><span>—</span></button>";
  }
  if (w.play) {
    var note = [w.play.size, w.play.note].filter(Boolean).join(" · ");
    if (w.play.page && play) note += (note ? " · " : "") + "也可在新窗口打开";
    if (note) ctaHtml += '<p class="cta-note">' + esc(note) + "</p>";
  }
  if ((w.links || []).length) {
    ctaHtml += '<ul class="side-links">' + w.links.map(function (l) {
      return '<li><a href="' + esc(l.url) + '" target="_blank" rel="noopener"><span>' + esc(l.label) + '</span><span>↗</span></a></li>';
    }).join("") + "</ul>";
  }
  $("edCta").innerHTML = ctaHtml;

  /* ---------------- 关于 ---------------- */
  var about = (d.about && d.about.length ? d.about : [w.summary]).filter(Boolean);
  $("edAbout").innerHTML = about.map(function (t) { return "<p>" + esc(t) + "</p>"; }).join("");

  /* ---------------- 侧栏：操作 / 标签 ---------------- */
  var controls = pairs(d.controls);
  var rows = "";
  if (controls.length) {
    $("edSideTitle").innerHTML = "<b>操作</b> / CONTROLS";
    rows = controls.map(function (c) {
      return "<li>" + esc(c[0]) + "<span>" + esc(c[1] || "") + "</span></li>";
    }).join("");
  } else if ((w.tags || []).length) {
    $("edSideTitle").innerHTML = "<b>标签</b> / TAGS";
    rows = w.tags.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("");
  }
  $("edControls").innerHTML = rows;
  if (!rows) $("edSideTitle").parentNode.hidden = true;

  /* ---------------- 截图条 ---------------- */
  var shots = d.shots || [];
  if (shots.length) {
    $("edShots").innerHTML = shots.map(function (s, i) {
      var tone = s.tone || (i + 1);
      var img = s.img ? '<img src="' + esc(s.img) + '" alt="" loading="lazy">' : "";
      return (
        "<figure>" +
          '<div class="thumb t' + tone + (s.img ? " has-img" : "") + '">' + img + "<b>" + esc(s.label || "") + "</b></div>" +
          "<figcaption>" + esc(s.caption || "") + "</figcaption>" +
        "</figure>"
      );
    }).join("");
    $("edShots").hidden = false;
  }

  /* ---------------- 引语 ---------------- */
  if (d.quote) {
    $("edQuote").innerHTML =
      "<p>" + esc(d.quote) + "</p>" +
      (d.quoteBy ? "<span>" + esc(d.quoteBy) + "</span>" : "");
    $("edQuote").hidden = false;
  }

  /* ---------------- 上一个 / 下一个 ---------------- */
  if (works.length > 1) {
    var prev = works[(idx - 1 + works.length) % works.length];
    var next = works[(idx + 1) % works.length];
    $("edFoot").innerHTML =
      '<a href="game.html?id=' + encodeURIComponent(prev.id) + '">← 上一个 / ' + esc(shortName(prev)) + "</a>" +
      "<span>" + esc((enTitle || mainTitle).toUpperCase()) + " · " + esc(w.year || "") + "</span>" +
      '<a href="game.html?id=' + encodeURIComponent(next.id) + '">下一个 / ' + esc(shortName(next)) + " →</a>";
  } else {
    $("edFoot").hidden = true;
  }

  /* ---------------- 试玩窗 ---------------- */
  var frame = $("edFrame");
  var coverImg = d.frameImg || w.cover || "";
  var frameTag = d.frameTag || (play ? "实机画面 / IN-BROWSER" : "项目画面 / COVER");
  var frameSize = (w.play && w.play.size) || "";
  var frameLabel = d.frameLabel || "";
  var frameTone = d.frameTone || 1;
  var ARROW = '<svg viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M3.5 10.5L10.5 3.5M10.5 3.5H5M10.5 3.5V9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  frame.style.setProperty("--ratio", (w.play && w.play.ratio) || "16 / 10");

  var coverBtn = "";
  if (play) {
    coverBtn = '<button class="frame__play" type="button" data-play><span>开始游玩</span>' + ARROW + "</button>";
  } else if (w.play) {
    coverBtn = '<button class="frame__play" type="button" disabled>' + esc(w.play.pending || "试玩待上线") + "</button>";
  }

  frame.innerHTML =
    '<div class="frame__cover tone-' + frameTone + (coverImg ? " has-img" : "") + '">' +
      (coverImg ? '<img class="frame__img" src="' + esc(coverImg) + '" alt="">' : "") +
      '<span class="frame__tag">' + esc(frameTag) + "</span>" +
      (frameSize ? '<span class="frame__size">' + esc(frameSize) + "</span>" : "") +
      (frameLabel && !coverImg ? '<span class="frame__big" aria-hidden="true">' + esc(frameLabel) + "</span>" : "") +
      coverBtn +
    "</div>" +
    '<div class="frame__stage" hidden></div>' +
    '<div class="frame__tools" hidden>' +
      '<a class="fbtn" data-f="open" target="_blank" rel="noopener">新窗口</a>' +
      '<button class="fbtn" type="button" data-f="full">全屏</button>' +
      '<button class="fbtn" type="button" data-f="close">关闭试玩</button>' +
    "</div>";

  $("edFigCap").textContent = d.frameCaption || "图 01 — 项目画面";
  $("edFigNote").textContent = d.frameNote || (w.play ? [w.play.size, w.play.note].filter(Boolean).join(" · ") : "");

  function startPlay() {
    if (!play || frame.classList.contains("is-playing")) return;
    var stage = frame.querySelector(".frame__stage");
    var tools = frame.querySelector(".frame__tools");
    tools.querySelector('[data-f="open"]').href = w.play.page || w.play.url;

    stage.hidden = false;
    tools.hidden = false;
    stage.innerHTML = '<div class="frame__loading"><span class="spinner" aria-hidden="true"></span><span>正在加载 ' + esc(shortName(w)) + " …</span></div>";

    var iframe = document.createElement("iframe");
    iframe.src = play.url;
    iframe.title = shortName(w) + " 在线试玩";
    iframe.setAttribute("allow", "fullscreen; autoplay; gamepad; clipboard-write");
    iframe.setAttribute("allowfullscreen", "");
    iframe.addEventListener("load", function () {
      iframe.classList.add("is-ready");
      var ld = stage.querySelector(".frame__loading");
      if (ld) ld.remove();
    });
    stage.appendChild(iframe);
    frame.classList.add("is-playing");
  }

  function stopPlay() {
    if (!frame.classList.contains("is-playing")) return;
    var stage = frame.querySelector(".frame__stage");
    var tools = frame.querySelector(".frame__tools");
    stage.innerHTML = "";   // 移除 iframe，游戏立刻停止并释放内存
    stage.hidden = true;
    tools.hidden = true;
    frame.classList.remove("is-playing");
    if (document.fullscreenElement === frame && document.exitFullscreen) {
      try { document.exitFullscreen(); } catch (err) { /* 忽略 */ }
    }
  }

  function goFull() {
    var fn = frame.requestFullscreen || frame.webkitRequestFullscreen;
    if (!fn) return;
    try {
      var r = fn.call(frame);
      if (r && r.catch) r.catch(function () {});
    } catch (err) { /* 忽略 */ }
  }

  frame.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target.closest("[data-play],[data-f]") : null;
    if (!t) return;
    if (t.hasAttribute("data-play")) { startPlay(); return; }
    var f = t.getAttribute("data-f");
    if (f === "close") stopPlay();
    else if (f === "full") goFull();
  });

  var ctaWrap = $("edCta");
  ctaWrap.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest("#edCtaBtn") : null;
    if (!b) return;
    startPlay();
    if (frame.scrollIntoView) frame.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    try { frame.focus({ preventScroll: true }); } catch (err) { frame.focus(); }
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" || e.key === "Esc") stopPlay();
  });

  /* ---------------- 深链：game.html?id=xxx&play=1 直接开始加载 ---------------- */
  if (params.get("play") && play) {
    window.setTimeout(startPlay, 250);
  }
})();
