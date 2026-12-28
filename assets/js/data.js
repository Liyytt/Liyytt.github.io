// ============================================================
//  站点内容配置 —— 平时只需要改这一个文件
//  改完保存、推送即可（纯静态，无需构建）
//
//  说明：任何一块留空都会自动隐藏，不会留下空栏目。
//    works 为空 → 首页不显示作品区、导航「作品」、跑马灯，首屏也不出现「查看作品」
//    miniapps 为空 → 不显示小程序独立模块与导航「小程序」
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
  //    coverPos  可选，封面裁切焦点，如 "50% 72%"
  //    play      可在线试玩时填写（以 itch.io 托管或本站静态目录为例）：
  //                url   ← itch 后台 Distribute → Embed game 生成的 https://itch.io/embed-upload/<数字>?color=0b0c11
  //                page  ← itch 游戏主页（详情页「新窗口」跳转地址）
  //                ratio ← 画幅比例，itch 设 800×500 就写 "16 / 10"，默认 "16 / 10"
  //                size  ← 如 "约 35 MB"；note ← 如 "首次加载需等待"
  //    links     额外链接：[{ label: "实验报告", url: "docs/xxx.html" }]
  //    detail    详情页内容：lede 导语 / alt 副标题小字 / facts 参数表 / about 正文 /
  //              controls 操作表 / shots 截图条 / quote 引语 / frameImg 封面截图 等
  works: [
    {
      id: "origami-voyage",
      title: "折纸航迹 / Origami Voyage",
      role: "独立开发",
      category: "游戏 / Unity WebGL",
      year: "2026",
      badge: "NEW",
      summary: "一款安静的折纸帆船航行游戏。一艘小纸船、一面帆、六张手折的海图：读懂风，配好帆，把每一次逆风折成一条新的航线。",
      tags: ["Unity", "WebGL", "帆船航行", "折纸", "HCI"],
      cover: "assets/img/origami-voyage/cover.png",
      coverPos: "50% 72%",
      play: {
        url: "games/origami-voyage/index.html",
        page: "https://liyytt.itch.io/origami-voyage",
        ratio: "16 / 10",
        size: "约 17 MB（itch.io HTML5 版）",
        note: "首次加载需等待"
      },
      links: [
        { label: "itch.io 页面", url: "https://liyytt.itch.io/origami-voyage" }
      ],
      detail: {
        en: "Origami Voyage",
        lede: "在一片由纸张折叠而成的海上，读懂风、选对帆，把每一次逆风折成一条新的航线。没有战斗，没有倒计时，没有失败画面——只有你、风，和远处的海平线。",
        alt: "折纸帆船航行 · 2026",
        meta: ["独立开发", "Unity / WebGL"],
        facts: [
          ["平台", "Web · HTML5"],
          ["引擎", "Unity 6 · URP"],
          ["类型", "航行 / 探索 / 模拟"],
          ["年份", "2026"],
          ["操作", "键盘鼠标 / 手柄"]
        ],
        about: [
          "《折纸航迹 / Origami Voyage》是一款发生在折纸海面上的 2D 帆船航行游戏。一艘小纸船、一面帆、六张手折的海图。读懂风，配好帆，把每一次逆风折成一条新的航线。",
          "读风：右上角的纸盘显示风向与风力，飘带越多风越大；阵风、转向、风歇会以墨青色风纹画在海面上。选帆：四档帆组（收帆 / 前帆 / 巡航 / 球帆），帆角自动贴合金色折痕（甜点带），你只需要决定放多少帆。借风转向：船头始终朝上，穿过风眼换舷是全部的手艺——牺牲一点速度，换一个更好的角度，让帆啪地翻过去。",
          "六张折纸海图逐张解锁：折港·灯笼湾、雾栈·双灯峡、星礁·风琴环、潮线·千纸滩、回澜·灯链湾、霜灯·碎冰湾，各有配色、风况、路线与天气。岛屿之间散落着 20+ 处自然奇观（海蚀拱桥、荧光海蚀洞、水母群、漂流灯、鲸鱼喷水……），还有手绘航线图、航海日志与最多三颗星评级。全部网格、纹理、海浪、海鸟与纸灯均由代码程序化生成，无外部美术素材。"
        ],
        controls: [
          ["打舵", "A / D 或按住左键横向偏移 · 手柄右摇杆 / 左摇杆 X"],
          ["升降帆", "W / S（轻点换一档，按住连切）· 手柄 LB / RB"],
          ["直选档位", "0 / 1 / 2 / 3 · 手柄十字键 ↓←↑→"],
          ["海图册 / 日志 / 视角", "C / L / V · 手柄 X / B / Y"],
          ["再航 / 静音 / 关闭界面", "R / M / F1 / Esc"]
        ],
        shots: [
          { img: "assets/img/origami-voyage/shot-1.png", label: "01", caption: "开始界面：纸海上的小纸船" },
          { img: "assets/img/origami-voyage/shot-2.png", label: "02", caption: "航行中：岛屿、海蚀拱桥、风盘与小地图" },
          { img: "assets/img/origami-voyage/shot-3.png", label: "03", caption: "三页纸质新手引导：风向与风帆" },
          { img: "assets/img/origami-voyage/shot-4.png", label: "04", caption: "海图册：六张逐张解锁的折纸海图" }
        ],
        quote: "没有战斗，没有倒计时，没有失败画面——只有你、风，和远处的海平线。",
        frameImg: "assets/img/origami-voyage/cover.png",
        framePos: "50% 72%",
        frameTag: "实机画面 / IN-BROWSER"
      }
    },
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
        ratio: "16 / 10"
      },
      links: [
        { label: "itch.io 页面", url: "https://liyytt.itch.io/everything-is-a-drum" }
      ],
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
        frameImg: "https://img.itch.zone/aW1nLzM0NDExMTU1LnBuZw==/315x250%23c/Noo%2FzF.png",
        frameTag: "实机画面 / IN-BROWSER"
      }
    }
  ],

  // ---------------- 小程序（独立模块，由 assets/js/miniapps.js 渲染） ----------------
  //  每项：id 唯一英文标识（miniapp.html?id=<id>）/ title / subtitle / tagline /
  //        role / category / year / cover / summary / tags / links / detail
  miniapps: [
    {
      id: "christmas-palm-tree",
      title: "圣诞掌心树",
      subtitle: "Christmas Palm Tree",
      tagline: "八棵会听掌风的 3D 圣诞树，用手掌点亮它",
      role: "独立开发",
      category: "微信小程序 / 3D 手势互动",
      year: "2026",
      cover: "assets/img/miniapps/christmas-palm-tree.png",
      cardImg: "assets/img/miniapps/christmas-palm-tree-card.png",
      summary: "八棵由光、松灯、光圈、星图、铅字、冰晶、彩窗与苹果织成的 3D 圣诞树，会听你的掌风。用手掌在镜头前轻轻一动，光就顺着枝丫亮起来。",
      tags: ["微信小程序", "3D", "手势互动", "掌风", "圣诞"],
      links: [],
      detail: {
        en: "Christmas Palm Tree",
        lede: "八棵由光、松灯、光圈、星图、铅字、冰晶、彩窗与苹果织成的 3D 树，会听你的掌风。把手掌伸向屏幕，风一过，树就亮了。",
        alt: "微信小程序 · 3D 手势互动 · 2026",
        meta: ["独立开发", "微信小程序"],
        facts: [
          ["平台", "微信小程序"],
          ["类型", "3D 手势互动"],
          ["年份", "2026"],
          ["玩法", "手掌 · 掌风点亮"],
          ["内容", "八棵不同材质的 3D 圣诞树"]
        ],
        about: [
          "《圣诞掌心树》是一款在微信里打开就能玩的 3D 手势互动小程序。八棵圣诞树分别由光、松灯、光圈、星图、铅字、冰晶、彩窗与苹果织成，每一棵都有自己的质感与光色。",
          "它不用按钮去「点」亮一棵树，而是把手掌当作风：在镜头前挥动、轻吹，树便随掌风亮起。其中「金弦光轨树」由二十二根光弦绕成竖琴，风一过就亮。再次进入时，可以从「继续上次的树」接着点亮未完的那一棵。",
          "这是把节日氛围、掌风手势与 3D 光影揉在一起的一次小实验：希望点亮树的过程本身，就像在掌心捧住一小阵圣诞的风。"
        ],
        features: [
          ["八棵 3D 树", "光、松灯、光圈、星图、铅字、冰晶、彩窗与苹果，各成一树"],
          ["掌风交互", "用手掌动作驱动光亮，不靠传统按钮点选"],
          ["金弦光轨树", "二十二根光弦绕成的竖琴，风一过就亮"],
          ["继续上次的树", "记住点亮的进度，下次从上次那棵继续"]
        ],
        steps: [
          "在微信中搜索「圣诞掌心树」或扫码打开小程序",
          "按页面提示允许手势 / 摄像头相关权限",
          "把手掌放到镜头前轻轻挥动或吹气，看树随掌风亮起",
          "切换八棵不同材质的树，下次可从「继续上次的树」继续"
        ],
        shots: [
          { img: "assets/img/miniapps/christmas-palm-tree.png", label: "01", caption: "封面：八棵会听掌风的 3D 圣诞树" },
          { img: "assets/img/miniapps/christmas-palm-tree-card.png", label: "02", caption: "小程序卡片与「继续上次的树」入口" }
        ],
        quote: "风一过就亮——用手掌点亮一棵属于你的圣诞树。",
        frameImg: "assets/img/miniapps/christmas-palm-tree.png",
        frameTag: "小程序封面 / WECHAT MINI PROGRAM"
      }
    }
  ],

  // ---------------- 文档列表 ----------------
  //  每一项：{ type: "简历" | "报告" | "论文" | "文档", title: "标题", excerpt: "一句说明", year: "2026", url: "docs/xxx.pdf" }
  docs: []
};
