<script setup lang="ts">
import { computed, defineAsyncComponent, ref } from 'vue'
import {
  BatteryCharging, Box, Disc3, Fuel, House, Lock, LockOpen, MapPin,
  Navigation, PackageOpen, Repeat, Route, Sparkles, Volume2, Zap,
} from 'lucide-vue-next'
import { exteriorUrl } from '../data/photos'
import { useVehicleStore } from '../stores/vehicle'
import type { Page } from '../components/Dock.vue'

defineEmits<{ (e: 'go', p: Page): void }>()
const s = useVehicleStore()
const showStage = ref(false)
// three.js chunk + Stage3D load only after the user taps in.
const Stage3D = defineAsyncComponent(() => import('../components/Stage3D.vue'))
const socPct = computed(() => (s.model.energy === 'ICE' ? s.fuelPct : s.soc))
</script>

<template>
  <section class="home-grid">
    <article class="card vehicle-card">
      <Stage3D v-if="showStage" />
      <div v-else class="hero">
        <img class="hero-photo" :src="exteriorUrl(s.modelId)" :alt="s.model.name" loading="lazy" />
        <div class="hero-top">
          <div>
            <p class="eyebrow">{{ s.model.group }} · {{ s.trim.name }}</p>
            <h2>{{ s.model.brand }} {{ s.model.name }}</h2>
            <p class="dim">{{ s.color.name }} · 模拟示意</p>
          </div>
          <button class="swap-btn" @click="$emit('go', 'picker')">
            <Repeat :size="17" :stroke-width="2" />换车 · 全部15款
          </button>
        </div>
        <div class="hero-bottom">
          <div class="stat-row">
            <div>
              <strong>{{ s.rangeLeft }}<small>km</small></strong>
              <span><Route :size="14" />续航</span>
            </div>
            <div v-if="s.model.energy !== 'ICE'">
              <strong>{{ Math.round(s.soc) }}<small>%</small></strong>
              <span><BatteryCharging :size="14" />电量</span>
            </div>
            <div v-if="s.model.energy !== 'BEV'">
              <strong>{{ Math.round(s.fuelPct) }}<small>%</small></strong>
              <span><Fuel :size="14" />油量</span>
            </div>
            <div>
              <strong>{{ s.gear }}</strong>
              <span><Zap :size="14" />挡位</span>
            </div>
            <div>
              <strong>{{ s.locked ? '锁车' : '解锁' }}</strong>
              <span>
                <component :is="s.locked ? Lock : LockOpen" :size="14" />车锁
              </span>
            </div>
          </div>
          <div class="soc-bar" aria-hidden="true"><i :style="{ width: `${socPct}%` }" /></div>
        </div>
      </div>
      <div class="vehicle-foot">
        <div class="swatches" aria-label="车漆">
          <button
            v-for="(col, i) in s.model.colors" :key="col.name"
            :style="{ background: col.hex }" :class="{ sel: i === s.colorIndex }"
            :title="col.name" :aria-label="col.name" @click="s.colorIndex = i"
          />
        </div>
        <button class="stage-btn" @click="showStage = !showStage">
          <Box :size="16" :stroke-width="1.9" />
          {{ showStage ? '返回实车照片' : '进入 3D 舞台' }}
        </button>
      </div>
    </article>

    <article class="card clickable nav-card" @click="$emit('go', 'nav')">
      <h3><Navigation :size="17" />导航</h3>
      <div class="nav-map">
        <svg class="nav-route" viewBox="0 0 300 118" preserveAspectRatio="none" aria-hidden="true">
          <path d="M18 102 C80 96 96 52 150 56 S238 34 252 22" fill="none"
            stroke="#2dd4bf" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="1 7" />
          <circle cx="18" cy="102" r="5" fill="#3ea6ff" />
        </svg>
        <MapPin class="pin" :size="26" :stroke-width="1.9" />
      </div>
      <div class="nav-eta"><strong>32</strong><span>分钟到家 · 模拟</span></div>
      <p class="dim" style="margin:4px 0 0"><House :size="13" style="vertical-align:-2px" /> 回家路线已规划</p>
    </article>

    <article class="card clickable music-card" @click="$emit('go', 'music')">
      <h3><Disc3 :size="17" />音乐</h3>
      <div class="disc-wrap">
        <div class="disc"><Disc3 :size="30" :stroke-width="1.4" /></div>
        <div>
          <p style="margin:0 0 4px;font-weight:650">未播放</p>
          <p class="dim" style="margin:0">点开选歌（模拟）</p>
        </div>
      </div>
    </article>

    <article class="card shortcut-card">
      <h3><Zap :size="17" />快捷</h3>
      <div class="shortcut-grid">
        <button @click="s.sendCommand(s.locked ? 'unlock' : 'lock', s.locked ? '远程解锁' : '远程锁车')">
          <component :is="s.locked ? LockOpen : Lock" :size="21" :stroke-width="1.8" />
          {{ s.locked ? '解锁' : '锁车' }}<small>{{ s.locked ? '当前已锁车' : '当前已解锁' }}</small>
        </button>
        <button @click="s.sendCommand('horn', '鸣笛寻车')">
          <Volume2 :size="21" :stroke-width="1.8" />鸣笛寻车<small>声光提示</small>
        </button>
        <button @click="s.sendCommand('trunk', '后备箱')">
          <PackageOpen :size="21" :stroke-width="1.8" />{{ s.trunkOpen ? '关后备箱' : '开后备箱' }}<small>电动尾门</small>
        </button>
        <button @click="$emit('go', 'remote')">
          <Sparkles :size="21" :stroke-width="1.8" />Agent 控车<small>自然语言</small>
        </button>
      </div>
    </article>
  </section>
</template>

