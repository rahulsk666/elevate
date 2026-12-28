# BusyTeX client-side compile assets

This directory contains the BusyTeX pipeline source used for browser-based
LaTeX-to-PDF compilation.

## Vendored (tracked in git)

- `busytex_pipeline.js` — BusyTeX pipeline class (source from github.com/busytex/busytex)
- `busytex_worker.js` — Web worker entry that loads the pipeline

## Built separately (NOT tracked — add after emscripten build)

These must be built with emscripten and placed here before client-side compile works:

- `busytex.wasm` — compiled BusyTeX binary
- `busytex.js` — emscripten glue
- `texlive-basic.js` / `texlive-basic.data` — TeXLive basic packages
- `texlive-latex-extra.js` / `.data` — for `geometry`, `enumitem`, etc.

Build with the `build-wasm` GitHub Actions workflow in the BusyTeX repo, or
locally with emscripten (`make wasm`). Without these assets, `compileLatex()`
returns a clear "assets not built" error instead of silently failing.

## Preamble compatibility

The backend renderer (`resume.mapper.ts`) emits `article`, `geometry`,
`enumitem`, `T1 fontenc`, `utf8 inputenc`, `lmodern`. Ensure the TeXLive data
packs you build include those packages.
