<script setup lang="ts">
import { defineAsyncComponent, ref } from 'vue'
import { exteriorUrl } from '../data/photos'
import { useVehicleStore } from '../stores/vehicle'
import type { Page } from '../components/Dock.vue'

defineEmits<{ (e: 'go', p: Page): void }>()
const s = useVehicleStore()
const showStage = ref(false)
// 点击后才加载 three.js chunk + Stage3D 组件
const Stage3D = defineAsyncComponent(() => import('../components/Stage3D.vue'))
</script>

<template>
  <section class="home-grid">
    <article class="card vehicle-card">
      <div class="card-head">
        <div>
          <h2>{{ s.model.brand }} {{ s.model.name }}</h2>
          <p class="dim">{{ s.model.group }} · {{ s.trim.name }} · {{ s.color.name }}（模拟示意）</p>
        </div>
        <button class="primary" @click="$emit('go', 'picker')">换车 · 全部15款</button>
      </div>
      <Stage3D v-if="showStage" />
      <template v-else>
        <img class="vehicle-photo" :src="exteriorUrl(s.modelId)" :alt="s.model.name" loading="lazy" />
        <button class="ghost wide" @click="showStage = true">进入 3D 舞台（点击后才加载 3D 引擎）</button>
      </template>
      <div class="stat-row">
        <div><strong>{{ s.rangeLeft }}</strong><span>续航 km</span></div>
        <div v-if="s.model.energy !== 'ICE'"><strong>{{ s.soc }}%</strong><span>电量</span></div>
        <div v-if="s.model.energy !== 'BEV'"><strong>{{ s.fuelPct }}%</strong><span>油量</span></div>
        <div><strong>{{ s.gear }}</strong><span>挡位</span></div>
        <div><strong>{{ s.locked ? '锁车' : '解锁' }}</strong><span>车锁</span></div>
      </div>
      <div class="swatches">
        <button
          v-for="(col, i) in s.model.colors" :key="col.name"
          :style="{ background: col.hex }" :class="{ sel: i === s.colorIndex }"
          :title="col.name" @click="s.colorIndex = i"
        />
      </div>
    </article>

    <article class="card nav-card" @click="$emit('go', 'nav')">
      <h3>导航</h3>
      <div class="nav-map"><span class="pin">➤</span></div>
      <p class="dim">回家 · 预计 32 分钟（模拟）</p>
    </article>

    <article class="card music-card" @click="$emit('go', 'music')">
      <h3>音乐</h3>
      <div class="disc">♪</div>
      <p>未播放</p>
      <p class="dim">点开选歌（模拟）</p>
    </article>

    <article class="card shortcut-card">
      <h3>快捷</h3>
      <div class="shortcut-grid">
        <button @click="s.sendCommand(s.locked ? 'unlock' : 'lock', s.locked ? '远程解锁' : '远程锁车')">{{ s.locked ? '解锁' : '锁车' }}</button>
        <button @click="s.sendCommand('horn', '鸣笛寻车')">鸣笛寻车</button>
        <button @click="s.sendCommand('trunk', '后备箱')">{{ s.trunkOpen ? '关后备箱' : '开后备箱' }}</button>
        <button @click="$emit('go', 'remote')">Agent 控车</button>
      </div>
    </article>
  </section>
</template>
