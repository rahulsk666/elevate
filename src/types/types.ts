export type User = {
  id: string;
  name?: string;
  email?: string;
  avatarUrl?: string;
  bio?: string;
};

export type CourseStatus = "draft" | "published" | "archived";
export type RoadmapStatus = "draft" | "published" | "archived";
export type LessonType = "link" | "pdf" | "repo" | "note";
export type SkillProficiency = "have" | "partial" | "missing";
export type SkillRequirement = "must" | "nice";
export type SearchSource = "fts" | "vector";

export type Course = {
  id: string;
  title: string;
  subtitle?: string | null;
  description?: string | null;
  createdBy: string;
  thumbnailUrl?: string | null;
  status: CourseStatus;
  createdAt: string;
  updatedAt: string;
};

export type Roadmap = {
  id: string;
  title: string;
  subtitle?: string | null;
  description?: string | null;
  createdBy: string;
  roadmapStatus: RoadmapStatus;
  createdAt: string;
  updatedAt: string;
};

export type Lesson = {
  id: string;
  title: string;
  url?: string | null;
  description?: string | null;
  lessonType: LessonType;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
};

export type Skill = {
  id: string;
  slug: string;
  name: string;
  category: string | null;
};

export type LearnerProfile = {
  id: string;
  userId: string;
  headline: string | null;
  targetRole: string | null;
  weeklyHours: number | null;
  createdAt: string;
  updatedAt: string;
};

export type LearnerSkill = {
  skillId: string;
  slug: string;
  name: string;
  category: string | null;
  proficiency: SkillProficiency;
};

export type PlannerLessonDraft = {
  title: string;
  lessonType: LessonType;
  url?: string;
  description?: string;
  estimatedMinutes?: number;
};

export type PlannerRoadmapDraft = {
  title: string;
  description?: string;
  lessons: PlannerLessonDraft[];
};

export type PlannerDraft = {
  course: {
    title: string;
    subtitle?: string;
    description?: string;
  };
  roadmaps: PlannerRoadmapDraft[];
};

export type PlannerGenerateResult = {
  generationId: string;
  status: "succeeded";
  draft: PlannerDraft;
};

export type PlannerConfirmResult = {
  generationId: string;
  status: "confirmed";
  courseId: string;
  title: string;
};

export type SuggestionDraft = {
  title: string;
  description?: string;
};

export type SuggestionResult = {
  libraryMatches: Course[];
  generatedDrafts: SuggestionDraft[];
  generationId: string;
};

export type MappedJobSkill = {
  skillId: string;
  slug: string;
  name: string;
  requirement: SkillRequirement;
};

export type GapSkill = MappedJobSkill & {
  proficiency: SkillProficiency;
};

export type CareerTargetResult = {
  jobTargetId: string;
  title: string;
  generationId: string;
  skills: MappedJobSkill[];
  gapReport: GapSkill[];
};

export type HybridHit = {
  lessonId: string;
  title: string;
  description: string | null;
  snippet: string;
  score: number;
  sources: SearchSource[];
};

export type SearchResult = {
  results: HybridHit[];
};

export type ReindexResult = {
  indexed: number;
};

export type TutorCitation = {
  lessonId: string;
  title: string;
  snippet: string;
};

export type TutorAnswer = {
  answer: string;
  citations: TutorCitation[];
};

export type UpdateUserInput = {
  name?: string;
  email?: string;
  avatarUrl?: string;
  bio?: string;
};

export type UpsertLearnerProfileInput = {
  headline?: string;
  targetRole?: string;
  weeklyHours?: number;
};

export type GeneratePlanInput = {
  goal?: string;
  weeklyHours?: number;
  jobTargetId?: string;
};

export type AuthTokens = {
  accessToken: string;
  refreshToken: string;
};

export type AuthResponse = AuthTokens & {
  user: unknown;
};

export type OAuthProvider = "google" | "github";

export type AuthStatus =
  | "idle"
  | "loading"
  | "authenticated"
  | "unauthenticated";

type RawUser = {
  id?: unknown;
  name?: unknown;
  email?: unknown;
  bio?: unknown;
  avatarUrl?: unknown;
  avatar_url?: unknown;
};

function asOptionalString(value: unknown): string | undefined {
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

export function mapUser(raw: unknown): User {
  const user = (raw ?? {}) as RawUser;

  return {
    id: String(user.id ?? ""),
    name: asOptionalString(user.name),
    email: asOptionalString(user.email),
    avatarUrl: asOptionalString(user.avatarUrl) ?? asOptionalString(user.avatar_url),
    bio: asOptionalString(user.bio),
  };
}
