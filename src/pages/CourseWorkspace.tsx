import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from "lucide-react";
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
import {
  CourseFormSheet,
  LessonFormSheet,
  RoadmapFormSheet,
} from "@/components/library/LibraryForms";
import {
  useDeleteCourse,
  useCourse,
  usePublishCourse,
  useUnpublishCourse,
  useUpdateCourse,
} from "@/hooks/useCourses";
import {
  useCourseRoadmaps,
  useCreateLesson,
  useCreateRoadmap,
  useDeleteLesson,
  useDeleteRoadmap,
  useReorderLessons,
  useReorderRoadmaps,
  useRoadmapLessons,
  useUpdateLesson,
  useUpdateRoadmap,
} from "@/hooks/useWorkspace";
import { useAuth } from "@/hooks/useAuth";
import { confirmToast } from "@/lib/confirm";
import { moveItem } from "@/lib/lessonForm";
import type { Lesson, Roadmap } from "@/types/types";

function RoadmapBlock({
  courseId,
  roadmap,
  index,
  total,
  owned,
  onMove,
}: {
  courseId: string;
  roadmap: Roadmap;
  index: number;
  total: number;
  owned: boolean;
  onMove: (direction: -1 | 1) => void;
}) {
  const lessonsQuery = useRoadmapLessons(roadmap.id);
  const createLesson = useCreateLesson(courseId, roadmap.id);
  const updateLesson = useUpdateLesson(courseId, roadmap.id);
  const deleteLesson = useDeleteLesson(courseId, roadmap.id);
  const reorderLessons = useReorderLessons(courseId, roadmap.id);
  const updateRoadmap = useUpdateRoadmap(courseId);
  const deleteRoadmap = useDeleteRoadmap(courseId);
  const [editRoadmap, setEditRoadmap] = useState(false);
  const [createLessonOpen, setCreateLessonOpen] = useState(false);
  const [editingLesson, setEditingLesson] = useState<Lesson | null>(null);

  const lessons = lessonsQuery.data ?? [];

  const handleDeleteRoadmap = () => {
    confirmToast({
      message: `Delete roadmap “${roadmap.title}”?`,
      onConfirm: () => deleteRoadmap.mutate(roadmap.id),
    });
  };

  const handleDeleteLesson = (lesson: Lesson) => {
    confirmToast({
      message: `Delete lesson “${lesson.title}”?`,
      onConfirm: () => deleteLesson.mutate(lesson.id),
    });
  };

  const moveLesson = (lessonIndex: number, direction: -1 | 1) => {
    const next = moveItem(lessons, lessonIndex, direction);
    if (next === lessons) return;
    reorderLessons.mutate(next.map((lesson) => lesson.id));
  };

  return (
    <Card>
      <CardHeader className="gap-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <CardTitle className="break-words">{roadmap.title}</CardTitle>
            {roadmap.description ? (
              <CardDescription>{roadmap.description}</CardDescription>
            ) : null}
          </div>
          {owned ? (
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                size="icon-sm"
                variant="outline"
                aria-label="Move roadmap up"
                disabled={index === 0}
                onClick={() => onMove(-1)}
              >
                <ArrowUp />
              </Button>
              <Button
                type="button"
                size="icon-sm"
                variant="outline"
                aria-label="Move roadmap down"
                disabled={index === total - 1}
                onClick={() => onMove(1)}
              >
                <ArrowDown />
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setEditRoadmap(true)}
              >
                <Pencil />
                Edit
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handleDeleteRoadmap}
              >
                <Trash2 />
                Delete
              </Button>
              <Button type="button" size="sm" onClick={() => setCreateLessonOpen(true)}>
                <Plus />
                Add lesson
              </Button>
            </div>
          ) : null}
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {lessonsQuery.isLoading ? <Skeleton className="h-24" /> : null}
        {lessonsQuery.isError ? (
          <QueryError
            title="Could not load lessons"
            error={lessonsQuery.error}
            onRetry={() => void lessonsQuery.refetch()}
          />
        ) : null}
        {!lessonsQuery.isLoading &&
        !lessonsQuery.isError &&
        lessons.length === 0 ? (
          <EmptyState
            title="No lessons in this roadmap"
            description="Add notes, links, videos, or repos to build out this module."
            action={
              owned
                ? { label: "Add lesson", onClick: () => setCreateLessonOpen(true) }
                : undefined
            }
          />
        ) : null}
        {lessons.map((lesson, lessonIndex) => (
          <div
            key={lesson.id}
            className="flex flex-col gap-3 rounded-lg border p-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <Link to={`/lessons/${lesson.id}`} className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-medium break-words">{lesson.title}</span>
                <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs uppercase text-primary">
                  {lesson.lessonType}
                </span>
              </div>
              {lesson.description ? (
                <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                  {lesson.description}
                </p>
              ) : null}
            </Link>
            {owned ? (
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  size="icon-sm"
                  variant="outline"
                  aria-label="Move lesson up"
                  disabled={lessonIndex === 0}
                  onClick={() => moveLesson(lessonIndex, -1)}
                >
                  <ArrowUp />
                </Button>
                <Button
                  type="button"
                  size="icon-sm"
                  variant="outline"
                  aria-label="Move lesson down"
                  disabled={lessonIndex === lessons.length - 1}
                  onClick={() => moveLesson(lessonIndex, 1)}
                >
                  <ArrowDown />
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setEditingLesson(lesson)}
                >
                  Edit
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => handleDeleteLesson(lesson)}
                >
                  Delete
                </Button>
              </div>
            ) : null}
          </div>
        ))}
      </CardContent>

      <RoadmapFormSheet
        open={editRoadmap}
        onOpenChange={setEditRoadmap}
        roadmap={roadmap}
        isPending={updateRoadmap.isPending}
        error={updateRoadmap.error}
        onSubmit={(draft) => {
          updateRoadmap.mutate(
            { id: roadmap.id, input: draft },
            { onSuccess: () => setEditRoadmap(false) }
          );
        }}
      />
      <LessonFormSheet
        open={createLessonOpen}
        onOpenChange={setCreateLessonOpen}
        isPending={createLesson.isPending}
        error={createLesson.error}
        onSubmit={(draft) => {
          createLesson.mutate(
            {
              title: draft.title,
              lessonType: draft.lessonType,
              description: draft.description || undefined,
              url: draft.lessonType === "note" ? undefined : draft.url,
            },
            { onSuccess: () => setCreateLessonOpen(false) }
          );
        }}
      />
      <LessonFormSheet
        open={Boolean(editingLesson)}
        onOpenChange={(open) => {
          if (!open) setEditingLesson(null);
        }}
        lesson={editingLesson}
        isPending={updateLesson.isPending}
        error={updateLesson.error}
        onSubmit={(draft) => {
          if (!editingLesson) return;
          updateLesson.mutate(
            {
              id: editingLesson.id,
              input: {
                title: draft.title,
                lessonType: draft.lessonType,
                description: draft.description || undefined,
                url: draft.lessonType === "note" ? undefined : draft.url,
              },
            },
            { onSuccess: () => setEditingLesson(null) }
          );
        }}
      />
    </Card>
  );
}

