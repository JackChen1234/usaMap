# 全球全景探索地图 · World Explorer

基于 **React + TypeScript + MapLibre GL + Electron** 构建的全球全景互动探索地图应用，支持 Web 端预览与 macOS / Windows 桌面端打包。集成了全球知名企业、高等院校、多联赛职业体育球队地理分布、实时比分赛程、全球气象雷达与多源地理编码检索。

## 核心功能

### 1. 多样式地图与空间图层
- **4 种底图风格**：
  - `3D 城市`：倾斜视角 + 立体建筑与地形视图（Esri / OpenFreeMap）
  - `街景详图`：高精度街道地图
  - `卫星影像`：真实航拍地貌与场馆俯瞰
  - `深色科技`：高对比度暗色数据视图
- **丰富的叠加图层**：美国州界与全球行政区划（`us-atlas` / `world-atlas` + `topojson-client`）、国旗标识、地理经纬参考线、晨昏线（昼夜分界）、热力图分布。

### 2. 全球实体标注与分类筛选
支持按类别与视口动态筛选全球兴趣点（POI）：
- **知名企业**：全球与北美科技、金融及各行业头部企业总部
- **知名高校**：全球与美国顶尖大学校园位置与简介
- **职业体育联盟**：覆盖 **NBA、WNBA、NFL、MLB、NHL、欧洲/国际足球、CBA / NBL 篮球、中超联赛（CSL）** 主场场馆与球队信息

### 3. 实时体育赛事与球队数据
- 接入 **ESPN API**，提供实时比分板（Scoreboard）、球队赛季赛程与战绩、联盟排名、伤病名单、球队大名单及球员详情弹窗。
- 支持在地图上直观展示对阵双方主场连线与距离。

### 4. 实时天气与气象雷达
- 接入 **Open-Meteo** 实时天气与城市气象标记。
- 接入 **RainViewer** 实时降水雷达图层叠加。

### 5. 实用地理工具
- **多源全球搜索与逆地理编码**：集成 ArcGIS、Photon、OpenStreetMap Nominatim 与维基百科摘要，支持中英文地点搜索与点击拾取。
- **距离与面积测量 HUD**：支持在地图上交互式测距与测面积。
- **定位与收藏路线**：支持浏览器 GPS / IP 定位、自定义收藏地点（本地持久化 `localStorage`）以及收藏点连线展示。

## 技术栈

- **前端框架**：React 19, TypeScript 5, Vite 6
- **样式方案**：Tailwind CSS 4, Lucide React
- **地图引擎**：MapLibre GL JS 5, TopoJSON Client, `us-atlas`, `world-atlas`
- **桌面端打包**：Electron, electron-builder

## 目录结构

```text
usaMap/
├── electron/
│   └── main.cjs                # Electron 主进程入口（窗口配置、权限与请求头处理）
├── scripts/
│   └── pack.sh                 # macOS / Windows 一键打包脚本
├── src/
│   ├── components/             # 地图画布、侧边栏、搜索栏、图层面板、比分板、测距 HUD 等组件
│   ├── data/                   # 企业、高校、体育球队、热点区域与地理静态数据
│   ├── services/               # 地理编码、定位、ESPN 体育数据、Open-Meteo/RainViewer 天气服务
│   ├── types/                  # TypeScript 类型定义
│   ├── utils/                  # 地理计算、时区处理、底图样式与弹窗工具
│   ├── App.tsx                 # 应用主状态与布局
│   └── main.tsx                # 前端入口
├── index.html
├── package.json
├── vite.config.ts
└── tsconfig.json
```

## 快速开始

### 环境要求
- Node.js 20+（项目 `.tool-versions` 指定为 Node.js 26.7.0，兼容 Node.js 20/22+）
- npm

### 安装依赖

```bash
npm install
```

### 本地开发（Web）

```bash
npm run dev
```

### 构建与预览

```bash
npm run build
npm run preview
```

## 桌面端打包（Electron）

项目内置了 `electron-builder` 配置及打包脚本 `scripts/pack.sh`，产物输出至 `release/` 目录：

```bash
# 打包 macOS (.dmg / mac-arm64)
npm run pack:mac

# 打包 Windows x64 (.exe 安装包与便携版)
npm run pack:win
# 或
npm run pack:exe

# 同时打包 macOS 与 Windows x64
npm run pack:all
```

脚本支持附加参数：

```bash
# 打包前清理 release/ 目录
./scripts/pack.sh all --clean

# 跳过 npm run build，复用已有 dist/ 直接打包
./scripts/pack.sh mac --skip-build
```

## 外部数据源说明

本应用部分实时功能依赖以下公开第三方服务，使用时需保持网络连接：
- **地图瓦片与矢量底图**：Esri ArcGIS Online、OpenFreeMap
- **地理编码与百科**：ArcGIS Geocode、Photon、OpenStreetMap Nominatim、Wikipedia API
- **气象与雷达**：Open-Meteo、RainViewer
- **体育数据**：ESPN Public API
- **IP 定位回退**：GeoJS、ipwho.is
