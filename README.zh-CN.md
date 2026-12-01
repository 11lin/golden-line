> 中文翻译。英文原文：[README.md](README.md)

# The Golden Line（金色线路）

一段没有尽头的蒸汽火车旅程，穿过欧式乡村，就在一个浏览器标签页里，用 three.js 基于 WebGPU 构建。它从黄金时刻出发，经过日落驶入黄昏，沿途有麦田、湖泊、河流、松林、隧道、车站小镇和一座巨大的石砌高架桥，同时列车的灯光逐渐亮起。火车、土地、树木、水面、天空、蒸汽、声音和界面全部由代码生成。背后没有任何图片文件、3D 模型或音频录音。

![九张来自这段旅程的截图：黄金时刻的田野、车厢、高架桥、隧道出口和黄昏](media/reel.webp)

*九张来自影片的画面，由 `tools/render-video.mjs` 从运行中的构建逐帧绘制。没有任何合成，也没有任何修饰。*

<p align="center">
  <a href="https://starknightt.github.io/golden-line/"><img src="https://img.shields.io/badge/ride_it-live-e9b96b" alt="在线乘坐"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-e9b96b" alt="MIT 许可证"></a>
  <a href="https://github.com/StarKnightt/golden-line/stargazers"><img src="https://img.shields.io/github/stars/StarKnightt/golden-line?style=flat&color=e9b96b" alt="GitHub 星标"></a>
</p>

<p align="center">
  <a href="https://buymeacoffee.com/prasenx"><img src="https://raw.githubusercontent.com/StarKnightt/StarKnightt/main/assets/support/bmc-button.png" alt="请我喝杯咖啡" height="44"></a>&nbsp;&nbsp;<a href="https://github.com/sponsors/StarKnightt"><img src="https://raw.githubusercontent.com/StarKnightt/StarKnightt/main/assets/support/github-sponsor.svg" alt="赞助 GitHub" height="44"></a>
</p>

**在线体验：https://starknightt.github.io/golden-line/**

