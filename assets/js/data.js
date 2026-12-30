// ============================================================
//  站点内容配置 —— 平时只需要改这一个文件
//  改完保存、推送即可（纯静态，无需构建）
//
//  说明：任何一块留空都会自动隐藏，不会留下空栏目。
//    works 为空 → 首页不显示作品区、导航「作品」、跑马灯，首屏也不出现「查看作品」
//    miniapps 为空 → 隐藏 HCI 区块与导航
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
  //    role      担任角色（留空则不显示）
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
      role: "",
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
        meta: ["Unity / WebGL"],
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
      role: "",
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
        meta: ["Unity / WebGL"],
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

  // ---------------- HCI（独立模块，由 assets/js/miniapps.js 渲染） ----------------
  //  每项：id 唯一英文标识（miniapp.html?id=<id>）/ title / subtitle / tagline /
  //        role / category / year / cover / play / offline / wechat / preview / summary / tags / links / detail
  miniapps: [
    {
      id: "shadow-play",
      title: "影戏台",
      subtitle: "Shadow Play",
      role: "Web · 体感交互",
      category: "互动皮影",
      year: "2026",
      badge: "1–4 人",
      cover: "assets/img/miniapps/shadow-play.webp",
      play: "miniapps/shadow-play/",
      offline: {
        url: "downloads/shadow-play-0.3.2.zip",
        name: "影戏台-Windows离线完整版-0.3.2.zip",
        size: "ZIP · 35.3 MiB",
        note: "Windows 版。请先完整解压，再双击「启动影戏台.cmd」。包内另含「手机扫码预览.cmd」和「手机联动.cmd」，仅手机联动需要 Node.js 22 或更高版本。"
      },
      summary: "站在幕布前，抬手摘桃，或和同伴一起放飞孔明灯。一台摄像头捕捉每个人的动作，让观众成为操纵皮影的演员。",
      tags: ["姿态识别", "传统皮影", "多人同台"],
      detail: {
        alt: "单机位多人互动皮影",
        meta: ["HCI", "Web / MediaPipe"],
        lede: "幕布前的观众，也是这场戏的演员。向前伸手，影人从枝头摘下仙桃。双手高举再放下，一盏孔明灯便飘向夜空。",
        frameTag: "演出画面 / STAGE",
        playNote: "建议在电脑上用 Chrome 或 Edge 体验。手动试玩无需摄像头，点击「开始交互」后才会请求相机权限。",
        facts: [
          ["输入", "摄像头 / 手动操控"],
          ["人数", "1–4 人同台"],
          ["舞台", "12 位影人 · 15 幅布景"],
          ["识别", "浏览器本地处理"]
        ],
        about: [
          "真人可以正对镜头，幕上的皮影始终以侧面示人。影人沿用自己的身段比例，关节随人的动作转动，低头、抬臂、迈步都保留皮影的造型。",
          "一台摄像头同时取景，几位观众就能在同一幅布景里走动、相遇。每个人都可以挑选影人，也可以把选角交给随机分配。",
          "姿态识别在本机完成。可以录下幕上的演出再回放，录像只包含舞台画面。"
        ],
        steps: [
          "点「在线体验」打开影戏台。在「同台编排」中选择人数、影人和玩法。",
          "选择「手动试玩」拖动影人关节，或点「开始交互」并允许使用摄像头，让全身进入画面。",
          "摘仙桃时伸手触碰桃子，再把桃子送到篓子里。放孔明灯时双手高举，等灯出现后放下双手。"
        ]
      }
    },
    {
      id: "christmas-palm-tree",
      title: "圣诞掌心树",
      subtitle: "Christmas Palm Tree",
      tagline: "八棵会听掌风的 3D 圣诞树，用手掌点亮它",
      role: "",
      category: "微信小程序 / WebGL 3D",
      year: "2026",
      badge: "NEW",
      cover: "assets/img/miniapps/christmas-palm-tree-cover.png",
      wechat: "#小程序://圣诞掌心树/zgNs1kgUCdqz2SI",
      preview: "miniapps/jingle-christmas/preview.html",
      summary: "八棵 WebGL 光雕圣诞树，用手掌在镜头前点亮：张掌展开、倾掌旋转、握拳收拢成星苞、OK 化作星尘聚成下一棵。摄像头画面只在本机识别手势。",
      tags: ["微信小程序", "WebGL", "手势交互", "3D 光雕"],
      links: [],
      detail: {
        en: "Christmas Palm Tree",
        lede: "八棵 WebGL 3D 光雕圣诞树 + 体感手势互动：张开手掌点亮、左右倾掌持续旋转、握拳收拢成星苞、OK 化作星尘聚成下一棵。摄像头画面只在本机识别手势，不拍摄、不上传、不保存。",
        alt: "微信小程序 · WebGL 3D · 2026",
        meta: ["微信小程序", "WebGL / TFJS"],
        facts: [
          ["平台", "微信小程序（v1.2.0 P0）"],
          ["渲染", "WebGL · GLSL ES 1.00"],
          ["手势", "TFJS + MediaPipe Hands（本机识别）"],
          ["内容", "八棵 3D 光雕圣诞树"],
          ["年份", "2026"]
        ],
        about: [
          "《圣诞掌心树》是一款原生微信小程序：把「星愿树种」里的八棵树做成实时 3D 光雕，全部支持体感手势，没有摄像头时也能用底部按钮与触屏完成同样动作。树永远点亮、常亮自转，周围有环绕光点、飘雪与随手光尘。",
          "八棵树各有独立材质与掌风玩法：金弦光轨树（22 根螺旋光弦，掌风拨弦）、经典松灯树（松针裙摆与螺旋灯珠，掌风吹雪）、流萤散景树（约 330 片八边形光圈，吹散再弹回）、星图线网树（星点线框锥，光沿边流淌）、铅字诗行树（上千枚发光微字，掌风翻诗）、冰晶棱镜树（六角冰棱碎光）、彩窗琉璃树（彩窗玻璃亮波）、苹果礼盒树（灯丝与红苹果摇曳）。",
          "工程上基于原生 WebGL 与 GLSL 实现，列主序矩阵、加色混合、无深度缓冲靠几何排序与画家算法，全部几何在初始化时构建；八棵树共用饰件与点云批次。手势识别全机型统一直连 TFJS + MediaPipe Hands（21 关键点 2D 几何分类），支持前置 / 后置镜头切换；识别失败或无摄像头自动降级为触控演示。附带主菜单、我的图鉴、存图（仅光树与暗夜背景 PNG）、≤60s 无声录屏、分享落地与「继续上次的树」回访记忆，全部数据只存本机。"
        ],
        features: [
          ["01 · 金弦光轨树", "22 根螺旋光弦 + 460 粒星屑 + 8 芒顶星 · 掌风拨弦"],
          ["02 · 经典松灯树", "5 层松针裙摆 + 112 暖灯珠 + 红金球饰与礼盒 · 掌风吹雪"],
          ["03 · 流萤散景树", "约 330 片八边形光圈按景深层叠 · 吹散光圈再弹回"],
          ["04 · 星图线网树", "银白线框锥与发光星点 · 掌风点亮星图，光沿边流淌"],
          ["05 · 铅字诗行树", "上千枚发光微字卷绕成诗行塔 · 掌风翻诗"],
          ["06 · 冰晶棱镜树", "170 片六角冰棱 + 冷光星芒 + 霜雾 · 掌风碎冰"],
          ["07 · 彩窗琉璃树", "11 层交错彩窗玻璃片与彩色星芒 · 掌风点亮彩窗"],
          ["08 · 苹果礼盒树", "3 股暖金灯丝 + 红苹果与金铃 · 掌风摇苹果"]
        ],
        steps: [
          "复制小程序口令后发到微信聊天中点击打开，或在微信搜一搜「圣诞掌心树」",
          "首次进入舞台按提示允许摄像头权限；拒绝权限或识别失败会自动进入触控演示",
          "张掌点亮光树、左右扇动起掌风、倾掌持续旋转、握拳收拢、OK 消散换树",
          "主菜单可查看「我的图鉴」、切换画质与镜头、存图 / 录屏 / 分享，下次从「继续上次的树」接着玩"
        ],
        controls: [
          ["布 · 指尖朝上（保持约 0.3s）", "星苞展开成光树并点亮；左右快速扇动 = 掌风"],
          ["布 · 朝左 / 朝右（倾角 ≥34°）", "触发后持续左旋 / 右旋，回正或换手势才缓缓停下"],
          ["握拳", "树收拢成星苞，保持点亮"],
          ["OK", "化作光屑消散，约 1.72s 后聚成下一棵树"],
          ["触屏兜底", "双指放大展开 / 捏合收拢 / 单指左右滑动起掌风"],
          ["底部五枚按钮", "布 · 拳 · ← 左旋 · → 右旋（长按持续旋转）· OK"]
        ],
        shots: [
          { img: "assets/img/miniapps/christmas-palm-tree-cover.png", label: "01", caption: "金弦光轨树 · 22 根螺旋光弦与随手掌光" },
          { img: "assets/img/miniapps/christmas-palm-tree-1.png", label: "02", caption: "经典松灯树 · 松针、暖灯珠与树下礼盒" },
          { img: "assets/img/miniapps/christmas-palm-tree-2.png", label: "03", caption: "流萤散景树 · 八边形光圈层叠成树" },
          { img: "assets/img/miniapps/christmas-palm-tree-3.png", label: "04", caption: "冰晶棱镜树 · 六角冰棱与冷光星芒" },
          { img: "assets/img/miniapps/christmas-palm-tree-4.png", label: "05", caption: "彩窗琉璃树 · 交错彩窗玻璃与地面金尘" }
        ],
        quote: "张开手掌，风一过，一棵光做的树就在掌心亮起来。",
        frameImg: "assets/img/miniapps/christmas-palm-tree-cover.png",
        frameTag: "3D 光树实时渲染 / WEBGL"
      }
    }
  ],

  // ---------------- 文档列表 ----------------
  //  每一项：{ type: "简历" | "报告" | "论文" | "文档", title: "标题", excerpt: "一句说明", year: "2026", url: "docs/xxx.pdf" }
  docs: []
};
