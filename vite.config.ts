import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
// Binary assets (photos, GLB models) are committed as base64 text
// (src/assets/photos/**/*.webp.b64, src/assets/models/*.glb.b64) because the
// GitHub connector snapshot push only carries UTF-8 files. This plugin
// decodes them back: served by middleware in dev, emitted as dist/photos/**,
// dist/models/*.glb assets in build. The Draco decoder ships with the local
// three examples bundle (DRACOLoader resolves it relative to itself), so GLB
// decoding needs no external CDN. None of these assets enter the JS bundle;
// the first screen loads no three.js and no GLB.
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import type { Plugin } from 'vite'

// GitHub Pages project site sub-path; override with VITE_BASE for other hosts
// (e.g. VITE_BASE=/ for a root deployment). App code builds asset URLs from
// import.meta.env.BASE_URL, so photos/models resolve under any base.
const BASE = (process.env.VITE_BASE ?? '/vehicle-telematics-sim/').replace(/\/?$/, '/')

function binaryAssets(): Plugin {
  const photosRoot = join(process.cwd(), 'src', 'assets', 'photos')
  const modelsRoot = join(process.cwd(), 'src', 'assets', 'models')
  const listPhotos = () => {
    const out: string[] = []
    if (!existsSync(photosRoot)) return out
    for (const model of readdirSync(photosRoot))
      for (const f of readdirSync(join(photosRoot, model)))
        if (f.endsWith('.webp.b64')) out.push(`${model}/${f.replace(/\.b64$/, '')}`)
    return out
  }
  const listModels = () => {
    if (!existsSync(modelsRoot)) return []
    return readdirSync(modelsRoot)
      .filter((f) => f.endsWith('.glb.b64'))
      .map((f) => f.replace(/\.b64$/, ''))
  }
  const decode = (root: string, rel: string) =>
    Buffer.from(readFileSync(join(root, rel + '.b64'), 'utf8'), 'base64')
  return {
    name: 'binary-assets',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        // Dev URLs carry the base prefix; strip it before matching.
        let url = req.url ?? ''
        if (BASE !== '/' && url.startsWith(BASE)) url = '/' + url.slice(BASE.length)
        const photo = url.match(/^\/photos\/(.+\.webp)$/)
        if (photo && existsSync(join(photosRoot, photo[1] + '.b64'))) {
          res.setHeader('Content-Type', 'image/webp')
          return res.end(decode(photosRoot, photo[1]))
        }
        const model = url.match(/^\/models\/([\w-]+\.glb)$/)
        if (model && existsSync(join(modelsRoot, model[1] + '.b64'))) {
          res.setHeader('Content-Type', 'model/gltf-binary')
          return res.end(decode(modelsRoot, model[1]))
        }
        next()
      })
    },
    generateBundle() {
      for (const rel of listPhotos())
        this.emitFile({ type: 'asset', fileName: `photos/${rel}`, source: decode(photosRoot, rel) })
      for (const rel of listModels())
        this.emitFile({ type: 'asset', fileName: `models/${rel}`, source: decode(modelsRoot, rel) })
    },
  }
}

// 性能策略：three.js 只在用户点击进入 3D 舞台时动态 import，
// manualChunks 把它拆成独立 chunk，首屏不下载、不解析。
export default defineConfig({
  base: BASE,
  plugins: [vue(), binaryAssets()],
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
