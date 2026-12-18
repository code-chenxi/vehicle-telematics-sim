<script setup lang="ts">
import { defineAsyncComponent, onMounted, reactive, ref, watch } from 'vue'
import { Armchair, ChevronLeft, ChevronRight, Flame, Route, Trash2 } from 'lucide-vue-next'
import { useVehicleStore } from '../stores/vehicle'
import type { DriveInput } from '../components/Cockpit3D.vue'

// three.js 座舱懒加载：进入驾驶页才下载，首屏不回退
const Cockpit3D = defineAsyncComponent(() => import('../components/Cockpit3D.vue'))
const s = useVehicleStore()
const input = reactive<DriveInput>({ throttle: false, brake: false, left: false, right: false })
const bind = (key: keyof DriveInput) => ({
  onPointerdown: (e: PointerEvent) => { e.preventDefault(); input[key] = true },
  onPointerup: () => { input[key] = false },
  onPointerleave: () => { input[key] = false },
  onPointercancel: () => { input[key] = false },
})

// 轨迹小地图（2D canvas）：按轨迹包围盒自适应缩放
const minimap = ref<HTMLCanvasElement | null>(null)
function drawMinimap() {
  const cv = minimap.value
  if (!cv) return
  const ctx = cv.getContext('2d')!
  const W = cv.width, H = cv.height
  ctx.fillStyle = '#0a1220'; ctx.fillRect(0, 0, W, H)
  ctx.strokeStyle = 'rgba(120,150,190,.25)'
  for (let i = 1; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo((W / 4) * i, 0); ctx.lineTo((W / 4) * i, H); ctx.stroke()
    ctx.beginPath(); ctx.moveTo(0, (H / 4) * i); ctx.lineTo(W, (H / 4) * i); ctx.stroke()
  }
  const pts = s.tripPoints
  if (pts.length < 2) {
    ctx.fillStyle = '#8fa0b5'; ctx.font = '13px system-ui'; ctx.textAlign = 'center'
    ctx.fillText('行驶后显示轨迹', W / 2, H / 2)
    return
  }
  const xs = pts.map((p) => p.x), zs = pts.map((p) => p.z)
  const minX = Math.min(...xs), maxX = Math.max(...xs), minZ = Math.min(...zs), maxZ = Math.max(...zs)
  const scale = Math.min((W - 24) / Math.max(10, maxX - minX), (H - 24) / Math.max(10, maxZ - minZ))
  const px = (p: { x: number; z: number }) => [
    W / 2 + (p.x - (minX + maxX) / 2) * scale,
    H / 2 + (p.z - (minZ + maxZ) / 2) * scale,
  ] as const
  ctx.strokeStyle = '#2dd4bf'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath()
  pts.forEach((p, i) => { const [x, y] = px(p); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y) })
  ctx.stroke()
  const [sx, sy] = px(pts[0]); const [ex, ey] = px(pts[pts.length - 1])
  ctx.fillStyle = '#3ea6ff'; ctx.beginPath(); ctx.arc(sx, sy, 4, 0, 7); ctx.fill()
  ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.arc(ex, ey, 5, 0, 7); ctx.fill()
}
onMounted(drawMinimap)
watch(() => s.tripPoints.length, drawMinimap)
</script>

<template>
  <div class="drive">
    <div class="drive-head">
      <div><p class="eyebrow">Drive</p><h2>驾驶 · 第一人称座舱</h2></div>
      <div class="drive-stats">
        <strong>{{ Math.abs(s.speedKmh) }}</strong><span>km/h · {{ s.gear }} 挡</span>
        <span>续航 {{ s.rangeLeft }}km</span>
        <span v-if="s.model.energy !== 'ICE'">电量 {{ Math.round(s.soc) }}%</span>
        <span v-if="s.model.energy !== 'BEV'">油量 {{ Math.round(s.fuelPct) }}%</span>
        <span v-if="!s.trim.hud" class="dim">本款无 HUD</span>
      </div>
    </div>

    <Cockpit3D :input="input" />

    <div class="drive-controls">
      <div class="touch-pad">
        <button v-bind="bind('left')" aria-label="左转"><ChevronLeft :size="22" />左转</button>
        <button v-bind="bind('right')" aria-label="右转">右转<ChevronRight :size="22" /></button>
      </div>
      <div class="touch-pad">
        <button v-bind="bind('brake')">刹车</button>
        <button class="primary" v-bind="bind('throttle')">油门</button>
      </div>
    </div>

    <div class="drive-panels">
      <section class="drive-panel">
        <h3><Armchair :size="17" />电动座椅</h3>
        <label>前后 <input v-model.number="s.seat.foreAft" type="range" min="-1" max="1" step="0.05" :style="{ '--fill': `${(s.seat.foreAft + 1) * 50}%` }" /></label>
        <label>高低 <input v-model.number="s.seat.height" type="range" min="-1" max="1" step="0.05" :style="{ '--fill': `${(s.seat.height + 1) * 50}%` }" /></label>
        <label>靠背 <input v-model.number="s.seat.recline" type="range" min="-1" max="1" step="0.05" :style="{ '--fill': `${(s.seat.recline + 1) * 50}%` }" /></label>
        <button :disabled="!s.trim.seatHeat" @click="s.seatHeat = !s.seatHeat">
          <Flame :size="16" style="vertical-align:-3px" /> 座椅加热 {{ s.trim.seatHeat ? (s.seatHeat ? '开' : '关') : '本款不支持' }}
        </button>
      </section>
      <section class="drive-panel">
        <h3><Route :size="17" />轨迹 · {{ (s.tripDistanceM / 1000).toFixed(2) }} km</h3>
        <canvas ref="minimap" width="260" height="170" class="minimap"></canvas>
        <button class="ghost" @click="s.clearTrip(); drawMinimap()"><Trash2 :size="15" style="vertical-align:-2px" /> 清除轨迹</button>
      </section>
    </div>
  </div>
</template>
