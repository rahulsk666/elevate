import { Link } from "react-router-dom";
import { Briefcase, MessageCircle, Search, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CourseCard } from "@/components/CourseCard";
import { EmptyState, QueryError } from "@/components/QueryState";
import { PageHeader } from "@/components/PageHeader";
import { useCourses } from "@/hooks/useCourses";
import { useAuth } from "@/hooks/useAuth";

const Dashboard = () => {
  const { user } = useAuth();
  const { data: courses, isLoading, isError, error, refetch } = useCourses();

  return (
    <div className="flex flex-col gap-6 w-full">
      <PageHeader
        title="Dashboard"
        description={
          user?.name
            ? `Welcome back, ${user.name}. Plan a goal, close a skill gap, or continue a course.`
            : "Plan a goal, close a skill gap, or continue a course."
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        <Button asChild>
          <Link to="/plan">
            <Sparkles />
            Plan a goal
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link to="/career">
            <Briefcase />
            Career gap
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link to="/search">
            <Search />
            Search library
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link to="/tutor">
            <MessageCircle />
            Ask tutor
          </Link>
        </Button>
      </div>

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
          fallback="Check that the Elevate API is running, then try again."
          onRetry={() => void refetch()}
        />
      ) : null}

      {!isLoading && !isError && courses?.length === 0 ? (
        <EmptyState
          title="No courses yet"
          description="Generate a plan and confirm it to add the first course to your library."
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
};

export default Dashboard;
