# games/ 目录说明

> 游戏传到 **itch.io** 托管时，这个目录只保留内置的 `aim-trainer/` 即可，不需要放任何构建产物。
> 嵌入方法见根目录 `README.md` 的「放入游戏（推荐：itch.io 托管 + 嵌入）」。

如果你想直接随仓库自托管，每个游戏一个子目录，入口必须是 `index.html`：

```
games/
├─ aim-trainer/index.html      内置示例（HTML5 Canvas，可直接玩）
└─ your-unity-game/            Unity WebGL 构建产物
   ├─ index.html
   ├─ Build/
   └─ TemplateData/
```

## Unity WebGL 自托管检查清单

- [ ] `Project Settings → Player → Publishing Settings → Compression Format` = **Gzip**
- [ ] 勾选 **Decompression Fallback**（GitHub Pages 不能配置响应头，否则加载失败）
- [ ] 构建产物整个文件夹原样复制进来，不要改 `Build` 目录名与大小写
- [ ] 单个文件 < 100 MB（GitHub 硬上限）；超了改用 itch.io，再用 iframe 嵌入
- [ ] 在 `assets/js/data.js` 对应作品里填 `play.url = "games/your-unity-game/index.html"`

## 不要放进来的东西

`Library/`、`Temp/`、`Logs/`、Unity 工程源文件 —— 只放打包后的 WebGL 产物。
