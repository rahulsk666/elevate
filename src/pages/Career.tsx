import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import type {
  UseMutationResult,
  UseQueryResult,
} from "@tanstack/react-query";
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
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, QueryError } from "@/components/QueryState";
import { PageHeader } from "@/components/PageHeader";
import {
  useCareerTargets,
  useCreateCareerTarget,
  useOpenCareerTarget,
} from "@/hooks/useCareer";
import { getApiErrorCode, getApiErrorMessage } from "@/lib/apiError";
import { useCareerStore } from "@/stores/careerStore";
import {
  useCreateResume,
  useResumes,
  useTailorResume,
} from "@/hooks/useResumes";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ResumeEditor } from "@/components/career/resume-editor";
import { ResumeList } from "@/components/career/resume-list";
import type {
  CareerTargetResult,
  CareerTargetSummary,
  GapSkill,
  ResumeSummary,
  SkillProficiency,
} from "@/types/types";

const PROFICIENCIES: SkillProficiency[] = ["have", "partial", "missing"];

function groupByProficiency(skills: GapSkill[]) {
  return PROFICIENCIES.map((proficiency) => ({
    proficiency,
    skills: skills.filter((skill) => skill.proficiency === proficiency),
  }));
}

function getCreateTargetError(error: unknown): string {
  const code = getApiErrorCode(error);
  if (code === "RESUME_REQUIRED") {
    return "Create a primary master resume in the Resume tab before analyzing a job target.";
  }
  return getApiErrorMessage(error);
}

