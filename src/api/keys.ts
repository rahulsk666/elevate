export const queryKeys = {
  profile: ["profile"] as const,
  courses: ["courses"] as const,
  course: (id: string) => ["courses", id] as const,
};
