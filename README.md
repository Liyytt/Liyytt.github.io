# 个人作品集（技术 / 游戏 / 人机交互）

纯 HTML + CSS + JS 的静态作品集，**没有构建步骤**，推到 GitHub Pages 就能上线。
包含：首页、精选作品、**编辑杂志风的项目详情页**（页内直接试玩 / 嵌入 itch.io）、文档与报告、关于；内置一个可直接玩的 Canvas 小游戏 Demo，以及 Unity WebGL 构建产物的放置位置。

## 目录结构

```
├─ index.html                 首页（内容由 data.js 渲染）
├─ game.html                  项目详情页（game.html?id=<作品id>，所有作品共用）
├─ assets/
│  ├─ css/
│  │  ├─ style.css            首页样式（配色在 :root 里改）
│  │  └─ detail.css           详情页样式（编辑杂志风：米白纸面 + 红橙强调色）
│  └─ js/
│     ├─ data.js              ★ 作品集内容配置，平时只改这个文件
│     ├─ main.js              首页渲染与交互（一般不用动）
│     └─ detail.js            详情页渲染与页内试玩（一般不用动）
├─ games/
│  ├─ aim-trainer/index.html  内置可玩 Demo：瞄准训练（HTML5 Canvas）
│  └─ README.md               自托管 Unity 构建的检查清单（用 itch 托管可忽略）
├─ docs/
│  ├─ resume.pdf              简历占位 PDF
│  ├─ sample-report.html      实验报告示例
│  └─ gdd-sample.html         设计文档示例
├─ style-refs/                设计参考稿（方案 B 已落地，确认无误后可整个删掉）
├─ .nojekyll                  让 GitHub Pages 不做 Jekyll 处理
└─ README.md
```

## 本地预览

```bash
python -m http.server 8080
# 浏览器打开 http://localhost:8080
```

不要直接双击 `index.html`（`file://` 下部分浏览器会限制 iframe 和脚本），用上面的本地服务器最稳。

## 改成你自己的

只改 **`assets/js/data.js`**：

- `profile`：姓名、标题、简介、邮箱、GitHub、简历路径、技能、外部链接
- `works`：每个作品一项
  - `title` 写成 `"中文名 / English Name"`：斜杠前是详情页大标题，斜杠后是衬线斜体副标题
  - `cover` 可换成图片路径；全站主色统一为红橙（`style.css` / `detail.css` 的 `:root --accent`），要换色改这两处即可
  - `play.url` 非空 → 卡片按钮显示「开始游玩」，点进详情页后可在页面里直接加载；为空则显示「项目详情」
  - `detail` 是详情页内容：`lede` 导语、`facts` 参数表、`about` 正文、`controls` 操作、`shots` 截图条、`quote` 引语、`frameLabel` 封面大字等，全部可选，字段说明见 `data.js` 里的注释
- `docs`：每份文档一项。`type` 决定标签样式（`简历` / `报告` / `论文` / 其他）

## 放入游戏（推荐：itch.io 托管 + 嵌入）

游戏本体传到 itch.io，作品集页面只负责用 iframe 把 itch 的嵌入地址装进详情页的试玩窗——仓库里不放游戏文件，没有 100 MB / 1 GB 限制，也不会拖慢首页。

### 1. 上传到 itch.io

1. itch.io → `New game`（或编辑已有项目），`Kind of game` 选 **HTML**；
2. 上传 zip（包内必须有 `index.html`，资源用相对路径；单文件游戏可直接传 `.html`）；
3. 勾选 **This file will be played in the browser**，保存，游戏页设为 **Public**（草稿 / 受限项目无法嵌入）；
4. 后台 `Distribute → Embed game`：选中刚上传的文件，设置尺寸（推荐 800×500 或 960×540）和颜色 `0b0c11`，复制生成代码里 `src` 的值，形如：
   `https://itch.io/embed-upload/1234567?color=0b0c11`

### 2. 改 `data.js`

```js
play: {
  url: "https://itch.io/embed-upload/1234567?color=0b0c11", // Embed game 里的 src
  page: "https://yourname.itch.io/static-echo",             // 你的 itch 游戏主页
  ratio: "16 / 10",                                          // 与 Embed 里设的尺寸一致（800×500）
  size: "约 35 MB",
  note: "itch.io 托管 · 首次加载需等待"
}
```

