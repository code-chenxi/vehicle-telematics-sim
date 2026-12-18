<script setup lang="ts">
import type { Component } from 'vue'
import {
  Armchair, Car, CarFront, Gauge, Images, LayoutGrid, Music, Navigation, RadioTower,
} from 'lucide-vue-next'

export type Page = 'home' | 'vehicle' | 'cabin' | 'drive' | 'nav' | 'music' | 'photos' | 'remote' | 'picker'
defineProps<{ page: Page }>()
defineEmits<{ (e: 'go', p: Page): void }>()
const apps: { id: Page; label: string; icon: Component }[] = [
  { id: 'home', label: '桌面', icon: LayoutGrid },
  { id: 'vehicle', label: '车辆', icon: Car },
  { id: 'cabin', label: '座舱', icon: Armchair },
  { id: 'drive', label: '驾驶', icon: Gauge },
  { id: 'nav', label: '导航', icon: Navigation },
  { id: 'music', label: '音乐', icon: Music },
  { id: 'photos', label: '照片', icon: Images },
  { id: 'remote', label: '远程·Agent', icon: RadioTower },
  { id: 'picker', label: '选车', icon: CarFront },
]
</script>

<template>
  <nav class="dock" aria-label="应用">
    <button
      v-for="a in apps" :key="a.id"
      :class="{ active: page === a.id }"
      :aria-current="page === a.id ? 'page' : undefined"
      @click="$emit('go', a.id)"
    >
      <component :is="a.icon" :size="23" :stroke-width="1.7" />
      <span>{{ a.label }}</span>
    </button>
  </nav>
</template>