export default function Career() {
  const createTarget = useCreateCareerTarget();
  const openTarget = useOpenCareerTarget();
  const targetsQuery = useCareerTargets();
  const target = useCareerStore((state) => state.target);
  const [title, setTitle] = useState("");
  const [jdText, setJdText] = useState("");

  const groups = useMemo(
    () => groupByProficiency(target?.gapReport ?? []),
    [target]
  );

  const [tab, setTab] = useState<"resume" | "tailor" | "targets">("resume");

  const { data: resumes, isLoading: resumesLoading } = useResumes("master");
  const { data: tailoredResumes, isLoading: tailoredLoading } =
    useResumes("tailored");

  const masters = resumes ?? [];
  const primaryMaster = masters.find((m) => m.isPrimary);
  const hasPrimaryMaster = Boolean(primaryMaster);

  const handleSubmitTarget = () => {
    if (!title.trim()) return;
    createTarget.mutate({
      title: title.trim(),
      jdText: jdText.trim() || undefined,
    });
  };

  return (
    <div className="flex w-full min-w-0 flex-col gap-6">
      <PageHeader
        title="Career"
        description={
          tab === "targets"
            ? "Compare your master resume against a target role to surface skill gaps."
            : "Build and maintain your master resume, tailor it to job descriptions, then analyze gaps."
        }
      />

      <Tabs
        value={tab}
        onValueChange={(next) => setTab(next as "resume" | "tailor" | "targets")}
      >
        <TabsList className="gap-1">
          <TabsTrigger value="resume" className="w-fit">
            Resume
          </TabsTrigger>
          <TabsTrigger value="tailor" className="w-fit">
            Tailor to JD
          </TabsTrigger>
          <TabsTrigger value="targets" className="w-fit">
            Gap targets
          </TabsTrigger>
        </TabsList>

        <TabsContent value="resume" className="mt-4">
          <ResumeTab
            masters={masters}
            primaryMaster={primaryMaster}
            hasPrimaryMaster={hasPrimaryMaster}
            isLoading={resumesLoading}
          />
        </TabsContent>

        <TabsContent value="tailor" className="mt-4">
          <TailorTab
            masters={masters}
            primaryMaster={primaryMaster}
            tailoredResumes={tailoredResumes ?? []}
            isLoading={tailoredLoading}
            onNeedResume={() => setTab("resume")}
          />
        </TabsContent>

        <TabsContent value="targets" className="mt-4">
          {!hasPrimaryMaster ? (
            <ResumeRequiredGate
              action={{
                label: "Create a master resume",
                onClick: () => setTab("resume"),
              }}
            />
          ) : (
            <TargetsTab
              createTarget={createTarget}
              openTarget={openTarget}
              targetsQuery={targetsQuery}
              target={target}
              groups={groups}
              title={title}
              setTitle={setTitle}
              jdText={jdText}
              setJdText={setJdText}
              handleSubmitTarget={handleSubmitTarget}
            />
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function ResumeTab({
  masters,
  primaryMaster,
  hasPrimaryMaster,
  isLoading,
}: {
  masters: ResumeSummary[];
  primaryMaster: ResumeSummary | undefined;
  hasPrimaryMaster: boolean;
  isLoading: boolean;
}) {
  const createResume = useCreateResume();
  const [newTitle, setNewTitle] = useState("");
  const [createMode, setCreateMode] = useState<"builder" | "latex">("builder");
  const [latexSource, setLatexSource] = useState("");
  const [creating, setCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const activeResume =
    masters.find((resume) => resume.id === editingId) ?? primaryMaster;

  if (isLoading) {
    return <Skeleton className="h-20" />;
  }

  const handleCreate = async () => {
    if (!newTitle.trim()) return;
    setCreating(true);
    try {
      if (createMode === "builder") {
        await createResume.mutateAsync({
          title: newTitle.trim(),
          structuredData: {
            contact: {},
            summary: "",
            experience: [],
            projects: [],
            education: [],
            skills: [],
          },
        });
      } else {
        await createResume.mutateAsync({
          title: newTitle.trim(),
          latexSource: latexSource.trim(),
        });
      }
      setNewTitle("");
      setLatexSource("");
      setCreateMode("builder");
    } catch {
      // error toasted by hook
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {!hasPrimaryMaster ? (
        <Card>
          <CardHeader>
            <CardTitle>No master resume yet</CardTitle>
            <CardDescription>
              Create your first master resume using the structured builder or
              raw LaTeX. The first master you create becomes your primary
              resume and unlocks tailoring and gap analysis.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label>Title</Label>
              <Input
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="My master resume"
              />
            </div>
            <div className="flex gap-2 items-center">
              <Button
                type="button"
                size="sm"
                variant={createMode === "builder" ? "default" : "outline"}
                onClick={() => setCreateMode("builder")}
              >
                Structured builder
              </Button>
              <Button
                type="button"
                size="sm"
                variant={createMode === "latex" ? "default" : "outline"}
                onClick={() => setCreateMode("latex")}
              >
                Raw LaTeX
              </Button>
            </div>
            {createMode === "builder" ? null : (
              <div className="flex flex-col gap-2">
                <Label>LaTeX source</Label>
                <Textarea
                  value={latexSource}
                  onChange={(e) => setLatexSource(e.target.value)}
                  className="font-mono text-sm h-48 resize-y"
                  placeholder="\\documentclass[11pt,letterpaper]{article} ... \\begin{document} ... \\end{document}"
                />
                <p className="text-xs text-muted-foreground">
                  Provide a complete LaTeX document (documentclass, begin/
                  end document). Unsafe constructs are rejected on save.
                </p>
              </div>
            )}
            <Button
              type="button"
              className="w-fit"
              disabled={
                !newTitle.trim() ||
                creating ||
                (createMode === "latex" && !latexSource.trim())
              }
              onClick={handleCreate}
            >
              {creating ? "Creating…" : "Create master resume"}
            </Button>
          </CardContent>
        </Card>
      ) : null}

      <h2 className="text-sm font-semibold">Master resumes</h2>

      <ResumeList
        kind="master"
        onOpen={(resume) => {
          setEditingId(resume.id);
          requestAnimationFrame(() => {
            document.getElementById("resume-editor")?.scrollIntoView({
              behavior: "smooth",
              block: "start",
            });
          });
        }}
        showPrimaryBadge
      />

      {masters.length === 0 && (
        <EmptyState
          title="No master resumes"
          description="Create a master resume using the builder or raw LaTeX above."
        />
      )}

      {activeResume && (
        <div id="resume-editor" className="scroll-mt-6 rounded-xl border">
          <CardHeader>
            <CardTitle>Editing: {activeResume.title}</CardTitle>
            <CardDescription>
              Edit the structured builder or raw LaTeX source, then save and
              compile to PDF in the browser.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResumeEditor key={activeResume.id} resumeId={activeResume.id} />
          </CardContent>
        </div>
      )}
    </div>
  );
}

function TailorTab({
  masters,
  primaryMaster,
  tailoredResumes,
  isLoading,
  onNeedResume,
}: {
  masters: ResumeSummary[];
  primaryMaster: ResumeSummary | undefined;
  tailoredResumes: ResumeSummary[];
  isLoading: boolean;
  onNeedResume: () => void;
}) {
  const tailorResume = useTailorResume();
  const [jobRole, setJobRole] = useState("");
  const [jdText, setJdText] = useState("");
  const [openTailoredId, setOpenTailoredId] = useState<string | null>(null);
  const baseResumeId = primaryMaster?.id;
  const openTailored = tailoredResumes.find((resume) => resume.id === openTailoredId);

  if (isLoading) {
    return <Skeleton className="h-20" />;
  }

  if (!primaryMaster) {
    return (
      <ResumeRequiredGate
        action={{
          label: "Create a master resume",
          onClick: onNeedResume,
        }}
      />
    );
  }

  const handleTailor = async () => {
    if (!jobRole.trim() && !jdText.trim()) return;
    try {
      await tailorResume.mutateAsync({
        id: baseResumeId ?? primaryMaster.id,
        input: {
          jobRole: jobRole.trim() || undefined,
          jdText: jdText.trim() || undefined,
        },
      });
      setJobRole("");
      setJdText("");
    } catch {
      // error toasted by hook
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Tailor to a job</CardTitle>
          <CardDescription>
            Create a tailored copy of your master resume for a specific role or
            job description. Your master resume is never overwritten.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label>Base resume</Label>
            <Input
              readOnly
              value={masters.find((m) => m.id === baseResumeId)?.title ?? ""}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="tailorJobRole">Job role / title</Label>
            <Input
              id="tailorJobRole"
              value={jobRole}
              onChange={(e) => setJobRole(e.target.value)}
              placeholder="Backend Engineer"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="tailorJdText">Job description (optional)</Label>
            <Textarea
              id="tailorJdText"
              value={jdText}
              onChange={(e) => setJdText(e.target.value)}
              placeholder="Paste the job description to prioritize matching skills"
              className="h-48"
            />
          </div>
          <Button
            type="button"
            className="w-fit"
            disabled={
              tailorResume.isPending || !(jobRole.trim() || jdText.trim())
            }
            onClick={handleTailor}
          >
            {tailorResume.isPending ? "Creating tailored copy…" : "Create tailored copy"}
          </Button>
        </CardContent>
      </Card>

      <h2 className="text-sm font-semibold">Tailored resumes</h2>
      <ResumeList
        kind="tailored"
        onOpen={(resume) => {
          setOpenTailoredId(resume.id);
          requestAnimationFrame(() => {
            document.getElementById("tailored-editor")?.scrollIntoView({
              behavior: "smooth",
              block: "start",
            });
          });
        }}
        showPrimaryBadge={false}
      />
      {openTailored ? (
        <div id="tailored-editor" className="scroll-mt-6 rounded-xl border">
          <CardHeader>
            <CardTitle>Editing: {openTailored.title}</CardTitle>
            <CardDescription>
              This copy is tailored to a job description. Save changes here
              without changing the master resume.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResumeEditor key={openTailored.id} resumeId={openTailored.id} />
          </CardContent>
        </div>
      ) : null}

      {tailoredResumes.length === 0 && (
        <EmptyState
          title="No tailored resumes yet"
          description="Tailor your master resume to a job description to create a targeted copy."
        />
      )}
    </div>
  );
}

function ResumeRequiredGate({
  action,
}: {
  action?: { label: string; onClick: () => void };
} = {}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Master resume required</CardTitle>
        <CardDescription>
          Create a master resume in the Resume tab (structured builder or raw
          LaTeX) before using gap targets or tailoring.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {action ? (
          <Button
            type="button"
            className="w-fit"
            onClick={action.onClick}
            disabled={false}
          >
            {action.label}
          </Button>
        ) : null}
      </CardContent>
    </Card>
  );
}

function TargetsTab({
  createTarget,
  openTarget,
  targetsQuery,
  target,
  groups,
  title,
  setTitle,
  jdText,
  setJdText,
  handleSubmitTarget,
}: {
  createTarget: UseMutationResult<
    CareerTargetResult,
    Error,
    { title: string; jdText?: string }
  >;
  openTarget: UseMutationResult<CareerTargetResult, Error, string>;
  targetsQuery: UseQueryResult<CareerTargetSummary[], Error>;
  target: CareerTargetResult | null;
  groups: { proficiency: SkillProficiency; skills: GapSkill[] }[];
  title: string;
  setTitle: (v: string) => void;
  jdText: string;
  setJdText: (v: string) => void;
  handleSubmitTarget: () => void;
}) {
  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Job target</CardTitle>
          <CardDescription>
            Analyze a role against your master resume, then reopen saved
            targets from the list below.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="jobTitle">Title</Label>
            <Input
              id="jobTitle"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Backend engineer"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="jdText">Job description</Label>
            <Textarea
              id="jdText"
              value={jdText}
              onChange={(event) => setJdText(event.target.value)}
              placeholder="Paste the job description"
            />
          </div>
          <Button
            type="button"
            className="w-full sm:w-fit"
            onClick={handleSubmitTarget}
            disabled={!title.trim() || createTarget.isPending}
          >
            {createTarget.isPending ? "Analyzing…" : "Analyze gap"}
          </Button>
          {createTarget.isError ? (
            <p className="text-sm text-destructive">
              {getCreateTargetError(createTarget.error)}
            </p>
          ) : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Saved targets</CardTitle>
          <CardDescription>
            Reopen a previous gap report without analyzing it again.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {targetsQuery.isLoading ? <Skeleton className="h-20" /> : null}
          {targetsQuery.isError ? (
            <QueryError
              title="Could not load saved targets"
              error={targetsQuery.error}
              onRetry={() => void targetsQuery.refetch()}
            />
          ) : null}
          {!targetsQuery.isLoading &&
          !targetsQuery.isError &&
          (targetsQuery.data?.length ?? 0) === 0 ? (
            <EmptyState
              title="No saved career targets"
              description="Analyze a target role to save it here and track readiness over time."
              action={{
                label: "Analyze target",
                onClick: () => document.getElementById("jobTitle")?.focus(),
              }}
            />
          ) : null}
          {targetsQuery.data?.map((item) => (
            <div
              key={item.id}
              className="flex flex-col gap-3 rounded-lg border p-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <p className="font-medium break-words">{item.title}</p>
                {item.jdText ? (
                  <p className="line-clamp-2 text-sm text-muted-foreground">
                    {item.jdText}
                  </p>
                ) : null}
              </div>
              <Button
                type="button"
                variant="outline"
                disabled={openTarget.isPending}
                onClick={() => openTarget.mutate(item.id)}
              >
                Reopen report
              </Button>
            </div>
          ))}
          {openTarget.isError ? (
            <p className="text-sm text-destructive">
              {getApiErrorMessage(openTarget.error)}
            </p>
          ) : null}
        </CardContent>
      </Card>

      {target ? (
        <Card>
          <CardHeader>
            <CardTitle className="break-words">{target.title}</CardTitle>
            <CardDescription>
              Skills grouped by have, partial, and missing. Must-have skills are
              marked separately from nice-to-have. Baseline is your primary
              master resume.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-6">
            {groups.map((group) => (
              <div key={group.proficiency} className="flex flex-col gap-2">
                <h2 className="text-sm font-semibold capitalize">
                  {group.proficiency}
                </h2>
                {group.skills.length === 0 ? (
                  <p className="text-sm text-muted-foreground">None</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {group.skills.map((skill) =>
                      skill.proficiency === "missing" ? (
                        <Link
                          key={skill.skillId}
                          to={`/plan?goal=${encodeURIComponent(skill.name)}`}
                          className="rounded-full border px-3 py-1 text-sm hover:border-primary/40"
                        >
                          {skill.name}
                          <span className="ml-2 text-xs uppercase text-muted-foreground">
                            {skill.requirement}
                          </span>
                        </Link>
                      ) : (
                        <span
                          key={skill.skillId}
                          className="rounded-full border px-3 py-1 text-sm"
                        >
                          {skill.name}
                          <span className="ml-2 text-xs uppercase text-muted-foreground">
                            {skill.requirement}
                          </span>
                        </span>
                      )
                    )}
                  </div>
                )}
              </div>
            ))}
            <Button asChild className="w-fit">
              <Link to={`/plan?jobTargetId=${target.jobTargetId}`}>
                Plan from this target
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <EmptyState
          title="No target role analyzed"
          description="Compare your master resume against a target role to surface gaps."
          action={{
            label: "Analyze target",
            onClick: () => document.getElementById("jobTitle")?.focus(),
          }}
        />
      )}
    </div>
  );
}