### 3. 嵌入逻辑（详情页内嵌）

- 首页卡片点「开始游玩」→ 进入 `game.html?id=<作品id>`；在详情页点封面左下或右侧的「开始游玩」→ `detail.js` 动态创建 `<iframe src="embed-upload 地址">` 放进试玩窗 → 加载完成后淡入；
- 试玩窗右上角有「新窗口 / 全屏 / 关闭试玩」；关闭（或按 `Esc`）即移除 iframe：游戏停止、资源释放。进入详情页不会请求游戏资源，点了才开始加载；
- 跨域不需要任何 SDK：全屏靠 `requestFullscreen` + iframe 的 `allow="fullscreen; …"`；键盘焦点在点击画面后归 iframe；
- 「新窗口」跳的是 `play.page`（你的 itch 游戏主页），不是 embed-upload 原始地址；
- 试玩窗尺寸按 `play.ratio`，默认 `16 / 10`（与 itch 的 800×500 一致）；
- 详情页地址是 `game.html?id=<作品id>`（直接打开 `game.html` 默认显示第一个作品）；深链 `game.html?id=aim-lab&play=1` 打开就自动开始加载；旧链接 `index.html?play=aim-lab` 会自动跳到详情页；
- 画面角落可能出现 itch 自带的 fullscreen 按钮 / 返回 itch 的小链接，属于正常现象。

> 注意：embed 地址**绑定到具体上传文件**。在 itch 上删掉旧 zip、传了新版本后，`Embed game` 里生成的可能是新的 ID，记得回来更新 `data.js`。

### 备选：itch 卡片式嵌入

不想用自建弹层时，可用 itch 的商店卡片 `https://itch.io/embed/<项目ID>`（项目 ID 在 itch 项目页底部 `Embed` 弹窗，或编辑页 URL 末尾）。它是一张带「Run game」按钮的卡片，点击后在浮层里运行游戏。

## 如果游戏直接放仓库（不经过 itch）

Unity 打包：`Project Settings → Player → Publishing Settings`，`Compression Format` 选 **Gzip**，并勾选 **Decompression Fallback**（GitHub Pages 不能自定义响应头，不勾会加载失败；或压缩设为 Disabled，但体积更大）。把 `index.html`、`Build/`、`TemplateData/` 整个复制到 `games/<slug>/`，`data.js` 里 `url: "games/<slug>/index.html"`，`ratio` 省略（详情页默认 16 / 10）。其余见 `games/README.md`。

### 体积红线

| 限制 | 数值 |
| --- | --- |
| GitHub 单个文件 | **100 MB 硬上限**（超过会被拒绝推送），50 MB 起警告 |
| GitHub Pages 站点大小 | 约 1 GB |
| Pages 月流量（软限制） | 100 GB |
| Git LFS | **Pages 不支持**，大文件不要走 LFS |

超过就继续用 itch.io 托管（最省事），或 Cloudflare R2（每月 10 GB 存储免费、出站流量免费）。移动端浏览器对 Unity WebGL 支持很差，页面上记得写「建议桌面端游玩」。

## 放入文档

- PDF 直接放 `docs/`，文件名用英文（`resume.pdf`、`thesis.pdf`），避免 URL 编码难看；
- Word / PPT 先导出 PDF，公开前删掉隐私信息；
- 想要更漂亮的排版，可仿照 `docs/sample-report.html` 写纯网页文档；
- 在 `data.js` 的 `docs` 数组里加一项即可出现在「文档与报告」列表。

## 部署到 GitHub Pages

```bash
git init
git add .
git commit -m "init portfolio"
git branch -M main
git remote add origin https://github.com/<你的用户名>/<你的用户名>.github.io.git
git push -u origin main
```

仓库 `Settings → Pages`：Source 选 `Deploy from a branch`，Branch 选 `main` / `/(root)`，保存后 1–2 分钟访问 `https://<你的用户名>.github.io`。

以后更新：`git add . && git commit -m "update" && git push`。
绑定自己的域名：Pages 设置里填 `Custom domain`，HTTPS 证书自动签发，免费。
