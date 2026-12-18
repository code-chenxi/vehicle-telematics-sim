import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
// Photos are committed as base64 text (src/assets/photos/**/*.webp.b64) because
// the GitHub connector snapshot push only carries UTF-8 files. This plugin
// decodes them back to real .webp: served by middleware in dev, emitted as
// dist/photos/**/*.webp assets in build. Images stay out of the JS bundle.
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import type { Plugin } from 'vite'
function photoAssets(): Plugin {
  const root = join(process.cwd(), 'src', 'assets', 'photos')
  const list = () => {
    const out: string[] = []
    if (!existsSync(root)) return out
    for (const model of readdirSync(root))
      for (const f of readdirSync(join(root, model)))
        if (f.endsWith('.webp.b64')) out.push(`${model}/${f.replace(/\.b64$/, '')}`)
    return out
  }
  const decode = (rel: string) =>
    Buffer.from(readFileSync(join(root, rel + '.b64'), 'utf8'), 'base64')
  return {
    name: 'photo-assets',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const m = req.url?.match(/^\/photos\/(.+)\.webp$/)
        if (!m) return next()
        const rel = m[1] + '.webp'
        if (!existsSync(join(root, rel + '.b64'))) return next()
        res.setHeader('Content-Type', 'image/webp')
        res.end(decode(rel))
      })
    },
    generateBundle() {
      for (const rel of list())
        this.emitFile({ type: 'asset', fileName: `photos/${rel}`, source: decode(rel) })
    },
  }
}


// 性能策略：three.js 只在用户点击进入 3D 舞台时动态 import，
// manualChunks 把它拆成独立 chunk，首屏不下载、不解析。
export default defineConfig({
  plugins: [vue(), photoAssets()],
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
