# 介绍视频源码

本目录是项目介绍视频（`docs/intro.mp4`，1920×1080 / 30fps / 42 秒）的 [Remotion](https://www.remotion.dev/) 工程。

```bash
npm i
npm run dev        # 打开 Remotion Studio 预览与调整（预览无声）
npm run render     # 合成音轨 + 渲染画面 + 合并，输出到 ../docs/intro.mp4（需要本机有 ffmpeg）
```

- 视觉：纸色底、墨黑宋体大字、朱红印章。配色与字体在 `src/theme.tsx`，字体使用本机安装的 Noto Serif SC / Noto Sans SC / Cascadia Code。
- 分镜在 `src/scenes/`，一个文件一个镜头；顺序与时长在 `src/Root.tsx`。全片只用硬切，每个镜头时长都是 18 帧（100 BPM 的一拍）的整数倍。
- 音轨由 `scripts/make-audio.mjs` 纯代码合成（不含任何采样素材），节拍与印章落点和画面帧号对齐；改了镜头时长要同步改脚本里的帧号。
