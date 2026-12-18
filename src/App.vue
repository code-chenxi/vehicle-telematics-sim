<script setup lang="ts">
import { defineAsyncComponent, ref } from 'vue'
import StatusBar from './components/StatusBar.vue'
import ClimateBar from './components/ClimateBar.vue'
import Dock, { type Page } from './components/Dock.vue'
import HomeView from './views/HomeView.vue'

// 非首屏页面全部懒加载，首屏只下桌面所需代码
const PickerView = defineAsyncComponent(() => import('./views/PickerView.vue'))
const RemoteView = defineAsyncComponent(() => import('./views/RemoteView.vue'))
const Pages = defineAsyncComponent(() => import('./views/Pages.vue'))

const page = ref<Page>('home')
</script>

<template>
  <div class="headunit">
    <StatusBar />
    <main class="screen">
      <HomeView v-if="page === 'home'" @go="page = $event" />
      <PickerView v-else-if="page === 'picker'" @go="page = $event" />
      <RemoteView v-else-if="page === 'remote'" />
      <Pages v-else :page="page" />
    </main>
    <ClimateBar />
    <Dock :page="page" @go="page = $event" />
  </div>
</template>
