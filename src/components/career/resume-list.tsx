import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useDeleteResume, useResumes, useSetPrimaryResume } from "@/hooks/useResumes";
import type { ResumeSummary } from "@/types/types";

type ResumeListProps = {
  kind: "master" | "tailored";
  onOpen: (resume: ResumeSummary) => void;
  onSetPrimary?: (id: string) => void;
  showPrimaryBadge?: boolean;
};

export function ResumeList({
  kind,
  onOpen,
  onSetPrimary,
  showPrimaryBadge = true,
}: ResumeListProps) {
  const { data: resumes, isLoading } = useResumes(kind);
  const deleteResume = useDeleteResume();
  const setPrimary = useSetPrimaryResume();
  const [deleting, setDeleting] = useState<string | null>(null);

  const items = resumes ?? [];

  if (isLoading) {
    return <div className="h-24 flex items-center justify-center"><p className="text-sm text-muted-foreground">Loading…</p></div>;
  }

  if (items.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-col gap-3">
      {items.map((resume) => {
        const isPrimary = resume.kind === "master" && resume.isPrimary;
        const handleDelete = async (e: React.MouseEvent) => {
          e.stopPropagation();
          if (!confirm(`Delete "${resume.title}"?`)) return;
          setDeleting(resume.id);
          try {
            await deleteResume.mutateAsync(resume.id);
          } finally {
            setDeleting(null);
          }
        };
        const handleSetPrimary = async () => {
          await setPrimary.mutateAsync(resume.id);
          onSetPrimary?.(resume.id);
        };

        return (
          <div
            key={resume.id}
            onClick={() => onOpen(resume)}
            className="cursor-pointer rounded-lg border p-3 hover:bg-accent hover:border-primary/30 transition-colors"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <p className="font-medium break-words">{resume.title}</p>
                <p className="text-xs text-muted-foreground truncate">
                  {resume.kind}
                  {resume.jobTargetId ? ` · JD tailored` : ""}
                  {resume.isPrimary ? ` · primary` : ""}
                </p>
              </div>
              {showPrimaryBadge && resume.kind === "master" && (
                <>
                  <Badge
                    variant={isPrimary ? "default" : "outline"}
                    size="sm"
                  >
                    {isPrimary ? "Primary" : "Not primary"}
                  </Badge>
                  {!isPrimary && (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={handleSetPrimary}
                    >
                      Set as primary
                    </Button>
                  )}
                </>
              )}
              {resume.kind === "master" && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={handleDelete}
                  disabled={deleting === resume.id}
                >
                  {deleting === resume.id ? "Deleting…" : "Delete"}
                </Button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Badge({
  variant = "secondary",
  size = "default",
  className,
  children,
}: {
  variant?: "default" | "secondary" | "outline";
  size?: "default" | "sm";
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={[
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
        variant === "default"
          ? "bg-primary text-primary-foreground hover:bg-primary/80"
          : variant === "secondary"
          ? "bg-secondary text-secondary-foreground"
          : "border-input text-secondary-foreground hover:bg-secondary hover:text-secondary-foreground",
        size === "sm" ? "px-2" : "px-2.5 py-0.5",
        className,
      ].join(" ")}
    >
      {children}
    </span>
  );
}
