import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { getResumePdf } from "@/api/resumes";
import { getApiErrorMessage } from "@/lib/apiError";
import { toast } from "sonner";

export function ResumePreview({ resumeId }: { resumeId: string }) {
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

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const blob = await getResumePdf(resumeId);
      const url = URL.createObjectURL(blob);
      urlRef.current = url;
      setBlobUrl(url);
    } catch (error) {
      const message = getApiErrorMessage(error, "Could not load resume PDF.");
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, [resumeId]);

  useEffect(() => {
    load();
  }, [resumeId, load]);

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
