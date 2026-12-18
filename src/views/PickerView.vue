<script setup lang="ts">
import { GROUPS, VEHICLES } from '../data/vehicles'
import { useVehicleStore } from '../stores/vehicle'
import { exteriorUrl } from '../data/photos'
import type { Page } from '../components/Dock.vue'

const emit = defineEmits<{ (e: 'go', p: Page): void }>()
const s = useVehicleStore()
const pick = (id: string) => { s.selectModel(id); emit('go', 'home') }
</script>

<template>
  <section class="page">
    <h2>选车 · 全部 15 款 <span class="dim">（参数模拟示意）</span></h2>
    <div v-for="g in GROUPS" :key="g" class="group">
      <h3>{{ g }}</h3>
      <div class="picker-grid">
        <button
          v-for="v in VEHICLES.filter((x) => x.group === g)" :key="v.id"
          class="picker-card" :class="{ sel: v.id === s.modelId }" @click="pick(v.id)"
        >
          <img class="picker-photo" :src="exteriorUrl(v.id)" :alt="v.name" loading="lazy" />
          <strong>{{ v.brand }} {{ v.name }}</strong>
          <span class="dim">{{ v.energy === 'BEV' ? '纯电' : v.energy === 'PHEV' ? '插混' : '燃油' }}
            · {{ v.energy === 'ICE' ? `${v.fuelL100km}L/100km` : `续航 ${v.rangeKm}km` }}</span>
          <span class="tag">{{ v.hasLocalModel ? '本地 GLB' : '占位模型' }}</span>
        </button>
      </div>
    </div>
  </section>
</template>
