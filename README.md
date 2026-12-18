# 车联网模拟（vehicle-telematics-sim）

[![CI](https://github.com/code-chenxi/vehicle-telematics-sim/actions/workflows/ci.yml/badge.svg)](https://github.com/code-chenxi/vehicle-telematics-sim/actions/workflows/ci.yml)

Vue 3 + TypeScript + Vite 车机大屏模拟前端。UI 沿用「车联网模拟」空间的车机大屏风格：
顶部状态栏、车辆/导航/音乐卡片桌面、常驻空调条、底部 Dock 应用页
（车辆 / 座舱 / 驾驶 / 导航 / 音乐 / 照片 / 远程·Agent / 选车），
主屏显眼「换车 · 全部15款」入口，选车按海洋网 / 王朝网 / 吉利燃油 / 吉利新能源四组。

> 所有车辆数据均为**模拟示意**，非真实车辆数据；款型/续航/油耗/车漆未逐项核官方配置。

## 启动

```bash
npm install
npm run dev      # http://127.0.0.1:5173/vehicle-telematics-sim/ (GitHub Pages base path)
npm run build    # 类型检查 + 生产构建到 dist/
npm run preview  # 预览生产构建
```

## 结构

```
src/
  main.ts / App.vue / style.css   入口与车机外壳（状态栏+空调条+Dock）
  components/  StatusBar / ClimateBar / Dock / CarPlaceholder(SVG占位) / Stage3D(懒加载)
  views/       HomeView(首屏) / PickerView / RemoteView / Pages(车辆/座舱/驾驶/导航/音乐/照片)
  stores/vehicle.ts   Pinia 车辆状态机（车型/款型/车漆/锁车/空调/指令回执）
  services/mqtt.ts    MQTT 接口层（本地模拟实现）
  services/agent.ts   自然语言意图解析（本地模拟，后期换模型 tool calling）
  data/vehicles.ts    15 款车型目录（模拟示意）
  data/models.ts      8 款 GLB 作者/许可/来源登记（7 款占位标注）
  assets/models/      GLB 以 base64 文本存 <车型id>.glb.b64，Vite 插件解码
```

## 性能策略（首要要求）

空间版的教训是首屏就加载 three.js + 大 GLB，半天不渲染。本项目：

1. **首屏零 3D**：车辆卡先用纯 SVG 剪影占位（`CarPlaceholder`），不下载 three.js、不下 GLB。
2. **点击才加载**：点「进入 3D 舞台」后才 `defineAsyncComponent` + 动态 `import('three')`；
   GLB 从 `models/<id>.glb`（base 路径下）按需加载并显示进度，Draco 解码器本地打包，
   加载失败回退程序化占位，不白屏。
3. **代码分割**：`vite.config.ts` 把 three 拆独立 chunk；非首屏页面（选车/远程/各应用页）全部懒加载。
4. **渲染限幅**：`pixelRatio` 上限 1.75；组件卸载时释放 renderer/controls。

## MQTT 预留

主题与 payload 与开发清单一致，当前为本地模拟实现（`LocalSimBus`），**未连接真实 broker**：

- `vehicle/{vin}/telemetry` 车辆上报（JSON）
- `vehicle/{vin}/event` 事件
- `vehicle/{vin}/cmd` 远程指令下发
- `vehicle/{vin}/cmd/ack` 车端回执

后期接 EMQX 时新增 MQTT over WebSocket 实现同一 `VehicleBus` 接口，UI 与状态机不改。

## 远程控制 / Agent

锁车、解锁、空调、鸣笛寻车、后备箱、车窗、车灯均可下发，模拟车端延迟回 ack 并生成回执列表。
Agent 入口支持自然语言（如「把空调开到 22 度」「锁车」），当前为本地关键词解析模拟。

## Model licenses

### 3D models (GLB)

8 BYD models ship a real GLB model: Seagull, Dolphin, Seal, Destroyer 05,
Song Plus DM-i, Han EV, Yuan Plus and Tang DM-i.

- **Original author:** Ddiaz Design (Sketchfab)
- **License: CC BY-NC-SA 4.0** — **non-commercial use only**, attribution
  required, derivatives must be shared under the same license.
- **Redistribution:** converted and Draco-compressed by the open-source
  OverDrive project (`yash-srivastava/Overdrive-release`, models-v1
  release); per-model title, source URL, size and sha256 are registered in
  `src/data/models.ts`, and the 3D stage shows author + license on screen.
- **Storage:** GLB files are committed as base64 text under
  `src/assets/models/<model-id>.glb.b64` (the GitHub connector snapshot
  push only carries UTF-8 files); the Vite plugin in `vite.config.ts`
  decodes them to `models/<model-id>.glb` in dev/build. Total decoded size
  is about 13.8 MB; models load lazily, never on the first screen.
- The other 7 models (Sealion 06 EV, Qin Plus DM-i, Geely Preface/Xingrui,
  Boyue L, Emgrand, Galaxy E5, Galaxy L7) have no downloadable licensed GLB
  and use the labelled procedural placeholder — no look-alike substitution.

This is a personal learning project. Do not use these models commercially.

### Photos

- Real photo gallery: 15 models x exterior + interior (30 photos), each
  checked against its source page; author/license/source registered in
  `src/data/photos.ts` and shown under every photo in the gallery.
  29 are from Wikimedia Commons (CC BY-SA 4.0 / CC BY 4.0 / CC0 1.0);
  the Destroyer 05 interior is a media photo (autohome, via
  ev.iphonemod.net), personal learning only. Emgrand interior is the
  rebadged Proton S70 (right-hand drive); Yuan Plus / Galaxy E5 interiors
  are the overseas Atto 3 / EX5, all noted in the captions.
  Photos are 1200px WebP (<= ~200 KB each), stored as base64 text under
  `src/assets/photos/<model-id>/` and decoded by the Vite plugin to
  `photos/<model-id>/*.webp` in dev/build; images stay out of the JS
  bundle and load with `loading=lazy`.

### GitHub Pages

`vite.config.ts` sets `base: '/vehicle-telematics-sim/'` (override with the
`VITE_BASE` environment variable, e.g. `VITE_BASE=/` for a root host).
Photo/model URLs are built from `import.meta.env.BASE_URL`, so the
app works under the Pages project sub-path and in local dev alike.

## UI / design system

Dark head-unit theme (DiLink / Flyme Auto inspired): deep-space gradient with
soft glows, frosted-glass cards (16-22px radius, hairline strokes, layered
shadows), restrained electric-blue/teal accent, large tabular instrument
numerals with small grey labels. The home vehicle card is a full-bleed real
exterior photo with gradient scrims and overlaid range/SOC/lock stats plus a
prominent "换车 · 全部15款" pill; navigation/music/shortcut cards share the
same language. Status bar, floating climate pill (big temperature readout +
custom slider) and floating Dock use the same glass; app pages share titles,
grouped cards and custom switches/sliders (no browser-default controls).
Icons are Lucide line icons (`lucide-vue-next`, imported per icon, tree-shaken;
no emoji/glyph icons). Motion is restrained (page fade/slide, hover lift,
press feedback) and honours `prefers-reduced-motion`. Layout is responsive
(desktop grid -> tablet 2-col -> phone single column, horizontally scrollable
Dock, safe-area padding) and the sticky bottom stack never covers content.
First screen still loads no three.js/GLB and photos stay `loading=lazy`.

## 待办

- [x] GLB 文件入仓与逐款许可登记、车漆材质映射
- [x] 真实照片画廊
- [ ] 第一人称座舱、轨迹、电子围栏（接同一状态机）
- [ ] MQTT over WebSocket 连 EMQX（阶段 B）
- [ ] FastAPI 云端 + Agent tool calling（阶段 C/D）

## Contributing

All commits, issues and pull requests in this repository are written in English. Please keep commit messages in Conventional Commits style (e.g. `feat: ...`, `fix: ...`, `ci: ...`) and reference the related issue where applicable.

## Roadmap / Releases

- v0.1.0 Previewable head-unit app
- v0.2.0 Licensed 3D models
- v0.3.0 First-person cockpit
- v0.4.0 Telematics backend
- v0.5.0 Reliable remote control
- v0.6.0 Agent vehicle control
- v1.0.0 Portfolio release
