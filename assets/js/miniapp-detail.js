/* ============================================================
   HCI 独立模块 —— 详情页脚本（miniapp.html?id=<作品id>）
   内容来自 window.PORTFOLIO.miniapps，与 game.html / detail.js 互不耦合
   ============================================================ */
(function () {
  "use strict";

  var P = window.PORTFOLIO || {};
  var p = P.profile || {};
  var items = P.miniapps || [];

  function $(id) { return document.getElementById(id); }
  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function pairs(list) {
    return (list || []).map(function (x) {
      return Array.isArray(x) ? [x[0], x[1]] : [x.k, x.v];
    });
  }

  var params = new URLSearchParams(window.location.search || "");
  var id = params.get("id") || "";
  var idx = -1;
  if (!id) {
    idx = 0;
  } else {
    for (var i = 0; i < items.length; i++) {
      if (items[i].id === id) { idx = i; break; }
    }
  }
  if (idx < 0 || idx >= items.length || !$("mpFrame")) {
    window.location.replace("index.html#miniapps");
    return;
  }

  var m = items[idx];
  var d = m.detail || {};

  /* ---------------- 标题区 ---------------- */
  document.title = m.title + (m.subtitle ? " / " + m.subtitle : "") + " · HCI · " + (p.name || "作品集");
  $("mpName").textContent = p.name || "";
  $("mpIndex").textContent = "HCI / NO. " + ("0" + (idx + 1)).slice(-2);
  $("mpMeta").innerHTML =
    (m.year ? "<b>" + esc(m.year) + "</b>" : "") +
    (d.meta || [m.role, m.category]).filter(Boolean).map(esc).join("<br>");
  $("mpTitle").textContent = m.title || "";
  $("mpAlt").innerHTML =
    (d.en || m.subtitle ? "<em>" + esc(d.en || m.subtitle) + "</em>" : "") +
    (d.alt || m.category ? "<span>" + esc(d.alt || m.category) + "</span>" : "");
  $("mpLede").textContent = d.lede || m.tagline || m.summary || "";

  /* ---------------- 参数表 ---------------- */
  var facts = pairs(d.facts);
  $("mpFacts").innerHTML = facts.map(function (row) {
    return '<div class="row"><span>' + esc(row[0]) + "</span><b>" + esc(row[1]) + "</b></div>";
  }).join("");
  $("mpFacts").hidden = !facts.length;

  /* ---------------- 封面 ---------------- */
  var coverImg = d.frameImg || m.cover || "";
  var frameTag = d.frameTag || "小程序封面 / WECHAT MINI PROGRAM";
  $("mpFrame").style.setProperty("--ratio", m.play ? "16 / 9" : "16 / 10");
  $("mpFrame").innerHTML =
    '<div class="frame__cover tone-1' + (coverImg ? " has-img" : "") + '">' +
      (coverImg ? '<img class="frame__img" src="' + esc(coverImg) + '" alt="' + esc(m.title || "") + '">' : "") +
      '<span class="frame__tag">' + esc(frameTag) + "</span>" +
    "</div>";

  /* ---------------- 体验入口 ---------------- */
  if (m.play) {
    var online = '<a class="cta" href="' + esc(m.play) + '" target="_blank" rel="noopener"><span>在线体验</span><span>↗</span></a>' +
      '<p class="cta-note">' + esc(d.playNote) + '</p>';
    if (m.offline) {
      online += '<ul class="side-links"><li><a href="' + esc(m.offline.url) + '" download="' + esc(m.offline.name) + '">' +
        '<span>下载离线完整版</span><span>' + esc(m.offline.size) + ' ↓</span></a></li></ul>' +
        '<p class="cta-note">' + esc(m.offline.note) + '</p>';
    }
    $("mpCta").innerHTML = online;
  } else {
    renderWechat();
  }

  function renderWechat() {
    var copyText = m.wechat || m.title || "";
    var copyLabel = m.wechat ? "复制小程序口令 · 打开" : "复制小程序名称 · " + (m.title || "");
    var copyTip = m.wechat
      ? "复制后发送给微信好友或文件传输助手，在微信中点击即可打开；也可微信搜一搜「" + (m.title || "") + "」"
      : "复制后到微信「搜一搜」粘贴，即可打开小程序";
    var ctaHtml =
      '<button class="cta" type="button" id="mpCopyBtn"><span>' + esc(copyLabel) + '</span><span>↗</span></button>' +
      '<p class="miniapp-copy-note" id="mpCopyNote">' + esc(copyTip) + "</p>";
    if ((m.links || []).length) {
      ctaHtml += '<ul class="side-links">' + m.links.map(function (l) {
        return '<li><a href="' + esc(l.url) + '" target="_blank" rel="noopener"><span>' + esc(l.label) + '</span><span>↗</span></a></li>';
      }).join("") + "</ul>";
    }
    $("mpCta").innerHTML = ctaHtml;

    var copyBtn = $("mpCopyBtn");
    var copyNote = $("mpCopyNote");
    copyBtn.addEventListener("click", function () {
      var text = copyText;
      function done() {
        copyNote.textContent = m.wechat
          ? "已复制小程序口令，去微信聊天里点击即可打开「" + (m.title || "") + "」"
          : "已复制「" + text + "」，去微信搜一搜即可打开";
        copyNote.classList.add("is-copied");
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, fallback);
      } else {
        fallback();
      }
      function fallback() {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); done(); }
        catch (err) { copyNote.textContent = "请手动搜索「" + text + "」"; }
        document.body.removeChild(ta);
      }
    });
  }

  /* ---------------- 关于 / 亮点 / 玩法 ---------------- */
  var about = (d.about && d.about.length ? d.about : [m.summary]).filter(Boolean);
  $("mpAbout").innerHTML = about.map(function (t) { return "<p>" + esc(t) + "</p>"; }).join("");

  var features = pairs(d.features);
  if (features.length) {
    $("mpFeatures").innerHTML = features.map(function (f) {
      return '<div class="miniapp-feature"><strong>' + esc(f[0]) + "</strong><span>" + esc(f[1] || "") + "</span></div>";
    }).join("");
    $("mpFeatures").hidden = false;
  }

  var steps = d.steps || [];
  if (steps.length) {
    $("mpSteps").innerHTML = steps.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("");
    $("mpSideTitle").innerHTML = "<b>怎么玩</b> / HOW TO PLAY";
  } else {
    $("mpSideTitle").innerHTML = "<b>标签</b> / TAGS";
    $("mpSteps").outerHTML = '<ul class="controls" id="mpSteps">' +
      (m.tags || []).map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>";
  }

  /* ---------------- 手势与操作表 ---------------- */
  var controls = pairs(d.controls);
  if (controls.length) {
    $("mpControls").innerHTML = controls.map(function (row) {
      return "<li>" + esc(row[0]) + "<span>" + esc(row[1] || "") + "</span></li>";
    }).join("");
    $("mpControlsWrap").hidden = false;
  }

  /* ---------------- 在线 3D 预览 ---------------- */
  if (m.preview) {
    $("mpPreviewFrame").src = m.preview;
    $("mpPreview").hidden = false;
  }

  /* ---------------- 参考图条 ---------------- */
  var shots = d.shots || [];
  if (shots.length) {
    $("mpShots").innerHTML = shots.map(function (s, i) {
      var tone = s.tone || (i + 1);
      var img = s.img ? '<img src="' + esc(s.img) + '" alt="" loading="lazy">' : "";
      return (
        "<figure>" +
          '<div class="thumb t' + tone + (s.img ? " has-img" : "") + '">' + img + "<b>" + esc(s.label || "") + "</b></div>" +
          "<figcaption>" + esc(s.caption || "") + "</figcaption>" +
        "</figure>"
      );
    }).join("");
    $("mpShots").hidden = false;
  }

  /* ---------------- 引语 ---------------- */
  if (d.quote) {
    $("mpQuote").innerHTML = "<p>" + esc(d.quote) + "</p>";
    $("mpQuote").hidden = false;
  }

  /* ---------------- 上一个 / 下一个 ---------------- */
  if (items.length > 1) {
    var prev = items[(idx - 1 + items.length) % items.length];
    var next = items[(idx + 1) % items.length];
    $("mpFoot").innerHTML =
      '<a href="miniapp.html?id=' + encodeURIComponent(prev.id) + '">← 上一个 / ' + esc(prev.title) + "</a>" +
      "<span>" + esc((d.en || m.title || "").toUpperCase()) + " · " + esc(m.year || "") + "</span>" +
      '<a href="miniapp.html?id=' + encodeURIComponent(next.id) + '">下一个 / ' + esc(next.title) + " →</a>";
  } else {
    $("mpFoot").innerHTML =
      '<a href="index.html#miniapps">← 返回 HCI 列表</a>' +
      "<span>" + esc((d.en || m.title || "").toUpperCase()) + " · " + esc(m.year || "") + "</span>" +
      '<a href="index.html">返回 Games 首页 →</a>';
  }
})();
