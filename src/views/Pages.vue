<script setup lang="ts">
import { defineAsyncComponent, ref } from 'vue'
const GalleryView = defineAsyncComponent(() => import('./GalleryView.vue'))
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
      <h2>车辆 · {{ s.model.name }}</h2>
      <div class="trim-row">
        <button v-for="(t, i) in s.model.trims" :key="t.name" :class="{ sel: i === s.trimIndex }" @click="s.trimIndex = i">
          {{ t.name }}
        </button>
      </div>
      <ul class="feature-list">
        <li>HUD 台显：{{ s.trim.hud ? '支持' : '本款不支持' }}
          <button v-if="s.trim.hud" class="ghost" @click="hudOn = !hudOn">{{ hudOn ? '关闭' : '打开' }}</button>
        </li>
        <li>座椅加热：{{ s.trim.seatHeat ? '支持' : '本款不支持' }}</li>
        <li>座椅按摩：{{ s.trim.seatMassage ? '支持' : '本款不支持' }}</li>
        <li>天窗：{{ s.trim.sunroof ? '支持' : '本款不支持' }}</li>
        <li>模型：{{ s.model.modelNote }}</li>
      </ul>
      <div v-if="hudOn && s.trim.hud" class="hud">HUD · {{ s.speedKmh }} km/h · {{ s.gear }} · 续航 {{ s.rangeLeft }}km</div>
    </template>

    <template v-else-if="page === 'cabin'">
      <h2>座舱</h2>
      <div class="shortcut-grid">
        <button @click="s.sendCommand('windows', '车窗控制')">车窗 {{ s.windowsOpen ? '开' : '关' }}</button>
        <button @click="s.sendCommand('lights', '车灯控制')">车灯 {{ s.lightsOn ? '开' : '关' }}</button>
        <button :disabled="!s.trim.seatHeat" @click="s.seatHeat = !s.seatHeat">座椅加热 {{ s.trim.seatHeat ? (s.seatHeat ? '开' : '关') : '不支持' }}</button>
        <button @click="s.sendCommand(s.locked ? 'unlock' : 'lock', s.locked ? '解锁' : '锁车')">{{ s.locked ? '解锁' : '锁车' }}</button>
      </div>
      <p class="dim">空调在底部常驻条调节。</p>
    </template>

    <template v-else-if="page === 'drive'">
      <h2>驾驶</h2>
      <div class="cluster">
        <strong>{{ s.speedKmh }}</strong><span>km/h · {{ s.gear }} 挡</span>
      </div>
      <div class="shortcut-grid">
        <button @click="s.gear = 'D'; s.speedKmh = Math.min(120, s.speedKmh + 10)">加速 +10</button>
        <button @click="s.speedKmh = Math.max(0, s.speedKmh - 10); if (!s.speedKmh) s.gear = 'P'">减速 −10</button>
        <button @click="s.speedKmh = 0; s.gear = 'P'">停车</button>
      </div>
      <p class="dim">第一人称座舱 / 轨迹 / 电子围栏后续接入同一状态机。</p>
    </template>

    <template v-else-if="page === 'nav'">
      <h2>导航（模拟）</h2>
      <div class="nav-map big"><span class="pin">➤</span></div>
      <p class="dim">回家 32 分钟 · 公司 18 分钟（模拟数据）</p>
    </template>

    <template v-else-if="page === 'music'">
      <h2>音乐（模拟）</h2>
      <div class="disc big" :class="{ spin: playing }">♪</div>
      <button class="primary" @click="playing = !playing">{{ playing ? '暂停' : '播放' }}</button>
    </template>

    <template v-else-if="page === 'photos'">
      <GalleryView />
    </template>
  </section>
</template>
