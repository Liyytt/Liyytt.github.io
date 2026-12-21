// ============================================================
//  站点内容配置 —— 平时只需要改这一个文件
//  改完保存、推送即可（纯静态，无需构建）
//
//  说明：任何一块留空都会自动隐藏，不会留下空栏目。
//    works 为空 → 首页不显示作品区、导航「作品」、跑马灯，首屏也不出现「查看作品」
//    docs  为空 → 不显示文档区与导航「文档」
//    about / aboutLead / skills / links 都为空 → 不显示「关于我」整块
// ============================================================
window.PORTFOLIO = {
  // ---------------- 个人信息 ----------------
  profile: {
    name: "LiYuTing",
    role: "GAMES · HCI",      // 首屏小标签（英文大写短词，用 · 分隔）
    github: "https://github.com/Liyytt",

    // 以下全部可选，不需要就留空字符串 / 空数组
    headline: "",             // 首屏主标题；留空时首屏只显示名字大字
    intro: "",                // 首屏下面的自我介绍
    location: "",             // 如 "中国 · 上海"
    status: "",               // 如 "2027 届 · 开放实习与合作"
    email: "",                // 公开邮箱；留空则不显示
    resume: "",               // 简历路径，如 "docs/resume.pdf"；留空则不显示简历按钮
    links: [],                // 其他外部链接：[{ label: "itch.io", url: "https://..." }]

    // 「关于我」栏目（全部为空则整块隐藏）
    aboutLead: "",            // 一句加粗的话，可用 **文字** 标出强调色
    about: [],                // 正文段落数组，如 ["第一段……", "第二段……"]
    skills: []                // 技能分组：[{ group: "开发", items: ["Unity", "C#"] }]
  },

  // ---------------- 作品列表 ----------------
  //  每一项的字段（全部可选，常用项如下）：
  //    id        唯一英文标识，用于详情页地址 game.html?id=<id>
  //    title     "中文名 / English Name"：斜杠前是详情页大标题，斜杠后是衬线斜体副标题
  //    role      担任角色，如 "独立开发"
  //    category  分类，如 "游戏 / Unity WebGL"
  //    year      年份，如 "2026"
  //    summary   卡片上的一句话简介
  //    tags      标签数组，如 ["Unity", "WebGL"]
  //    cover     封面图路径，如 "assets/img/xxx.jpg"；不填则用配色生成封面
  //    play      可在线试玩时填写（以 itch.io 托管为例）：
  //                url   ← itch 后台 Distribute → Embed game 生成的 https://itch.io/embed-upload/<数字>?color=0b0c11
  //                page  ← itch 游戏主页（详情页「新窗口」跳转地址）
  //                ratio ← 画幅比例，itch 设 800×500 就写 "16 / 10"，默认 "16 / 10"
  //                size  ← 如 "约 35 MB"；note ← 如 "首次加载需等待"
  //    links     额外链接：[{ label: "实验报告", url: "docs/xxx.html" }]
  //    detail    详情页内容：lede 导语 / alt 副标题小字 / facts 参数表 / about 正文 /
  //              controls 操作表 / shots 截图条 / quote 引语 / frameImg 封面截图 等
  works: [
    {
      id: "everything-is-a-drum",
      title: "万物皆鼓 / Everything is a Drum",
      role: "独立开发",
      category: "游戏 / Unity WebGL",
      year: "2026",
      summary: "一款安静的水彩节奏解谜：把杯垫、玻璃杯、闹钟等日常物件摆上鼓垫，让整个房间变成乐器。24 个手绘房间、82 种物件，每件都有自己的材质音色。",
      tags: ["Unity", "WebGL", "节奏解谜", "水彩", "HCI"],
      cover: "https://img.itch.zone/aW1nLzM0NDExMTU1LnBuZw==/315x250%23c/Noo%2FzF.png",
      play: {
        url: "https://itch.io/embed-upload/21705976?color=EFE3CB",
        page: "https://liyytt.itch.io/everything-is-a-drum",
        ratio: "16 / 10",
        size: "网页即玩",
        note: "建议桌面端鼠标游玩，点击画面开启声音"
      },
      detail: {
        en: "Everything is a Drum",
        lede: "把日常物件变成乐器——杯垫是鼓垫，玻璃杯、马克杯、闹钟、罐头都是鼓。读懂房间、摆好道具、听准节奏，让整个房间演奏起来。",
        alt: "水彩节奏解谜 · 2026",
        meta: ["独立开发", "Unity / WebGL"],
        facts: [
          ["平台", "Web · HTML5"],
          ["引擎", "Unity"],
          ["类型", "节奏 / 解谜"],
          ["年份", "2026"],
          ["操作", "鼠标"]
        ],
        about: [
          "《万物皆鼓》是一款安静的水彩节奏解谜游戏。每个关卡都是家里的一角——厨房窗台、维修铺、孩子的房间、水槽边。物件不是采样：玻璃、陶瓷、金属、木头、塑料各有自己的起音、延音、回弹与破碎阈值。",
          "观察房间里的鼓垫、木盘里的道具和时间轴上的目标节奏，把合适的物件拖到合适的鼓垫上。按下 Goal Demo 听目标节奏，再按节奏和力度敲击鼓垫；留白处要轻，重拍要用力。"
        ],
        controls: [
          ["鼠标左键", "拖拽物件 / 按下按钮"],
          ["点击鼓垫", "敲击演奏"],
          ["顶栏", "设置 / 关卡 / 重置 / 旋律开关"],
          ["时间轴", "Loop 循环"]
        ],
        shots: [
          { img: "https://img.itch.zone/aW1hZ2UvNTY5MjgwOS8zNDQxMjgxOS5wbmc=/347x500/mOX%2FR6.png", label: "01", caption: "水彩房间与鼓垫" },
          { img: "https://img.itch.zone/aW1hZ2UvNTY5MjgwOS8zNDQxMjgzNS5wbmc=/347x500/a0oPHo.png", label: "02", caption: "物件与节奏时间轴" }
        ],
        quote: "节奏本身就是谜题——先听两遍，再动手。",
        quoteBy: "新玩家提示",
        frameImg: "https://img.itch.zone/aW1nLzM0NDExMTU1LnBuZw==/315x250%23c/Noo%2FzF.png",
        frameTag: "实机画面 / IN-BROWSER",
        frameCaption: "图 01 — 游戏封面",
        frameNote: "网页即玩 · 建议桌面端鼠标游玩"
      }
    }
  ],

  // ---------------- 文档列表 ----------------
  //  每一项：{ type: "简历" | "报告" | "论文" | "文档", title: "标题", excerpt: "一句说明", year: "2026", url: "docs/xxx.pdf" }
  docs: []
};
