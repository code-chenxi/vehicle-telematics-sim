<script setup lang="ts">
// 首屏轻量占位：纯 SVG 剪影 + 车漆渐变，零 3D 依赖；点「进入 3D 舞台」才懒加载 three.js
defineProps<{ hex: string; name: string }>()
</script>

<template>
  <svg class="car-svg" viewBox="0 0 640 240" role="img" :aria-label="name">
    <defs>
      <linearGradient id="paint" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" :stop-color="hex" stop-opacity="0.95" />
        <stop offset="55%" :stop-color="hex" />
        <stop offset="100%" stop-color="#0b0e13" />
      </linearGradient>
      <linearGradient id="glass" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#bcd6f2" stop-opacity="0.85" />
        <stop offset="100%" stop-color="#22344a" />
      </linearGradient>
    </defs>
    <ellipse cx="320" cy="208" rx="270" ry="16" fill="#000" opacity="0.45" />
    <path d="M40 168 C60 140 120 128 190 122 C230 88 285 66 350 66 C425 66 470 92 512 120 C565 128 600 142 604 164 C606 182 596 192 572 194 L540 195 A52 52 0 0 0 436 195 L216 195 A52 52 0 0 0 112 195 L66 194 C46 192 34 184 40 168 Z" fill="url(#paint)" />
    <path d="M212 118 C244 90 290 74 344 74 C400 74 442 92 478 116 L430 120 L340 118 L262 120 Z" fill="url(#glass)" opacity="0.9" />
    <circle cx="164" cy="194" r="34" fill="#14171c" /><circle cx="164" cy="194" r="17" fill="#9aa3ad" />
    <circle cx="488" cy="194" r="34" fill="#14171c" /><circle cx="488" cy="194" r="17" fill="#9aa3ad" />
    <path d="M52 158 L108 150 L104 162 L56 166 Z" fill="#ffe9a8" opacity="0.9" />
    <path d="M548 150 L596 158 L594 168 L550 162 Z" fill="#ff5a5a" opacity="0.9" />
  </svg>
</template>