想要免操作录制，[`?director=1`](https://starknightt.github.io/golden-line/?director=1) 会自动在多个机位之间切换，并且不显示界面。

**阅读它最初的创作简报：[PROMPT.zh-CN.md](PROMPT.zh-CN.md)（英文原文：[PROMPT.md](PROMPT.md)）。** 英文原文未经编辑，包含构建过程中追加的全部要求。

它需要 WebGPU，因此请使用较新的 Chrome 或 Edge，并配备桌面级 GPU。它是在 RTX 4060 上构建和测量的。世界铺设和着色器编译期间会显示加载画面，在这张卡上从本地副本打开约需 10 秒。浏览器会在你首次点击或按键之前保持静音。

## 本地运行

在 Chrome 或 Edge 中打开 `index.html`。它是一个约 1.8 MB 的单文件，自带 three.js，可直接从磁盘运行。

要修改它：

```
git clone https://github.com/StarKnightt/golden-line.git
cd golden-line
pnpm install
pnpm dev        # 实时开发服务器
pnpm build      # 重新构建 index.html
```

GitHub Pages 从 `master` 提供根目录的 `index.html`，因此重新构建的文件推送后就会上线。如果页面引用了外部脚本或样式表，构建会失败。

![窗边座位：天鹅绒扶手椅、摆好餐具的桌子，田野从窗外掠过](media/02-window-seat.webp)

## 操作

| 按键或操作 | 作用 |
|---|---|
| **C** | 驾驶室。再按一次回到无人机视角。屏幕上会有一行小提示说明当前状态 |
| **D** | 导演模式：每隔几秒在机位之间切换，不显示界面 |
| **1** 到 **5** | 无人机追拍、轨旁、高架桥、窗边座位、隧道出口。再按一次重新构图 |
| 拖动，或点击以捕获鼠标 | 环顾四周（手动模式） |
| **W** / **S** | 加速 / 减速，从静止到 130 km/h。巡航速度为 65 |
| **H** 或相机按钮 | 拍照模式，隐藏界面。点击、轻触、H 或 Esc 恢复界面 |
| **M** 或扬声器按钮 | 声音开 / 关 |
| **?** | 再次显示按键说明 |

手动模式会显示时间与天气、下一站及其距离，以及车速。天气文字描述的是屏幕上的天空；背后并没有天气模拟。在触摸屏上可以拖动视角并使用两个按钮，但切换机位或改变车速需要键盘。

| URL 参数 | 效果 |
|---|---|
| `director=1` | 以导演模式启动 |
| `hud=0` | 不显示界面 |
| `cam=hero` | 从预设构图开始：`hero`、`drone`、`trackside`、`bridge`、`interior`、`tunnel`、`sunset`、`dusk`、`dusk-interior`、`cab` 或 `dusk-cab` |
| `time=0..1` | 起始时间：0 是黄金时刻，1 是蓝调时刻（默认 0.1） |
| `dayspeed=2` | 让一天过得更快 |

## 五个机位

创作简报称这是最重要的部分。

| 按键 | 机位 | 作用 |
|---|---|---|
| 1 | 无人机追拍 | 在机车前侧四分之一处环绕漂移，并逐渐升高，直到地面和树木不再遮挡火车 |
| 2 | 轨旁 | 在电报杆附近的铁轨旁低机位架设，机车驶近时逐渐拉宽，驶过时抖动 |
| 3 | 高架桥 | 在山谷中勘察 36 个视点，寻找一个能看到桥跨、让火车映衬天空与薄雾的位置 |
| 4 | 窗边座位 | 在布置齐全的沙龙车厢内有两个构图，乡野从窗外滑过 |
| 5 | 隧道出口 | 以越过洞口的距离为关键帧，因此任何速度下都能保持构图。黑暗中曝光打开，阳光下曝光收拢 |

**C** 会加入司机视角。驾驶室前窗是两个小舷窗，所以镜头像当年的司机一样从左侧探出身子，沿着锅炉望向远方线路。它随机车摇摆，并在每个钢轨接缝处颠一下。导演模式不会使用这个机位。

导演模式像一位电影剪辑师。它会提前挑好下一个镜头，如果那一段线路在别处，就先把那一段流式加载进来，准备好后切换（最多等七秒）。当高架桥或隧道出口即将自然出现时，它会把切换时机对准那个瞬间。

![高架桥，火车在薄雾山谷上方显得很小](media/03-bridge-over-the-valley.webp)

## 里面有什么

- **约 23,000 行 JavaScript**，分布在 `src/` 的 107 个文件中，不计空行和注释。
- **一条无尽的线路**，穿过七种地貌：田野、湖泊、松林、隧道、高架桥、河流和车站小镇。开头一段是手工排序的。之后顺序由种子打乱，而且每条隧道都会通向高架桥或湖泊。
- **火车：** 一台绿色的 4-6-0 特快机车，连杆会动，配一辆六轮煤水车和五节深红色客车。其中一节车厢有布置齐全的沙龙。其余车厢远处的车窗通过光线追踪，呈现出一个想象中的车厢内部。
- **铁路设施：** 道砟、枕木和钢轨，石砌高架桥，拱形石桥和板梁式跨河桥，砖衬隧道与琢石洞口，电报线、栅栏和农场。
- **车站小镇**，名字由程序生成，每个镇都有站台、站房、信号楼、水塔、臂板信号机、平交道口、煤气灯、房屋和一座教堂。
- **活物：** 中景里的秃鼻乌鸦、鹅和斑尾林鸽，以及车厢阳光光束中的尘埃。

## 工作原理

### 一条不断延伸的线路

世界是一串由种子决定的场景段落。Web Worker 以 200 米为单位构建地面，这些地块在火车前方 2.5 公里、后方 1.1 公里范围内流式加载。Worker 是经典的内联 Worker，因此单文件仍可从磁盘直接运行。浮动原点以 1,024 米为步长向前跳跃，所有世界空间纹理瓦片都会整除这段距离，所以跳跃时看不到任何东西在移动。

### GPU 上的草与树

每帧都有一个计算通道遍历三圈、共约 90,000 个世界固定候选单元，读取每个单元下生长着什么，并把存活者追加到间接绘制列表。摆放只取决于单元本身，所以不会出现游移，镜头切换的第一帧就是正确的。树木存放在一个存储缓冲区中，并以同样的方式剔除为精细、合并和 impostor 三个层级，每个阴影级联都有独立的投射者列表。Impostor 是加载时从八个方向拍摄的近景树木。

### 蒸汽

烟团在世界空间中从烟囱、汽缸排水阀和安全阀处诞生，因此会滞留在火车后方的空气里。它们的运动是随年龄变化的闭式解，这让镜头切换时可以在一步之内重建 7.2 秒的历史。所有烟团都是一次实例化绘制。它们的图集在加载时于 GPU 上进行光线步进，并从六个方向受光。整片烟羽有两张低分辨率贴图，一张从相机方向、一张朝向太阳，使烟羽作为一个整体着色，并在地面上投下阴影。

![从隧道驶入阳光](media/05-tunnel-exit.webp)

### 光、空气与水

一颗太阳驱动四级阴影，最远覆盖到 650 米，更远处山丘的长影则被烘焙进去。天空、距离雾、环境光和水面的天空反射都调用同一套大气函数，因此远处陆地会精确褪入它背后的颜色。远处的山脊线直接画进天空本身。画面经过 ACES 色调映射、泛光和 4x MSAA。湖泊与河流共用一个材质。唯一一张半分辨率平面镜面会分配给占据视野最大的水体，其他水体则反射解析天空。

### 昼夜时间

黄金时刻、日落、黄昏和蓝调时刻是一条统一的关键帧轨道，因此太阳、天空、雾气和灯光始终一致。从默认起点出发，大约七分半钟后进入完全黑暗。夜色维持一段时间后，当时钟在隧道内回拨到金色，火车会驶入一个新的傍晚。

![田野中的日落](media/07-sunset-in-the-fields.webp)

### 不用采样素材的声音

每一个采样和回声都在加载时于 Worker 中计算，并通过 Web Audio 播放。动轮每转一圈，引擎发出四次搏动。每根车轴越过钢轨接缝时，都会安排一声轨道咔嗒。风笛会在进隧道前、驶上高架桥时、接近车站时，以及偶尔在开阔乡野中响起。周围还有风声、滚动噪声、车厢的吱嘎声、随时辰变化的鸟鸣，以及光线消退时出现的蟋蟀声。

## 性能

在 RTX 4060 上，以 1920×1080 在无头 Chromium 中运行导演模式 150 秒，于 2026 年 11 月 29 日使用 `pnpm perf --seconds 150` 测量。表中是帧间隔时间，单位为毫秒；无头运行不受显示器刷新率锁定。

| 镜头 | 帧数 | 中位数 | 95 分位 | 99 分位 | 最差 | 超过 20 ms |
|---|---:|---:|---:|---:|---:|---:|
| 无人机追拍 | 5,484 | 7.6 | 9.6 | 10.3 | 16.7 | 0 |
| 轨旁 | 5,201 | 6.2 | 8.2 | 13.2 | 19.6 | 0 |
| 高架桥 | 3,906 | 6.9 | 8.5 | 10.2 | 39.2 | 3 |
| 窗边座位 | 4,937 | 6.0 | 8.1 | 13.3 | 21.2 | 1 |
| 隧道出口 | 2,457 | 7.0 | 8.6 | 10.2 | 48.8 | 3 |
| **全部** | **21,985** | **6.8** | **9.0** | **11.9** | **48.8** | **7** |

99 分位在 60 fps 允许的 16.7 ms 以内。有三帧超过 34 ms，最差的十二帧中没有一帧落在镜头切换上。GPU 时间中位数为 4.9 ms，95 分位为 7.0 ms。整轮运行峰值达到 400 次绘制调用和 550 万个三角形，共 18 次切换。它从黄金时刻开始，到日落初期结束，因此**这些数字没有覆盖黄昏**。

没有画质档位。唯一的自动调整是把高 DPI 屏幕裁向相当于 2560×1440 的像素量，但不会低于 1x 缩放。

![黄昏，前灯亮起](media/09-dusk-lights.webp)

## 还不够好的地方

一位独立评审在两轮中把每个机位与真实照片做了比较。第二轮发现六个主要问题：隧道镜头中有三个（布景、卡通化的驾驶室、看起来破损的砖石），开场和无人机视角中有两个（构图太薄、像扁平模型铁路），以及火车的影子看不见。最后一轮修复处理了全部六个问题。应所有者要求，之后没有再跑评审轮次，因此这些修复都没有经过独立确认。

与参考照片已知的差异：

- 蒸汽更柔和，撕裂感更弱。在隧道出口，有一部分蒸汽像一朵独立的云挂在拱洞下方。
- 隧道出口是一团明亮的金色爆发，而不是白茫茫的过曝，画面中也没有太阳圆盘。
- 火车的影子有清晰可辨的边缘，但不是机车的外轮廓。开场画面中有两三条长长的影子横过麦田。
- 从无人机视角看，道砟显得平滑，麦茬的行列也很规整。
- 在驾驶室近景中，乘务人员看起来像假人模特。
- 黄昏时从远处看，车厢窗户又小又暗，轨旁的天空也比参考照片更蓝。
- 车轮和装饰上的细亮线在实时乘坐中可能会闪烁。影片经过超采样，可以减轻这个问题。

它是在 Windows 上的 Chromium 中构建和测量的。没有移动版。

## 影片

`pnpm video` 会渲染 `sonnet-next-train.mp4`，一部 60 秒的影片，直接从乘坐本身逐帧绘制，不做屏幕录制。每张画面以 3840×2160 绘制，再缩放到 1920×1080，同时乘坐和它的着色器精确前进 1/60 秒。影片用 NVENC 以 60 fps 编码。音轨由实时声音引擎根据同一批帧离线渲染，然后调整到约 -14 LUFS。

同一次运行还会把每个镜头作为独立片段写入 `segments/`，并把每个镜头的 4K 静帧写入 `stills/`。视频文件和静帧不在仓库中。`segments/cut-list.txt` 包含切换时间，并说明如何在不重新编码的情况下去掉某些镜头。镜头列表在 `tools/film.json` 中。

## 工具

捕获和测试工具会在无头 Chromium 中驱动真实构建，并且拒绝在 NVIDIA GPU 以外的环境运行。它们是为 Windows 编写的。先用 `pnpm exec playwright install chromium` 安装一次它们使用的浏览器。

| 命令 | 作用 |
|---|---|
| `pnpm check` | 从固定机位截图，进行测量，并与参考照片并排放在 `.world-check/` 中。参考照片不在仓库中 |
| `pnpm perf --seconds 150` | 导演模式下的逐镜头帧计时 |
| `pnpm video` | 渲染影片。需要 PATH 中有带 NVENC 的 ffmpeg |
| `node tools/shot.mjs` | 快速截图；任何控制台错误或 WebGPU 警告都会以错误退出 |

## 目录结构

```
index.html      构建后的乘坐，单个自包含文件
src/
  main.js       启动、帧循环、URL 参数
  world/        无尽线路：布局、地形、轨道、城镇、流式 Worker
  render/       渲染器与泛光、大气、太阳与阴影、昼夜时间、浮动原点
  train/        机车、煤水车、客车、沙龙车厢、驾驶室
  structures/   轨道、高架桥、桥梁、隧道、车站小镇、线路旁设施
  vegetation/   GPU 草与小麦、树木与 impostor、芦苇
  water/        湖泊、河流、平面镜面
  effects/      蒸汽、鸟群、尘埃微粒
  camera/       五个机位、司机驾驶室与导演
  audio/        合成音轨
  ui/           控件与 HUD
  capture/      逐帧影片捕获
  core/         数学、噪声、种子随机数
tools/          捕获、检查、计时和影片脚本
media/          本页中的图片
```

## 零素材

`src/` 中没有任何地方使用 `TextureLoader`、`GLTFLoader`、`RGBELoader`、`AudioLoader`、`fetch`、`XMLHttpRequest`、`new Image` 或 `createImageBitmap`。`media/` 中的图片是乘坐的输出，不是它的输入。

## 它是如何构建的

Claude Sonnet Next 在 Claude Code 中根据 [PROMPT.zh-CN.md](PROMPT.zh-CN.md) 里的创作简报构建了它，并使用 [world-taste](https://github.com/StarKnightt/world-taste) 技能做艺术指导。世界是一列行驶在单线铁路上的老式客运列车，天空晴朗、飘着高而薄的云，山谷中有薄雾。方向是「黄金时刻的铁路」，各项参数为真实感 9、密度 8、生机 7。

创作简报要求对照真实照片进行最多五轮评审循环。应所有者要求，它在两轮后停止，结果列在上文。

## 致谢

使用 [three.js](https://threejs.org)（MIT）、Vite 和 Playwright 构建。

参考照片仅在构建过程中作为本地视觉目标使用。它们不属于乘坐的一部分，`refs/` 不会被提交或随包发布。全部来自 Wikimedia Commons（许可证文本：https://creativecommons.org/licenses/）：

| 参考 | 作者 | 许可证 |
|---|---|---|
| [Jacobite on Glenfinnan Viaduct 4](https://commons.wikimedia.org/wiki/File:Jacobite_on_Glenfinnan_Viaduct_4_20211024.jpg) | Daniel Kraft | CC BY-SA 3.0 |
| [Steam sunset at Peterborough, Nene Valley](https://commons.wikimedia.org/wiki/File:Steam_sunset_at_Peterborough,_Nene_Valley_-_panoramio.jpg) | Roger Carvell | CC BY 3.0 |
| [Jacobite on Glenfinnan Viaduct 1](https://commons.wikimedia.org/wiki/File:Jacobite_on_Glenfinnan_Viaduct_1_20211024.jpg) | Daniel Kraft | CC BY-SA 3.0 |
| [Vintage carriage, 3rd class](https://commons.wikimedia.org/wiki/File:Vintage_carriage,_3rd_class_(7819622068).jpg) | James Petts | CC BY-SA 2.0 |
| [Tunnel Merten 020](https://commons.wikimedia.org/wiki/File:Tunnel_Merten_020.jpg) | Olbertz | CC BY-SA 3.0 |
| [Sunset over Glenfinnan Viaduct](https://commons.wikimedia.org/wiki/File:Sunset_over_Glenfinnan_Viaduct,_Lochaber,_Scotland.JPG) | Tjdenholm | CC BY 4.0 |
| [Harvest Season](https://commons.wikimedia.org/wiki/File:Harvest_Season_(220341233).jpeg) | Christoph Wurst | CC BY-SA 3.0 |
| [Baureihe 35.1097 wieczór](https://commons.wikimedia.org/wiki/File:Baureihe_35.1097_wiecz%C3%B3r.jpg) | "120Hz USB type C HDMI cable cord" | CC0 |
| [60163 Tornado, 22 May 2010](https://commons.wikimedia.org/wiki/File:60163_Tornado,_22_May_2010_(6).jpg) | Paul Downey | CC BY 2.0 |
| [A passenger train crossing Ribblehead Viaduct](https://commons.wikimedia.org/wiki/File:A_passenger_train_crossing_Ribblehead_Viaduct_-_geograph.org.uk_-_2547386.jpg) | John Lucas | CC BY-SA 2.0 |

## 许可证

MIT。见 [LICENSE](LICENSE)。

由 [Prasenjit Nayak](https://prasen.dev)（[@prasenx](https://x.com/prasenx)）构建。
