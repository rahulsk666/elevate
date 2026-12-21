import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { AppLoader } from "@/components/AppLoader";
import { RESUME_MAX_BYTES } from "@/api/resume";
import { getApiErrorMessage } from "@/lib/apiError";

type ResumeStepProps = {
  isParsing: boolean;
  error: unknown;
  parsedPreview?: string | null;
  parsedSkillCount?: number;
  parsedCurrentRole?: string | null;
  onParse: (file: File) => void;
  onSkip: () => void;
  onContinue: () => void;
};

export function ResumeStep({
  isParsing,
  error,
  parsedPreview,
  parsedSkillCount,
  parsedCurrentRole,
  onParse,
  onSkip,
  onContinue,
}: ResumeStepProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    if (file.type !== "application/pdf") {
      setLocalError("Resume must be a PDF.");
      return;
    }
    if (file.size > RESUME_MAX_BYTES) {
      setLocalError("Resume must be 5 MB or smaller.");
      return;
    }
    setLocalError(null);
    onParse(file);
  };

  if (isParsing) {
    return <AppLoader fullScreen={false} label="Reading your resume..." />;
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-fredoka md:text-3xl">Add your resume</h1>
        <p className="text-muted-foreground">
          Upload a PDF and Elevate will map skills and fill in your bio. You can
          skip this and add skills later from Account.
        </p>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="application/pdf"
        className="sr-only"
        onChange={(event) => handleFile(event.target.files?.[0])}
      />

      <div className="rounded-xl border border-dashed p-6 flex flex-col gap-3">
        <p className="text-sm text-muted-foreground">
          PDF only, up to 5 MB.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button type="button" onClick={() => inputRef.current?.click()}>
            Choose PDF
          </Button>
          <Button type="button" variant="outline" onClick={onSkip}>
            Skip for now
          </Button>
        </div>
      </div>

      {parsedPreview ? (
        <div className="rounded-xl border p-4 flex flex-col gap-2">
          <p className="text-sm font-medium">
            Resume read successfully
            {parsedSkillCount != null
              ? ` · ${parsedSkillCount} skill${parsedSkillCount === 1 ? "" : "s"} mapped`
              : ""}
          </p>
          {parsedCurrentRole ? (
            <p className="text-sm">
              Current role: <span className="font-medium">{parsedCurrentRole}</span>
            </p>
          ) : null}
          <p className="text-sm text-muted-foreground line-clamp-4">
            {parsedPreview}
          </p>
          <Button type="button" className="w-fit" onClick={onContinue}>
            Review profile
          </Button>
        </div>
      ) : null}

      {localError ? (
        <p className="text-sm text-destructive">{localError}</p>
      ) : null}
      {error ? (
        <p className="text-sm text-destructive">
          {getApiErrorMessage(
            error,
            "Could not parse that resume. Try another PDF or skip and add skills later from Account."
          )}
        </p>
      ) : null}
    </div>
  );
}
