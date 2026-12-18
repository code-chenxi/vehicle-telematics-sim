<script setup lang="ts">
import { defineAsyncComponent, ref } from 'vue'
import {
  AppWindow, Armchair, Box, Car, CircleGauge, Disc3, Flame, House,
  Lightbulb, Lock, LockOpen, MapPin, Music, Navigation, Pause, Play, Sun,
} from 'lucide-vue-next'
const GalleryView = defineAsyncComponent(() => import('./GalleryView.vue'))
const DriveView = defineAsyncComponent(() => import('./DriveView.vue'))
import { useVehicleStore } from '../stores/vehicle'
import type { Page } from '../components/Dock.vue'

defineProps<{ page: Page }>()
const s = useVehicleStore()
const playing = ref(false)
const hudOn = ref(false)
</script>

<template>
  <section class="page">
    <template v-if="page === 'vehicle'">
      <p class="eyebrow">Vehicle</p>
      <div class="page-title"><h2>{{ s.model.brand }} {{ s.model.name }}</h2><span class="dim">{{ s.model.group }} · {{ s.color.name }}</span></div>
      <div class="trim-row" role="tablist" aria-label="款型">
        <button
          v-for="(t, i) in s.model.trims" :key="t.name"
          :class="{ sel: i === s.trimIndex }" @click="s.trimIndex = i"
        >{{ t.name }}</button>
      </div>
      <ul class="feature-list">
        <li>
          <CircleGauge :size="20" :stroke-width="1.8" />
          <span class="grow">HUD 台显</span>
          <span class="state" :class="{ ok: s.trim.hud }">{{ s.trim.hud ? '支持' : '本款不支持' }}</span>
          <button
            v-if="s.trim.hud" class="switch" :class="{ on: hudOn }"
            role="switch" :aria-checked="hudOn" aria-label="HUD 台显" @click="hudOn = !hudOn"
          ><i /></button>
        </li>
        <li>
          <Flame :size="20" :stroke-width="1.8" /><span class="grow">座椅加热</span>
          <span class="state" :class="{ ok: s.trim.seatHeat }">{{ s.trim.seatHeat ? '支持' : '本款不支持' }}</span>
          <button
            class="switch" :class="{ on: s.seatHeat }" :disabled="!s.trim.seatHeat"
            role="switch" :aria-checked="s.seatHeat" aria-label="座椅加热" @click="s.seatHeat = !s.seatHeat"
          ><i /></button>
        </li>
        <li>
          <Armchair :size="20" :stroke-width="1.8" /><span class="grow">座椅按摩</span>
          <span class="state" :class="{ ok: s.trim.seatMassage }">{{ s.trim.seatMassage ? '支持' : '本款不支持' }}</span>
        </li>
        <li>
          <Sun :size="20" :stroke-width="1.8" /><span class="grow">天窗</span>
          <span class="state" :class="{ ok: s.trim.sunroof }">{{ s.trim.sunroof ? '支持' : '本款不支持' }}</span>
        </li>
        <li>
          <Box :size="20" :stroke-width="1.8" /><span class="grow">3D 模型</span>
          <span class="state">{{ s.model.modelNote }}</span>
        </li>
      </ul>
      <div v-if="hudOn && s.trim.hud" class="hud">
        <span>HUD</span><strong>{{ Math.round(s.speedKmh) }}</strong><span>km/h · {{ s.gear }} 挡 · 续航 {{ s.rangeLeft }}km</span>
      </div>
    </template>

    <template v-else-if="page === 'cabin'">
      <p class="eyebrow">Cabin</p>
      <div class="page-title"><h2>座舱</h2></div>
      <div class="shortcut-grid">
        <button @click="s.sendCommand('windows', '车窗控制')">
          <AppWindow :size="21" :stroke-width="1.8" />车窗<small>{{ s.windowsOpen ? '已开启' : '已关闭' }}</small>
        </button>
        <button @click="s.sendCommand('lights', '车灯控制')">
          <Lightbulb :size="21" :stroke-width="1.8" />车灯<small>{{ s.lightsOn ? '已开启' : '已关闭' }}</small>
        </button>
        <button :disabled="!s.trim.seatHeat" @click="s.seatHeat = !s.seatHeat">
          <Flame :size="21" :stroke-width="1.8" />座椅加热
          <small>{{ s.trim.seatHeat ? (s.seatHeat ? '已开启' : '已关闭') : '本款不支持' }}</small>
        </button>
        <button @click="s.sendCommand(s.locked ? 'unlock' : 'lock', s.locked ? '解锁' : '锁车')">
          <component :is="s.locked ? LockOpen : Lock" :size="21" :stroke-width="1.8" />
          {{ s.locked ? '解锁' : '锁车' }}<small>{{ s.locked ? '当前已锁车' : '当前已解锁' }}</small>
        </button>
      </div>
      <p class="dim">空调在底部常驻条调节。</p>
    </template>

    <template v-else-if="page === 'drive'">
      <DriveView />
    </template>

    <template v-else-if="page === 'nav'">
      <p class="eyebrow">Navigation</p>
      <div class="page-title"><h2>导航</h2><span class="dim">模拟</span></div>
      <div class="nav-map big">
        <svg class="nav-route" viewBox="0 0 800 340" preserveAspectRatio="none" aria-hidden="true">
          <path d="M60 300 C220 280 260 150 420 168 S640 96 688 62" fill="none"
            stroke="#2dd4bf" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 10" />
          <circle cx="60" cy="300" r="7" fill="#3ea6ff" />
        </svg>
        <MapPin class="pin" :size="34" :stroke-width="1.8" />
      </div>
      <div class="nav-eta"><strong>32</strong><span>分钟到家</span><span class="dim">· 公司 18 分钟（模拟数据）</span></div>
      <p class="dim"><House :size="14" style="vertical-align:-2px" /> 回家路线 · <Navigation :size="14" style="vertical-align:-2px" /> 实时路况为模拟示意</p>
    </template>

    <template v-else-if="page === 'music'">
      <p class="eyebrow">Music</p>
      <div class="page-title"><h2>音乐</h2><span class="dim">模拟</span></div>
      <div class="disc big" :class="{ spin: playing }"><Disc3 :size="64" :stroke-width="1.1" /></div>
      <p style="text-align:center;margin:0 0 6px;font-weight:650">{{ playing ? '正在播放（模拟）' : '未播放' }}</p>
      <p class="dim" style="text-align:center;margin:0 0 18px"><Music :size="14" style="vertical-align:-2px" /> 本地模拟音源</p>
      <div style="text-align:center">
        <button class="primary" style="display:inline-flex;align-items:center;gap:8px;border-radius:999px;padding:12px 28px" @click="playing = !playing">
          <component :is="playing ? Pause : Play" :size="18" />{{ playing ? '暂停' : '播放' }}
        </button>
      </div>
    </template>

    <template v-else-if="page === 'photos'">
      <GalleryView />
    </template>

    <template v-else>
      <Car :size="20" /><p class="dim">页面建设中</p>
    </template>
  </section>
</template>
