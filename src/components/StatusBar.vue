<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useVehicleStore } from '../stores/vehicle'
const store = useVehicleStore()
const now = ref('')
let timer = 0
const tick = () => {
  const d = new Date()
  now.value = d.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false })
}
onMounted(() => { tick(); timer = window.setInterval(tick, 15000) })
onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
  <header class="statusbar">
    <div class="sb-left">
      <span class="sb-time">{{ now }}</span>
      <span class="sb-dim">上海 · 晴 18°C（模拟）</span>
    </div>
    <div class="sb-right">
      <span class="chip" :class="{ on: store.locked }">{{ store.locked ? '已锁车' : '已解锁' }}</span>
      <span class="chip warn">本地模拟 · 未连 broker</span>
      <span class="sb-dim">驾驶员</span>
    </div>
  </header>
</template>
