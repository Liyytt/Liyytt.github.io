// ============================================================
//  作品集内容配置 —— 平时只需要改这一个文件
//  改完保存、刷新页面即可看到效果（纯静态，无需构建）
// ============================================================
window.PORTFOLIO = {
  // ---------------- 个人信息 ----------------
  profile: {
    name: "你的名字",
    role: "TECH · GAMES · HCI",
    // 标题里用 **文字** 可以标出强调色，\n 用来换行
    headline: "做能玩的交互，\n也研究人和机器之间的**那一秒**。",
    intro:
      "我是一名做游戏、也做交互研究的开发者：用 Unity 把想法做成能上手玩的原型，用实验和用户研究回答「为什么这样设计更好用」。这里放着我做得比较认真的几个项目、可以直接试玩的 Demo，以及相关的报告和文档。",
    location: "中国 · 你的城市",
    status: "2027 届 · 开放实习与合作",
    email: "you@example.com",
    github: "https://github.com/yourname",
    resume: "docs/resume.pdf",
    skills: [
      { group: "开发", items: ["Unity", "C#", "WebGL", "JavaScript", "Python"] },
      { group: "设计", items: ["游戏设计", "交互设计", "原型制作", "关卡设计", "Figma"] },
      { group: "研究", items: ["用户研究", "可用性测试", "眼动追踪", "实验设计", "统计分析"] },
      { group: "硬件", items: ["Arduino", "传感器", "Blender"] }
    ],
    links: [
      { label: "itch.io", url: "https://yourname.itch.io" },
      { label: "Bilibili", url: "https://space.bilibili.com/yourname" }
    ]
  },

  // ---------------- 作品列表 ----------------
  //  title   "中文名 / English Name"，斜杠分隔：首页显示整串，详情页前半做大标题、后半做衬线斜体副标题
  //  play    可在线试玩时填写：
  //    itch.io 托管（推荐）：
  //      url   ← itch 后台 Distribute → Embed game 生成的
  //              https://itch.io/embed-upload/<数字>?color=0b0c11
  //      page  ← 你的 itch 游戏主页（详情页「新窗口」跳这里）
  //      ratio ← iframe 宽高比；itch 里尺寸设 800×500 就写 "16 / 10"
  //    自己托管（GitHub Pages）：
  //      url   ← "games/你的目录/index.html"，ratio 可省略（详情页默认 "16 / 10"）
  //    url 为空时按钮不可点，文字取 play.pending（默认「构建待放入」）。
  //  links   额外链接（报告、源码、视频……）
  //  detail  详情页内容（game.html 使用，全部可选，缺省自动回退）：
  //    lede        导语，首字会自动放大成强调色
  //    alt         副标题旁的小字，如 "第一人称探索解谜 · 约 15 分钟"
  //    meta        左上角元信息（年份之外的行）
  //    en          衬线斜体副标题（不填则取 title 斜杠后的部分）
  //    frameLabel  封面上的大号斜体字，如 "98.7"；frameTag 封面左上角标签
  //    frameTone   封面构图 1 | 2 | 3；frameImg 填 "assets/img/xxx.jpg" 用真实截图当封面
  //    facts       [[标签, 值], ...] 右侧参数表
  //    about       正文段落数组
  //    controls    [[操作, 按键], ...]；没有时自动改为展示 tags
  //    shots       [{ label, caption, img? }] 底部截图条（3 张）
  //    quote / quoteBy  制作笔记引语
  works: [
    {
      id: "aim-lab",
      title: "瞄准实验室 / Aim Lab Web",
      role: "设计 + 开发",
      category: "游戏 / 人机交互",
      year: "2026",
      summary:
        "把 Fitts 定律实验做成 30 秒就能玩完的网页小游戏：三种尺寸的目标随机出现，实时记录命中耗时与失误率，结果页直接给出分尺寸统计。",
      tags: ["HTML5 Canvas", "JavaScript", "Fitts 定律", "可用性测试"],
      play: {
        url: "games/aim-trainer/index.html",
        size: "即时加载",
        note: "鼠标 / 触屏均可，建议桌面端"
      },
      links: [{ label: "实验报告", url: "docs/sample-report.html" }],
      detail: {
        lede: "把 Fitts 定律做成 30 秒能玩完的网页小游戏：大、中、小三种尺寸的目标随机出现，每一次点击的耗时与偏差都被记下来，结算页直接按尺寸给出命中统计。",
        alt: "网页小游戏 / 实验范式 · 单局约 30 秒",
        meta: ["设计 + 开发", "玩法 · 交互 · 实验", "HTML5 Canvas"],
        frameLabel: "30s",
        frameTag: "实机画面 / IN-BROWSER",
        frameTone: 1,
        frameCaption: "图 01 — 浏览器内实际画面",
        frameNote: "点击开始加载 · 键鼠 / 触屏均可",
        facts: [
          ["类型", "网页小游戏 / 实验范式"],
          ["技术", "HTML5 Canvas · 原生 JS"],
          ["平台", "浏览器（桌面 / 触屏）"],
          ["时长", "单局约 30 秒"],
          ["状态", "可试玩 · v1.0"],
          ["角色", "设计 / 开发 / 实验设计"]
        ],
        about: [
          "这个 Demo 原本是为一门人机交互课做的课程实验：用 Fitts 定律预测「目标越大、距离越近，点得越快」。为了让它不只停在公式里，我把实验做成了游戏——8 个随机位置的目标、三种尺寸，点完即出结果。",
          "每局结束会给出平均命中耗时、命中率，以及按目标尺寸拆开的统计，能直接看出大小目标之间的差距是否符合定律的预测。数据只留在内存里，刷新即清零。"
        ],
        controls: [
          ["瞄准并命中", "鼠标左键 / 触屏点击"],
          ["开始 / 再来一局", "画面内按钮"],
          ["中途退出", "拖出画面区域"]
        ],
        shots: [
          { label: "Large", caption: "图 02 — 大尺寸目标" },
          { label: "Small", caption: "图 03 — 小尺寸目标" },
          { label: "Stats", caption: "图 04 — 分尺寸结算" }
        ],
        quote: "如果一次点击能变成数据，它就不只是手感。",
        quoteBy: "— 制作笔记"
      }
    },
    {
      id: "static-echo",
      title: "静噪回响 / Static Echo",
      role: "独立开发",
      category: "游戏 / Unity WebGL",
      year: "2025",
      summary:
        "第一人称探索解谜：在信号噪声里拼出空间线索。负责玩法、关卡与全部程序，从 Unity 工程打包为 WebGL 直接发布到网页。",
      tags: ["Unity", "WebGL", "关卡设计", "第一人称"],
      // 示例：游戏托管在 itch.io。上传后把 embed-upload 地址填进 url，按钮就会变成「开始游玩」
      play: {
        url: "",
        page: "https://yourname.itch.io/static-echo",
        ratio: "16 / 10",
        size: "约 35 MB",
        note: "itch.io 托管 · 首次加载约 10–20 秒",
        pending: "itch 链接待填"
      },
      detail: {
        lede: "在一座废弃广播站醒来，只有收音机里断断续续的噪声。跟随方位提示穿过三个频率不同的房间，把散落的信号片段拼回完整的频率——让广播重新响起。",
        alt: "第一人称探索解谜 · 约 15 分钟",
        meta: ["独立开发", "玩法 · 关卡 · 程序", "Unity WebGL"],
        frameLabel: "98.7",
        frameTag: "实机画面 / IN-BROWSER",
        frameTone: 1,
        frameCaption: "图 01 — 浏览器内实际画面",
        frameNote: "点击开始加载 · 建议桌面端",
        facts: [
          ["类型", "第一人称探索解谜"],
          ["引擎", "Unity 2022 LTS"],
          ["平台", "浏览器 WebGL · Windows"],
          ["时长", "约 15 分钟"],
          ["状态", "可试玩 · v1.0"],
          ["角色", "玩法 / 关卡 / 程序"]
        ],
        about: [
          "广播站在三年前停播，最后一期节目只播到一半。你带着一台只能收到噪声的收音机回来，每走进一个房间，频率就清晰一点，墙上残留的声纹也会指向下一个线索。",
          "没有战斗，也没有计时。唯一的压力来自你自己：噪声里那些若隐若现的人声，到底是谁留下的。"
        ],
        controls: [
          ["移动", "W A S D"],
          ["环视", "MOUSE"],
          ["互动 / 读取信号", "E"],
          ["暂停", "ESC"]
        ],
        shots: [
          { label: "98.7 FM", caption: "图 02 — 直播间" },
          { label: "On Air", caption: "图 03 — 走廊", tone: 2 },
          { label: "No Signal", caption: "图 04 — 天台", tone: 3 }
        ],
        quote: "噪声不是干扰，而是还没被拼好的信息。",
        quoteBy: "— 制作笔记"
      }
    },
    {
      id: "gazepad",
      title: "GazePad",
      role: "原型 + 用户研究",
      category: "人机交互 / 原型",
      year: "2025",
      summary:
        "视线注视 + 手柄摇杆的混合输入节奏原型：视线负责「选哪儿」，摇杆负责「怎么动」。通过 12 人对照实验比较输入效率与挫败感。",
      tags: ["眼动追踪", "Unity", "Arduino", "对照实验"],
      links: [{ label: "设计文档", url: "docs/gdd-sample.html" }],
      detail: {
        lede: "视线负责「选哪儿」，摇杆负责「怎么动」：一套针对手柄在节奏游戏里快速定位目标的混合输入方案，用 12 人对照实验检验它的效率与挫败感。",
        alt: "混合输入原型 · 12 人对照实验",
        meta: ["原型 + 用户研究", "眼动 · 摇杆 · 节奏", "Unity · Tobii"],
        frameLabel: "Gaze",
        frameTag: "原型画面 / PROTOTYPE",
        frameTone: 2,
        frameCaption: "图 01 — 混合输入原型界面",
        frameNote: "原型 v0.3 · 暂未公开试玩",
        facts: [
          ["类型", "混合输入原型"],
          ["输入", "眼动追踪 + 手柄摇杆"],
          ["平台", "Unity · 桌面眼动仪"],
          ["被试", "12 人 · 组内对照"],
          ["状态", "原型 v0.3"],
          ["角色", "原型 / 实验设计 / 数据分析"]
        ],
        about: [
          "在节奏游戏里，手柄玩家常常卡在「知道要去哪、但摇杆推不准」。GazePad 把这件事拆给两个通道：视线先锁定目标，摇杆只负责微调和确认。",
          "对照实验比较了纯摇杆与混合输入两种条件，记录定位耗时、误触次数和 NASA-TLX 主观负荷。结论并不一边倒——混合输入在远距离目标上更快，近距连击时反而更慢，这个反差成了后续迭代的重点。"
        ],
        shots: [
          { label: "Gaze", caption: "图 02 — 视线锁定" },
          { label: "Stick", caption: "图 03 — 摇杆微调", tone: 2 },
          { label: "n = 12", caption: "图 04 — 对照实验", tone: 3 }
        ],
        quote: "把「看」和「动」分开，是这套方案唯一的赌注。",
        quoteBy: "— 实验记录"
      }
    },
    {
      id: "moodlight",
      title: "Moodlight",
      role: "硬件 + 交互",
      category: "交互装置 / 硬件",
      year: "2024",
      summary:
        "用环境光与桌面微动作回应专注状态的桌面装置：传感器采集节奏，灯带以缓慢呼吸反馈，帮助用户在长时间工作里感知自己的状态。",
      tags: ["Arduino", "传感器", "数据可视化", "实体交互"],
      detail: {
        lede: "一盏会回应的台灯：传感器读出你桌面上的敲击与停顿，再用缓慢的呼吸光把专注状态反馈回来，让你在长时间工作里重新感知自己。",
        alt: "桌面交互装置 · 环境光反馈",
        meta: ["硬件 + 交互", "传感 · 灯光 · 状态", "Arduino"],
        frameLabel: "Mood",
        frameTag: "装置画面 / PROTOTYPE",
        frameTone: 3,
        frameCaption: "图 01 — 灯带呼吸光原型",
        frameNote: "原型 v0.2 · 实物装置",
        facts: [
          ["类型", "桌面交互装置"],
          ["硬件", "Arduino · 光敏 / 红外传感器"],
          ["输出", "RGB 灯带 · 呼吸光"],
          ["周期", "8 周 · 个人项目"],
          ["状态", "原型 v0.2"],
          ["角色", "硬件 / 交互设计 / 编程"]
        ],
        about: [
          "长时间工作时，人对自己状态的感知会变得很迟钝。Moodlight 想用环境光做一面温和的镜子：不提醒、不打断，只是让光的呼吸跟着你的敲击与停顿变化。",
          "灯带的亮度、色温与呼吸频率随桌面动作变化：持续敲击时节奏变快，停顿时转为缓慢的暖光。原型用 Arduino 采集数据，规则是手写的状态机，下一步打算加入简单的分类模型。"
        ],
        shots: [
          { label: "Idle", caption: "图 02 — 待机" },
          { label: "Focus", caption: "图 03 — 专注", tone: 2 },
          { label: "Rest", caption: "图 04 — 休息", tone: 3 }
        ],
        quote: "最好的反馈，是你不觉得它在反馈。",
        quoteBy: "— 设计原则"
      }
    }
  ],

  // ---------------- 文档列表 ----------------
  docs: [
    {
      type: "简历",
      title: "个人简历 · 你的名字",
      excerpt: "一页版，含教育背景、项目经历、技能与联系方式。",
      year: "2026",
      url: "docs/resume.pdf"
    },
    {
      type: "报告",
      title: "基于网页瞄准任务的 Fitts 定律验证",
      excerpt: "Aim Lab Web 的实验设计、被试数据与分尺寸命中耗时分析。",
      year: "2026",
      url: "docs/sample-report.html"
    },
    {
      type: "文档",
      title: "GazePad 交互原型设计文档",
      excerpt: "概念、输入映射、原型迭代记录与对照实验流程。",
      year: "2025",
      url: "docs/gdd-sample.html"
    }
  ]
};
