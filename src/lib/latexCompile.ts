// Client-side LaTeX compiler (browser WASM via BusyTeX web worker).
//
// Compiles .tex source to PDF entirely in the browser. Requires BusyTeX
// assets (busytex.wasm, busytex.js, TeXLive data packs) built with emscripten
// and placed in public/latex/. Without those assets, compilation returns a
// clear error instead of silently failing.

import type { CompileError, CompileResult } from "./latexCompileTypes";

export const LATEX_MAX_BYTES = 100_000;
export const LATEX_COMPILE_TIMEOUT_MS = 60_000;

let worker: Worker | null = null;
let abortCurrent: (() => void) | null = null;
let timerCurrent: ReturnType<typeof setTimeout> | null = null;

function getWorker(): Worker {
  if (!worker) {
    worker = new Worker(
      new URL("../workers/latexCompile.worker.ts", import.meta.url),
      { type: "module" },
    );
  }
  return worker;
}

function clearCurrent() {
  if (timerCurrent) {
    clearTimeout(timerCurrent);
    timerCurrent = null;
  }
  abortCurrent = null;
}

/**
 * Compile LaTeX source to PDF in the browser via Web Worker (BusyTeX).
 *
 * Runs in a Web Worker so the UI stays responsive. Only one compile is
 * active at a time — calling this again replaces any in-flight compile and
 * its result is ignored.
 *
 * Throws on size cap, timeout, abort, or engine errors.
 */
export async function compileLatex(
  tex: string,
  options: { timeout?: number; signal?: AbortSignal } = {},
): Promise<CompileResult> {
  if (tex.length > LATEX_MAX_BYTES) {
    throw new Error(`LaTeX source exceeds ${Math.round(LATEX_MAX_BYTES / 1024)} KB limit`);
  }

  const { timeout = LATEX_COMPILE_TIMEOUT_MS, signal } = options;

  // Replace any in-flight compile.
  if (abortCurrent) {
    abortCurrent();
  }

  return new Promise<CompileResult>((resolve, reject) => {
    const controller = new AbortController();
    abortCurrent = () => controller.abort();

    const w = getWorker();

    const onMessage = (e: MessageEvent) => {
      const data = e.data as { ok?: boolean; pdf?: Blob; errors?: CompileError[]; exitCode?: number; log?: string; error?: string };
      w.removeEventListener("message", onMessage);
      w.removeEventListener("error", onError);
      clearCurrent();

      if (data.ok) {
        resolve({
          pdf: data.pdf ?? null,
          errors: data.errors ?? [],
          exitCode: data.exitCode ?? 0,
          log: data.log ?? "",
        });
      } else {
        reject(new Error(data.error || "Compilation failed."));
      }
    };

    const onError = (err: ErrorEvent) => {
      w.removeEventListener("message", onMessage);
      w.removeEventListener("error", onError);
      clearCurrent();
      reject(new Error(err.message || "Worker error."));
    };

    const onTimeout = () => {
      w.removeEventListener("message", onMessage);
      w.removeEventListener("error", onError);
      clearCurrent();
      reject(new Error("Compilation timed out."));
    };

    const onAbort = () => {
      w.removeEventListener("message", onMessage);
      w.removeEventListener("error", onError);
      clearCurrent();
      reject(new Error("Compilation aborted."));
    };

    timerCurrent = setTimeout(onTimeout, timeout);

    w.addEventListener("message", onMessage, { once: true });
    w.addEventListener("error", onError, { once: true });
    signal?.addEventListener("abort", onAbort, { once: true });

    w.postMessage({ tex });
  });
}

export function revokeBlobUrl(url: string | null): void {
  if (url) {
    URL.revokeObjectURL(url);
  }
}
