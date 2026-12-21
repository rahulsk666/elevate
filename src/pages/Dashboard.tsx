import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useCourses } from "@/hooks/useCourses";
import { useAuth } from "@/hooks/useAuth";

function statusClass(status: string) {
  if (status === "published") return "bg-primary/10 text-primary";
  if (status === "archived") return "bg-muted text-muted-foreground";
  return "bg-secondary text-secondary-foreground";
}

const Dashboard = () => {
  const { user } = useAuth();
  const { data: courses, isLoading, isError, refetch } = useCourses();

  return (
    <div className="flex flex-col gap-6 w-full">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-fredoka">Dashboard</h1>
        <p className="text-lg text-muted-foreground">
          {user?.name
            ? `Welcome back, ${user.name}. Manage your courses and learning paths.`
            : "Manage your courses and learning paths."}
        </p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          <Skeleton className="h-36" />
          <Skeleton className="h-36" />
          <Skeleton className="h-36" />
        </div>
      ) : null}

      {isError ? (
        <Card>
          <CardHeader>
            <CardTitle>Could not load courses</CardTitle>
            <CardDescription>
              Check that the Elevate API is running, then try again.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <button
              type="button"
              className="text-sm text-primary underline"
              onClick={() => void refetch()}
            >
              Retry
            </button>
          </CardContent>
        </Card>
      ) : null}

      {!isLoading && !isError && courses?.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>No courses yet</CardTitle>
            <CardDescription>
              Your course library is empty. Create a course from the API or
              planner once those screens are available.
            </CardDescription>
          </CardHeader>
        </Card>
      ) : null}

      {!isLoading && !isError && courses && courses.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {courses.map((course) => (
            <Card key={course.id}>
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
          ))}
        </div>
      ) : null}
    </div>
  );
};

export default Dashboard;
