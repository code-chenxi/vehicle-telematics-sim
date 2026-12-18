<script setup lang="ts">
import { defineAsyncComponent, ref } from 'vue'
import StatusBar from './components/StatusBar.vue'
import ClimateBar from './components/ClimateBar.vue'
import Dock, { type Page } from './components/Dock.vue'
import HomeView from './views/HomeView.vue'

// Non-home pages stay lazy: the first screen ships only the desktop.
const PickerView = defineAsyncComponent(() => import('./views/PickerView.vue'))
const RemoteView = defineAsyncComponent(() => import('./views/RemoteView.vue'))
const Pages = defineAsyncComponent(() => import('./views/Pages.vue'))

const page = ref<Page>('home')
</script>

<template>
  <div class="headunit">
    <StatusBar />
    <main class="screen">
      <Transition name="page" mode="out-in">
        <HomeView v-if="page === 'home'" key="home" @go="page = $event" />
        <PickerView v-else-if="page === 'picker'" key="picker" @go="page = $event" />
        <RemoteView v-else-if="page === 'remote'" key="remote" />
        <Pages v-else :key="page" :page="page" />
      </Transition>
    </main>
    <div class="bottom-stack">
      <ClimateBar />
      <Dock :page="page" @go="page = $event" />
    </div>
  </div>
</template>