export default function CourseWorkspace() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { courseId = "" } = useParams();
  const courseQuery = useCourse(courseId);
  const roadmapsQuery = useCourseRoadmaps(courseId);
  const updateCourse = useUpdateCourse();
  const deleteCourse = useDeleteCourse();
  const publishCourse = usePublishCourse();
  const unpublishCourse = useUnpublishCourse();
  const createRoadmap = useCreateRoadmap(courseId);
  const reorderRoadmaps = useReorderRoadmaps(courseId);
  const [editCourseOpen, setEditCourseOpen] = useState(false);
  const [createRoadmapOpen, setCreateRoadmapOpen] = useState(false);

  if (courseQuery.isLoading || roadmapsQuery.isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-40" />
      </div>
    );
  }

  if (courseQuery.isError) {
    return (
      <QueryError
        title="Could not load course"
        error={courseQuery.error}
        onRetry={() => void courseQuery.refetch()}
      />
    );
  }

  if (roadmapsQuery.isError) {
    return (
      <QueryError
        title="Could not load roadmaps"
        error={roadmapsQuery.error}
        onRetry={() => void roadmapsQuery.refetch()}
      />
    );
  }

  const course = courseQuery.data;
  if (!course) {
    return (
      <EmptyState
        title="Course not found"
        description="This course is missing or you do not have access to it."
        action={{ label: "Back to courses", href: "/courses" }}
      />
    );
  }

  const owned = course.createdBy === user?.id;
  const roadmaps = roadmapsQuery.data ?? [];

  const handleDeleteCourse = () => {
    confirmToast({
      message: `Delete “${course.title}”? This cannot be undone.`,
      onConfirm: () =>
        deleteCourse.mutate(course.id, {
          onSuccess: () => navigate("/courses"),
        }),
    });
  };

  const moveRoadmap = (index: number, direction: -1 | 1) => {
    const next = moveItem(roadmaps, index, direction);
    if (next === roadmaps) return;
    reorderRoadmaps.mutate(next.map((roadmap) => roadmap.id));
  };

  return (
    <div className="flex w-full min-w-0 flex-col gap-6">
      <div className="flex flex-col gap-3">
        <Button asChild variant="ghost" className="w-fit px-0">
          <Link to="/courses">Back to courses</Link>
        </Button>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <PageHeader
            title={course.title}
            description={course.description || course.subtitle || "Course workspace"}
          />
          {owned ? (
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditCourseOpen(true)}
              >
                Edit course
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() =>
                  course.status === "published"
                    ? unpublishCourse.mutate(course.id)
                    : publishCourse.mutate(course.id)
                }
              >
                {course.status === "published" ? "Unpublish" : "Publish"}
              </Button>
              <Button type="button" variant="outline" onClick={handleDeleteCourse}>
                Delete
              </Button>
              <Button type="button" onClick={() => setCreateRoadmapOpen(true)}>
                <Plus />
                Add roadmap
              </Button>
            </div>
          ) : null}
        </div>
      </div>

      {roadmaps.length === 0 ? (
        <EmptyState
          title="No roadmaps yet"
          description="Create your first roadmap to structure modules and lessons."
          action={
            owned
              ? { label: "Add roadmap", onClick: () => setCreateRoadmapOpen(true) }
              : undefined
          }
        />
      ) : (
        <div className="flex flex-col gap-4">
          {roadmaps.map((roadmap, index) => (
            <RoadmapBlock
              key={roadmap.id}
              courseId={courseId}
              roadmap={roadmap}
              index={index}
              total={roadmaps.length}
              owned={owned}
              onMove={(direction) => moveRoadmap(index, direction)}
            />
          ))}
        </div>
      )}

      <CourseFormSheet
        open={editCourseOpen}
        onOpenChange={setEditCourseOpen}
        course={course}
        isPending={updateCourse.isPending}
        error={updateCourse.error}
        onSubmit={(draft) => {
          updateCourse.mutate(
            { id: course.id, input: draft },
            { onSuccess: () => setEditCourseOpen(false) }
          );
        }}
      />
      <RoadmapFormSheet
        open={createRoadmapOpen}
        onOpenChange={setCreateRoadmapOpen}
        isPending={createRoadmap.isPending}
        error={createRoadmap.error}
        onSubmit={(draft) => {
          createRoadmap.mutate(draft, {
            onSuccess: () => setCreateRoadmapOpen(false),
          });
        }}
      />
    </div>
  );
}
