/* ============================================================
   站点渲染脚本 —— 从 data.js 读取内容并渲染页面
   规则：内容为空的部分整块隐藏，不留下空栏目
   一般不需要改这个文件，改内容请去 assets/js/data.js
   ============================================================ */
(function () {
  "use strict";

  var P = window.PORTFOLIO || {};
  var p = P.profile || {};
  var works = P.works || [];
  var docs = P.docs || [];

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function rich(v) {
    return esc(v).replace(/\*\*(.+?)\*\*/g, "<em>$1</em>").replace(/\n/g, "<br>");
  }
  function show(el, on) { if (el) el.hidden = !on; }

  var ICON_UP = '<svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M3.5 10.5L10.5 3.5M10.5 3.5H5M10.5 3.5V9" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var ICON_PLAY = '<svg width="11" height="11" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 1.6v8.8L10.4 6z" fill="currentColor"/></svg>';

  /* ---------------- Profile ---------------- */
  document.title = (p.name || "作品集") + " · 作品集";
  $("#brandName").textContent = p.name || "";
  $("#footName").textContent = p.name || "";
  $("#year").textContent = String(new Date().getFullYear());

  // 首屏小标签
  $("#heroRole").textContent = p.role || "";
  $("#heroLoc").textContent = p.location || "";
  show($("#heroEyebrow"), !!(p.role || p.location));

  // 首屏主标题：有 headline 用 headline，没有就用名字大字
  var titleEl = $("#heroTitle");
  if (p.headline && String(p.headline).trim()) {
    titleEl.innerHTML = String(p.headline)
      .split("\n")
      .map(function (line) { return "<span>" + rich(line) + "</span>"; })
      .join("");
  } else {
    titleEl.textContent = p.name || "";
  }

  // 自我介绍
  var introEl = $("#heroIntro");
  introEl.textContent = p.intro || "";
  show(introEl, !!(p.intro && String(p.intro).trim()));

  // GitHub
  var hasGithub = !!(p.github && String(p.github).trim());
  var navGh = $("#navGithub");
  var heroGh = $("#heroGithub");
  if (hasGithub) {
    navGh.href = p.github;
    heroGh.href = p.github;
  }
  show(navGh, hasGithub);
  show(heroGh, hasGithub);

  // 简历
  var hasResume = !!(p.resume && String(p.resume).trim());
  var heroResume = $("#heroResume");
  if (hasResume) heroResume.href = p.resume;
  show(heroResume, hasResume);

  // 查看作品（有作品才出现）
  var hasWorks = works.length > 0;
  var hasDocs = docs.length > 0;
  show($("#heroWorks"), hasWorks);

  // 首屏按钮行：全空则整行隐藏
  var cta = $(".hero__cta");
  var hasCta = hasWorks || hasGithub || hasResume;
  show(cta, hasCta);
  show($("#heroRow"), hasCta || !!(p.intro && String(p.intro).trim()));

  // 首屏底部小字行：有状态 / 邮箱才显示
  var metaHtml = "";
  if (p.status) metaHtml += '<li><span class="meta__k">状态</span><span class="meta__v">' + esc(p.status) + "</span></li>";
  if (p.email) metaHtml += '<li><span class="meta__k">联系</span><a class="meta__v meta__link" href="mailto:' + esc(p.email) + '">' + esc(p.email) + "</a></li>";
  $("#heroMeta").innerHTML = metaHtml;
  show($("#heroMeta"), !!metaHtml);

  /* ---------------- Ticker（无缝循环） ---------------- */
  if (hasWorks) {
    var TICKER = "HCI  \u2715  Unity  \u2715  Unreal Engine  \u2715  Design  \u2715  ";
    var groups = $$("[data-ticker]");
    var track = $(".ticker__track");

    // 先显示再测量（隐藏元素 scrollWidth 为 0）
    show($("#ticker"), true);

    // 单个循环单元必须铺满视口，否则滚动到后半段右侧会露出空白（看起来像"断了"）
    function fillTicker() {
      groups.forEach(function (el) { el.textContent = TICKER; });
      var unit = groups[0].scrollWidth || 1;
      var times = Math.min(40, Math.max(2, Math.ceil((window.innerWidth + 80) / unit)));
      var text = new Array(times + 1).join(TICKER);
      groups.forEach(function (el) { el.textContent = text; });
      // 恒定速度，保证长内容也能匀速平滑循环
      var groupW = groups[0].scrollWidth || 1;
      track.style.animationDuration = (groupW / 55).toFixed(1) + "s";
    }

    fillTicker();
    var resizeTimer;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(fillTicker, 200);
    });
  }

  /* ---------------- Works ---------------- */
  function coverHtml(w, i) {
    var num = ("0" + (i + 1)).slice(-2);
    var img = w.cover ? '<img class="work__img" src="' + esc(w.cover) + '"' + (w.coverPos ? ' style="object-position:' + esc(w.coverPos) + '"' : "") + ' alt="" loading="lazy">' : "";
    var badge = w.badge ? '<span class="work__badge work__badge--ghost">' + esc(w.badge) + "</span>" : "";
    return (
      '<div class="work__cover">' +
        img +
        '<span class="work__num" aria-hidden="true">' + num + "</span>" +
        '<span class="work__cat">' + esc(w.category || "") + "</span>" +
        badge +
      "</div>"
    );
  }

  function actionsHtml(w) {
    var out = [];
    var href = "game.html?id=" + encodeURIComponent(w.id);
    if (w.play && w.play.url) {
      // 进入详情页，点「开始游玩」后在页面里直接加载游戏
      out.push('<a class="btn btn--play" href="' + href + '">' + ICON_PLAY + "开始游玩</a>");
    } else if (w.play) {
      out.push('<a class="btn btn--ghost btn--sm" href="' + href + '">项目详情' + ICON_UP + "</a>");
      if (w.play.size) {
        out.push('<span class="work__hint">' + esc(w.play.size) + " · " + esc(w.play.pending || "试玩待上线") + "</span>");
      }
    } else {
      out.push('<a class="btn btn--ghost btn--sm" href="' + href + '">项目详情' + ICON_UP + "</a>");
    }
    (w.links || []).forEach(function (l) {
      out.push('<a class="btn btn--ghost btn--sm" href="' + esc(l.url) + '" target="_blank" rel="noopener">' + esc(l.label) + ICON_UP + "</a>");
    });
    return out.join("");
  }

  function cardHtml(w, i) {
    return (
      '<article class="work" data-reveal style="--d:' + (i * 70) + 'ms">' +
        coverHtml(w, i) +
        '<div class="work__body">' +
          '<div class="work__meta"><span>' + esc(w.year || "") + "</span><span>" + esc(w.role || "") + "</span></div>" +
          '<h3 class="work__title"><a class="work__link" href="game.html?id=' + encodeURIComponent(w.id) + '">' + esc(w.title) + "</a></h3>" +
          '<p class="work__desc">' + esc(w.summary || "") + "</p>" +
          '<ul class="tags">' + (w.tags || []).map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>" +
          (function () {
            var actions = actionsHtml(w);
            return actions ? '<div class="work__actions">' + actions + "</div>" : "";
          })() +
        "</div>" +
      "</article>"
    );
  }

  if (hasWorks) {
    $("#worksGrid").innerHTML = works.map(cardHtml).join("");
    show($("#works"), true);
    show($('[data-nav="works"]'), true);
  }

  /* ---------------- Docs ---------------- */
  if (hasDocs) {
    $("#docsList").innerHTML = docs.map(function (d, i) {
      return (
        '<li data-reveal style="--d:' + (i * 60) + 'ms">' +
          '<a class="doc" href="' + esc(d.url) + '" target="_blank" rel="noopener">' +
            '<span class="doc__type" data-type="' + esc(d.type) + '">' + esc(d.type) + "</span>" +
            '<span class="doc__main"><strong>' + esc(d.title) + "</strong><em>" + esc(d.excerpt || "") + "</em></span>" +
            '<span class="doc__year">' + esc(d.year || "") + "</span>" +
            '<span class="doc__go" aria-hidden="true">' + ICON_UP + "</span>" +
          "</a>" +
        "</li>"
      );
    }).join("");
    show($("#docs"), true);
    show($('[data-nav="docs"]'), true);
  }

  /* ---------------- About ---------------- */
  var aboutLead = p.aboutLead && String(p.aboutLead).trim();
  var aboutParas = (p.about || []).filter(function (t) { return t && String(t).trim(); });
  var skills = (p.skills || []).filter(function (g) { return g && (g.items || []).length; });

  // 联系方式：邮箱 / GitHub / 其他链接，有才显示
  var contacts = [];
  if (p.email) contacts.push({ label: "邮箱", value: p.email, url: "mailto:" + p.email });
  if (hasGithub) contacts.push({ label: "GitHub", value: String(p.github).replace(/^https?:\/\//, ""), url: p.github });
  (p.links || []).forEach(function (l) {
    if (l && l.url) contacts.push({ label: l.label, value: String(l.url).replace(/^https?:\/\//, ""), url: l.url });
  });

  var hasAbout = !!(aboutLead || aboutParas.length || skills.length);
  if (hasAbout) {
    if (aboutLead) {
      $("#aboutLead").innerHTML = rich(aboutLead);
      show($("#aboutLead"), true);
    }
    if (aboutParas.length) {
      $("#aboutBody").innerHTML = aboutParas.map(function (t) { return "<p>" + esc(t) + "</p>"; }).join("");
      show($("#aboutBody"), true);
    }
    if (skills.length) {
      $("#skills").innerHTML = skills.map(function (g) {
        return (
          '<div class="skill">' +
            '<span class="skill__k">' + esc(g.group) + "</span>" +
            '<ul class="skill__list">' + g.items.map(function (it) { return "<li>" + esc(it) + "</li>"; }).join("") + "</ul>" +
          "</div>"
        );
      }).join("");
      show($("#skills"), true);
    }
    $("#contacts").innerHTML = contacts.map(function (c) {
      return (
        '<li><a class="contact" href="' + esc(c.url) + '"' + (c.url.indexOf("mailto:") === 0 ? "" : ' target="_blank" rel="noopener"') + ">" +
          '<span class="contact__k">' + esc(c.label) + "</span>" +
          '<span class="contact__v">' + esc(c.value) + "</span>" +
          ICON_UP +
        "</a></li>"
      );
    }).join("");
    show($("#about"), true);
    show($('[data-nav="about"]'), true);
  }

  /* ---------------- 可见栏目的编号（01 / 02 / 03 自动连续） ---------------- */
  var visibleSections = $$(".section").filter(function (s) { return !s.hidden; });
  visibleSections.forEach(function (s, i) {
    var idx = $(".sec-index", s);
    if (idx) idx.textContent = ("0" + (i + 1)).slice(-2);
  });

  // 一屏能放下时首屏垂直撑满（没有任何栏目时）
  if (!visibleSections.length) document.body.classList.add("is-minimal");

  /* ---------------- Reveal on scroll ---------------- */
  var reveals = $$("[data-reveal]");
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

  /* ---------------- Header state ---------------- */
  var header = $("#siteHeader");
  function onScroll() { header.classList.toggle("is-scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------------- 旧深链兼容：index.html?play=<作品id> → 跳到详情页并自动开始加载 ---------------- */
  try {
    var autoPlay = new URLSearchParams(window.location.search).get("play");
    if (autoPlay) {
      window.location.replace("game.html?id=" + encodeURIComponent(autoPlay) + "&play=1");
    }
  } catch (err) { /* 忽略不支持的旧浏览器 */ }
})();
