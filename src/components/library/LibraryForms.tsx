import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { LESSON_TYPES, validateLessonInput } from "@/lib/lessonForm";
import { getApiErrorMessage } from "@/lib/apiError";
import type { Course, Lesson, LessonType, Roadmap } from "@/types/types";

type CourseDraft = {
  title: string;
  subtitle: string;
  description: string;
};

type RoadmapDraft = {
  title: string;
  subtitle: string;
  description: string;
};

type LessonDraft = {
  title: string;
  lessonType: LessonType;
  url: string;
  description: string;
};

function CourseFormBody({
  course,
  isPending,
  error,
  onSubmit,
}: {
  course?: Course | null;
  isPending: boolean;
  error: unknown;
  onSubmit: (draft: CourseDraft) => void;
}) {
  const [draft, setDraft] = useState<CourseDraft>({
    title: course?.title ?? "",
    subtitle: course?.subtitle ?? "",
    description: course?.description ?? "",
  });

  return (
    <form
      className="flex flex-1 flex-col gap-4 overflow-y-auto px-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (!draft.title.trim()) return;
        onSubmit({
          title: draft.title.trim(),
          subtitle: draft.subtitle.trim(),
          description: draft.description.trim(),
        });
      }}
    >
      <div className="flex flex-col gap-2">
        <Label htmlFor="course-title">Title</Label>
        <Input
          id="course-title"
          value={draft.title}
          onChange={(event) =>
            setDraft((current) => ({ ...current, title: event.target.value }))
          }
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="course-subtitle">Subtitle</Label>
        <Input
          id="course-subtitle"
          value={draft.subtitle}
          onChange={(event) =>
            setDraft((current) => ({
              ...current,
              subtitle: event.target.value,
            }))
          }
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="course-description">Description</Label>
        <Textarea
          id="course-description"
          value={draft.description}
          onChange={(event) =>
            setDraft((current) => ({
              ...current,
              description: event.target.value,
            }))
          }
        />
      </div>
      {error ? (
        <p className="text-sm text-destructive">{getApiErrorMessage(error)}</p>
      ) : null}
      <SheetFooter className="px-0">
        <Button type="submit" disabled={!draft.title.trim() || isPending}>
          {isPending ? "Saving..." : course ? "Save course" : "Create course"}
        </Button>
      </SheetFooter>
    </form>
  );
}

export function CourseFormSheet({
  open,
  onOpenChange,
  course,
  isPending,
  error,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  course?: Course | null;
  isPending: boolean;
  error: unknown;
  onSubmit: (draft: CourseDraft) => void;
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-md">
        <SheetHeader>
          <SheetTitle>{course ? "Edit course" : "Create course"}</SheetTitle>
          <SheetDescription>
            Title, subtitle, and description for this learning path.
          </SheetDescription>
        </SheetHeader>
        {open ? (
          <CourseFormBody
            key={course?.id ?? "new-course"}
            course={course}
            isPending={isPending}
            error={error}
            onSubmit={onSubmit}
          />
        ) : null}
      </SheetContent>
    </Sheet>
  );
}

function RoadmapFormBody({
  roadmap,
  isPending,
  error,
  onSubmit,
}: {
  roadmap?: Roadmap | null;
  isPending: boolean;
  error: unknown;
  onSubmit: (draft: RoadmapDraft) => void;
}) {
  const [draft, setDraft] = useState<RoadmapDraft>({
    title: roadmap?.title ?? "",
    subtitle: roadmap?.subtitle ?? "",
    description: roadmap?.description ?? "",
  });

  return (
    <form
      className="flex flex-1 flex-col gap-4 overflow-y-auto px-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (!draft.title.trim()) return;
        onSubmit({
          title: draft.title.trim(),
          subtitle: draft.subtitle.trim(),
          description: draft.description.trim(),
        });
      }}
    >
      <div className="flex flex-col gap-2">
        <Label htmlFor="roadmap-title">Title</Label>
        <Input
          id="roadmap-title"
          value={draft.title}
          onChange={(event) =>
            setDraft((current) => ({ ...current, title: event.target.value }))
          }
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="roadmap-subtitle">Subtitle</Label>
        <Input
          id="roadmap-subtitle"
          value={draft.subtitle}
          onChange={(event) =>
            setDraft((current) => ({
              ...current,
              subtitle: event.target.value,
            }))
          }
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="roadmap-description">Description</Label>
        <Textarea
          id="roadmap-description"
          value={draft.description}
          onChange={(event) =>
            setDraft((current) => ({
              ...current,
              description: event.target.value,
            }))
          }
        />
      </div>
      {error ? (
        <p className="text-sm text-destructive">{getApiErrorMessage(error)}</p>
      ) : null}
      <SheetFooter className="px-0">
        <Button type="submit" disabled={!draft.title.trim() || isPending}>
          {isPending ? "Saving..." : roadmap ? "Save roadmap" : "Add roadmap"}
        </Button>
      </SheetFooter>
    </form>
  );
}

