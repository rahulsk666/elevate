import { Link } from "react-router-dom";
import { BookOpen, Clock3, Sparkles, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { CourseCard } from "@/components/CourseCard";
import { EmptyState, QueryError } from "@/components/QueryState";
import { PageHeader } from "@/components/PageHeader";
import { useCourses } from "@/hooks/useCourses";
import { useAuth } from "@/hooks/useAuth";
import { useDashboardAnalytics } from "@/hooks/useAnalytics";
import { useLearnerProfile, useLearnerSkills } from "@/hooks/useLearner";
import { useCoursesProgress } from "@/hooks/useProgress";

function KpiCard({
  label,
  value,
  hint,
  to,
}: {
  label: string;
  value: string | number;
  hint?: string;
  to: string;
}) {
  return (
    <Link
      to={to}
      className="block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Card className="h-full gap-3 py-5 transition-colors hover:border-primary/40">
        <CardHeader className="px-5">
          <CardDescription>{label}</CardDescription>
          <CardTitle className="text-3xl font-fredoka">{value}</CardTitle>
        </CardHeader>
        {hint ? (
          <CardContent className="px-5">
            <p className="text-xs text-muted-foreground">{hint}</p>
          </CardContent>
        ) : null}
      </Card>
    </Link>
  );
}

const Dashboard = () => {
  const { user } = useAuth();
  const profile = useLearnerProfile();
  const skills = useLearnerSkills();
  const analytics = useDashboardAnalytics();
  const coursesQuery = useCourses();
  const courses = coursesQuery.data ?? [];
  const progressQueries = useCoursesProgress(courses.map((course) => course.id));

  const progressByCourse = new Map(
    progressQueries
      .map((query) => query.data)
      .filter((item): item is NonNullable<typeof item> => Boolean(item))
      .map((item) => [item.courseId, item.percentComplete])
  );

  const haveSkills = (skills.data ?? []).filter(
    (skill) => skill.proficiency === "have"
  );
  const partialSkills = (skills.data ?? []).filter(
    (skill) => skill.proficiency === "partial"
  );
  const missingSkills = (skills.data ?? []).filter(
    (skill) => skill.proficiency === "missing"
  );

  const headerBits = [
    profile.data?.targetRole ? `Target role: ${profile.data.targetRole}` : null,
    profile.data?.weeklyHours != null
      ? `${profile.data.weeklyHours} hrs / week`
      : null,
  ].filter(Boolean);

  return (
    <div className="flex w-full min-w-0 flex-col gap-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <PageHeader
          title={user?.name ? `Welcome back, ${user.name}` : "Dashboard"}
          description={
            headerBits.length > 0
              ? headerBits.join(" · ")
              : "Continue a course, close a skill gap, or plan your next goal."
          }
        />
        <Button asChild className="w-full sm:w-auto">
          <Link to="/plan">
            <Sparkles />
            Plan a goal
          </Link>
        </Button>
      </div>

      {analytics.isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
      ) : null}

      {analytics.isError ? (
        <QueryError
          title="Could not load dashboard stats"
          error={analytics.error}
          onRetry={() => void analytics.refetch()}
        />
      ) : null}

      {analytics.data ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <KpiCard
            label="Courses"
            value={analytics.data.courseCount}
            hint="Owned or enrolled"
            to="/courses"
          />
          <KpiCard
            label="Complete"
            value={`${analytics.data.completion.percentComplete}%`}
            hint={`${analytics.data.completion.completedLessons} of ${analytics.data.completion.totalLessons} lessons`}
            to="/courses"
          />
          <KpiCard
            label="Completed lessons"
            value={analytics.data.completion.completedLessons}
            to="/courses"
          />
          <KpiCard
            label="In progress"
            value={analytics.data.completion.inProgressLessons}
            to="/courses"
          />
        </div>
      ) : null}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Continue learning</CardTitle>
            <CardDescription>
              Recent lesson activity from your courses.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {analytics.isLoading ? <Skeleton className="h-24" /> : null}
            {analytics.data && analytics.data.recentActivity.length === 0 ? (
              <EmptyState
                title="Nothing in progress yet"
                description="Open a lesson to start tracking progress here."
                action={{ label: "Open courses", href: "/courses" }}
              />
            ) : null}
            {analytics.data?.recentActivity.map((activity) => (
              <Link
                key={`${activity.lessonId}-${activity.updatedAt}`}
                to={`/lessons/${activity.lessonId}`}
                className="flex flex-col gap-2 rounded-lg border p-3 hover:border-primary/40 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <BookOpen className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium break-words">{activity.title}</p>
                    <p className="text-xs capitalize text-muted-foreground">
                      {activity.status.replace("_", " ")}
                    </p>
                  </div>
                </div>
                <span className="text-xs text-muted-foreground">
                  {new Date(activity.updatedAt).toLocaleDateString()}
                </span>
              </Link>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Skill snapshot</CardTitle>
            <CardDescription>
              Proficiency from your learner profile.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {skills.isLoading ? <Skeleton className="h-24" /> : null}
            {skills.isError ? (
              <QueryError
                title="Could not load skills"
                error={skills.error}
                onRetry={() => void skills.refetch()}
              />
            ) : null}
            {skills.data && skills.data.length === 0 ? (
              <EmptyState
                title="No skills saved yet"
                description="Add your technical skills or upload a resume to personalize roadmaps."
                action={{ label: "Add skills", href: "/account" }}
              />
            ) : null}
            {skills.data && skills.data.length > 0 ? (
              <>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <Link
                    to="/account#skills"
                    className="rounded-lg bg-primary/10 p-2 hover:bg-primary/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <p className="text-lg font-semibold">{haveSkills.length}</p>
                    <p className="text-xs text-muted-foreground">Have</p>
                  </Link>
                  <Link
                    to="/account#skills"
                    className="rounded-lg bg-secondary p-2 hover:bg-secondary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <p className="text-lg font-semibold">
                      {partialSkills.length}
                    </p>
                    <p className="text-xs text-muted-foreground">Partial</p>
                  </Link>
                  <Link
                    to="/account#skills"
                    className="rounded-lg bg-muted p-2 hover:bg-muted/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <p className="text-lg font-semibold">
                      {missingSkills.length}
                    </p>
                    <p className="text-xs text-muted-foreground">Missing</p>
                  </Link>
                </div>
                <div className="flex flex-wrap gap-2">
                  {skills.data.slice(0, 8).map((skill) => (
                    <span
                      key={skill.skillId}
                      className="rounded-full border px-2 py-0.5 text-xs"
                    >
                      {skill.name}
                    </span>
                  ))}
                </div>
              </>
            ) : null}
          </CardContent>
        </Card>
      </div>

      {analytics.data && analytics.data.quizzes.attempts > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Weak topics</CardTitle>
            <CardDescription>
              Quiz averages below 70% from {analytics.data.quizzes.attempts}{" "}
              attempt{analytics.data.quizzes.attempts === 1 ? "" : "s"}.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            {analytics.data.weakTopics.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No weak topics right now. Keep practicing.
              </p>
            ) : (
              analytics.data.weakTopics.map((topic) => (
                <Link
                  key={topic.quizId}
                  to={`/tutor?q=${encodeURIComponent(topic.title)}`}
                  className="flex items-center justify-between rounded-lg border p-3 hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <div className="flex items-center gap-2">
                    <Target className="h-4 w-4 text-primary" />
                    <span>{topic.title}</span>
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {topic.averagePercent}%
                  </span>
                </Link>
              ))
            )}
          </CardContent>
        </Card>
      ) : null}

      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-fredoka">Your courses</h2>
          <p className="text-sm text-muted-foreground">
            Open a course to keep going, or plan a new goal.
          </p>
        </div>
        {profile.data?.weeklyHours != null ? (
          <div className="hidden sm:flex items-center gap-2 text-sm text-muted-foreground">
            <Clock3 className="h-4 w-4" />
            {profile.data.weeklyHours} hours this week
          </div>
        ) : null}
      </div>

      {coursesQuery.isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          <Skeleton className="h-36" />
          <Skeleton className="h-36" />
          <Skeleton className="h-36" />
        </div>
      ) : null}

      {coursesQuery.isError ? (
        <QueryError
          title="Could not load courses"
          error={coursesQuery.error}
          fallback="Check that the Elevate API is running, then try again."
          onRetry={() => void coursesQuery.refetch()}
        />
      ) : null}

      {!coursesQuery.isLoading &&
      !coursesQuery.isError &&
      courses.length === 0 ? (
        <EmptyState
          title="No courses yet"
          description="Generate a plan and confirm it to add the first course to your library."
          action={{ label: "Plan a goal", href: "/plan" }}
          secondaryAction={{ label: "Create course", href: "/courses" }}
        />
      ) : null}

      {!coursesQuery.isLoading && !coursesQuery.isError && courses.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {courses.map((course) => (
            <CourseCard
              key={course.id}
              course={course}
              percentComplete={progressByCourse.get(course.id)}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
};

export default Dashboard;
