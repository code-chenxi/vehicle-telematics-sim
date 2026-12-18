<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useVehicleStore } from '../stores/vehicle'

import { createDrivingState, stepDriving, speedKmh, gearOf, type DriveInput } from '../services/driving'
export type { DriveInput }
const props = defineProps<{ input: DriveInput }>()
const store = useVehicleStore()
const host = ref<HTMLDivElement | null>(null)
const status = ref('正在加载第一人称座舱…')
let cleanup: (() => void) | null = null

async function init() {
  if (!host.value) return
  const THREE = await import('three')
  const renderer = new THREE.WebGLRenderer({ antialias: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75))
  renderer.setSize(host.value.clientWidth, host.value.clientHeight)
  host.value.appendChild(renderer.domElement)

  const scene = new THREE.Scene()
  scene.background = new THREE.Color('#87a8c8')
  scene.fog = new THREE.Fog('#87a8c8', 60, 220)
  const camera = new THREE.PerspectiveCamera(68, host.value.clientWidth / host.value.clientHeight, 0.05, 400)
  scene.add(new THREE.HemisphereLight(0xeaf2ff, 0x3a4a3a, 1.2))
  const sun = new THREE.DirectionalLight(0xffffff, 2.0)
  sun.position.set(30, 50, 20)
  scene.add(sun)

  // ---- 车外场景：地面网格 + 道路 + 路边物体（充电桩/加油站/树/楼，简单几何）----
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(600, 600),
    new THREE.MeshStandardMaterial({ color: '#4a6b4a', roughness: 1 }),
  )
  ground.rotation.x = -Math.PI / 2
  scene.add(ground)
  const grid = new THREE.GridHelper(600, 120, 0x6b8f6b, 0x557755)
  grid.position.y = 0.02
  scene.add(grid)
  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(9, 600),
    new THREE.MeshStandardMaterial({ color: '#2c2f36', roughness: 0.95 }),
  )
  road.rotation.x = -Math.PI / 2
  road.position.y = 0.04
  scene.add(road)
  const dashMat = new THREE.MeshBasicMaterial({ color: '#f5d76e' })
  for (let z = -290; z < 300; z += 8) {
    const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 3), dashMat)
    dash.rotation.x = -Math.PI / 2
    dash.position.set(0, 0.06, z)
    scene.add(dash)
  }
  const box = (w: number, h: number, d: number, color: string, x: number, z: number, y = h / 2) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color, roughness: 0.85 }))
    m.position.set(x, y, z)
    scene.add(m)
    return m
  }
  for (let i = 0; i < 40; i++) { // 树 + 路灯沿路两侧
    const z = -280 + i * 14
    for (const side of [-1, 1]) {
      box(0.25, 1.6, 0.25, '#5a4230', side * 7, z)
      const crown = new THREE.Mesh(new THREE.ConeGeometry(1.4, 3.2, 8), new THREE.MeshStandardMaterial({ color: '#2e6b34' }))
      crown.position.set(side * 7, 3.2, z)
      scene.add(crown)
      box(0.12, 5, 0.12, '#8a929e', side * 5.4, z + 7)
      box(1.2, 0.12, 0.3, '#dfe6ee', side * 4.9, z + 7, 5)
    }
  }
  for (let i = 0; i < 14; i++) box(10 + (i % 3) * 4, 8 + (i % 4) * 5, 10, i % 2 ? '#9db3c8' : '#b8c4d4', (i % 2 ? 1 : -1) * (22 + (i % 3) * 9), -260 + i * 40)
  // 充电桩站（左）与加油站（右）：站棚 + 设备柱
  const station = (x: number, z: number, color: string) => {
    box(12, 0.4, 9, color, x, z, 4.6)
    for (const dx of [-5, 5]) for (const dz of [-3.5, 3.5]) box(0.35, 4.6, 0.35, '#c8cfd8', x + dx, z + dz)
    for (let i = -1; i <= 1; i++) box(0.7, 1.5, 0.5, color, x + i * 3.4, z)
  }
  station(-13, -40, '#1f9d6b'); station(13, 30, '#d9534f'); station(-13, 110, '#1f9d6b'); station(13, -130, '#d9534f')

  // ---- 座舱（随车移动/转向的 group，相机在驾驶座眼睛位置）----
  const car = new THREE.Group()
  scene.add(car)
  const dark = new THREE.MeshStandardMaterial({ color: '#1c1f26', roughness: 0.7 })
  const trimMat = new THREE.MeshStandardMaterial({ color: '#2a2f3a', roughness: 0.5 })
  const addTo = (mesh: InstanceType<typeof THREE.Mesh>, x: number, y: number, z: number) => {
    mesh.position.set(x, y, z); car.add(mesh); return mesh
  }
  // 仪表台 + 机盖（前方 -Z）
  addTo(new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.28, 0.55), dark), 0, 0.92, -0.85)
  const hood = addTo(new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.1, 1.5),
    new THREE.MeshPhysicalMaterial({ color: store.color.hex, metalness: 0.25, roughness: 0.35, clearcoat: 0.7 })), 0, 0.86, -1.85)
  hood.rotation.x = 0.05
  // 前轮（机盖两侧可见）：转向角与方向盘同步，滚动随车速
  const frontWheels: { pivot: InstanceType<typeof THREE.Group>; spin: InstanceType<typeof THREE.Mesh> }[] = []
  for (const side of [-1, 1]) {
    const pivot = new THREE.Group()
    pivot.position.set(side * 0.84, 0.34, -1.5)
    const spin = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.24, 24),
      new THREE.MeshStandardMaterial({ color: '#14171c', roughness: 0.85 }))
    spin.rotation.z = Math.PI / 2
    const hubcap = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.26, 16),
      new THREE.MeshStandardMaterial({ color: '#9aa6b5', metalness: 0.6, roughness: 0.4 }))
    hubcap.rotation.z = Math.PI / 2
    spin.add(hubcap)
    pivot.add(spin)
    car.add(pivot)
    frontWheels.push({ pivot, spin })
  }
  // A 柱 + 挡风玻璃（半透明）+ 后视镜
  for (const side of [-1, 1]) {
    const pillar = addTo(new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.05, 0.09), dark), side * 0.78, 1.38, -0.92)
    pillar.rotation.x = 0.42; pillar.rotation.z = side * -0.12
  }
  const shield = addTo(new THREE.Mesh(new THREE.PlaneGeometry(1.55, 0.95),
    new THREE.MeshPhysicalMaterial({ color: '#bcd6f2', transparent: true, opacity: 0.14, roughness: 0.05 })), 0, 1.42, -0.95)
  shield.rotation.x = 0.42
  addTo(new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.11, 0.03), dark), 0, 1.72, -0.78)
  addTo(new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.09, 0.3), dark), 0, 1.86, -0.72) // 顶棚前沿

  // CanvasTexture 屏幕：仪表 / 中控 / HUD，与 Pinia 状态机同步
  const makeScreen = (w: number, h: number) => {
    const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h
    const tex = new THREE.CanvasTexture(canvas)
    return { canvas, ctx: canvas.getContext('2d')!, tex }
  }
  const cluster = makeScreen(512, 256)
  const clusterMesh = addTo(new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.21),
    new THREE.MeshBasicMaterial({ map: cluster.tex })), -0.38, 1.06, -0.72)
  clusterMesh.rotation.x = -0.18
  const center = makeScreen(640, 400)
  const centerMesh = addTo(new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.325),
    new THREE.MeshBasicMaterial({ map: center.tex })), 0.28, 1.12, -0.78)
  centerMesh.rotation.y = -0.16; centerMesh.rotation.x = -0.08
  const hud = makeScreen(512, 192)
  const hudMesh = addTo(new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.21),
    new THREE.MeshBasicMaterial({ map: hud.tex, transparent: true, depthWrite: false })), -0.38, 1.38, -0.98)
  hudMesh.rotation.x = 0.42

  // 方向盘：轮圈 + 辐条 + 中心，转向时绕自身轴转动
  const wheel = new THREE.Group()
  wheel.position.set(-0.38, 0.98, -0.52)
  wheel.rotation.x = -0.32
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.022, 12, 40), dark)
  wheel.add(rim)
  for (const a of [Math.PI / 2, Math.PI * 1.15, Math.PI * 1.85]) {
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.19, 0.03), trimMat)
    spoke.position.set(Math.cos(a) * 0.095, Math.sin(a) * 0.095, 0)
    spoke.rotation.z = a - Math.PI / 2
    wheel.add(spoke)
  }
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.05, 20), trimMat)
  hub.rotation.x = Math.PI / 2
  wheel.add(hub)
  car.add(wheel)

  const energyLabel = () => store.model.energy === 'ICE' ? `油量 ${Math.round(store.fuelPct)}%`
    : store.model.energy === 'PHEV' ? `电量 ${Math.round(store.soc)}% · 油量 ${Math.round(store.fuelPct)}%`
    : `电量 ${Math.round(store.soc)}%`
  const drawScreens = () => {
    const c = cluster.ctx
    c.fillStyle = '#0a0e16'; c.fillRect(0, 0, 512, 256)
    c.fillStyle = '#eef2f7'; c.textAlign = 'center'
    c.font = 'bold 110px system-ui'; c.fillText(String(Math.abs(Math.round(store.speedKmh))), 200, 140)
    c.font = '28px system-ui'; c.fillStyle = '#93a1b3'; c.fillText('km/h', 200, 185)
    c.font = 'bold 64px system-ui'; c.fillStyle = '#4da3ff'; c.fillText(store.gear, 400, 130)
    c.font = '30px system-ui'; c.fillStyle = '#7ee2a8'
    c.fillText(energyLabel(), 256, 232)
    cluster.tex.needsUpdate = true

    const m = center.ctx
    m.fillStyle = '#0d1524'; m.fillRect(0, 0, 640, 400)
    m.fillStyle = '#eef2f7'; m.textAlign = 'left'
    m.font = 'bold 44px system-ui'; m.fillText(store.model.name, 36, 70)
    m.font = '30px system-ui'; m.fillStyle = '#93a1b3'
    m.fillText(`${store.trim.name} · ${store.color.name}`, 36, 118)
    m.fillStyle = '#bcd9ff'; m.font = '34px system-ui'
    m.fillText(`续航 ${store.rangeLeft} km`, 36, 190)
    m.fillText(energyLabel(), 36, 245)
    m.fillText(`空调 ${store.climateOn ? `${store.cabinTemp}°C` : '关'} · ${store.locked ? '已锁车' : '未锁车'}`, 36, 300)
    m.fillStyle = '#5b6b80'; m.font = '24px system-ui'
    m.fillText('车机大屏（模拟）· WASD / 方向键驾驶', 36, 360)
    center.tex.needsUpdate = true

    hudMesh.visible = store.trim.hud
    if (store.trim.hud) {
      const h = hud.ctx
      h.clearRect(0, 0, 512, 192)
      h.fillStyle = 'rgba(120,220,255,0.95)'; h.textAlign = 'center'
      h.font = 'bold 84px system-ui'
      h.fillText(`${Math.abs(Math.round(store.speedKmh))}`, 180, 105)
      h.font = '30px system-ui'; h.fillText('km/h', 180, 150)
      h.font = 'bold 44px system-ui'; h.fillText(`续航 ${store.rangeLeft}km`, 380, 105)
      hud.tex.needsUpdate = true
    }
  }
  drawScreens()
  status.value = '第一人称座舱 · W/↑ 油门 S/↓ 刹车·倒车 A D 转向（或触屏按钮）'

  // ---- 驾驶物理：键盘 + 触屏输入（props.input），速度/挡位/能耗同步 store ----
  const keys = new Set<string>()
  const onKey = (down: boolean) => (e: KeyboardEvent) => {
    const k = e.key.toLowerCase()
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault()
    if (down) keys.add(k); else keys.delete(k)
  }
  const keyDown = onKey(true), keyUp = onKey(false)
  addEventListener('keydown', keyDown); addEventListener('keyup', keyUp)
  const onResize = () => {
    if (!host.value) return
    camera.aspect = host.value.clientWidth / host.value.clientHeight
    camera.updateProjectionMatrix()
    renderer.setSize(host.value.clientWidth, host.value.clientHeight)
  }
  addEventListener('resize', onResize)

  const drive = createDrivingState()
  let last = performance.now(), raf = 0, screenAt = 0, syncAt = 0, pendingM = 0
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop)
    const dt = Math.min(0.05, (now - last) / 1000); last = now
    pendingM += stepDriving(drive, {
      throttle: props.input.throttle || keys.has('w') || keys.has('arrowup'),
      brake: props.input.brake || keys.has('s') || keys.has('arrowdown'),
      left: props.input.left || keys.has('a') || keys.has('arrowleft'),
      right: props.input.right || keys.has('d') || keys.has('arrowright'),
    }, dt)
    car.position.set(drive.x, 0, drive.z)
    car.rotation.y = drive.heading
    wheel.rotation.z = drive.steer * 2.2
    for (const w of frontWheels) { w.pivot.rotation.y = drive.steer * 0.5; w.spin.rotation.x = drive.wheelSpin }

    // 相机 = 驾驶座眼睛位置，电动座椅前后/高低/靠背联动位置与俯仰
    const seat = store.seat
    const eye = new THREE.Vector3(-0.38, 1.22 + seat.height * 0.09, 0.08 - seat.foreAft * 0.16)
    camera.position.copy(eye.applyMatrix4(new THREE.Matrix4().makeRotationY(drive.heading)).add(car.position))
    const look = new THREE.Vector3(-0.38, 1.16 - seat.recline * 0.1, -6)
    camera.lookAt(look.applyMatrix4(new THREE.Matrix4().makeRotationY(drive.heading)).add(car.position))

    if (now - syncAt > 100) { // 10Hz 同步状态机 + 轨迹/能耗结算
      syncAt = now
      store.speedKmh = speedKmh(drive)
      store.gear = gearOf(drive)
      if (pendingM > 0.01) store.recordDrive(drive.x, drive.z, pendingM)
      pendingM = 0
    }
    if (now - screenAt > 200) { screenAt = now; drawScreens() }
    renderer.render(scene, camera)
  }
  raf = requestAnimationFrame(loop)

  cleanup = () => {
    cancelAnimationFrame(raf)
    removeEventListener('keydown', keyDown); removeEventListener('keyup', keyUp)
    removeEventListener('resize', onResize)
    scene.traverse((o) => {
      const mesh = o as InstanceType<typeof THREE.Mesh>
      if (mesh.isMesh) {
        mesh.geometry.dispose()
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
        for (const m of mats) { (m as { map?: { dispose(): void } }).map?.dispose(); m.dispose() }
      }
    })
    renderer.dispose()
    renderer.domElement.remove()
    store.speedKmh = 0; store.gear = 'P'
  }
}

onMounted(init)
onBeforeUnmount(() => cleanup?.())
</script>

<template>
  <div class="cockpit3d">
    <div ref="host" class="cockpit3d-host"></div>
    <p class="stage3d-status">{{ status }}</p>
  </div>
</template>
