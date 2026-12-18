<script setup lang="ts">
import { computed } from 'vue'
import { Fan, Flame, Minus, Plus, Snowflake } from 'lucide-vue-next'
import { useVehicleStore } from '../stores/vehicle'
const s = useVehicleStore()
const fill = computed(() => `${((s.cabinTemp - 16) / (32 - 16)) * 100}%`)
const step = (d: number) => { s.cabinTemp = Math.min(32, Math.max(16, s.cabinTemp + d)) }
</script>

<template>
  <div class="climatebar" aria-label="空调">
    <button
      class="cbtn" :class="{ on: s.climateOn }"
      @click="s.sendCommand(s.climateOn ? 'climate_off' : 'climate_on', s.climateOn ? '关闭空调' : '打开空调')"
    >
      <Snowflake :size="18" :stroke-width="1.8" />空调 {{ s.climateOn ? '开' : '关' }}
    </button>
    <span class="vdiv" aria-hidden="true" />
    <div class="temp">
      <button class="step" aria-label="降低温度" @click="step(-0.5)"><Minus :size="16" /></button>
      <strong>{{ s.cabinTemp.toFixed(1) }}<small>°C</small></strong>
      <button class="step" aria-label="升高温度" @click="step(0.5)"><Plus :size="16" /></button>
      <input
        v-model.number="s.cabinTemp" class="temp-slider" type="range"
        min="16" max="32" step="0.5" aria-label="目标温度"
        :style="{ '--fill': fill }"
      />
    </div>
    <span class="vdiv" aria-hidden="true" />
    <div class="fan">
      <Fan :size="17" :stroke-width="1.8" /><span>风量</span>
      <button v-for="n in 5" :key="n" :class="{ on: s.fan >= n }" :aria-label="`风量 ${n}`" @click="s.fan = n">{{ n }}</button>
    </div>
    <span class="vdiv" aria-hidden="true" />
    <button
      class="cbtn" :class="{ on: s.seatHeat }" :disabled="!s.trim.seatHeat"
      @click="s.seatHeat = !s.seatHeat"
    >
      <Flame :size="17" :stroke-width="1.8" />座椅加热{{ s.trim.seatHeat ? '' : '（本款不支持）' }}
    </button>
  </div>
</template>
