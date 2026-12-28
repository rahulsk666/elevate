import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { getResumeTex } from "@/api/resumes";
import { getApiErrorCode, getApiErrorMessage } from "@/lib/apiError";
import { compileLatex, LATEX_MAX_BYTES } from "@/lib/latexCompile";
import { toast } from "sonner";

export type ResumePreviewProps = {
  resumeId: string;
  /** Unsaved local .tex to preview instead of fetching from the backend. */
  localTex?: string | null;
};

export function ResumePreview({ resumeId, localTex = null }: ResumePreviewProps) {
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const urlRef = useRef<string | null>(null);

  const revoke = useCallback(() => {
    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current);
      urlRef.current = null;
    }
  }, []);

  useEffect(() => {
    return revoke;
  }, [revoke]);

  const compile = useCallback(async (tex: string, signal: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      const result = await compileLatex(tex, { signal });
      if (result.pdf) {
        const url = URL.createObjectURL(result.pdf);
        urlRef.current = url;
        setBlobUrl(url);
      } else if (result.errors.length > 0) {
        const first = result.errors[0];
        const msg = first.line
          ? `LaTeX error at line ${first.line}: ${first.message}`
          : `LaTeX error: ${first.message}`;
        setError(msg);
        toast.error(msg);
      } else {
        setError("Compilation produced no output.");
        toast.error("Compilation produced no output.");
      }
    } catch (err) {
      const code = getApiErrorCode(err);
      const message =
        code === "LATEX_UNSAFE"
          ? getApiErrorMessage(err, "LaTeX source contains unsafe content.")
          : getApiErrorMessage(err, "Could not compile PDF.");
      setError(message);
      toast.error(message);
    } finally {
      if (!signal.aborted) {
        setLoading(false);
      }
    }
  }, []);

  const texSource = localTex ?? null;

  useEffect(() => {
    let controller: AbortController | null = null;

    const run = async () => {
      controller = new AbortController();

      let tex: string;
      if (texSource) {
        tex = texSource;
      } else {
        try {
          tex = await getResumeTex(resumeId);
        } catch (err) {
          setError(getApiErrorMessage(err, "Could not load resume LaTeX."));
          toast.error(getApiErrorMessage(err, "Could not load resume LaTeX."));
          setLoading(false);
          return;
        }
      }

      if (!tex || tex.length === 0) {
        setError("No LaTeX source available for this resume.");
        setLoading(false);
        return;
      }

      if (tex.length > LATEX_MAX_BYTES) {
        setError(`LaTeX source exceeds ${Math.round(LATEX_MAX_BYTES / 1024)} KB.`);
        setLoading(false);
        return;
      }

      await compile(tex, controller.signal);
    };

    run();
    return () => {
      controller?.abort();
    };
  }, [resumeId, texSource, compile]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-10">
        <p className="text-sm text-muted-foreground">Rendering PDF…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-4 text-destructive text-sm">
        {error}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {blobUrl ? (
        <>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="sm"
              onClick={() => {
                const a = document.createElement("a");
                a.href = blobUrl;
                a.download = "resume.pdf";
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
              }}
            >
              Download PDF
            </Button>
            <a
              href={blobUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-muted-foreground underline underline-offset-4 hover:text-primary"
            >
              Open in new tab
            </a>
          </div>
          <div className="flex-1 min-h-[600px] rounded-xl border overflow-hidden shadow-sm">
            <iframe
              src={blobUrl}
              title="Resume PDF"
              className="w-full h-full"
              allowFullScreen
            />
          </div>
        </>
      ) : null}
    </div>
  );
}
