// Client-side LaTeX compiler worker (Vite worker).
//
// Loads the BusyTeX pipeline from /latex/busytex_pipeline.js and compiles
// .tex source to PDF entirely in the browser. Requires the BusyTeX WASM
// binary + emscripten glue + TeXLive data packs to be built with emscripten
// and placed in public/latex/ (busytex.wasm, busytex.js, texlive-*.js/.data).
// Without those assets, compilation returns a clear "assets not built" error.

type CompileRequest = {
  tex: string;
};

type CompileResponse = {
  ok: boolean;
  pdf?: Blob;
  errors?: Array<{ line?: number; message: string }>;
  exitCode?: number;
  log?: string;
  error?: string;
};

function parseLaTeXLog(log: string): Array<{ line?: number; message: string }> {
  const errors: Array<{ line?: number; message: string }> = [];
  const lines = log.split("\n");
  let currentLine: number | undefined;
  const lineRe = /^! (.+)/;
  const lRe = /^l\.(\d+)/;

  for (const line of lines) {
    const lineMatch = line.match(lRe);
    if (lineMatch) {
      currentLine = Number.parseInt(lineMatch[1], 10);
      continue;
    }
    const errMatch = line.match(lineRe);
    if (errMatch) {
      errors.push({ line: currentLine, message: errMatch[1] });
      currentLine = undefined;
    }
  }
  return errors;
}

const importScriptsGlobal: (src: string) => void = (self as unknown as { importScripts: (src: string) => void }).importScripts.bind(self as unknown as { importScripts: (src: string) => void });

self.onmessage = async (e: MessageEvent<CompileRequest>) => {
  const { tex } = e.data;

  try {
    // Lazy-load the BusyTeX pipeline from the public directory.
    importScriptsGlobal("/latex/busytex_pipeline.js");

    const pipelineCtor = (self as unknown as { BusytexPipeline?: unknown }).BusytexPipeline;
    if (!pipelineCtor) {
      throw new Error("BusyTeX pipeline failed to load.");
    }

    const pipeline = new (pipelineCtor as new (
      busytex_js: string,
      busytex_wasm: string,
      data_packages_js: string[],
      preload_data_packages_js: string[],
      texmf_local: string[],
      print: (msg: string) => void,
      on_initialized: () => void,
      preload: boolean,
      script_loader: (src: string) => Promise<void>,
    ) => {
      compile: (
        files: Array<{ path: string; contents: string }>,
        main_tex_path: string,
        bibtex: boolean | null,
        verbose: string,
        driver: string,
        data_packages_js: string[],
      ) => Promise<{
        pdf: Uint8Array | null;
        log: string;
        exit_code: number;
        logs: Array<{ cmd: string; log: string; exit_code: number; stdout: string; stderr: string }>;
      }>;
    })(
      "/latex/busytex.js",
      "/latex/busytex.wasm",
      [],
      [],
      [],
      () => void 0,
      () => void 0,
      false,
      (src: string) => {
        importScriptsGlobal(src);
        return Promise.resolve();
      },
    );

    const result = await pipeline.compile(
      [{ path: "resume.tex", contents: tex }],
      "resume.tex",
      null,
      "silent",
      "pdftex_bibtex8",
      [],
    );

    const pdfBytes = result.pdf;
    const pdfBlob = pdfBytes
      ? new Blob([pdfBytes as unknown as BlobPart], { type: "application/pdf" })
      : undefined;

    const errors =
      result.exit_code !== 0 ? parseLaTeXLog(result.log) : [];

    const response: CompileResponse = {
      ok: result.exit_code === 0 && pdfBytes !== null,
      pdf: pdfBlob,
      errors,
      exitCode: result.exit_code,
      log: result.log,
    };
    self.postMessage(response);
  } catch (err: unknown) {
    const response: CompileResponse = {
      ok: false,
      error: err instanceof Error ? err.message : "Compilation failed.",
    };
    self.postMessage(response);
  }
};
