import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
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
import { useCourse } from "@/hooks/useCourses";
import { useCourseRoadmaps, useRoadmapLessons } from "@/hooks/useWorkspace";

export default function CourseWorkspace() {
  const { courseId = "" } = useParams();
  const courseQuery = useCourse(courseId);
  const roadmapsQuery = useCourseRoadmaps(courseId);
  const [selectedRoadmapId, setSelectedRoadmapId] = useState<string>("");

  const roadmaps = roadmapsQuery.data;
  const activeRoadmapId = selectedRoadmapId || roadmaps?.[0]?.id || "";
  const lessonsQuery = useRoadmapLessons(activeRoadmapId);
  const activeRoadmap = useMemo(
    () => roadmaps?.find((roadmap) => roadmap.id === activeRoadmapId),
    [roadmaps, activeRoadmapId]
  );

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
      />
    );
  }

  return (
    <div className="flex flex-col gap-6 w-full">
      <div className="flex flex-col gap-3">
        <Button asChild variant="ghost" className="w-fit px-0">
          <Link to="/courses">Back to courses</Link>
        </Button>
        <PageHeader
          title={course.title}
          description={course.description || course.subtitle || "Course workspace"}
        />
      </div>

      {(roadmaps?.length ?? 0) === 0 ? (
        <EmptyState
          title="No roadmaps yet"
          description="This course does not have any roadmaps."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Roadmaps</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              {roadmaps?.map((roadmap) => (
                <Button
                  key={roadmap.id}
                  type="button"
                  variant={roadmap.id === activeRoadmapId ? "default" : "outline"}
                  className="justify-start"
                  onClick={() => setSelectedRoadmapId(roadmap.id)}
                >
                  {roadmap.title}
                </Button>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{activeRoadmap?.title ?? "Lessons"}</CardTitle>
              {activeRoadmap?.description ? (
                <CardDescription>{activeRoadmap.description}</CardDescription>
              ) : null}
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
              (lessonsQuery.data?.length ?? 0) === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No lessons in this roadmap.
                </p>
              ) : null}
              {lessonsQuery.data?.map((lesson) => (
                <Link
                  key={lesson.id}
                  to={`/lessons/${lesson.id}`}
                  className="rounded-lg border p-3 hover:border-primary/40"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-medium">{lesson.title}</span>
                    <span className="text-xs uppercase text-muted-foreground">
                      {lesson.lessonType}
                    </span>
                  </div>
                  {lesson.description ? (
                    <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
                      {lesson.description}
                    </p>
                  ) : null}
                </Link>
              ))}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
