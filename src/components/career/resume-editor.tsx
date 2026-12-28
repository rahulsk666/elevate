import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useResume, useUpdateResume } from "@/hooks/useResumes";
import { ResumePreview } from "./resume-preview";
import { getApiErrorCode, getApiErrorMessage } from "@/lib/apiError";
import type { ResumeStructuredData } from "@/types/types";

type Mode = "builder" | "latex";

function nextId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function ResumeEditor({ resumeId }: { resumeId: string }) {
  const { data: resume, isLoading } = useResume(resumeId);
  const updateResume = useUpdateResume();

  const [mode, setMode] = useState<Mode>("builder");
  const [structured, setStructured] = useState<ResumeStructuredData>({
    contact: {},
    summary: "",
    experience: [],
    projects: [],
    education: [],
    skills: [],
  });
  const [latexSource, setLatexSource] = useState("");
  const [saveError, setSaveError] = useState<string | null>(null);
  const [localPreviewTex, setLocalPreviewTex] = useState<string | null>(null);

  useEffect(() => {
    if (resume) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setStructured(resume.structuredData ?? {
        contact: {},
        summary: "",
        experience: [],
        projects: [],
        education: [],
        skills: [],
      });
      setLatexSource(resume.latexSource ?? "");
      setLocalPreviewTex(null);
      setSaveError(null);
    }
  }, [resume]);

  const handleSave = async () => {
    setSaveError(null);
    if (!resume) return;

    try {
      if (mode === "builder") {
        await updateResume.mutateAsync({
          id: resumeId,
          input: { structuredData: structured },
        });
      } else {
        await updateResume.mutateAsync({
          id: resumeId,
          input: { latexSource },
        });
      }
      setLocalPreviewTex(null);
    } catch (err) {
      const code = getApiErrorCode(err);
      if (code === "LATEX_UNSAFE") {
        const details = err as { response?: { data?: { details?: { reasons?: string[] } } } };
        const reasons = details.response?.data?.details?.reasons;
        if (reasons && reasons.length > 0) {
          setSaveError("LaTeX not safe to save:\n" + reasons.map((r) => `• ${r}`).join("\n"));
        } else {
          setSaveError(getApiErrorMessage(err, "LaTeX source contains unsafe content."));
        }
      } else {
        setSaveError(getApiErrorMessage(err, "Could not save resume."));
      }
    }
  };

  const handleSaveAndPreview = async () => {
    await handleSave();
    if (mode === "builder") {
      // After a builder save, the server re-renders .tex; fetch it for preview.
      // ResumePreview will fetch /tex automatically when localTex is null.
      return;
    }
    // For raw LaTeX mode, preview the current local source without waiting
    // for a round-trip (server copy is the source of truth though).
    setLocalPreviewTex(latexSource);
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-10">
        <p className="text-sm text-muted-foreground">Loading resume…</p>
      </div>
    );
  }
  if (!resume) {
    return (
      <div className="rounded-xl border p-6 text-center text-muted-foreground">
        Resume not found.
      </div>
    );
  }

  const isDirty =
    mode === "builder"
      ? JSON.stringify(structured) !== JSON.stringify(resume.structuredData)
      : latexSource !== resume.latexSource;

  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:min-h-[700px]">
      <div className="flex-1 flex flex-col gap-4 min-w-0">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between py-2">
            <CardTitle className="text-sm">Resume editor</CardTitle>
            <div className="flex gap-1">
              <Button
                type="button"
                size="sm"
                variant={mode === "builder" ? "default" : "outline"}
                onClick={() => setMode("builder")}
              >
                Builder
              </Button>
              <Button
                type="button"
                size="sm"
                variant={mode === "latex" ? "default" : "outline"}
                onClick={() => setMode("latex")}
              >
                LaTeX
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-4">
            {mode === "builder" ? (
              <ResumeBuilderForm value={structured} onChange={setStructured} />
            ) : (
              <div className="p-2">
                <Textarea
                  value={latexSource}
                  onChange={(event) => setLatexSource(event.target.value)}
                  className="font-mono text-sm h-[420px] resize-y"
                  placeholder="\\documentclass{article}..."
                />
              </div>
            )}
          </CardContent>
        </Card>

        {saveError && (
          <div className="rounded-md border border-destructive/20 bg-destructive/5 p-3 text-[11px] text-destructive">
            {saveError.split("\n").map((line, i) => (
              <div key={i}>{line}</div>
            ))}
          </div>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Save & preview</CardTitle>
            <CardDescription>
              Saves to the backend. PDF is compiled in your browser from the
              sanitized .tex the server stores.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <Button
              type="button"
              className="w-full"
              onClick={handleSave}
              disabled={!isDirty}
            >
              Save
            </Button>
            <Button
              type="button"
              className="w-full"
              variant="outline"
              onClick={handleSaveAndPreview}
              disabled={!isDirty}
            >
              Save & preview PDF
            </Button>
            <p className="text-xs text-muted-foreground">
              {isDirty ? "Unsaved changes." : "Up to date."}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="w-full lg:w-[44%]">
        <ResumePreview resumeId={resumeId} localTex={localPreviewTex ?? undefined} />
      </div>
    </div>
  );
}

