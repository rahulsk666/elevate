import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { CourseCard } from "@/components/CourseCard";
import { EmptyState, QueryError } from "@/components/QueryState";
import { PageHeader } from "@/components/PageHeader";
import { useCourseSearch } from "@/hooks/useCourses";

export default function Courses() {
  const [title, setTitle] = useState("");
  const { data: courses, isLoading, isError, error, refetch } =
    useCourseSearch(title);

  return (
    <div className="flex flex-col gap-6 w-full">
      <PageHeader
        title="My Courses"
        description="Search your library by title, then open a course workspace."
      />

      <Input
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        placeholder="Search courses"
        aria-label="Search courses"
      />

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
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
        <EmptyState
          title="No matching courses"
          description="Try another title, or confirm a generated plan to add a course."
        />
      ) : null}

      {!isLoading && !isError && courses && courses.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {courses.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      ) : null}
    </div>
  );
}