export function RoadmapFormSheet({
  open,
  onOpenChange,
  roadmap,
  isPending,
  error,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  roadmap?: Roadmap | null;
  isPending: boolean;
  error: unknown;
  onSubmit: (draft: RoadmapDraft) => void;
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-md">
        <SheetHeader>
          <SheetTitle>{roadmap ? "Edit roadmap" : "Add roadmap"}</SheetTitle>
          <SheetDescription>
            Group lessons into a module for this course.
          </SheetDescription>
        </SheetHeader>
        {open ? (
          <RoadmapFormBody
            key={roadmap?.id ?? "new-roadmap"}
            roadmap={roadmap}
            isPending={isPending}
            error={error}
            onSubmit={onSubmit}
          />
        ) : null}
      </SheetContent>
    </Sheet>
  );
}

function LessonFormBody({
  lesson,
  isPending,
  error,
  onSubmit,
}: {
  lesson?: Lesson | null;
  isPending: boolean;
  error: unknown;
  onSubmit: (draft: LessonDraft) => void;
}) {
  const [draft, setDraft] = useState<LessonDraft>({
    title: lesson?.title ?? "",
    lessonType: lesson?.lessonType ?? "note",
    url: lesson?.url ?? "",
    description: lesson?.description ?? "",
  });
  const [localError, setLocalError] = useState<string | null>(null);

  return (
    <form
      className="flex flex-1 flex-col gap-4 overflow-y-auto px-4"
      onSubmit={(event) => {
        event.preventDefault();
        const message = validateLessonInput(draft);
        if (message) {
          setLocalError(message);
          return;
        }
        setLocalError(null);
        onSubmit({
          title: draft.title.trim(),
          lessonType: draft.lessonType,
          url: draft.url.trim(),
          description: draft.description.trim(),
        });
      }}
    >
      <div className="flex flex-col gap-2">
        <Label htmlFor="lesson-title">Title</Label>
        <Input
          id="lesson-title"
          value={draft.title}
          onChange={(event) =>
            setDraft((current) => ({ ...current, title: event.target.value }))
          }
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="lesson-type">Type</Label>
        <select
          id="lesson-type"
          className="h-9 w-full rounded-md border bg-transparent px-3 text-sm"
          value={draft.lessonType}
          onChange={(event) =>
            setDraft((current) => ({
              ...current,
              lessonType: event.target.value as LessonType,
            }))
          }
        >
          {LESSON_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </div>
      {draft.lessonType !== "note" ? (
        <div className="flex flex-col gap-2">
          <Label htmlFor="lesson-url">URL</Label>
          <Input
            id="lesson-url"
            value={draft.url}
            placeholder="https://"
            onChange={(event) =>
              setDraft((current) => ({ ...current, url: event.target.value }))
            }
          />
        </div>
      ) : null}
      <div className="flex flex-col gap-2">
        <Label htmlFor="lesson-description">Description</Label>
        <Textarea
          id="lesson-description"
          value={draft.description}
          onChange={(event) =>
            setDraft((current) => ({
              ...current,
              description: event.target.value,
            }))
          }
        />
      </div>
      {localError ? (
        <p className="text-sm text-destructive">{localError}</p>
      ) : null}
      {error ? (
        <p className="text-sm text-destructive">{getApiErrorMessage(error)}</p>
      ) : null}
      <SheetFooter className="px-0">
        <Button type="submit" disabled={isPending}>
          {isPending ? "Saving..." : lesson ? "Save lesson" : "Add lesson"}
        </Button>
      </SheetFooter>
    </form>
  );
}

export function LessonFormSheet({
  open,
  onOpenChange,
  lesson,
  isPending,
  error,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  lesson?: Lesson | null;
  isPending: boolean;
  error: unknown;
  onSubmit: (draft: LessonDraft) => void;
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-md">
        <SheetHeader>
          <SheetTitle>{lesson ? "Edit lesson" : "Add lesson"}</SheetTitle>
          <SheetDescription>
            Notes can omit a URL. Video lessons must use a YouTube link.
          </SheetDescription>
        </SheetHeader>
        {open ? (
          <LessonFormBody
            key={lesson?.id ?? "new-lesson"}
            lesson={lesson}
            isPending={isPending}
            error={error}
            onSubmit={onSubmit}
          />
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
