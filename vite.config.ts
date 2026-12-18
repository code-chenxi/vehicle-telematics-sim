import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// 性能策略：three.js 只在用户点击进入 3D 舞台时动态 import，
// manualChunks 把它拆成独立 chunk，首屏不下载、不解析。
export default defineConfig({
  plugins: [vue()],
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three')) return 'three'
          if (id.includes('node_modules/vue') || id.includes('node_modules/pinia')) return 'vendor'
        },
      },
    },
  },
  server: { host: '127.0.0.1', port: 5173 },
})
