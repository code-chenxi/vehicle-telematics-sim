<script setup lang="ts">
import { computed, ref } from 'vue'
import { ExternalLink, Images, X } from 'lucide-vue-next'
import { PHOTOS, photoUrl, type Photo } from '../data/photos'
import { useVehicleStore } from '../stores/vehicle'

const s = useVehicleStore()
const photos = computed(() => PHOTOS[s.modelId] ?? [])
const open = ref<Photo | null>(null)
</script>

<template>
  <p class="eyebrow">Gallery</p>
  <div class="page-title">
    <h2>照片 · {{ s.model.brand }} {{ s.model.name }}</h2>
  </div>
  <p class="dim">真实照片，逐张核对车型与来源；点击看大图。换车后画廊随车型切换。</p>
  <div class="gallery-grid">
    <figure v-for="ph in photos" :key="ph.kind" class="gallery-card" @click="open = ph">
      <img :src="photoUrl(s.modelId, ph.kind)" :alt="ph.title" loading="lazy" />
      <figcaption>
        <strong>{{ ph.kind === 'exterior' ? '外观' : '内饰' }}</strong>
        <span class="dim">{{ ph.title }}</span>
        <span class="dim">© {{ ph.author }} · {{ ph.license }}</span>
      </figcaption>
    </figure>
  </div>
  <p v-if="!photos.length" class="dim">
    <Images :size="15" style="vertical-align:-2px" /> 该车型暂无核对过的真实照片，不拿他车图替代。
  </p>

  <div v-if="open" class="lightbox" @click.self="open = null">
    <figure>
      <img :src="photoUrl(s.modelId, open.kind)" :alt="open.title" />
      <figcaption>
        <span>{{ open.title }} · © {{ open.author }} · {{ open.license }}</span>
        <a :href="open.source" target="_blank" rel="noopener">来源<ExternalLink :size="13" /></a>
        <button class="ghost" @click="open = null"><X :size="15" style="vertical-align:-2px" /> 关闭</button>
      </figcaption>
    </figure>
  </div>
</template>
