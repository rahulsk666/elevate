import { Link } from "react-router-dom";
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

export function CourseCard({ course }: { course: Course }) {
  return (
    <Link to={`/courses/${course.id}`} className="block h-full">
      <Card className="h-full transition-colors hover:border-primary/40">
        <CardHeader>
          <div className="flex items-start justify-between gap-3">
            <CardTitle>{course.title}</CardTitle>
            <span
              className={`rounded-full px-2 py-0.5 text-xs capitalize ${statusClass(course.status)}`}
            >
              {course.status}
            </span>
          </div>
          {course.subtitle ? (
            <CardDescription>{course.subtitle}</CardDescription>
          ) : null}
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground line-clamp-3">
            {course.description || "No description yet."}
          </p>
        </CardContent>
      </Card>
    </Link>
  );
}
