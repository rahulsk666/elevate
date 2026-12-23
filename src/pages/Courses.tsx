import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { CourseCard } from "@/components/CourseCard";
import { EmptyState, QueryError } from "@/components/QueryState";
import { PageHeader } from "@/components/PageHeader";
import { CourseFormSheet } from "@/components/library/LibraryForms";
import {
  useCourseSearch,
  useCreateCourse,
  useDeleteCourse,
  useUpdateCourse,
} from "@/hooks/useCourses";
import { useAuth } from "@/hooks/useAuth";
import { confirmToast } from "@/lib/confirm";
import type { Course } from "@/types/types";

export default function Courses() {
  const { user } = useAuth();
  const [title, setTitle] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState<Course | null>(null);
  const { data: courses, isLoading, isError, error, refetch } =
    useCourseSearch(title);
  const createCourse = useCreateCourse();
  const updateCourse = useUpdateCourse();
  const deleteCourse = useDeleteCourse();
  const searching = Boolean(title.trim());

  const handleDelete = (course: Course) => {
    confirmToast({
      message: `Delete “${course.title}”? This cannot be undone.`,
      onConfirm: () => deleteCourse.mutate(course.id),
    });
  };

  return (
    <div className="flex w-full min-w-0 flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <PageHeader
          title="My Courses"
          description="Search your library by title, then open a course workspace."
        />
        <Button type="button" onClick={() => setCreateOpen(true)}>
          <Plus />
          Create course
        </Button>
      </div>

      <Input
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        placeholder="Search courses"
        aria-label="Search courses"
      />

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          <Skeleton className="h-36" />
          <Skeleton className="h-36" />
          <Skeleton className="h-36" />
        </div>
      ) : null}

      {isError ? (
        <QueryError
          title="Could not load courses"
          error={error}
          onRetry={() => void refetch()}
        />
      ) : null}

      {!isLoading && !isError && courses?.length === 0 ? (
        searching ? (
          <EmptyState
            title="No matching courses"
            description="Try another title, or clear the search to see your library."
            action={{ label: "Clear search", onClick: () => setTitle("") }}
          />
        ) : (
          <EmptyState
            title="Your library is empty"
            description="Create a course or plan a goal to add the first path."
            action={{ label: "Create course", onClick: () => setCreateOpen(true) }}
            secondaryAction={{ label: "Plan a goal", href: "/plan" }}
          />
        )
      ) : null}

      {!isLoading && !isError && courses && courses.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {courses.map((course) => {
            const owned = course.createdBy === user?.id;
            return (
              <CourseCard
                key={course.id}
                course={course}
                onEdit={owned ? () => setEditing(course) : undefined}
                onDelete={owned ? () => handleDelete(course) : undefined}
              />
            );
          })}
        </div>
      ) : null}

      <CourseFormSheet
        open={createOpen}
        onOpenChange={setCreateOpen}
        isPending={createCourse.isPending}
        error={createCourse.error}
        onSubmit={(draft) => {
          createCourse.mutate(draft, {
            onSuccess: () => setCreateOpen(false),
          });
        }}
      />
      <CourseFormSheet
        open={Boolean(editing)}
        onOpenChange={(open) => {
          if (!open) setEditing(null);
        }}
        course={editing}
        isPending={updateCourse.isPending}
        error={updateCourse.error}
        onSubmit={(draft) => {
          if (!editing) return;
          updateCourse.mutate(
            { id: editing.id, input: draft },
            { onSuccess: () => setEditing(null) }
          );
        }}
      />
    </div>
  );
}
