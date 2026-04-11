# 大理 3D - 风花雪月

> 浏览器中的大理，用 Three.js 重建苍山洱海间的第一人称 3D 体验。

一个基于 Three.js 的程序化 3D 场景，还原云南大理的经典风光：**风**（下关风）、**花**（上关花）、**雪**（苍山雪）、**月**（洱海月）。所有建筑和地形均由代码生成，无需外部 3D 模型。

![欢迎界面](docs/welcome.png)

## 场景一览

### 洱海 Erhai Lake

程序化水面，实时反射天空颜色和太阳方向。采用 Three.js Water 插件，搭配法线贴图模拟真实波纹。湖水呈蓝绿色，还原洱海真实的色泽。

![洱海](docs/erhai-lake.png)

### 大理古城 Dali Old Town

白族风格建筑群：白墙灰瓦、双层翘角飞檐、朱红雕花门、木格花窗、彩绘壁画。中央八角亭、石板主街、城门楼阁、红灯笼点缀。5x5 街区网格，每栋建筑随机变化尺寸和细节。

![古城](docs/old-town.png)

### 崇圣寺三塔 Three Pagodas

主塔 16 层，两座副塔各 10 层，八角形截面逐层收分，金色塔刹。青砖塔身、深灰飞檐、石砌院落平台、倒影池。

![三塔](docs/three-pagodas.png)

### 苍山 Cangshan Mountain

十九峰连绵起伏，雪线以下翠绿、以上皑皑白雪。山间云雾飘动，随昼夜明暗变化。雪线设置在海拔 85m 以上，过渡带窄而分明，突出苍山雪的壮丽。

![苍山](docs/cangshan.png)

## 功能特性

- **日夜循环** — 基于大理纬度（25.6N）的太阳弧线计算，完整昼夜交替（10 分钟一个周期）
- **洱海月** — 月球随太阳对侧弧线运动，带光晕效果，夜间可见
- **星空** — 3000 颗星星，日落渐显，日出渐隐
- **雾气过渡** — 清晨橙色薄雾 → 正午蓝天雾 → 黄昏暖霞 → 深夜暗蓝
- **第一人称漫游** — WASD 移动 + 鼠标环顾 + Shift 加速，跟随地形起伏
- **环境音效** — 程序化生成的风声和鸟鸣（Web Audio API）
- **HUD 界面** — 游戏时钟、当前位置识别、小地图

## 快速开始

```bash
# 安装依赖
bun install

# 启动开发服务器
bun run dev
```

浏览器打开 `http://localhost:5173`，点击 **"进入大理"** 进入第一人称模式。

## 操作方式

| 按键 | 功能 |
|------|------|
| W / A / S / D | 前后左右移动 |
| 鼠标 | 环顾四周 |
| Shift | 加速跑 |
| ESC | 暂停 / 释放鼠标 |

## 技术栈

| 技术 | 用途 |
|------|------|
| [Three.js](https://threejs.org/) 0.183 | 3D 渲染、Water/Sky 插件、PointerLockControls |
| [Vite](https://vitejs.dev/) 7 | 开发服务器与构建工具 |
| [Howler.js](https://howlerjs.com/) 2 | 音频播放 |

所有几何体均为程序化生成，无需外部 3D 模型文件。

## 项目结构

```
src/
  main.js                # 入口：渲染器、场景、游戏循环、HUD、小地图
  style.css              # 全屏画布 + UI 覆盖层样式
  world/
    terrain.js           # 程序化地形（SimplexNoise + 顶点着色）
    water.js             # 洱海湖面（Water 插件 + 法线贴图）
    sky.js               # 天空 + 日夜循环 + 月亮 + 星空
    vegetation.js        # InstancedMesh 松树 + 柳树
  landmarks/
    three-pagodas.js     # 程序化三塔（逐层收分八角塔）
    old-town.js          # 程序化白族古城
  player/
    controls.js          # PointerLockControls + WASD + 地形跟随
  audio/
    ambient.js           # 程序化风声与鸟鸣
    spatial.js           # Three.js 空间音效
```

## 地形生成

- 2000x2000 世界，256x256 网格分段
- SimplexNoise 多层叠加生成自然地形
- 椭圆形湖盆雕刻（中心 0,-200，半径 350）
- 古城区域地形整平（中心 -100,100，半径 120）
- 苍山十九峰：8 个高斯峰叠加 + 山脊噪声
- 顶点着色按海拔分层：沙地 → 草绿 → 棕色岩壁 → 白雪

## License

MIT
