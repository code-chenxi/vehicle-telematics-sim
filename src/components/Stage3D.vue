<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useVehicleStore } from '../stores/vehicle'
import { GLB_MODELS, modelUrl } from '../data/models'

// 本组件经 defineAsyncComponent 懒加载；three.js 在此动态 import，首屏零负担。
// GLB 只在进入 3D 舞台后按需加载，Draco 解码器用本地打包文件（无外部 CDN）。
const store = useVehicleStore()
const host = ref<HTMLDivElement | null>(null)
const status = ref('正在加载 3D 引擎…')
let cleanup: (() => void) | null = null
let setPaint: ((hex: string) => void) | null = null

async function init() {
  if (!host.value) return
  const THREE = await import('three')
  const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js')
  const { DRACOLoader } = await import('three/examples/jsm/loaders/DRACOLoader.js')
  const { OrbitControls } = await import('three/examples/jsm/controls/OrbitControls.js')

  const renderer = new THREE.WebGLRenderer({ antialias: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75)) // 限像素比保帧率
  renderer.setSize(host.value.clientWidth, host.value.clientHeight)
  host.value.appendChild(renderer.domElement)

  const scene = new THREE.Scene()
  scene.background = new THREE.Color('#0d1117')
  const camera = new THREE.PerspectiveCamera(42, host.value.clientWidth / host.value.clientHeight, 0.1, 100)
  camera.position.set(5.2, 2.1, 5.6)
  const controls = new OrbitControls(camera, renderer.domElement)
  controls.target.set(0, 0.55, 0)
  controls.enableDamping = true

  scene.add(new THREE.HemisphereLight(0xdfeaff, 0x1a1d22, 1.15))
  const key = new THREE.DirectionalLight(0xffffff, 2.2)
  key.position.set(4, 6, 3)
  scene.add(key)
  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(5.5, 48),
    new THREE.MeshStandardMaterial({ color: '#161b23', roughness: 0.9 }),
  )
  ground.rotation.x = -Math.PI / 2
  scene.add(ground)

  // 车漆同步：占位车身材质 + GLB 里的 CarPaint 类材质一起跟随选色。
  // 海鸥模型的车漆材质名为 modelCP，其余为 CarPaint / Car_Paint / PCrPaint 等。
  const paint = new THREE.MeshPhysicalMaterial({ color: store.color.hex, metalness: 0.25, roughness: 0.32, clearcoat: 0.8 })
  const glbPaints: { color: InstanceType<typeof THREE.Color> }[] = []
  setPaint = (hex) => {
    paint.color.set(hex)
    for (const m of glbPaints) m.color.set(hex)
  }
  const isPaintMaterial = (name: string) =>
    /car_?paint|pcrpaint/i.test(name) || name === 'modelCP'

  const buildPlaceholder = () => {
    const g = new THREE.Group()
    const body = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.62, 1.82), paint)
    body.position.y = 0.62
    const cabin = new THREE.Mesh(
      new THREE.BoxGeometry(2.3, 0.55, 1.66),
      new THREE.MeshPhysicalMaterial({ color: '#22344a', metalness: 0.1, roughness: 0.15 }),
    )
    cabin.position.set(-0.15, 1.18, 0)
    g.add(body, cabin)
    const wheelGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.24, 28)
    const wheelMat = new THREE.MeshStandardMaterial({ color: '#14171c', roughness: 0.85 })
    for (const [x, z] of [[1.45, 0.82], [1.45, -0.82], [-1.45, 0.82], [-1.45, -0.82]] as const) {
      const w = new THREE.Mesh(wheelGeo, wheelMat)
      w.rotation.x = Math.PI / 2
      w.position.set(x, 0.34, z)
      g.add(w)
    }
    scene.add(g)
    status.value = `${store.model.name} · 程序化占位模型（${store.model.modelNote}）`
  }

  // Draco 解码器由 three examples 本地打包（相对模块 URL 解析，base 感知），无外部 CDN
  const draco = new DRACOLoader()

  const glb = GLB_MODELS[store.model.id]
  if (store.model.hasLocalModel && glb) {
    status.value = `正在加载 ${store.model.name} 本地 GLB… 0%`
    const loader = new GLTFLoader()
    loader.setDRACOLoader(draco)
    loader.load(
      modelUrl(store.model.id),
      (gltf) => {
        const car = gltf.scene
        // 自动缩放居中落地：车长归一到 4.6，中心对齐原点，轮底贴地
        const box = new THREE.Box3().setFromObject(car)
        const size = box.getSize(new THREE.Vector3())
        const scale = 4.6 / Math.max(size.x, size.z)
        car.scale.setScalar(scale)
        const fitted = new THREE.Box3().setFromObject(car)
        const center = fitted.getCenter(new THREE.Vector3())
        car.position.x -= center.x
        car.position.z -= center.z
        car.position.y -= fitted.min.y
        controls.target.set(0, (fitted.max.y - fitted.min.y) / 2, 0)
        // 收集车漆材质并同步当前选色
        const seen = new Set<string>()
        car.traverse((obj) => {
          const mesh = obj as InstanceType<typeof THREE.Mesh>
          if (!mesh.isMesh) return
          const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
          for (const m of materials) {
            if (isPaintMaterial(m.name) && 'color' in m && !seen.has(m.uuid)) {
              seen.add(m.uuid)
              glbPaints.push(m as { color: InstanceType<typeof THREE.Color> })
            }
          }
        })
        setPaint?.(store.color.hex)
        scene.add(car)
        status.value = `${store.model.name} · ${glb.title} · ${glb.author} · ${glb.license}`
      },
      (xhr) => {
        const pct = xhr.total > 0
          ? Math.min(100, Math.round((xhr.loaded / xhr.total) * 100))
          : Math.min(99, Math.round((xhr.loaded / glb.sizeBytes) * 100))
        status.value = `正在加载 ${store.model.name} 本地 GLB… ${pct}%`
      },
      () => buildPlaceholder(), // GLB 加载/解码失败时回退占位，不白屏
    )
  } else {
    buildPlaceholder()
  }

  let raf = 0
  const loop = () => { controls.update(); renderer.render(scene, camera); raf = requestAnimationFrame(loop) }
  loop()
  cleanup = () => {
    cancelAnimationFrame(raf)
    controls.dispose()
    draco.dispose()
    renderer.dispose()
    renderer.domElement.remove()
  }
}

onMounted(init)
onBeforeUnmount(() => cleanup?.())
watch(() => store.color.hex, (hex) => setPaint?.(hex))
</script>

<template>
  <div class="stage3d">
    <div ref="host" class="stage3d-host"></div>
    <p class="stage3d-status">{{ status }} · 拖拽旋转 / 滚轮缩放</p>
  </div>
</template>
