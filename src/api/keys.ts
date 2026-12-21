export const queryKeys = {
  profile: ["profile"] as const,
  courses: ["courses"] as const,
  course: (id: string) => ["courses", id] as const,
  courseSearch: (title: string) => ["courses", "search", title] as const,
  roadmaps: (courseId: string) => ["roadmaps", "course", courseId] as const,
  lessons: (roadmapId: string) => ["lessons", "roadmap", roadmapId] as const,
  lesson: (id: string) => ["lessons", id] as const,
  skills: ["skills"] as const,
  learnerProfile: ["learner", "profile"] as const,
  learnerSkills: ["learner", "skills"] as const,
};
