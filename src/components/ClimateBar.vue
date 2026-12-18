<script setup lang="ts">
import { useVehicleStore } from '../stores/vehicle'
const s = useVehicleStore()
</script>

<template>
  <div class="climatebar">
    <button class="cbtn" :class="{ on: s.climateOn }" @click="s.sendCommand(s.climateOn ? 'climate_off' : 'climate_on', s.climateOn ? '关闭空调' : '打开空调')">
      空调 {{ s.climateOn ? '开' : '关' }}
    </button>
    <div class="temp">
      <button @click="s.cabinTemp = Math.max(16, s.cabinTemp - 0.5)">−</button>
      <strong>{{ s.cabinTemp.toFixed(1) }}°C</strong>
      <button @click="s.cabinTemp = Math.min(32, s.cabinTemp + 0.5)">+</button>
    </div>
    <div class="fan">
      <span>风量</span>
      <button v-for="n in 5" :key="n" :class="{ on: s.fan >= n }" @click="s.fan = n">{{ n }}</button>
    </div>
    <button class="cbtn" :class="{ on: s.seatHeat }" :disabled="!s.trim.seatHeat" @click="s.seatHeat = !s.seatHeat">
      座椅加热{{ s.trim.seatHeat ? '' : '（本款不支持）' }}
    </button>
  </div>
</template>
