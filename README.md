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
npm run dev      # http://127.0.0.1:5173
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
public/models/        GLB 模型放这里，命名 <车型id>.glb（如 dolphin.glb）
```

## 性能策略（首要要求）

空间版的教训是首屏就加载 three.js + 大 GLB，半天不渲染。本项目：

1. **首屏零 3D**：车辆卡先用纯 SVG 剪影占位（`CarPlaceholder`），不下载 three.js、不下 GLB。
2. **点击才加载**：点「进入 3D 舞台」后才 `defineAsyncComponent` + 动态 `import('three')`；
   GLB 从 `public/models/<id>.glb` 按需加载，加载失败回退程序化占位，不白屏。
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

## 模型许可说明（占位）

- 已知 8 款比亚迪（海鸥/海豚/海豹/驱逐舰05/宋PLUS DM-i/汉EV/元PLUS/唐）有本地 GLB 来源：
  原作者 Ddiaz Design，**CC BY-NC-SA 4.0（非商用、署名、相同方式共享）**，经开源项目 OverDrive 转换分发。
  GLB 文件尚未放入本仓库；放入 `public/models/` 前请逐款复核许可并在此登记作者/来源链接。
- 其余 7 款（海狮06EV/秦PLUS DM-i/星瑞/博越L/帝豪/银河E5/银河L7）暂无许可模型，用程序化占位并标注，
  不拿相近车型冒充。
- 真实照片画廊已接入：15 款车型各 1 张外观 + 1 张内饰（共 30 张），逐张核对车型，
  作者/许可/来源登记在 `src/data/photos.ts`，画廊页每张图下亦有署名与来源链接。
  29 张来自 Wikimedia Commons（CC BY-SA 4.0 / CC BY 4.0 / CC0 1.0）；
  驱逐舰05内饰 Commons 无图，为媒体图（autohome，经 ev.iphonemod.net 转载），
  仅个人学习（personal learning）使用。帝豪内饰为同车换标 Proton S70（右舵），
  元PLUS/银河E5 内饰为海外名 Atto 3 / EX5 同车图，均已在图注标注。
  照片压缩为 1200px WebP（单张 ≤ ~200KB）；因 GitHub 连接器快照推送只支持
  UTF-8 文件，仓库内以 base64 文本存于 `src/assets/photos/<车型id>/`，
  Vite 插件在 dev/build 时解码为 `photos/<车型id>/*.webp`，图片不进 JS bundle，
  页面 `loading=lazy`。

## 待办

- [ ] GLB 文件入仓与逐款许可登记、车漆材质映射
- [x] 真实照片画廊
- [ ] 第一人称座舱、轨迹、电子围栏（接同一状态机）
- [ ] MQTT over WebSocket 连 EMQX（阶段 B）
- [ ] FastAPI 云端 + Agent tool calling（阶段 C/D）

## Contributing

All commits, issues and pull requests in this repository are written in English. Please keep commit messages in Conventional Commits style (e.g. `feat: ...`, `fix: ...`, `ci: ...`) and reference the related issue where applicable.
