// Local GLB 3D model registry.
//
// 8 BYD models ship a real GLB (Draco-compressed). Original author:
// Ddiaz Design (Sketchfab), licensed CC BY-NC-SA 4.0 — non-commercial use
// only, attribution and share-alike required. Files were redistributed by
// the open-source OverDrive project (yash-srivastava/Overdrive-release,
// models-v1 release) after conversion/Draco compression, and are stored
// here as base64 text (src/assets/models/<id>.glb.b64) because the GitHub
// connector snapshot push only carries UTF-8 files; the Vite plugin in
// vite.config.ts decodes them to models/<id>.glb in dev/build. sha256 is
// the checksum of the decoded GLB, matching the OverDrive manifest.
//
// The other 7 models have no downloadable licensed GLB: they keep the
// labelled procedural placeholder. No look-alike model is substituted.
export interface GlbModel {
  /** Vehicle id, matches src/data/vehicles.ts; file is models/<id>.glb */
  id: string
  title: string
  author: string
  license: string
  /** Original author's model page */
  sourceUrl: string
  /** Decoded GLB size in bytes */
  sizeBytes: number
  sha256: string
  note?: string
}

const AUTHOR = 'Ddiaz Design'
const LICENSE = 'CC BY-NC-SA 4.0'

export const GLB_MODELS: Record<string, GlbModel> = {
  seagull: {
    id: 'seagull', title: '2024 BYD Seagull', author: AUTHOR, license: LICENSE,
    sourceUrl: 'https://sketchfab.com/3d-models/2024-byd-seagull-7ffd92188fcd43429545e5e0b12c416c',
    sizeBytes: 2558920,
    sha256: 'effb9cafb7a6246dd972575fd1f8ffea9a8e7b4942df02863d4343de70fe4a44',
  },
  dolphin: {
    id: 'dolphin', title: '2024 BYD Dolphin', author: AUTHOR, license: LICENSE,
    sourceUrl: 'https://sketchfab.com/3d-models/2024-byd-dolphin-e8f3cf54c0e545b1b290d7a55ca77fca',
    sizeBytes: 1327816,
    sha256: '94eb27928e410848e22aa92e6cf45fcc1329e941b74602f81c8f4de799abcdb6',
  },
  seal: {
    id: 'seal', title: '2024 BYD Seal', author: AUTHOR, license: LICENSE,
    sourceUrl: 'https://sketchfab.com/3d-models/2024-byd-seal-2e82d2aaaa3d47debf39b1160d3fe376',
    sizeBytes: 1653240,
    sha256: '1030260cb7dc6b4483cc4f5fd2feb4746870234a87ee3ccf7f3d71e7bd0178fe',
  },
  destroyer05: {
    id: 'destroyer05', title: '2025 BYD Seal 5 DM-i (Destroyer 05)', author: AUTHOR, license: LICENSE,
    sourceUrl: 'https://sketchfab.com/3d-models/2025-byd-seal-5-dm-i-chazor-king-destroyer-05-c3bdefa332384e95a9fd249d0abb25c3',
    sizeBytes: 1708884,
    sha256: 'f2728598afcaaafc09899a36bd3f06900644935b14ec373a825b03bc6b13799b',
    note: 'Destroyer 05 is sold overseas as Seal 5 DM-i',
  },
  songplus: {
    id: 'songplus', title: '2024 BYD Seal U DM-i', author: AUTHOR, license: LICENSE,
    sourceUrl: 'https://sketchfab.com/3d-models/2024-byd-seal-u-dm-i-e3a2ef09dcc547ccafe1687328ec05f0',
    sizeBytes: 1711432,
    sha256: '23a2b08e382a5c81fdda2c24df60173bd0a8a0d13713e434491d7eb2b182743b',
    note: 'Song Plus DM-i is sold overseas as Seal U DM-i',
  },
  han: {
    id: 'han', title: '2022 BYD Han EV (facelift)', author: AUTHOR, license: LICENSE,
    sourceUrl: 'https://sketchfab.com/3d-models/2022-byd-han-ev-facelift-98b9fdf30fc742f39b8600f2cd3f4b49',
    sizeBytes: 1548304,
    sha256: '844c1cead90c69a72b12cfed0d8824ba1c1e3540c67888a8e57d3329d7310185',
  },
  yuanplus: {
    id: 'yuanplus', title: '2024 BYD Atto 3', author: AUTHOR, license: LICENSE,
    sourceUrl: 'https://sketchfab.com/3d-models/2024-byd-atto-3-f7ef899186d445d48e4781ddfc84fddc',
    sizeBytes: 1642648,
    sha256: '6e08a0223fb2a4c229a8ed323b6d748930491b583cb595b38a0e372314c028a1',
    note: 'Yuan Plus is sold overseas as Atto 3',
  },
  tang: {
    id: 'tang', title: '2024 BYD Tang', author: AUTHOR, license: LICENSE,
    sourceUrl: 'https://sketchfab.com/3d-models/2024-byd-tang-0af7ffe7b3b64d7fb9e31d4f1bac10c1',
    sizeBytes: 1629596,
    sha256: 'b1b387ba4c7fef171ef2a3b51b1bc51de3c85a8df532df565828f31836a3013c',
    note: 'Tang DM-i shares the Tang EV body',
  },
}

/** Models without a licensed downloadable GLB: procedural placeholder only. */
export const GLB_MISSING: Record<string, string> = {
  sealion06: 'No downloadable Sealion 06 EV model found (Sealion 7 is a different car, not substituted)',
  qinplus: 'No downloadable Qin Plus DM-i model found',
  xingrui: 'No downloadable Geely Preface (Xingrui) model file obtained',
  boyuel: 'Geely Starray (Boyue L) model exists on Sketchfab but the file was not obtained (login-gated download)',
  emgrand: 'Geely Emgrand model exists on Sketchfab but the file was not obtained (login-gated download)',
  'galaxy-e5': 'Geely EX5 (Galaxy E5) model exists on Sketchfab but the file was not obtained (login-gated download)',
  'galaxy-l7': 'No downloadable Galaxy L7 model found (Galaxy L6 is a sedan, not substituted)',
}

export const modelUrl = (modelId: string) =>
  `${import.meta.env.BASE_URL}models/${modelId}.glb`
