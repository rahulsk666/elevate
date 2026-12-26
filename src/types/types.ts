export type User = {
  id: string;
  name?: string;
  email?: string;
  username?: string;
  avatarUrl?: string;
  bio?: string;
  emailVerified?: boolean;
  hasPassword?: boolean;
};

export type CourseStatus = "draft" | "published" | "archived";
export type RoadmapStatus = "draft" | "published" | "archived";
export type LessonType = "link" | "pdf" | "repo" | "note" | "video";
export type SkillProficiency = "have" | "partial" | "missing";
export type ProgressStatus = "not_started" | "in_progress" | "completed";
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
  generationId?: string;
  jdText?: string | null;
  skills: MappedJobSkill[];
  gapReport: GapSkill[];
};

export type CareerTargetSummary = {
  id: string;
  userId: string;
  title: string;
  jdText: string | null;
};

export type ResumeKind = "master" | "tailored";
export type ResumeCompileStatus = "idle" | "compiling" | "ready" | "failed";

export type ResumeContact = {
  name?: string | null;
  email?: string | null;
  phone?: string | null;
  location?: string | null;
  linkedin?: string | null;
  github?: string | null;
  website?: string | null;
};

export type ResumeExperience = {
  id: string;
  company: string;
  role: string;
  location?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  current?: boolean;
  highlights?: string[];
};

export type ResumeProject = {
  id: string;
  name: string;
  description?: string | null;
  url?: string | null;
  technologies?: string[];
};

export type ResumeEducation = {
  id: string;
  institution: string;
  degree?: string | null;
  fieldOfStudy?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  highlights?: string[];
};

export type ResumeSkill = {
  id: string;
  name: string;
  category?: string | null;
};

export type ResumeStructuredData = {
  contact?: ResumeContact | null;
  summary?: string | null;
  experience?: ResumeExperience[];
  projects?: ResumeProject[];
  education?: ResumeEducation[];
  skills?: ResumeSkill[];
};

export type Resume = {
  id: string;
  userId: string;
  title: string;
  kind: ResumeKind;
  isPrimary: boolean;
  sourceResumeId: string | null;
  jobTargetId: string | null;
  jdText: string | null;
  latexSource: string;
  structuredData: ResumeStructuredData;
  pdfStorageKey: string | null;
  compileStatus: ResumeCompileStatus;
  compileLog: Array<{ line?: number; message: string }> | null;
  compiledAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ResumeSummary = Omit<
  Resume,
  "latexSource" | "structuredData" | "compileLog"
>;

export type CompileErrorEntry = {
  line?: number;
  message: string;
};

export type TailorResumeInput = {
  jobTargetId?: string;
  jobRole?: string;
  jdText?: string;
  sourceResumeId?: string;
};

export type ImportResumeInput = {
  jobTargetId?: string;
  setPrimary?: boolean;
};

export type LessonProgress = {
  userId: string;
  lessonId: string;
  status: ProgressStatus;
  updatedAt: string | null;
};

export type CreateCourseInput = {
  title: string;
  subtitle?: string;
  description?: string;
  thumbnailUrl?: string;
  status?: CourseStatus;
};

export type UpdateCourseInput = Partial<CreateCourseInput>;

export type CreateRoadmapInput = {
  title: string;
  subtitle?: string;
  description?: string;
  roadmapStatus?: RoadmapStatus;
  course_id: string;
};

export type UpdateRoadmapInput = Partial<Omit<CreateRoadmapInput, "course_id">>;

export type CreateLessonInput = {
  title: string;
  url?: string;
  description?: string;
  lessonType?: LessonType;
  roadmap_id: string;
};

export type UpdateLessonInput = Partial<Omit<CreateLessonInput, "roadmap_id">>;

export type ProgressRollup = {
  totalLessons: number;
  completedLessons: number;
  inProgressLessons: number;
  percentComplete: number;
};

export type CourseProgress = ProgressRollup & {
  courseId: string;
};

export type AnalyticsActivity = {
  lessonId: string;
  title: string;
  status: ProgressStatus | string;
  updatedAt: string;
};

export type WeakTopic = {
  quizId: string;
  title: string;
  averagePercent: number;
};

export type DashboardAnalytics = {
  courseCount: number;
  completion: ProgressRollup;
  recentActivity: AnalyticsActivity[];
  quizzes: {
    attempts: number;
    averagePercent: number;
  };
  weakTopics: WeakTopic[];
};

export type ResumeParseResult = {
  generationId: string;
  textPreview: string;
  bio: string | null;
  currentRole: string | null;
  skills: MappedJobSkill[];
  learnerSkills: LearnerSkill[];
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
  username?: string;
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
  username?: unknown;
  bio?: unknown;
  avatarUrl?: unknown;
  avatar_url?: unknown;
  emailVerified?: unknown;
  email_verified?: unknown;
  hasPassword?: unknown;
  has_password?: unknown;
};

function asOptionalString(value: unknown): string | undefined {
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

function asOptionalBoolean(value: unknown): boolean | undefined {
  return typeof value === "boolean" ? value : undefined;
}

export function mapUser(raw: unknown): User {
  const user = (raw ?? {}) as RawUser;

  return {
    id: String(user.id ?? ""),
    name: asOptionalString(user.name),
    email: asOptionalString(user.email),
    username: asOptionalString(user.username),
    avatarUrl: asOptionalString(user.avatarUrl) ?? asOptionalString(user.avatar_url),
    bio: asOptionalString(user.bio),
    emailVerified:
      asOptionalBoolean(user.emailVerified) ??
      asOptionalBoolean(user.email_verified),
    hasPassword:
      asOptionalBoolean(user.hasPassword) ?? asOptionalBoolean(user.has_password),
  };
}
