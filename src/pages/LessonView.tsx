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
import { useLesson } from "@/hooks/useWorkspace";

export default function LessonView() {
  const { lessonId = "" } = useParams();
  const lessonQuery = useLesson(lessonId);

  if (lessonQuery.isLoading) {
    return <Skeleton className="h-48" />;
  }

  if (lessonQuery.isError) {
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
      />
    );
  }

  const isNote = lesson.lessonType === "note";

  return (
    <div className="flex flex-col gap-6 w-full">
      <Button asChild variant="ghost" className="w-fit px-0">
        <Link to="/courses">Back to courses</Link>
      </Button>
      <PageHeader
        title={lesson.title}
        description={`${lesson.lessonType} lesson`}
      />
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
        </CardContent>
      </Card>
    </div>
  );
}
