# 玫瑰礼盒 360° 全景查看器

电商详情页的 360° 可交互玫瑰礼盒展示组件。基于 Three.js 实现，支持 DRACO 压缩 glTF、主题切换、热点交互、自动旋转等特性。

---

## 功能特性

-  **中央 glTF 礼盒模型**：加载单个 glTF/GLB 模型文件，支持 DRACO 几何压缩
-  **三套主题**：经典红、粉金、午夜蓝，点击场景热点或侧边按钮一键切换
-  **贴图/材质切换**：腰封、丝带、贺卡贴图由配置表驱动，**不重复加载几何体**
-  **交互**：
   - 自动慢速旋转（无人操作时）
   - 鼠标/触摸拖拽带惯性阻尼
   - 鼠标滚轮缩放
   - 双击（或双指轻点）平滑复位视角
-  **加载策略**：加载失败自动重试 3 次，带进度条与重试提示
-  **可配置**：模型 CDN 前缀、DRACO 解码路径通过环境变量配置
-  **Docker 部署**：docker-compose + nginx 提供静态资源服务

---

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 放入模型文件

将导出的礼盒 glTF 模型文件（建议使用 `.glb` + DRACO 压缩）放入：

```
public/models/giftbox.glb
```

> 文件名可在 [src/config/hotspots.js](src/config/hotspots.js) 的 `MODEL_CONFIG.url` 中修改。

DRACO 解码器文件放入：

```
public/draco/
   ├── draco_decoder.js
   ├── draco_decoder.wasm
   └── draco_wasm_wrapper.js
```

> Three.js 官方 DRACO 解码器可在 `node_modules/three/examples/jsm/libs/draco/` 目录找到。

贴图文件按主题分别放入：

```
public/textures/
   ├── classic-red/
   │   ├── waistband.png
   │   ├── ribbon.png
   │   └── card.png
   ├── pink-gold/
   │   ├── waistband.png
   │   ├── ribbon.png
   │   └── card.png
   └── midnight-blue/
       ├── waistband.png
       ├── ribbon.png
       └── card.png
```

### 3. 启动开发服务器

```bash
npm run dev
```

浏览器打开 http://localhost:5173

### 4. 生产构建

```bash
npm run build
```

构建产物输出至 `dist/` 目录。

---

## Docker 部署

```bash
# 先执行一次生产构建
npm run build

# 启动 nginx 容器
docker-compose up -d
```

访问 http://localhost:8080

容器内已启用 gzip，模型/贴图使用 30 天强缓存。

---

## 环境变量

复制 `.env.example` 为 `.env` 后修改：

| 变量名 | 默认值 | 说明 |
|--------|--------|------|
| `VITE_MODEL_CDN_PREFIX` | `/models/` | 模型文件 URL 前缀，可以换成 CDN 地址（如 `https://cdn.example.com/models/`） |
| `VITE_DRACO_DECODER_PATH` | `/draco/` | DRACO 解码器文件路径前缀 |

---

## 项目结构

```
├── index.html                     # 入口 HTML
├── vite.config.js                 # Vite 配置
├── package.json
├── docker-compose.yml             # Nginx 容器
├── nginx.conf                     # Nginx 配置（gzip/缓存）
├── .env / .env.example            # 环境变量
├── public/
│   ├── models/                    # glTF/GLB 模型
│   ├── draco/                     # DRACO 解码器
│   └── textures/                  # 主题贴图
└── src/
    ├── main.js                    # 入口
    ├── config/
    │   ├── themes.js              # 三套主题颜色/贴图配置
    │   └── hotspots.js            # 热点坐标、网格映射、相机参数
    ├── core/
    │   ├── SceneManager.js        # 场景/相机/灯光/渲染器
    │   ├── ModelLoader.js         # glTF 加载（DRACO + 进度 + 3次重试）
    │   ├── MaterialManager.js     # 材质/贴图切换（不重载几何体）
    │   ├── CameraController.js    # 自动旋转、拖拽惯性、双击复位
    │   └── HotspotManager.js      # 热点渲染与点击事件
    └── styles/
        └── main.css
```

---

## 替换 glTF 模型

### 1. 模型文件

替换 `public/models/giftbox.glb` 为你自己的模型文件。建议：

- **格式**：`.glb`（单文件二进制）
- **压缩**：使用 Blender 或 glTF Transform 导出时开启 **DRACO 几何压缩**
- **坐标系**：Y 轴朝上，模型底部对齐 y=0 平面，整体尺寸建议包围盒在 ±2 个单位内
- **命名**：各部件 Mesh 命名遵循下表（大小写不敏感，包含关键字即可），可通过 `meshMapping` 自定义：

### 2. 网格（Mesh）命名映射

在 [src/config/hotspots.js](src/config/hotspots.js) 中修改 `MODEL_CONFIG.meshMapping`：

```js
meshMapping: {
  boxBody:   ['Box', 'BoxBody', 'Cube', 'GiftBox'],   // 礼盒本体
  waistband: ['Waistband', 'Belt', 'Band', 'Wrapper'], // 腰封
  ribbon:    ['Ribbon', 'Bow', 'Tie'],                 // 丝带/蝴蝶结
  card:      ['Card', 'GreetingCard', 'Tag', 'Label'], // 贺卡/标签
  roses:     ['Rose', 'Roses', 'Flower', 'Petal'],     // 玫瑰/花瓣
  leaves:    ['Leaf', 'Leaves', 'Stem']                // 叶子/花茎
}
```

**匹配规则**：只要 Mesh 的 `name` 属性 **包含** 数组中的任意字符串（忽略大小写），即归入该分类。未匹配到的放入 `other`，使用默认材质。

> 切换主题时只会替换上述分类 Mesh 的材质（颜色/贴图），**几何体不会被重新加载**，因此切换流畅无卡顿。

