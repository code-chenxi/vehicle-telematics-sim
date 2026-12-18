<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useVehicleStore } from '../stores/vehicle'

// 本组件经 defineAsyncComponent 懒加载；three.js 在此动态 import，首屏零负担。
const store = useVehicleStore()
const host = ref<HTMLDivElement | null>(null)
const status = ref('正在加载 3D 引擎…')
let cleanup: (() => void) | null = null
let setPaint: ((hex: string) => void) | null = null

async function init() {
  if (!host.value) return
  const THREE = await import('three')
  const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js')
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

  const paint = new THREE.MeshPhysicalMaterial({ color: store.color.hex, metalness: 0.25, roughness: 0.32, clearcoat: 0.8 })
  setPaint = (hex) => paint.color.set(hex)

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

  if (store.model.hasLocalModel) {
    status.value = `正在加载 ${store.model.name} 本地 GLB…`
    new GLTFLoader().load(
      `/models/${store.model.id}.glb`,
      (gltf) => { scene.add(gltf.scene); status.value = `${store.model.name} · ${store.model.modelNote}` },
      undefined,
      () => buildPlaceholder(), // 模型文件未放入 public/models 时回退占位，不白屏
    )
  } else {
    buildPlaceholder()
  }

  let raf = 0
  const loop = () => { controls.update(); renderer.render(scene, camera); raf = requestAnimationFrame(loop) }
  loop()
  cleanup = () => { cancelAnimationFrame(raf); controls.dispose(); renderer.dispose(); renderer.domElement.remove() }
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
