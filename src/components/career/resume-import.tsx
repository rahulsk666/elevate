import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useImportResume } from "@/hooks/useResumes";
import { RESUME_MAX_BYTES } from "@/api/resume";

export function ResumeImport({
  onImported,
}: {
  onImported?: () => void;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const importResume = useImportResume();

  const handleFile = (selected: File | undefined) => {
    setFile(null);
    setLocalError(null);
    if (!selected) return;
    if (
      selected.type !== "application/pdf" &&
      selected.type !==
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ) {
      setLocalError("Resume must be a PDF or DOCX.");
      return;
    }
    if (selected.size > RESUME_MAX_BYTES) {
      setLocalError("Resume must be 5 MB or smaller.");
      return;
    }
    setFile(selected);
  };

  const handleImport = async () => {
    if (!file) return;
    setLocalError(null);
    try {
      await importResume.mutateAsync({ file, options: {} });
      onImported?.();
    } catch {
      // mutation error toast already shown by hook
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="resumeFile">Upload resume</Label>
        <p className="text-sm text-muted-foreground">
          PDF or DOCX, up to 5 MB. Your skills will be extracted and added to
          your profile.
        </p>
      </div>

      <div className="rounded-xl border border-dashed p-6 flex flex-col gap-3">
        <input
          id="resumeFile"
          ref={inputRef}
          type="file"
          accept="application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          className="sr-only"
          onChange={(event) => handleFile(event.target.files?.[0])}
        />
        <div className="flex flex-wrap gap-3">
          <Button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={importResume.isPending}
          >
            {importResume.isPending ? "Importing…" : "Choose file"}
          </Button>
          {file ? (
            <Button
              type="button"
              variant="outline"
              onClick={handleImport}
              disabled={importResume.isPending}
            >
              {importResume.isPending ? "Importing…" : "Import resume"}
            </Button>
          ) : null}
        </div>
      </div>

      {localError ? (
        <p className="text-sm text-destructive">{localError}</p>
      ) : null}
    </div>
  );
}
