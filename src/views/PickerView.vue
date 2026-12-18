<script setup lang="ts">
import { Box, Check } from 'lucide-vue-next'
import { GROUPS, VEHICLES } from '../data/vehicles'
import { useVehicleStore } from '../stores/vehicle'
import { exteriorUrl } from '../data/photos'
import type { Page } from '../components/Dock.vue'

const emit = defineEmits<{ (e: 'go', p: Page): void }>()
const s = useVehicleStore()
const pick = (id: string) => { s.selectModel(id); emit('go', 'home') }
const energyLabel = (e: string) => (e === 'BEV' ? '纯电' : e === 'PHEV' ? '插混' : '燃油')
</script>

<template>
  <section class="page">
    <p class="eyebrow">Vehicle picker</p>
    <div class="page-title">
      <h2>选车 · 全部 15 款</h2>
      <span class="dim">真实外观照片 · 参数为模拟示意</span>
    </div>
    <div v-for="g in GROUPS" :key="g" class="group">
      <h3>{{ g }}</h3>
      <div class="picker-grid">
        <button
          v-for="v in VEHICLES.filter((x) => x.group === g)" :key="v.id"
          class="picker-card" :class="{ sel: v.id === s.modelId }"
          :aria-pressed="v.id === s.modelId" @click="pick(v.id)"
        >
          <span class="picker-photo-wrap">
            <img class="picker-photo" :src="exteriorUrl(v.id)" :alt="v.name" loading="lazy" />
            <span v-if="v.id === s.modelId" class="picker-check"><Check :size="15" :stroke-width="2.6" /></span>
          </span>
          <span class="picker-body">
            <strong>{{ v.brand }} {{ v.name }}</strong>
            <span class="dim">
              {{ energyLabel(v.energy) }} ·
              {{ v.energy === 'ICE' ? `${v.fuelL100km}L/100km` : `续航 ${v.rangeKm}km` }}
            </span>
            <span class="picker-meta">
              <span class="tag" :class="{ muted: !v.hasLocalModel }">
                <Box :size="12" />{{ v.hasLocalModel ? '本地 GLB' : '占位模型' }}
              </span>
              <span v-if="v.id === s.modelId" class="tag">当前车辆</span>
            </span>
          </span>
        </button>
      </div>
    </div>
  </section>
</template>
