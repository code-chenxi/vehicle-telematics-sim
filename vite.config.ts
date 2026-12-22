import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
// Photos are committed as base64 text (src/assets/photos/**/*.webp.b64)
// because the GitHub connector snapshot push only carries UTF-8 files.
// This plugin decodes them back: served by middleware in dev, emitted as
// dist/photos/** assets in build. Photos never enter the JS bundle and
// load with loading=lazy.
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import type { Plugin } from 'vite'

// GitHub Pages project site sub-path; override with VITE_BASE for other hosts
// (e.g. VITE_BASE=/ for a root deployment). App code builds asset URLs from
// import.meta.env.BASE_URL, so photos resolve under any base.
const BASE = (process.env.VITE_BASE ?? '/vehicle-telematics-sim/').replace(/\/?$/, '/')

function photoAssets(): Plugin {
  const photosRoot = join(process.cwd(), 'src', 'assets', 'photos')
  const listPhotos = () => {
    const out: string[] = []
    if (!existsSync(photosRoot)) return out
    for (const model of readdirSync(photosRoot))
      for (const f of readdirSync(join(photosRoot, model)))
        if (f.endsWith('.webp.b64')) out.push(`${model}/${f.replace(/\.b64$/, '')}`)
    return out
  }
  const decode = (rel: string) =>
    Buffer.from(readFileSync(join(photosRoot, rel + '.b64'), 'utf8'), 'base64')
  return {
    name: 'photo-assets',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        // Dev URLs carry the base prefix; strip it before matching.
        let url = req.url ?? ''
        if (BASE !== '/' && url.startsWith(BASE)) url = '/' + url.slice(BASE.length)
        const photo = url.match(/^\/photos\/(.+\.webp)$/)
        if (photo && existsSync(join(photosRoot, photo[1] + '.b64'))) {
          res.setHeader('Content-Type', 'image/webp')
          return res.end(decode(photo[1]))
        }
        next()
      })
    },
    generateBundle() {
      for (const rel of listPhotos())
        this.emitFile({ type: 'asset', fileName: `photos/${rel}`, source: decode(rel) })
    },
  }
}

export default defineConfig({
  base: BASE,
  plugins: [vue(), photoAssets()],
  build: {
    target: 'es2022',
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/vue') || id.includes('node_modules/pinia')) return 'vendor'
        },
      },
    },
  },
  server: { host: '127.0.0.1', port: 5173 },
})