type Field = { key: string; label: string; rows?: number };

function ResumeBuilderForm({
  value,
  onChange,
}: {
  value: ResumeStructuredData;
  onChange: (value: ResumeStructuredData) => void;
}) {
  return (
    <div className="flex flex-col gap-3 h-full overflow-y-auto">
      <div className="flex flex-col gap-2">
        <Label>Name</Label>
        <Input
          value={value.contact?.name ?? ""}
          onChange={(e) => setNested(value, onChange, ["contact", "name"], e.target.value)}
        />
        <div className="grid grid-cols-2 gap-2">
          <Input
            value={value.contact?.email ?? ""}
            onChange={(e) => setNested(value, onChange, ["contact", "email"], e.target.value)}
          />
          <Input
            value={value.contact?.phone ?? ""}
            onChange={(e) => setNested(value, onChange, ["contact", "phone"], e.target.value)}
          />
        </div>
        <div className="grid grid-cols-4 gap-2">
          <Input
            value={value.contact?.location ?? ""}
            onChange={(e) => setNested(value, onChange, ["contact", "location"], e.target.value)}
          />
          <Input
            value={value.contact?.linkedin ?? ""}
            onChange={(e) => setNested(value, onChange, ["contact", "linkedin"], e.target.value)}
          />
          <Input
            value={value.contact?.github ?? ""}
            onChange={(e) => setNested(value, onChange, ["contact", "github"], e.target.value)}
          />
          <Input
            value={value.contact?.website ?? ""}
            onChange={(e) => setNested(value, onChange, ["contact", "website"], e.target.value)}
          />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Label>Professional summary</Label>
        <Textarea
          value={value.summary ?? ""}
          onChange={(e) => setNested(value, onChange, ["summary"], e.target.value)}
          className="h-24"
          placeholder="A short first-person summary…"
        />
      </div>

      <ListSection
        label="Experience"
        items={value.experience ?? []}
        onChange={(items) => setNested(value, onChange, ["experience"], items)}
        fields={[
          { key: "company", label: "Company" },
          { key: "role", label: "Role" },
          { key: "location", label: "Location" },
          { key: "startDate", label: "Start date" },
          { key: "endDate", label: "End date" },
        ]}
        multiLineField="highlights"
        itemShape={{
          id: "",
          company: "",
          role: "",
          location: "",
          startDate: "",
          endDate: "",
          current: false,
          highlights: [] as string[],
        }}
      />

      <ListSection
        label="Projects"
        items={value.projects ?? []}
        onChange={(items) => setNested(value, onChange, ["projects"], items)}
        fields={[
          { key: "name", label: "Name" },
          { key: "url", label: "URL" },
          { key: "technologies", label: "Technologies (comma-separated)" },
        ]}
        multiLineField="description"
        itemShape={{
          id: "",
          name: "",
          description: "",
          url: "",
          technologies: [] as string[],
        }}
      />

      <ListSection
        label="Education"
        items={value.education ?? []}
        onChange={(items) => setNested(value, onChange, ["education"], items)}
        fields={[
          { key: "institution", label: "Institution" },
          { key: "degree", label: "Degree" },
          { key: "fieldOfStudy", label: "Field of study" },
          { key: "startDate", label: "Start date" },
          { key: "endDate", label: "End date" },
        ]}
        multiLineField="highlights"
        itemShape={{
          id: "",
          institution: "",
          degree: "",
          fieldOfStudy: "",
          startDate: "",
          endDate: "",
          highlights: [] as string[],
        }}
      />

      <ListSection
        label="Skills"
        items={value.skills ?? []}
        onChange={(items) => setNested(value, onChange, ["skills"], items)}
        fields={[
          { key: "name", label: "Skill" },
          { key: "category", label: "Category" },
        ]}
        itemShape={{ id: "", name: "", category: "" }}
      />
    </div>
  );
}

