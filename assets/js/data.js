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
  works: [],

  // ---------------- 文档列表 ----------------
  //  每一项：{ type: "简历" | "报告" | "论文" | "文档", title: "标题", excerpt: "一句说明", year: "2026", url: "docs/xxx.pdf" }
  docs: []
};
