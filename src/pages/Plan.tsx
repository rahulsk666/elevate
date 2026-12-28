import { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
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
import { CourseCard } from "@/components/CourseCard";
import { OutlineSection } from "@/components/OutlineSection";
import { EmptyState } from "@/components/QueryState";
import { PageHeader } from "@/components/PageHeader";
import { Skeleton } from "@/components/ui/skeleton";
import { LESSON_TYPES } from "@/lib/lessonForm";
import {
  countLabel,
  formatMinutes,
  formatStudySpan,
  joinMeta,
  sumMinutes,
} from "@/lib/planDuration";
import { useCareerTargets } from "@/hooks/useCareer";
import { useConfirmPlan, useGeneratePlan, useSuggestCourses } from "@/hooks/usePlanner";
import { useLearnerProfile } from "@/hooks/useLearner";
import { getApiErrorMessage } from "@/lib/apiError";
import { useCareerStore } from "@/stores/careerStore";
import { usePlannerStore } from "@/stores/plannerStore";
import type { LessonType, PlannerDraft } from "@/types/types";

function cloneDraft(draft: PlannerDraft): PlannerDraft {
  return structuredClone(draft);
}

export default function Plan() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const learnerProfile = useLearnerProfile();
  const careerTarget = useCareerStore((state) => state.target);
  const generationId = usePlannerStore((state) => state.generationId);
  const draft = usePlannerStore((state) => state.draft);
  const storedJobTargetId = usePlannerStore((state) => state.jobTargetId);
  const updateDraft = usePlannerStore((state) => state.updateDraft);
  const clearPreview = usePlannerStore((state) => state.clearPreview);

  const generate = useGeneratePlan();
  const confirm = useConfirmPlan();
  const suggest = useSuggestCourses();
  const targetsQuery = useCareerTargets();

  const queryGoal = searchParams.get("goal") ?? "";
  const queryJobTargetId = searchParams.get("jobTargetId") ?? "";
  const [goal, setGoal] = useState(queryGoal);
  const [weeklyHours, setWeeklyHours] = useState("");
  const [jobTargetId, setJobTargetId] = useState(
    queryJobTargetId || careerTarget?.jobTargetId || ""
  );

  const defaultHours = learnerProfile.data?.weeklyHours;
  const hoursValue = weeklyHours || (defaultHours != null ? String(defaultHours) : "");

  const parsedHours = useMemo(() => {
    if (!hoursValue.trim()) return undefined;
    const value = Number(hoursValue);
    return Number.isInteger(value) && value >= 0 ? value : undefined;
  }, [hoursValue]);

  const canGenerate = Boolean(goal.trim() || jobTargetId);

  const handleSuggest = () => {
    if (!goal.trim()) return;
    suggest.mutate({
      goal: goal.trim(),
      weeklyHours: parsedHours,
    });
  };

  const handleGenerate = () => {
    if (!canGenerate) return;
    generate.mutate({
      goal: goal.trim() || undefined,
      weeklyHours: parsedHours,
      jobTargetId: jobTargetId || undefined,
    });
  };

  const handleConfirm = () => {
    if (!generationId || !draft) return;
    confirm.mutate(
      { generationId, draft },
      {
        onSuccess: (result) => {
          navigate(`/courses/${result.courseId}`);
        },
      }
    );
  };

  const patchDraft = (updater: (current: PlannerDraft) => PlannerDraft) => {
    if (!draft) return;
    updateDraft(updater(cloneDraft(draft)));
  };

  const draftLessons = draft?.roadmaps.flatMap((roadmap) => roadmap.lessons) ?? [];
  const draftMinutes = sumMinutes(draftLessons);
  const draftSummary = draft
    ? joinMeta([
        countLabel(draft.roadmaps.length, "roadmap", "roadmaps"),
        countLabel(draftLessons.length, "lesson", "lessons"),
        formatMinutes(draftMinutes),
        formatStudySpan(draftMinutes, parsedHours),
      ])
    : "";

  return (
    <div className="flex flex-col gap-6 w-full">
      <PageHeader
        title="Plan"
        description="Generate a preview, edit the draft, and confirm only when the path looks right."
      />

      <Card>
        <CardHeader>
          <CardTitle>Goal</CardTitle>
          <CardDescription>
            Provide a goal, a career target, or both. Weekly hours default to
            your learner profile when set.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="goal">Learning goal</Label>
            <Textarea
              id="goal"
              value={goal}
              onChange={(event) => setGoal(event.target.value)}
              placeholder="Become productive with NestJS and PostgreSQL"
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  handleGenerate();
                }
              }}
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="weeklyHours">Weekly hours</Label>
              <Input
                id="weeklyHours"
                type="number"
                min={0}
                value={hoursValue}
                onChange={(event) => setWeeklyHours(event.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="jobTargetId">Job target</Label>
              {targetsQuery.isLoading ? <Skeleton className="h-9" /> : null}
              {!targetsQuery.isLoading &&
              (targetsQuery.data?.length ?? 0) === 0 &&
              !jobTargetId ? (
                <Button asChild variant="outline" className="w-fit">
                  <Link to="/career">Add a career target</Link>
                </Button>
              ) : null}
              {!targetsQuery.isLoading &&
              ((targetsQuery.data?.length ?? 0) > 0 || jobTargetId) ? (
                <select
                  id="jobTargetId"
                  className="h-9 w-full rounded-md border bg-transparent px-3 text-sm"
                  value={jobTargetId}
                  onChange={(event) => setJobTargetId(event.target.value)}
                >
                  <option value="">No job target</option>
                  {(targetsQuery.data ?? []).map((target) => (
                    <option key={target.id} value={target.id}>
                      {target.title}
                    </option>
                  ))}
                  {jobTargetId &&
                  !(targetsQuery.data ?? []).some(
                    (target) => target.id === jobTargetId
                  ) ? (
                    <option value={jobTargetId}>
                      {careerTarget?.jobTargetId === jobTargetId
                        ? careerTarget.title
                        : "Selected target"}
                    </option>
                  ) : null}
                </select>
              ) : null}
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={handleSuggest}
              disabled={!goal.trim() || suggest.isPending}
            >
              {suggest.isPending ? "Finding suggestions..." : "Suggest courses"}
            </Button>
            <Button
              type="button"
              onClick={handleGenerate}
              disabled={!canGenerate || generate.isPending}
            >
              {generate.isPending ? "Generating preview..." : "Generate preview"}
            </Button>
          </div>
          {suggest.isError ? (
            <p className="text-sm text-destructive">
              {getApiErrorMessage(suggest.error)}
            </p>
          ) : null}
          {generate.isError ? (
            <p className="text-sm text-destructive">
              {getApiErrorMessage(generate.error)}
            </p>
          ) : null}
        </CardContent>
      </Card>

      {suggest.data ? (
        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Library matches</CardTitle>
              <CardDescription>
                Existing courses that already look related to this goal.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {suggest.data.libraryMatches.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No library matches yet.
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {suggest.data.libraryMatches.map((course) => (
                    <CourseCard key={course.id} course={course} />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Generated drafts</CardTitle>
              <CardDescription>
                Use a draft title to seed the planner goal.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {suggest.data.generatedDrafts.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No extra drafts were generated.
                </p>
              ) : (
                suggest.data.generatedDrafts.map((item) => (
                  <div
                    key={item.title}
                    className="flex flex-col gap-2 rounded-lg border p-3 md:flex-row md:items-center md:justify-between"
                  >
                    <div>
                      <p className="font-medium">{item.title}</p>
                      {item.description ? (
                        <p className="text-sm text-muted-foreground">
                          {item.description}
                        </p>
                      ) : null}
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setGoal(item.title)}
                    >
                      Use as goal
                    </Button>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      ) : null}

      {draft ? (
        <Card>
          <CardHeader>
            <CardTitle>Preview</CardTitle>
            <CardDescription>
              {draftSummary ? `${draftSummary}. ` : ""}
              Edit one block at a time. Nothing is saved until you confirm.
              {storedJobTargetId ? ` Job target ${storedJobTargetId}.` : ""}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <OutlineSection
              title={draft.course.title.trim() || "Untitled course"}
              meta={joinMeta([
                countLabel(draft.roadmaps.length, "roadmap", "roadmaps"),
                formatMinutes(draftMinutes),
              ])}
            >
              <div className="flex flex-col gap-2">
                <Label htmlFor="courseTitle">Course title</Label>
                <Input
                  id="courseTitle"
                  value={draft.course.title}
                  onChange={(event) =>
                    patchDraft((current) => {
                      current.course.title = event.target.value;
                      return current;
                    })
                  }
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="courseSubtitle">Subtitle</Label>
                <Input
                  id="courseSubtitle"
                  value={draft.course.subtitle ?? ""}
                  onChange={(event) =>
                    patchDraft((current) => {
                      current.course.subtitle = event.target.value;
                      return current;
                    })
                  }
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="courseDescription">Description</Label>
                <Textarea
                  id="courseDescription"
                  value={draft.course.description ?? ""}
                  onChange={(event) =>
                    patchDraft((current) => {
                      current.course.description = event.target.value;
                      return current;
                    })
                  }
                />
              </div>
            </OutlineSection>

            {draft.roadmaps.map((roadmap, roadmapIndex) => {
              const roadmapMinutes = sumMinutes(roadmap.lessons);
              return (
                <OutlineSection
                  key={`roadmap-${roadmapIndex}`}
                  title={`${roadmapIndex + 1}. ${roadmap.title.trim() || "Untitled roadmap"}`}
                  meta={
                    roadmap.lessons.length === 0
                      ? "No lessons"
                      : joinMeta([
                          countLabel(roadmap.lessons.length, "lesson", "lessons"),
                          formatMinutes(roadmapMinutes),
                        ])
                  }
                >
                  <div className="flex flex-col gap-2">
                    <Label htmlFor={`roadmap-title-${roadmapIndex}`}>Title</Label>
                    <Input
                      id={`roadmap-title-${roadmapIndex}`}
                      value={roadmap.title}
                      onChange={(event) =>
                        patchDraft((current) => {
                          current.roadmaps[roadmapIndex].title = event.target.value;
                          return current;
                        })
                      }
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor={`roadmap-description-${roadmapIndex}`}>
                      Description
                    </Label>
                    <Textarea
                      id={`roadmap-description-${roadmapIndex}`}
                      value={roadmap.description ?? ""}
                      onChange={(event) =>
                        patchDraft((current) => {
                          current.roadmaps[roadmapIndex].description =
                            event.target.value;
                          return current;
                        })
                      }
                    />
                  </div>
                  {roadmap.lessons.map((lesson, lessonIndex) => (
                    <div
                      key={`lesson-${roadmapIndex}-${lessonIndex}`}
                      className="flex flex-col gap-2 rounded-md bg-muted/40 p-3"
                    >
                      <Input
                        aria-label={`Lesson ${lessonIndex + 1} title`}
                        value={lesson.title}
                        onChange={(event) =>
                          patchDraft((current) => {
                            current.roadmaps[roadmapIndex].lessons[lessonIndex].title =
                              event.target.value;
                            return current;
                          })
                        }
                      />
                      <select
                        aria-label={`Lesson ${lessonIndex + 1} type`}
                        className="h-9 w-full rounded-md border bg-transparent px-3 text-sm"
                        value={lesson.lessonType}
                        onChange={(event) =>
                          patchDraft((current) => {
                            current.roadmaps[roadmapIndex].lessons[
                              lessonIndex
                            ].lessonType = event.target.value as LessonType;
                            return current;
                          })
                        }
                      >
                        {LESSON_TYPES.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </select>
                      {lesson.lessonType !== "note" ? (
                        <Input
                          aria-label={`Lesson ${lessonIndex + 1} url`}
                          value={lesson.url ?? ""}
                          placeholder="https://"
                          onChange={(event) =>
                            patchDraft((current) => {
                              current.roadmaps[roadmapIndex].lessons[lessonIndex].url =
                                event.target.value;
                              return current;
                            })
                          }
                        />
                      ) : null}
                      <Textarea
                        aria-label={`Lesson ${lessonIndex + 1} description`}
                        value={lesson.description ?? ""}
                        onChange={(event) =>
                          patchDraft((current) => {
                            current.roadmaps[roadmapIndex].lessons[
                              lessonIndex
                            ].description = event.target.value;
                            return current;
                          })
                        }
                      />
                    </div>
                  ))}
                </OutlineSection>
              );
            })}

            {confirm.isError ? (
              <p className="text-sm text-destructive">
                {getApiErrorMessage(confirm.error)}
              </p>
            ) : null}

            <div className="flex flex-wrap gap-3">
              <Button
                type="button"
                onClick={handleConfirm}
                disabled={confirm.isPending}
              >
                {confirm.isPending ? "Confirming..." : "Confirm plan"}
              </Button>
              <Button type="button" variant="outline" onClick={clearPreview}>
                Discard
              </Button>
              <Button asChild variant="ghost">
                <Link to="/courses">Open library</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <EmptyState
          title="No study plan draft"
          description="Set a goal or career target, then generate a preview to edit before confirming."
          action={{
            label: "Generate plan",
            onClick: handleGenerate,
          }}
        />
      )}
    </div>
  );
}
