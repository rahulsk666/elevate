import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, QueryError } from "@/components/QueryState";
import { PageHeader } from "@/components/PageHeader";
import { LessonFormSheet } from "@/components/library/LibraryForms";
import { useAuth } from "@/hooks/useAuth";
import {
  useDeleteLessonById,
  useLesson,
  useUpdateLessonById,
} from "@/hooks/useWorkspace";
import { useLessonProgress, useUpdateLessonProgress } from "@/hooks/useProgress";
import { getApiErrorStatus } from "@/lib/apiError";
import { confirmToast } from "@/lib/confirm";
import type { ProgressStatus } from "@/types/types";

const PROGRESS_STATUSES: { value: ProgressStatus; label: string }[] = [
  { value: "not_started", label: "Not started" },
  { value: "in_progress", label: "In progress" },
  { value: "completed", label: "Completed" },
];

export default function LessonView() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { lessonId = "" } = useParams();
  const lessonQuery = useLesson(lessonId);
  const progressQuery = useLessonProgress(lessonId);
  const updateProgress = useUpdateLessonProgress(lessonId);
  const updateLesson = useUpdateLessonById();
  const deleteLesson = useDeleteLessonById();
  const [editOpen, setEditOpen] = useState(false);

  if (lessonQuery.isLoading) {
    return <Skeleton className="h-48" />;
  }

  if (lessonQuery.isError) {
    if (getApiErrorStatus(lessonQuery.error) === 404) {
      return (
        <EmptyState
          title="Lesson not found"
          description="This lesson may have been moved or deleted from the roadmap."
          action={{ label: "Back to courses", href: "/courses" }}
        />
      );
    }
    return (
      <QueryError
        title="Could not load lesson"
        error={lessonQuery.error}
        onRetry={() => void lessonQuery.refetch()}
      />
    );
  }

  const lesson = lessonQuery.data;
  if (!lesson) {
    return (
      <EmptyState
        title="Lesson not found"
        description="This lesson is missing or you do not have access to it."
        action={{ label: "Back to courses", href: "/courses" }}
      />
    );
  }

  const owned = lesson.createdBy === user?.id;
  const isNote = lesson.lessonType === "note";
  const currentStatus = progressQuery.data?.status ?? "not_started";
  const hasContent = Boolean(lesson.description || lesson.url);

  const handleDelete = () => {
    confirmToast({
      message: `Delete lesson “${lesson.title}”?`,
      onConfirm: () =>
        deleteLesson.mutate(lesson.id, {
          onSuccess: () => navigate("/courses"),
        }),
    });
  };

  return (
    <div className="flex w-full min-w-0 flex-col gap-6">
      <Button asChild variant="ghost" className="w-fit px-0">
        <Link to="/courses">Back to courses</Link>
      </Button>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <PageHeader
          title={lesson.title}
          description={`${lesson.lessonType} lesson`}
        />
        {owned ? (
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" onClick={() => setEditOpen(true)}>
              Edit
            </Button>
            <Button type="button" variant="outline" onClick={handleDelete}>
              Delete
            </Button>
          </div>
        ) : null}
      </div>

      <div className="flex flex-wrap gap-2">
        {PROGRESS_STATUSES.map((status) => (
          <Button
            key={status.value}
            type="button"
            variant={currentStatus === status.value ? "default" : "outline"}
            disabled={updateProgress.isPending}
            onClick={() => updateProgress.mutate(status.value)}
          >
            {status.label}
          </Button>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{isNote ? "Note" : "Resource"}</CardTitle>
          <CardDescription>
            {isNote
              ? "Read the note below."
              : "Open the linked resource in a new tab."}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {!hasContent ? (
            <EmptyState
              title={isNote ? "No notes added yet" : "No resource added yet"}
              description={
                isNote
                  ? "Add study notes, key concepts, or reference links for this lesson."
                  : "Add a URL so you can open this resource."
              }
              action={
                owned
                  ? { label: isNote ? "Add note" : "Edit lesson", onClick: () => setEditOpen(true) }
                  : undefined
              }
            />
          ) : (
            <>
              {lesson.description ? (
                <p className="whitespace-pre-wrap text-sm leading-6">
                  {lesson.description}
                </p>
              ) : (
                <p className="text-sm text-muted-foreground">No description yet.</p>
              )}
              {!isNote && lesson.url ? (
                <Button asChild className="w-fit">
                  <a href={lesson.url} target="_blank" rel="noreferrer">
                    Open {lesson.lessonType}
                  </a>
                </Button>
              ) : null}
            </>
          )}
        </CardContent>
      </Card>

      <LessonFormSheet
        open={editOpen}
        onOpenChange={setEditOpen}
        lesson={lesson}
        isPending={updateLesson.isPending}
        error={updateLesson.error}
        onSubmit={(draft) => {
          updateLesson.mutate(
            {
              id: lesson.id,
              input: {
                title: draft.title,
                lessonType: draft.lessonType,
                description: draft.description || undefined,
                url: draft.lessonType === "note" ? undefined : draft.url,
              },
            },
            { onSuccess: () => setEditOpen(false) }
          );
        }}
      />
    </div>
  );
}
