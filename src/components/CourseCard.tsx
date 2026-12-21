import { Link } from "react-router-dom";
import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { Course } from "@/types/types";

function statusClass(status: string) {
  if (status === "published") return "bg-primary/10 text-primary";
  if (status === "archived") return "bg-muted text-muted-foreground";
  return "bg-secondary text-secondary-foreground";
}

export function CourseCard({
  course,
  percentComplete,
  onEdit,
  onDelete,
}: {
  course: Course;
  percentComplete?: number;
  onEdit?: () => void;
  onDelete?: () => void;
}) {
  return (
    <Card className="h-full transition-colors hover:border-primary/40">
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <Link to={`/courses/${course.id}`} className="min-w-0">
            <CardTitle className="break-words">{course.title}</CardTitle>
          </Link>
          <div className="flex shrink-0 items-center gap-1">
            <span
              className={`rounded-full px-2 py-0.5 text-xs capitalize ${statusClass(course.status)}`}
            >
              {course.status}
            </span>
            {onEdit ? (
              <Button
                type="button"
                size="icon-sm"
                variant="ghost"
                aria-label={`Edit ${course.title}`}
                onClick={onEdit}
              >
                <Pencil />
              </Button>
            ) : null}
            {onDelete ? (
              <Button
                type="button"
                size="icon-sm"
                variant="ghost"
                aria-label={`Delete ${course.title}`}
                onClick={onDelete}
              >
                <Trash2 />
              </Button>
            ) : null}
          </div>
        </div>
        {course.subtitle ? (
          <CardDescription>{course.subtitle}</CardDescription>
        ) : null}
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <Link to={`/courses/${course.id}`} className="block">
          <p className="text-sm text-muted-foreground line-clamp-3">
            {course.description || "No description yet."}
          </p>
        </Link>
        {percentComplete != null ? (
          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Progress</span>
              <span>{percentComplete}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary"
                style={{ width: `${Math.min(100, Math.max(0, percentComplete))}%` }}
              />
            </div>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