function setNested(
  root: ResumeStructuredData,
  onChange: (value: ResumeStructuredData) => void,
  path: string[],
  val: unknown,
) {
  const next = structuredClone(root);
  let obj: Record<string, unknown> = next as unknown as Record<string, unknown>;
  for (let i = 0; i < path.length - 1; i++) {
    if (obj[path[i]] == null) {
      obj[path[i]] = {};
    }
    obj = obj[path[i]] as Record<string, unknown>;
  }
  obj[path[path.length - 1]] = val;
  onChange(next);
}

type ListSectionProps<T> = {
  label: string;
  items: T[];
  onChange: (items: T[]) => void;
  fields: Field[];
  multiLineField?: keyof T & string;
  itemShape: T;
};

function ListSection<T extends Record<string, unknown>>({
  label,
  items,
  onChange,
  fields,
  multiLineField,
  itemShape,
}: ListSectionProps<T>) {
  const addItem = () => {
    const next = [...items, { ...itemShape, id: nextId() }];
    onChange(next);
  };

  if (items.length === 0) {
    return (
      <div className="flex flex-col gap-2 border rounded-lg p-3 bg-secondary/50">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold">{label}</h3>
          <Button type="button" size="sm" onClick={addItem}>
            + Add
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">No {label.toLowerCase()} yet.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2 border rounded-lg p-3 bg-secondary/50">
      <div className="flex items-center gap-2">
        <h3 className="text-sm font-semibold">{label}</h3>
        <Button type="button" size="sm" onClick={addItem}>
          + Add
        </Button>
      </div>
      <div className="flex flex-col gap-2">
        {items.map((item, index) => {
          const id = ((item as { id?: string }).id as string | undefined) ?? nextId();
          return (
            <div
              key={id}
              className="flex flex-col gap-2 p-2 rounded border border-transparent hover:border-secondary/50"
            >
              {fields.map((field) => {
                const isArray = field.key === "technologies";
                const baseValue = (item[field.key] as unknown) as
                  | string
                  | string[];
                const value = isArray
                  ? (baseValue as string[]).join(", ")
                  : (baseValue as string ?? "");
                return (
                  <div key={field.key} className="flex flex-col gap-1">
                    <Label
                      htmlFor={`${label}-${index}-${field.key}`}
                      className="text-xs"
                    >
                      {field.label}
                    </Label>
                    <Input
                      id={`${label}-${index}-${field.key}`}
                      value={value}
                      onChange={(e) => {
                        const val = isArray
                          ? e.target.value
                              .split(",")
                              .map((t) => t.trim())
                              .filter(Boolean)
                          : e.target.value;
                        const nextItems = items.map((it, i) =>
                          i === index
                            ? ({ ...it, [field.key]: val } as T)
                            : it,
                        );
                        onChange(nextItems);
                      }}
                    />
                  </div>
                );
              })}
              {multiLineField && (
                <div className="flex flex-col gap-1">
                  <Label className="text-xs">
                    {String(multiLineField) === "highlights"
                      ? "Highlights (one per line)"
                      : "Description"}
                  </Label>
                  <Textarea
                    value={
                      Array.isArray(item[multiLineField])
                        ? (item[multiLineField] as string[]).join("\n")
                        : (item[multiLineField] as string ?? "")
                    }
                    onChange={(e) => {
                      const val = e.target.value
                        .split("\n")
                        .map((l) => l.trim())
                        .filter(Boolean);
                      const nextItems = items.map((it, i) =>
                        i === index
                          ? ({ ...it, [multiLineField]: val } as T)
                          : it,
                      );
                      onChange(nextItems);
                    }}
                    className="h-20"
                  />
                </div>
              )}
              <div className="flex justify-end">
                <Button
                  type="button"
                  size="sm"
                  variant="destructive"
                  onClick={() => {
                    onChange(items.filter((_, i) => i !== index));
                  }}
                >
                  Remove
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
