<script setup lang="ts">
export type Page = 'home' | 'vehicle' | 'cabin' | 'drive' | 'nav' | 'music' | 'photos' | 'remote' | 'picker'
defineProps<{ page: Page }>()
defineEmits<{ (e: 'go', p: Page): void }>()
const apps: { id: Page; label: string; icon: string }[] = [
  { id: 'home', label: '桌面', icon: '⌂' },
  { id: 'vehicle', label: '车辆', icon: '▣' },
  { id: 'cabin', label: '座舱', icon: '◧' },
  { id: 'drive', label: '驾驶', icon: '◎' },
  { id: 'nav', label: '导航', icon: '➤' },
  { id: 'music', label: '音乐', icon: '♪' },
  { id: 'photos', label: '照片', icon: '▦' },
  { id: 'remote', label: '远程·Agent', icon: '✦' },
  { id: 'picker', label: '选车', icon: '⇄' },
]
</script>

<template>
  <nav class="dock">
    <button v-for="a in apps" :key="a.id" :class="{ active: page === a.id }" @click="$emit('go', a.id)">
      <span class="dock-icon">{{ a.icon }}</span>
      <span>{{ a.label }}</span>
    </button>
  </nav>
</template>