### 3. 模型大小/位置适配

若模型过大或位置偏移，修改 [src/config/hotspots.js](src/config/hotspots.js) 中的 `CAMERA_CONFIG`：

```js
CAMERA_CONFIG: {
  initialPosition: { x: 0, y: 1.2, z: 3.5 },  // 相机初始位置
  initialTarget:   { x: 0, y: 0.5, z: 0 },    // 相机看向的目标点
  minDistance: 2.0,                           // 缩放最近距离
  maxDistance: 8.0,                           // 缩放最远距离
  minPolarAngle: 0.2,                         // 俯视最小角度（弧度）
  maxPolarAngle: Math.PI / 2 - 0.05           // 俯视最大角度（不能钻到地面下）
}
```

---

## 替换热点坐标

热点配置在 [src/config/hotspots.js](src/config/hotspots.js) 的 `HOTSPOTS` 数组：

```js
HOTSPOTS = [
  {
    id: 'theme-classicRed',   // 唯一 ID
    name: '经典红',           // tooltip 文字
    theme: 'classicRed',      // 点击后切换的主题 ID（对应 THEMES 中的 key）
    position: { x: -1.2, y: 0.8, z: 0.5 },  // 3D 世界坐标
    icon: '🌹'                 // 显示的 Emoji 图标
  },
  // ...
]
```

### 获取热点坐标的方法

1. **开发辅助法**：启动开发服务器，在浏览器控制台输入（或在 main.js 临时加入）：

   ```js
   // 鼠标点击场景位置，控制台打印该点的世界坐标
   window.__debugPick = true;
   ```

   或者在 [src/core/SceneManager.js](src/core/SceneManager.js) 中临时添加如下代码：

   ```js
   const raycaster = new THREE.Raycaster();
   const mouse = new THREE.Vector2();
   this.renderer.domElement.addEventListener('click', (e) => {
     const rect = this.renderer.domElement.getBoundingClientRect();
     mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
     mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
     raycaster.setFromCamera(mouse, this.camera);
     const hit = raycaster.intersectObjects(this.scene.children, true)[0];
     if (hit) console.log('点击坐标:', hit.point);
   });
   ```

   点击模型上想要放置热点的位置，将控制台输出的 `{x, y, z}` 抄回配置即可。

2. **Blender 直接读取**：在 Blender 中选中模型上对应点（或放置一个 Empty 物体），直接读取其世界坐标。

### 热点类型

- **主题切换**：配置 `theme` 字段，值对应 `src/config/themes.js` 中 `THEMES` 的 key
- **信息弹窗**：配置 `type: 'info'`，点击时触发 `onInfo` 回调，可在 [src/main.js](src/main.js) 中自定义弹窗内容

---

## 新增/修改主题

编辑 [src/config/themes.js](src/config/themes.js)，在 `THEMES` 对象中增加或修改条目：

```js
yourTheme: {
  id: 'yourTheme',
  name: '主题显示名',
  primaryColor: 0xff00ff,                // 主题色（用于按钮、热点边框等）
  accentColor: 0xffff00,                 // 辅助色
  bgGradient: ['#1a001a', '#3d003d'],    // 背景渐变 [顶部色, 底部色]
  textures: {
    waistband: '/textures/your-theme/waistband.png',  // 腰封贴图（可选，无则用纯色）
    ribbon:    '/textures/your-theme/ribbon.png',     // 丝带贴图（可选）
    card:      '/textures/your-theme/card.png'        // 贺卡贴图（可选）
  },
  materials: {
    box:       { color: 0xffffff, roughness: 0.35, metalness: 0.1 },
    waistband: { color: 0xff00ff, roughness: 0.5,  metalness: 0.0 },
    ribbon:    { color: 0xffff00, roughness: 0.3,  metalness: 0.8 },
    card:      { color: 0xfdf5e6, roughness: 0.6,  metalness: 0.0 },
    roses:     { color: 0xff00ff, roughness: 0.3,  metalness: 0.0 },
    leaves:    { color: 0x2d5a27, roughness: 0.8,  metalness: 0.0 }
  }
}
```

- `textures` 中某项留空（或文件加载失败）会自动回退到 `materials` 中的纯色材质。
- 记得同时在 `HOTSPOTS` 配置中为新主题添加一个热点按钮。

---

## 自定义交互参数

在 [src/config/hotspots.js](src/config/hotspots.js) 的 `ANIMATION_CONFIG`：

```js
ANIMATION_CONFIG: {
  autoRotateSpeed: 0.3,      // 自动旋转速度（弧度/秒），0 则不自动转
  dragDamping: 0.92,         // 拖拽惯性阻尼系数（0.85~0.98，越大惯性越强）
  minDragVelocity: 0.001,    // 惯性停止阈值
  doubleTapDelay: 250        // 移动端双击判定时间窗口（毫秒）
}
```

---

## 常见问题

**Q: 模型显示为黑色？**
A: 检查模型是否带正确的 UV 和法线。如果模型没有材质，本项目会按命名规则自动赋予 MeshStandardMaterial。

**Q: 热点不显示或位置不对？**
A: 热点只有在 `0 < z < 1` 的视锥内才会渲染。请检查世界坐标是否在相机可见范围内，以及朝向是否正确。

**Q: 切换主题后贴图没变化？**
A: 1. 确认贴图路径可访问（浏览器 DevTools → Network）；2. 确认 Mesh 命名命中了 `meshMapping`（DevTools 控制台输入 `window.__meshes` 查看分类结果）。

**Q: 移动端滚动页面时会误触发旋转？**
A: `touch-action: none` 已加在 canvas 上，若仍冲突可以将 viewer 高度固定或加外层容器隔离。

---

## License

MIT
