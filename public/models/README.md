# GLB models

The 8 BYD GLB models are NOT stored here. They are committed as base64 text
under `src/assets/models/<model-id>.glb.b64` (the GitHub connector snapshot
push only carries UTF-8 files) and decoded by the Vite plugin in
`vite.config.ts` to `models/<model-id>.glb` in dev and `dist/models/` in
build. Author/license/source per model is registered in
`src/data/models.ts`; see the model license section in the root README.
